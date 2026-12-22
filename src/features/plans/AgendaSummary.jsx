import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { FiArrowUpRight, FiClock } from "react-icons/fi";
import { motion } from "motion/react";
import PageLines from "../../components/PageLines";
import { formatShortDate, formatTime } from "../../utils/dates";

export default function AgendaSummary({ agenda, history }) {
  const location = useLocation();
  const { next, attended, todayCount, weekCount } = agenda;
  const count = attended.attended + attended.absent;
  const summary = (
    <section className="panel summary-card">
      <h2>Kehadiran</h2>
      <div className="summary-percent">
        {count ? (
          <>
            <strong>{attended.rate}%</strong>
            <span>dari {count} jadwal yang sudah dimulai</span>
          </>
        ) : (
          <p className="muted">Belum ada kelas yang dimulai.</p>
        )}
      </div>
      <div className="track">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: attended.rate / 100 }}
          transition={{ duration: 0.55 }}
        />
      </div>
      <dl>
        <div>
          <dt>
            <i />
            Dihadiri
          </dt>
          <dd>{attended.attended}</dd>
        </div>
        <div>
          <dt>
            <i />
            Tidak dihadiri
          </dt>
          <dd>{attended.absent}</dd>
        </div>
      </dl>
      {!history && (
        <Link className="text-link" to="/history">
          Lihat riwayat <FiArrowUpRight />
        </Link>
      )}
    </section>
  );
  return (
    <aside className="agenda-aside">
      {!history && (
        <section className="summary-counts">
          <PageLines />
          <div>
            <span>Hari ini</span>
            <strong>{todayCount}</strong>
            <small>jadwal</small>
          </div>
          <div>
            <span>7 hari ke depan</span>
            <strong>{weekCount}</strong>
            <small>jadwal</small>
          </div>
        </section>
      )}
      {next && !history && (
        <Link
          className="panel summary-card next-card"
          to={"/detail-materi/" + next.id_rencana}
          state={{ back: location.pathname + location.search }}
        >
          <div>
            <h2>Kelas berikutnya</h2>
            <FiArrowUpRight />
          </div>
          <strong>{next.judul_materi}</strong>
          <p>
            {next.kelas} · {next.jurusan}
          </p>
          <small>
            <FiClock />
            {formatShortDate(next.jadwal)} · {formatTime(next.jadwal)}
          </small>
        </Link>
      )}
      {summary}
    </aside>
  );
}
AgendaSummary.propTypes = {
  history: PropTypes.bool,
  agenda: PropTypes.shape({
    next: PropTypes.shape({
      id_rencana: PropTypes.number,
      judul_materi: PropTypes.string,
      kelas: PropTypes.string,
      jurusan: PropTypes.string,
      jadwal: PropTypes.string,
    }),
    attended: PropTypes.object,
    todayCount: PropTypes.number,
    weekCount: PropTypes.number,
  }).isRequired,
};
