import PropTypes from "prop-types";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  FiArrowLeft,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiDownload,
  FiEdit2,
  FiFileText,
  FiLayers,
  FiTrash2,
  FiXCircle,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useResource } from "../../hooks/useResource";
import {
  getPlan,
  assignPlan,
  deletePlan,
  downloadPlan,
  displayFileName,
} from "../../services/plans";
import { errorMessage } from "../../services/api";
import { formatDay, formatTime } from "../../utils/dates";
import { Feedback } from "../../components/Feedback";
import { downloadCalendar } from "../../utils/calendar";
import { useClock } from "../../hooks/useClock";
import { Status } from "./PlanCard";

export default function PlanDetailPage({ history = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const loader = useCallback(() => getPlan(id), [id]);
  const resource = useResource(loader);
  const plan = resource.data;
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState(false);
  const dialog = useRef(null);
  useEffect(() => {
    if (confirm) dialog.current?.showModal();
    else dialog.current?.close();
  }, [confirm]);
  async function perform(type, action) {
    setBusy(type);
    try {
      await action();
    } catch (err) {
      setConfirm(false);
      toast.error(errorMessage(err));
    } finally {
      setBusy("");
    }
  }
  const location = useLocation();
  const now = useClock();
  const back = location.state?.back || (history ? "/history" : "/dashboard");
  return (
    <>
      <Link className="back-link" to={back}>
        <FiArrowLeft />{" "}
        {back.startsWith("/history")
          ? "Kembali ke riwayat"
          : "Kembali ke agenda"}
      </Link>
      <Feedback {...resource}>
        {plan && (
          <>
            <header className="page-heading detail-heading">
              <div>
                <p className="detail-context">
                  {history ? "Riwayat pembelajaran" : "Detail pembelajaran"}
                </p>
                <h1>{plan.judul_materi}</h1>
                <Status
                  value={plan.is_assigned}
                  future={new Date(plan.jadwal) > now}
                />
              </div>
              {!history && (
                <div className="actions">
                  <Link
                    className="button secondary"
                    to={"/edit/" + id}
                    state={{ back }}
                  >
                    <FiEdit2 /> Edit
                  </Link>
                  <button
                    className="button danger-outline"
                    onClick={() => setConfirm(true)}
                  >
                    <FiTrash2 /> Hapus
                  </button>
                </div>
              )}
            </header>
            <div className="editor-grid">
              <div className="panel editor-main">
                <div className="panel-heading">
                  <span className="plan-icon">
                    <FiBookOpen />
                  </span>
                  <div>
                    <h2>Deskripsi materi</h2>
                  </div>
                </div>
                <div className="document-text">{plan.deskripsi}</div>
                {plan.upload && (
                  <div className="fields attachment-area">
                    <h3>File terlampir</h3>
                    <div className="attachment-selected">
                      <FiFileText />
                      <span>{displayFileName(plan.upload)}</span>
                      <button
                        className="button secondary"
                        disabled={!!busy}
                        onClick={() =>
                          perform("download", () =>
                            downloadPlan(id, plan.upload),
                          )
                        }
                      >
                        <FiDownload />
                        {busy === "download" ? "Mengunduh…" : "Unduh"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <aside className="editor-aside">
                <div className="panel editor-main">
                  <div className="panel-heading">
                    <span className="plan-icon">
                      <FiCalendar />
                    </span>
                    <div>
                      <h2>Informasi jadwal</h2>
                    </div>
                  </div>
                  <div className="detail-meta">
                    <div>
                      <FiCalendar />
                      <div>
                        <small>Tanggal dan waktu</small>
                        <strong>{formatDay(plan.jadwal)}</strong>
                        <span>{formatTime(plan.jadwal)}</span>
                      </div>
                    </div>
                    <div>
                      <FiLayers />
                      <div>
                        <small>Kelas dan jurusan</small>
                        <strong>
                          {plan.kelas} · {plan.jurusan}
                        </strong>
                      </div>
                    </div>
                    {plan.owner_name && (
                      <div>
                        <FiBookOpen />
                        <div>
                          <small>Guru</small>
                          <strong>{plan.owner_name}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                  {new Date(plan.jadwal) > now && (
                    <button
                      className="button secondary calendar-download"
                      onClick={() => downloadCalendar(plan)}
                    >
                      <FiCalendar /> Tambah ke kalender
                    </button>
                  )}
                </div>
                <div className="panel editor-main">
                  <div className="panel-heading">
                    <div>
                      <h2>Kehadiran</h2>
                      <p>
                        {history
                          ? "Status yang tercatat."
                          : new Date(plan.jadwal) > now
                            ? "Status tidak hadir tersedia saat kelas dimulai."
                            : "Catat kehadiran pada jadwal ini."}
                      </p>
                    </div>
                  </div>
                  <div className="fields">
                    {history ? (
                      <Status
                        value={plan.is_assigned}
                        future={new Date(plan.jadwal) > now}
                      />
                    ) : (
                      <div className="attendance-actions">
                        {[true, false].map((value) => (
                          <button
                            key={String(value)}
                            className={
                              "attendance-button " +
                              (value
                                ? "attend"
                                : new Date(plan.jadwal) > now
                                  ? "scheduled"
                                  : "absent") +
                              (plan.is_assigned === value ? " selected" : "")
                            }
                            disabled={!!busy}
                            aria-pressed={plan.is_assigned === value}
                            onClick={() =>
                              perform("assign", async () => {
                                resource.setData({
                                  ...plan,
                                  ...(await assignPlan(id, value)),
                                });
                                toast.success("Status kehadiran diperbarui.");
                              })
                            }
                          >
                            {value ? (
                              <FiCheckCircle />
                            ) : new Date(plan.jadwal) > now ? (
                              <FiCalendar />
                            ) : (
                              <FiXCircle />
                            )}
                            {value
                              ? "Dihadiri"
                              : new Date(plan.jadwal) > now
                                ? "Terjadwal"
                                : "Tidak dihadiri"}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
            <dialog
              ref={dialog}
              aria-labelledby="confirm-title"
              className="confirm-dialog"
              onCancel={() => setConfirm(false)}
            >
              <div>
                <h2 id="confirm-title">Hapus jadwal?</h2>
                <p>
                  Jadwal “{plan.judul_materi}” akan dihapus dari daftar aktif.
                </p>
                <div className="actions">
                  <button
                    className="button secondary"
                    onClick={() => setConfirm(false)}
                  >
                    Batal
                  </button>
                  <button
                    className="button danger"
                    disabled={!!busy}
                    onClick={() =>
                      perform("delete", async () => {
                        await deletePlan(id);
                        toast.success("Jadwal dihapus.");
                        navigate(back, { replace: true });
                      })
                    }
                  >
                    {busy === "delete" ? "Menghapus…" : "Hapus jadwal"}
                  </button>
                </div>
              </div>
            </dialog>
          </>
        )}
      </Feedback>
    </>
  );
}

PlanDetailPage.propTypes = { history: PropTypes.bool };
