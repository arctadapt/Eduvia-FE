import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiActivity,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import { motion } from "motion/react";
import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import { Feedback, Empty } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import { listPlans } from "../../services/plans";
import { planStats, splitPlans, searchPlans } from "../../utils/plans";
import { formatDay, dayOffset } from "../../utils/dates";
import PlanCard from "./PlanCard";

export default function DashboardPage() {
  const resource = useResource(listPlans);
  const [query, setQuery] = useState("");
  const list = resource.data || [];
  const stats = planStats(list);
  const split = splitPlans(list);
  const cards = [
    {
      label: "Total jadwal",
      value: stats.total,
      icon: FiCalendar,
      tone: "rose",
    },
    {
      label: "Dihadiri",
      value: stats.attended,
      icon: FiCheckCircle,
      tone: "green",
    },
    {
      label: "Tidak dihadiri",
      value: stats.absent,
      icon: FiXCircle,
      tone: "red",
    },
    {
      label: "Tingkat kehadiran",
      value: stats.rate + "%",
      icon: FiActivity,
      tone: "gold",
    },
  ];
  const groups = [
    { title: "Hari ini", date: formatDay(new Date()), items: split.today },
    {
      title: "Besok",
      date: formatDay(dayOffset(new Date(), 1)),
      items: split.tomorrow,
    },
    { title: "Mendatang", date: "Jadwal setelah besok", items: split.upcoming },
  ];
  const filtered = groups.map((g) => ({
    ...g,
    items: searchPlans(g.items, query),
  }));
  return (
    <>
      <PageHeader
        title="Ringkasan"
        description="Pantau rencana pembelajaran dan jadwal mengajar Anda."
        action={
          <Link to="/add" className="button primary">
            <FiPlus /> Tambah jadwal
          </Link>
        }
      />
      <Feedback {...resource}>
        <section className="welcome-banner">
          <div>
            <div className="welcome-date">
              <FiCalendar />
              {formatDay(new Date())}
            </div>
            <h2>
              Ruang untuk mengajar
              <br />
              lebih terencana.
            </h2>
            <p>
              {split.today.length
                ? "Anda memiliki " + split.today.length + " jadwal hari ini."
                : "Tidak ada jadwal untuk hari ini."}
            </p>
            <Link to="/add" className="welcome-link">
              Susun rencana baru <FiArrowUpRight />
            </Link>
          </div>
          <div className="banner-art" aria-hidden="true">
            <div className="banner-ring" />
            <div className="banner-tile">
              <FiBookOpen />
              <span>RPP</span>
              <div />
              <div />
              <div />
            </div>
            <div className="banner-flower">
              <img src="/logo.png" alt="" />
            </div>
          </div>
        </section>
        <div className="stat-grid">
          {cards.map(({ label, value, icon: Icon, tone }, i) => (
            <motion.div
              key={label}
              className="panel stat-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.065, duration: 0.35 }}
            >
              <div className={"stat-icon " + tone}>
                <Icon />
              </div>
              <div>
                <p>{label}</p>
                <strong>{value}</strong>
              </div>
              {tone === "gold" && (
                <div className="rate-track">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: stats.rate + "%" }}
                    transition={{ duration: 0.7 }}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
        <div className="section-toolbar">
          <div>
            <h2>Jadwal pembelajaran</h2>
            <p>Kelola materi hari ini dan jadwal mendatang.</p>
          </div>
          <div className="search-field">
            <FiSearch />
            <input
              aria-label="Cari jadwal"
              placeholder="Cari materi, kelas, jurusan…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        {filtered.map((group) => (
          <section key={group.title} className="schedule-section">
            <div className="section-heading">
              <div>
                <h3>
                  {group.title}{" "}
                  <span className="count">{group.items.length}</span>
                </h3>
                <p>{group.date}</p>
              </div>
            </div>
            {group.items.length ? (
              <div className="plan-grid">
                {group.items.map((plan, i) => (
                  <PlanCard key={plan.id_rencana} plan={plan} index={i} />
                ))}
              </div>
            ) : (
              <Empty
                title={query ? "Tidak ada hasil" : "Belum ada jadwal"}
                description={
                  query
                    ? "Coba gunakan kata kunci lain."
                    : "Jadwal pada periode ini akan muncul di sini."
                }
              />
            )}
          </section>
        ))}
      </Feedback>
    </>
  );
}
