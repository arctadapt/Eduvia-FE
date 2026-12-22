import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiActivity,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { motion } from "motion/react";
import PageHeader from "../../components/PageHeader";
import { Feedback } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import { useClock } from "../../hooks/useClock";
import { listPlans } from "../../services/plans";
import { monthKey, monthlyReport } from "../../utils/reports";
import { exportExcel, exportPdf } from "./exportReport";
import ReportFilters from "./ReportFilters";
import ReportChart from "./ReportChart";
import ReportDetails from "./ReportDetails";

export default function ReportsPage() {
  const resource = useResource(listPlans);
  const { user } = useOutletContext();
  const [month, setMonth] = useState(monthKey);
  const [owner, setOwner] = useState("");
  const [busy, setBusy] = useState("");
  const now = useClock();
  const plans = resource.data || [];
  const showTeacher = user?.role === "admin";
  const owners = [
    ...new Map(
      plans.map((p) => [
        String(p.owner_id ?? "unowned"),
        p.owner_name || "Belum ditetapkan",
      ]),
    ),
  ];
  // Include every year that has data, as well as nearby empty years.
  const years = [
    ...new Set([
      month.split("-")[0],
      ...Array.from({ length: 11 }, (_, i) =>
        String(now.getFullYear() - 5 + i),
      ),
      ...plans.map((p) => monthKey(p.jadwal).split("-")[0]),
    ]),
  ].sort((a, b) => Number(b) - Number(a));
  const { rows, counts, weeks, percentage } = monthlyReport(
    plans,
    month,
    showTeacher ? owner : "",
    now,
  );

  async function save(kind) {
    setBusy(kind);
    try {
      await (kind === "PDF" ? exportPdf : exportExcel)(rows, month, now);
    } catch {
      toast.error("Laporan belum bisa diunduh. Coba lagi.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="reports-page">
      <PageHeader
        title="Laporan kehadiran"
        description="Pantau jadwal dan kehadiran mengajar setiap bulan."
      />
      <Feedback {...resource}>
        <ReportFilters
          month={month}
          onMonthChange={setMonth}
          years={years}
          owners={owners}
          owner={owner}
          onOwnerChange={setOwner}
          showTeacher={showTeacher}
          busy={busy}
          canExport={rows.length > 0}
          onExport={save}
        />
        <div className="report-stats">
          {[
            [FiCalendar, "Total jadwal", counts.total],
            [FiCheckCircle, "Dihadiri", counts.attended],
            [FiXCircle, "Tidak dihadiri", counts.absent],
            [
              FiActivity,
              "Kehadiran",
              percentage === null ? "—" : percentage + "%",
            ],
          ].map(([Icon, label, value]) => (
            <motion.div
              key={label}
              className="panel report-stat"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="report-stat-label">
                <Icon aria-hidden="true" /> <span>{label}</span>
              </span>
              <strong>{value}</strong>
            </motion.div>
          ))}
        </div>
        <ReportChart weeks={weeks} counts={counts} />
        <ReportDetails rows={rows} now={now} showTeacher={showTeacher} />
      </Feedback>
    </div>
  );
}
