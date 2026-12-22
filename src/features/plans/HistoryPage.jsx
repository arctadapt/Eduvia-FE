import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import PageHeader from "../../components/PageHeader";
import { Feedback, Empty } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import { listPlans } from "../../services/plans";
import { splitPlans, searchPlans } from "../../utils/plans";
import { formatDay } from "../../utils/dates";
import PlanCard from "./PlanCard";
export default function HistoryPage() {
  const resource = useResource(listPlans);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const history = splitPlans(resource.data || []).history;
  const filtered = searchPlans(history, query).filter(
    (p) => filter === "all" || String(p.is_assigned) === filter,
  );
  const groups = filtered.reduce((acc, item) => {
    const key = formatDay(item.jadwal);
    (acc[key] ||= []).push(item);
    return acc;
  }, {});
  return (
    <>
      <PageHeader
        title="Riwayat jadwal"
        description="Tinjau materi pembelajaran dan catatan kehadiran sebelumnya."
      />
      <Feedback {...resource}>
        <div className="panel filter-bar">
          <div className="search-field">
            <FiSearch />
            <input
              aria-label="Cari riwayat"
              placeholder="Cari judul, jurusan, kelas…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Filter status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">Semua status</option>
            <option value="true">Dihadiri</option>
            <option value="false">Tidak dihadiri</option>
            <option value="null">Belum dicatat</option>
          </select>
          <span className="muted">{filtered.length} jadwal</span>
        </div>
        {Object.keys(groups).length ? (
          Object.entries(groups).map(([date, items]) => (
            <section className="schedule-section" key={date}>
              <div className="section-heading">
                <h3>
                  {date} <span className="count">{items.length}</span>
                </h3>
              </div>
              <div className="plan-grid">
                {items.map((p, i) => (
                  <PlanCard plan={p} history key={p.id_rencana} index={i} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <Empty
            title={
              history.length
                ? "Tidak ada hasil yang cocok"
                : "Belum ada riwayat jadwal"
            }
            description={
              history.length
                ? "Ubah pencarian atau filter."
                : "Jadwal yang telah berlalu akan muncul di sini."
            }
          />
        )}
      </Feedback>
    </>
  );
}
