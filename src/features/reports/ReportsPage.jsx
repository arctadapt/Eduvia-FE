import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FiDownload,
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
import { monthKey, monthlyReport, reportStatus } from "../../utils/reports";
import { formatShortDate, formatTime } from "../../utils/dates";
import { exportExcel, exportPdf } from "./exportReport";
export default function ReportsPage() {
  const resource = useResource(listPlans);
  const { user } = useOutletContext();
  const [month, setMonth] = useState(monthKey);
  const [owner, setOwner] = useState("");
  const [busy, setBusy] = useState("");
  const now = useClock();
  const plans = resource.data || [];
  const owners = [
    ...new Map(
      plans.map((p) => [
        String(p.owner_id ?? "unowned"),
        p.owner_name || "Belum ditetapkan",
      ]),
    ),
  ];
  const { rows, counts, weeks, percentage } = monthlyReport(
    plans,
    month,
    owner,
    now,
  );
  const max = Math.max(
    1,
    ...weeks.map((w) => w.attended + w.absent + w.upcoming + w.pending),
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
    <>
      <PageHeader
        title="Laporan kehadiran"
        description="Pantau jadwal dan kehadiran mengajar setiap bulan."
      />
      <Feedback {...resource}>
        <div className="panel report-toolbar">
          <label>
            Bulan
            <input
              aria-label="Bulan laporan"
              type="month"
              value={month}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
            />
          </label>
          {user?.role === "admin" && (
            <label>
              Guru
              <select value={owner} onChange={(e) => setOwner(e.target.value)}>
                <option value="">Semua guru</option>
                {owners.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="actions report-downloads">
            {["PDF", "Excel"].map((kind) => (
              <button
                key={kind}
                disabled={!!busy || !rows.length}
                className={
                  "button " + (kind === "PDF" ? "secondary" : "primary")
                }
                onClick={() => save(kind)}
              >
                <FiDownload />
                {busy === kind ? "Menyiapkan…" : kind}
              </button>
            ))}
          </div>
        </div>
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
              <span>
                <Icon /> {label}
              </span>
              <strong>{value}</strong>
            </motion.div>
          ))}
        </div>
        <section className="panel report-chart">
          <div className="panel-heading">
            <div>
              <h2>Aktivitas per periode</h2>
              <p className="muted">
                {counts.upcoming} terjadwal · {counts.pending} belum dicatat
              </p>
            </div>
          </div>
          <div
            className="chart-bars"
            aria-label="Jumlah jadwal per rentang tanggal"
          >
            {weeks.map((w) => (
              <div className="chart-column" key={w.label}>
                <span>{w.attended + w.absent + w.upcoming + w.pending}</span>
                <div className="chart-track">
                  {["attended", "absent", "upcoming", "pending"].map((k) => (
                    <div
                      key={k}
                      className={"chart-segment " + k}
                      style={{ height: (w[k] / max) * 100 + "%" }}
                      title={k + ": " + w[k]}
                    />
                  ))}
                </div>
                <small>{w.label}</small>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            {[
              ["attended", "Dihadiri"],
              ["absent", "Tidak dihadiri"],
              ["upcoming", "Terjadwal"],
              ["pending", "Belum dicatat"],
            ].map(([k, l]) => (
              <span key={k}>
                <i className={k} />
                {l}
              </span>
            ))}
          </div>
          <p className="muted report-note">
            Persentase dihitung dari jadwal yang sudah dimulai dan berstatus
            hadir/tidak hadir. Jadwal mendatang tidak dihitung.
          </p>
        </section>
        <section className="panel report-table-panel">
          <div className="panel-heading">
            <h2>Rincian jadwal</h2>
            <span className="muted">{rows.length} jadwal</span>
          </div>
          {rows.length ? (
            <div className="table-scroll">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Jadwal</th>
                    <th>Materi</th>
                    <th>Kelas</th>
                    {user?.role === "admin" && <th>Guru</th>}
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id_rencana}>
                      <td data-label="Jadwal">
                        {formatShortDate(p.jadwal)} · {formatTime(p.jadwal)}
                      </td>
                      <td data-label="Materi">{p.judul_materi}</td>
                      <td data-label="Kelas">
                        {p.kelas} · {p.jurusan}
                      </td>
                      {user?.role === "admin" && (
                        <td data-label="Guru">
                          {p.owner_name || "Belum ditetapkan"}
                        </td>
                      )}
                      <td data-label="Status">{reportStatus(p, now)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="report-empty muted">
              Belum ada jadwal pada bulan ini.
            </p>
          )}
        </section>
      </Feedback>
    </>
  );
}
