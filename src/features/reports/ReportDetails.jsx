import PropTypes from "prop-types";
import { formatShortDate, formatTime } from "../../utils/dates";
import { reportStatus } from "../../utils/reports";

const tones = {
  Dihadiri: "attended",
  "Tidak dihadiri": "absent",
  Terjadwal: "upcoming",
  "Belum dicatat": "pending",
};

function ReportStatus({ plan, now }) {
  const status = reportStatus(plan, now);
  return (
    <span className={"report-status report-status--" + tones[status]}>
      {status}
    </span>
  );
}

export default function ReportDetails({ rows, now, showTeacher }) {
  return (
    <section className="panel report-table-panel report-detail-panel">
      <div className="panel-heading report-section-heading">
        <h2>Rincian jadwal</h2>
        <span className="muted report-row-count">{rows.length} jadwal</span>
      </div>
      {rows.length ? (
        <>
          <div className="report-desktop table-scroll">
            <table
              className={
                "report-table report-detail-table" +
                (showTeacher ? " with-teacher" : "")
              }
            >
              <thead>
                <tr>
                  <th scope="col">Jadwal</th>
                  <th scope="col">Materi</th>
                  <th scope="col">Kelas</th>
                  {showTeacher && <th scope="col">Guru</th>}
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id_rencana}>
                    <td>
                      <time dateTime={p.jadwal}>
                        {formatShortDate(p.jadwal)}{" "}
                        <span className="report-time">
                          {formatTime(p.jadwal)}
                        </span>
                      </time>
                    </td>
                    <td>{p.judul_materi}</td>
                    <td>
                      {p.kelas} · {p.jurusan}
                    </td>
                    {showTeacher && (
                      <td>{p.owner_name || "Belum ditetapkan"}</td>
                    )}
                    <td>
                      <ReportStatus plan={p} now={now} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul
            className="report-records"
            aria-label="Rincian jadwal pembelajaran"
          >
            {rows.map((p) => (
              <li className="report-record" key={p.id_rencana}>
                <div className="report-record-meta">
                  <time dateTime={p.jadwal}>
                    {formatShortDate(p.jadwal)} · {formatTime(p.jadwal)}
                  </time>
                  <ReportStatus plan={p} now={now} />
                </div>
                <h3>{p.judul_materi}</h3>
                <dl>
                  <div>
                    <dt>Kelas</dt>
                    <dd>
                      {p.kelas} · {p.jurusan}
                    </dd>
                  </div>
                  {showTeacher && (
                    <div>
                      <dt>Guru</dt>
                      <dd>{p.owner_name || "Belum ditetapkan"}</dd>
                    </div>
                  )}
                </dl>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="report-empty muted">Belum ada jadwal pada bulan ini.</p>
      )}
    </section>
  );
}

const planType = PropTypes.shape({
  id_rencana: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    .isRequired,
  jadwal: PropTypes.string.isRequired,
  judul_materi: PropTypes.string,
  kelas: PropTypes.string,
  jurusan: PropTypes.string,
  owner_name: PropTypes.string,
  is_assigned: PropTypes.bool,
});
ReportStatus.propTypes = {
  plan: planType.isRequired,
  now: PropTypes.instanceOf(Date).isRequired,
};
ReportDetails.propTypes = {
  rows: PropTypes.arrayOf(planType).isRequired,
  now: PropTypes.instanceOf(Date).isRequired,
  showTeacher: PropTypes.bool,
};
