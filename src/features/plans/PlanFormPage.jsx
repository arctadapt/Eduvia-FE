import PropTypes from "prop-types";
import { useState, useRef, useCallback } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useOutletContext,
} from "react-router-dom";
import { FiArrowLeft, FiCalendar, FiCheck, FiFileText } from "react-icons/fi";
import { toast } from "react-toastify";
import PageHeader from "../../components/PageHeader";
import { Feedback } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import { listUsers } from "../../services/auth";
import { createPlan, getPlan, updatePlan } from "../../services/plans";
import { errorMessage } from "../../services/api";
import { planPayload } from "../../services/attachments";
import { dayOffset, localDateTime } from "../../utils/dates";
import { asDay, dayKey } from "../../utils/agenda";
import { DEPARTMENTS, CLASSES } from "../../validations/plan";
import DiscardDialog from "../../components/DiscardDialog";
import AttachmentPicker from "./AttachmentPicker";

function initialValues(initial, search) {
  const preset = asDay(new URLSearchParams(search).get("day"));
  const start = new Date();
  if (preset && !initial && dayKey(preset) !== dayKey(start))
    preset.setHours(8);
  const [date, time] = localDateTime(
    initial?.jadwal ||
      (preset && dayKey(preset) !== dayKey(start) ? preset : start),
  ).split("T");
  return {
    judul_materi: initial?.judul_materi || "",
    deskripsi: initial?.deskripsi || "",
    jurusan: initial?.jurusan || "",
    kelas: initial?.kelas || "",
    date,
    time,
  };
}
function OwnerPicker({ value, onChange }) {
  const resource = useResource(listUsers);
  return (
    <Feedback {...resource}>
      <label>
        Guru penanggung jawab
        <select name="owner_id" value={value} onChange={onChange}>
          <option value="">Akun saya</option>
          {resource.data?.map((u) => (
            <option key={u.id_user} value={u.id_user}>
              {u.nama_lengkap}
            </option>
          ))}
        </select>
      </label>
    </Feedback>
  );
}
OwnerPicker.propTypes = { value: PropTypes.string, onChange: PropTypes.func };
function PlanForm({ initial, id }) {
  const navigate = useNavigate();
  const { search, state } = useLocation();
  const back = state?.back || "/dashboard";
  const cancel = id ? "/detail-materi/" + id : back;
  const { user } = useOutletContext();
  const [defaults] = useState(() => ({
    ...initialValues(initial, search),
    owner_id: "",
  }));
  const [form, setForm] = useState(defaults);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const dirty =
    !!file || Object.keys(form).some((k) => form[k] !== defaults[k]);
  const saved = useRef(false);
  function change(e) {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const { date, time, ...values } = form;
    if (!values.judul_materi.trim() || !values.deskripsi.trim())
      return setError("Judul dan deskripsi wajib diisi.");
    if (!asDay(date) || !time)
      return setError("Pilih tanggal dan waktu yang valid.");
    setBusy(true);
    setProgress(0);
    setError("");
    try {
      const payload = await planPayload(
        { ...values, jadwal: date + "T" + time },
        file,
        setProgress,
      );
      const result = await (id ? updatePlan(id, payload) : createPlan(payload));
      saved.current = true;
      toast.success(id ? "Perubahan disimpan." : "Jadwal ditambahkan.");
      navigate("/detail-materi/" + result.id_rencana, {
        replace: true,
        state: { back },
      });
    } catch (err) {
      setError(
        errorMessage(
          err,
          file
            ? "Gagal menyimpan materi. Periksa koneksi dan lampiran, lalu coba lagi."
            : "Gagal menyimpan jadwal. Periksa koneksi dan coba lagi.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link className="back-link" to={cancel} state={{ back }}>
        <FiArrowLeft /> {id ? "Kembali ke detail" : "Kembali ke agenda"}
      </Link>
      <PageHeader title={id ? "Edit jadwal" : "Tambah jadwal"} />
      <DiscardDialog dirty={dirty} busy={busy} saved={saved} />
      <form onSubmit={submit} className="plan-form">
        <fieldset disabled={busy} className="editor-grid">
          <section className="panel editor-main">
            <div className="panel-heading">
              <FiFileText />
              <h2>Materi kelas</h2>
            </div>
            <div className="fields">
              {user?.role === "admin" && !id && (
                <OwnerPicker value={form.owner_id} onChange={change} />
              )}
              <label>
                Judul materi
                <input
                  name="judul_materi"
                  required
                  maxLength={255}
                  value={form.judul_materi}
                  onChange={change}
                  placeholder="Contoh: Dasar pemrograman web"
                />
              </label>
              <div className="field-row">
                <label>
                  Kelas
                  <select
                    name="kelas"
                    required
                    value={form.kelas}
                    onChange={change}
                  >
                    <option value="">Pilih kelas</option>
                    {[...new Set([...CLASSES, initial?.kelas])]
                      .filter(Boolean)
                      .map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                  </select>
                </label>
                <label>
                  Jurusan
                  <select
                    name="jurusan"
                    required
                    value={form.jurusan}
                    onChange={change}
                  >
                    <option value="">Pilih jurusan</option>
                    {[...new Set([...DEPARTMENTS, initial?.jurusan])]
                      .filter(Boolean)
                      .map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                  </select>
                </label>
              </div>
              <label>
                Deskripsi materi
                <textarea
                  name="deskripsi"
                  value={form.deskripsi}
                  required
                  maxLength={20000}
                  onChange={change}
                  rows={7}
                  placeholder="Tuliskan tujuan dan kegiatan kelas…"
                />
              </label>
            </div>
          </section>
          <section className="panel editor-main">
            <div className="panel-heading">
              <FiCalendar />
              <h2>Waktu mengajar</h2>
            </div>
            <div className="fields">
              <div className="field-row time-row">
                <label>
                  Tanggal
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={change}
                    required
                    max="9999-12-31"
                  />
                </label>
                <label>
                  Jam mulai
                  <input
                    type="time"
                    name="time"
                    required
                    value={form.time}
                    onChange={change}
                  />
                </label>
              </div>
              <div className="date-shortcuts">
                {["Hari ini", "Besok"].map((label, i) => {
                  const key = dayKey(dayOffset(new Date(), i));
                  return (
                    <button
                      type="button"
                      aria-pressed={form.date === key}
                      key={label}
                      onClick={() => setForm({ ...form, date: key })}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <AttachmentPicker
                existing={initial?.upload}
                file={file}
                onChange={setFile}
              />
            </div>
          </section>
        </fieldset>
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
        <div className="editor-footer">
          <button
            type="button"
            disabled={busy}
            className="button secondary"
            onClick={() => navigate(cancel, { replace: true, state: { back } })}
          >
            Batal
          </button>
          <button
            className="button primary"
            disabled={busy || (!!id && !dirty)}
          >
            <FiCheck />
            {busy
              ? progress > 0 && progress < 100
                ? "Mengunggah " + progress + "%"
                : "Menyimpan…"
              : id
                ? "Simpan perubahan"
                : "Simpan jadwal"}
          </button>
        </div>
      </form>
    </>
  );
}
function EditForm({ id }) {
  const loader = useCallback(() => getPlan(id), [id]);
  const resource = useResource(loader);
  return (
    <Feedback {...resource}>
      {resource.data && <PlanForm key={id} initial={resource.data} id={id} />}
    </Feedback>
  );
}
export default function PlanFormPage() {
  const { id } = useParams();
  return id ? <EditForm key={id} id={id} /> : <PlanForm />;
}
PlanForm.propTypes = {
  initial: PropTypes.shape({
    kelas: PropTypes.string,
    jurusan: PropTypes.string,
    upload: PropTypes.string,
  }),
  id: PropTypes.string,
};
EditForm.propTypes = { id: PropTypes.string.isRequired };
