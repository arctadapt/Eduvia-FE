import PropTypes from "prop-types";
const series = [
  { key: "attended", label: "Dihadiri" },
  { key: "absent", label: "Tidak dihadiri" },
  { key: "upcoming", label: "Terjadwal" },
  { key: "pending", label: "Belum dicatat" },
];
const total = (week) => series.reduce((sum, { key }) => sum + week[key], 0);

export default function ReportChart({ weeks, counts }) {
  const max = Math.max(1, ...weeks.map(total));
  return (
    <section className="panel report-chart">
      <div className="panel-heading">
        <div>
          <h2>Aktivitas per periode</h2>
          <p className="muted report-chart-summary">
            {counts.upcoming} terjadwal · {counts.pending} belum dicatat
          </p>
        </div>
      </div>
      <div
        className="chart-bars"
        role="group"
        aria-label="Jumlah jadwal per rentang tanggal"
      >
        {weeks.map((week) => (
          <div
            className="chart-column"
            key={week.label}
            role="img"
            aria-label={
              week.label +
              ": " +
              series.map(({ key, label }) => label + " " + week[key]).join(", ")
            }
          >
            <span className="chart-total" aria-hidden="true">
              {total(week)}
            </span>
            <div className="chart-track" aria-hidden="true">
              {series.map(({ key, label }) => (
                <div
                  key={key}
                  className={"chart-segment " + key}
                  style={{ "--segment-share": (week[key] / max) * 100 + "%" }}
                  title={label + ": " + week[key]}
                />
              ))}
            </div>
            <small className="chart-range" aria-hidden="true">
              {week.label}
            </small>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        {series.map(({ key, label }) => (
          <span key={key}>
            <i className={key} aria-hidden="true" />
            <span>{label}</span>
          </span>
        ))}
      </div>
      <p className="muted report-note">
        Persentase dihitung dari jadwal yang sudah dimulai dan berstatus
        hadir/tidak hadir. Jadwal mendatang tidak dihitung.
      </p>
    </section>
  );
}
ReportChart.propTypes = {
  weeks: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      attended: PropTypes.number.isRequired,
      absent: PropTypes.number.isRequired,
      upcoming: PropTypes.number.isRequired,
      pending: PropTypes.number.isRequired,
    }),
  ).isRequired,
  counts: PropTypes.shape({
    upcoming: PropTypes.number.isRequired,
    pending: PropTypes.number.isRequired,
  }).isRequired,
};
