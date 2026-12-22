import PropTypes from "prop-types";
import { FiDownload, FiLoader } from "react-icons/fi";

const months = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, index, 1)),
  ),
);

export default function ReportFilters({
  month,
  onMonthChange,
  years,
  owners,
  owner,
  onOwnerChange,
  showTeacher,
  busy,
  canExport,
  onExport,
}) {
  const [year, monthNumber] = month.split("-");
  return (
    <div className="panel report-toolbar">
      <div className={"report-filters" + (showTeacher ? " with-teacher" : "")}>
        <fieldset className="report-period-field">
          <legend>Periode laporan</legend>
          <div className="report-period">
            <select
              aria-label="Bulan laporan"
              value={monthNumber}
              onChange={(e) => onMonthChange(year + "-" + e.target.value)}
            >
              {months.map((name, index) => (
                <option key={name} value={String(index + 1).padStart(2, "0")}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Tahun laporan"
              value={year}
              onChange={(e) =>
                onMonthChange(e.target.value + "-" + monthNumber)
              }
            >
              {years.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
        {showTeacher && (
          <label className="report-owner">
            <span>Guru</span>
            <select
              aria-label="Guru"
              value={owner}
              onChange={(e) => onOwnerChange(e.target.value)}
            >
              <option value="">Semua guru</option>
              {owners.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="report-export">
        <div className="report-downloads">
          {["PDF", "Excel"].map((kind) => {
            const loading = busy === kind;
            return (
              <button
                key={kind}
                aria-busy={loading}
                disabled={!!busy || !canExport}
                className={
                  "button " + (kind === "PDF" ? "secondary" : "primary")
                }
                onClick={() => onExport(kind)}
              >
                {loading ? (
                  <FiLoader
                    className="report-download-spinner"
                    aria-hidden="true"
                  />
                ) : (
                  <FiDownload aria-hidden="true" />
                )}
                {kind}
              </button>
            );
          })}
        </div>
        <span className="report-export-status" role="status">
          {busy ? "Menyiapkan laporan " + busy + "…" : ""}
        </span>
      </div>
    </div>
  );
}
ReportFilters.propTypes = {
  month: PropTypes.string.isRequired,
  onMonthChange: PropTypes.func.isRequired,
  years: PropTypes.arrayOf(PropTypes.string).isRequired,
  owners: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.string)).isRequired,
  owner: PropTypes.string.isRequired,
  onOwnerChange: PropTypes.func.isRequired,
  showTeacher: PropTypes.bool,
  busy: PropTypes.string.isRequired,
  canExport: PropTypes.bool.isRequired,
  onExport: PropTypes.func.isRequired,
};
