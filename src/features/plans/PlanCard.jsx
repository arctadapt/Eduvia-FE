import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiBookOpen,
  FiClock,
  FiLayers,
  FiPaperclip,
} from "react-icons/fi";
import { motion } from "motion/react";
import { formatShortDate, formatTime } from "../../utils/dates";
export function Status({ value }) {
  return (
    <span
      className={
        "status " +
        (value === true
          ? "status-green"
          : value === false
            ? "status-red"
            : "status-neutral")
      }
    >
      <span />
      {value === true
        ? "Dihadiri"
        : value === false
          ? "Tidak dihadiri"
          : "Belum dicatat"}
    </span>
  );
}
export default function PlanCard({ plan, history = false, index = 0 }) {
  return (
    <motion.article
      className="plan-card panel"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 5) * 0.045 }}
      whileHover={{ y: -3 }}
    >
      <Link
        to={
          (history ? "/detail-history/" : "/detail-materi/") + plan.id_rencana
        }
        className="plan-link"
      >
        <div className="plan-top">
          <span className="plan-icon">
            <FiBookOpen />
          </span>
          <FiArrowUpRight className="plan-arrow" />
        </div>
        <h3>{plan.judul_materi}</h3>
        <p className="plan-desc">{plan.deskripsi}</p>
        <div className="plan-meta">
          <span>
            <FiLayers />
            {plan.kelas} · {plan.jurusan}
          </span>
          <span>
            <FiClock />
            {formatShortDate(plan.jadwal)} · {formatTime(plan.jadwal)}
          </span>
        </div>
        <div className="plan-bottom">
          <Status value={plan.is_assigned} />
          {plan.upload && (
            <span title="Memiliki lampiran" className="muted">
              <FiPaperclip />
            </span>
          )}
        </div>
      </Link>
    </motion.article>
  );
}

Status.propTypes = { value: PropTypes.bool };
PlanCard.propTypes = {
  plan: PropTypes.shape({
    id_rencana: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    judul_materi: PropTypes.string,
    deskripsi: PropTypes.string,
    kelas: PropTypes.string,
    jurusan: PropTypes.string,
    jadwal: PropTypes.string,
    is_assigned: PropTypes.bool,
    upload: PropTypes.string,
  }).isRequired,
  history: PropTypes.bool,
  index: PropTypes.number,
};
