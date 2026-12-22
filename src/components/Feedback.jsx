import PropTypes from "prop-types";
import { FiAlertCircle, FiCalendar, FiRefreshCw } from "react-icons/fi";
export function Feedback({ loading, error, reload, children }) {
  if (loading)
    return (
      <div className="loading-grid" role="status" aria-label="Memuat data">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    );
  if (error)
    return (
      <div className="empty panel" role="alert">
        <div className="empty-icon">
          <FiAlertCircle />
        </div>
        <h3>Data belum dapat dimuat</h3>
        <p>{error}</p>
        {reload && (
          <button className="button secondary" onClick={reload}>
            <FiRefreshCw /> Coba lagi
          </button>
        )}
      </div>
    );
  return children;
}
export function Empty({
  title = "Belum ada jadwal",
  description = "Jadwal akan muncul di sini.",
  children,
}) {
  return (
    <div className="panel empty">
      <div className="empty-icon">
        <FiCalendar />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}

Feedback.propTypes = {
  loading: PropTypes.bool,
  error: PropTypes.string,
  reload: PropTypes.func,
  children: PropTypes.node,
};
Empty.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  children: PropTypes.node,
};
