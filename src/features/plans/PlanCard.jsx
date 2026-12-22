import PropTypes from "prop-types";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import {
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiPaperclip,
  FiXCircle,
} from "react-icons/fi";
import { motion } from "motion/react";
import { formatTime } from "../../utils/dates";

export function Status({ value, future = false }) {
  const pending = value === null || value === undefined || (future && !value);
  const Icon = pending ? FiClock : value ? FiCheckCircle : FiXCircle;
  return (
    <span
      className={"status " + (pending ? "neutral" : value ? "green" : "red")}
    >
      <Icon />
      {pending
        ? future
          ? "Terjadwal"
          : "Belum dicatat"
        : value
          ? "Dihadiri"
          : "Tidak dihadiri"}
    </span>
  );
}
Status.propTypes = { value: PropTypes.bool, future: PropTypes.bool };
export default function PlanCard({ plan, history = false, index = 0, now }) {
  const location = useLocation();
  const { user } = useOutletContext();
  return (
    <motion.article
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.23, delay: Math.min(index, 4) * 0.035 }}
    >
      <Link
        className="plan-row"
        to={
          (history ? "/detail-history/" : "/detail-materi/") + plan.id_rencana
        }
        state={{ back: location.pathname + location.search }}
      >
        <time dateTime={plan.jadwal}>{formatTime(plan.jadwal)}</time>
        <div className="plan-title">
          <h3>{plan.judul_materi}</h3>
          <p>
            {plan.kelas} · {plan.jurusan}{" "}
            {user?.role === "admin" && (
              <span>· {plan.owner_name || "Belum ditetapkan"} </span>
            )}
            {plan.upload && <FiPaperclip aria-label="Ada lampiran" />}
          </p>
        </div>
        <Status value={plan.is_assigned} future={new Date(plan.jadwal) > now} />
        <FiChevronRight className="row-chevron" />
      </Link>
    </motion.article>
  );
}
PlanCard.propTypes = {
  plan: PropTypes.shape({
    id_rencana: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    judul_materi: PropTypes.string,
    kelas: PropTypes.string,
    jurusan: PropTypes.string,
    jadwal: PropTypes.string,
    is_assigned: PropTypes.bool,
    upload: PropTypes.string,
    owner_name: PropTypes.string,
  }).isRequired,
  history: PropTypes.bool,
  index: PropTypes.number,
  now: PropTypes.instanceOf(Date).isRequired,
};
