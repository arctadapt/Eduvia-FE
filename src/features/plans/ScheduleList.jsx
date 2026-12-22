import PropTypes from "prop-types";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { FiFilter, FiPlus, FiSearch, FiX } from "react-icons/fi";
import { useState } from "react";
import { Feedback, Empty } from "../../components/Feedback";
import PageHeader from "../../components/PageHeader";
import { useResource } from "../../hooks/useResource";
import { useClock } from "../../hooks/useClock";
import { listPlans } from "../../services/plans";
import { dayOffset, formatDay, isSameDay, startOfDay } from "../../utils/dates";
import { asDay, scheduleFor } from "../../utils/agenda";
import { activePlans } from "../../utils/plans";
import WeekNavigator from "./WeekNavigator";
import AgendaSummary from "./AgendaSummary";
import PlanCard from "./PlanCard";

function dayLabel(date, now) {
  if (isSameDay(date, now)) return "Hari ini";
  if (isSameDay(date, dayOffset(now, 1))) return "Besok";
  if (isSameDay(date, dayOffset(now, -1))) return "Kemarin";
  return "";
}
export default function ScheduleList({ history = false }) {
  const resource = useResource(listPlans);
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const now = useClock();
  const filters = Object.fromEntries(params);
  const { q = "", grade = "", major = "", status = "" } = filters;
  const date = history ? null : asDay(filters.day);
  const filterCount = [grade, major, history && status].filter(Boolean).length;
  const [show, setShow] = useState(!!filterCount);
  const plans = activePlans(resource.data || []);
  const agenda = scheduleFor(plans, { ...filters, history }, now);
  const selection =
    date && date >= startOfDay(now) ? "?day=" + filters.day : "";
  function change(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const reset = () => setParams({}, { replace: true });
  const options = (field) =>
    [...new Set(plans.map((p) => p[field]))]
      .sort()
      .map((v) => <option key={v}>{v}</option>);
  const add = (
    <Link
      to={"/add" + selection}
      state={{ back: location.pathname + location.search }}
      className="button primary"
    >
      <FiPlus />
      Tambah jadwal
    </Link>
  );
  return (
    <>
      <PageHeader
        title={history ? "Riwayat" : "Agenda mengajar"}
        description={
          history
            ? "Jadwal dan catatan kehadiran sebelum hari ini."
            : formatDay(now)
        }
        action={history ? null : add}
      />
      <Feedback {...resource}>
        <div className="agenda-grid">
          <section className="panel agenda-box">
            {!history && (
              <WeekNavigator
                today={now}
                date={date}
                onSelect={(v) => change("day", v)}
                plans={plans}
              />
            )}
            <div className="tools">
              <div className="search-row">
                <div className="input-icon">
                  <FiSearch />
                  <input
                    type="search"
                    aria-label="Cari jadwal"
                    value={q}
                    onChange={(e) => change("q", e.target.value)}
                    placeholder="Cari materi, kelas, jurusan…"
                  />
                  {q && (
                    <button
                      className="icon-button"
                      aria-label="Hapus pencarian"
                      onClick={() => change("q", "")}
                    >
                      <FiX />
                    </button>
                  )}
                </div>
                <button
                  className="button secondary filter-toggle"
                  aria-expanded={show}
                  onClick={() => setShow(!show)}
                >
                  <FiFilter />
                  Filter{filterCount ? " (" + filterCount + ")" : ""}
                </button>
              </div>
              {show && (
                <div className="filters">
                  <select
                    aria-label="Filter kelas"
                    value={grade}
                    onChange={(e) => change("grade", e.target.value)}
                  >
                    <option value="">Semua kelas</option>
                    {options("kelas")}
                  </select>
                  <select
                    aria-label="Filter jurusan"
                    value={major}
                    onChange={(e) => change("major", e.target.value)}
                  >
                    <option value="">Semua jurusan</option>
                    {options("jurusan")}
                  </select>
                  {history && (
                    <select
                      aria-label="Filter kehadiran"
                      value={status}
                      onChange={(e) => change("status", e.target.value)}
                    >
                      <option value="">Semua status</option>
                      <option value="true">Dihadiri</option>
                      <option value="false">Tidak dihadiri</option>
                      {plans.some((p) => p.is_assigned == null) && (
                        <option value="null">Belum dicatat</option>
                      )}
                    </select>
                  )}
                </div>
              )}
            </div>
            <div className="result-bar">
              <h2 aria-live="polite">
                {date
                  ? formatDay(date)
                  : history
                    ? "Semua riwayat"
                    : "Daftar jadwal"}{" "}
                <span>{agenda.count}</span>
              </h2>
              {(q || filterCount > 0 || date) && (
                <button className="text-link" onClick={reset}>
                  {date && !q && !filterCount ? "Semua tanggal" : "Atur ulang"}
                </button>
              )}
            </div>
            {agenda.groups.length ? (
              agenda.groups.map(([key, items]) => {
                const day = asDay(key);
                const label = dayLabel(day, now);
                return (
                  <section key={key} className="day-group">
                    {!date && (
                      <h3 className="group-label">
                        {label && <strong>{label} · </strong>}
                        {formatDay(day)}
                      </h3>
                    )}
                    {items.map((p, i) => (
                      <PlanCard
                        plan={p}
                        index={i}
                        key={p.id_rencana}
                        now={now}
                        history={history || day < startOfDay(now)}
                      />
                    ))}
                  </section>
                );
              })
            ) : (
              <Empty
                title={
                  q || filterCount
                    ? "Jadwal tidak ditemukan"
                    : history
                      ? "Riwayat masih kosong"
                      : date
                        ? "Tidak ada jadwal di tanggal ini"
                        : "Belum ada jadwal"
                }
                description={
                  q || filterCount
                    ? "Coba kata kunci lain atau atur ulang filter."
                    : history
                      ? "Jadwal akan muncul di sini setelah harinya berlalu."
                      : date
                        ? "Pilih tanggal lain untuk melihat agenda."
                        : "Tambahkan jadwal untuk merencanakan kelas pertama."
                }
              />
            )}
          </section>
          <AgendaSummary agenda={agenda} history={history} />
        </div>
      </Feedback>
    </>
  );
}
ScheduleList.propTypes = { history: PropTypes.bool };
