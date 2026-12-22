import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiFileText,
  FiUploadCloud,
  FiX,
  FiCheck,
} from "react-icons/fi";
import { toast } from "react-toastify";
import PageHeader from "../../components/PageHeader";
import { Feedback } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import {
  createPlan,
  getPlan,
  updatePlan,
  displayFileName,
} from "../../services/plans";
import { errorMessage } from "../../services/api";
import { planPayload } from "../../services/attachments";
import { localDateTime } from "../../utils/dates";
import {
  DEPARTMENTS,
  CLASSES,
  FILE_ACCEPT,
  validateAttachment,
} from "../../validations/plan";

function PlanForm({ initial, id }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    judul_materi: initial?.judul_materi || "",
    deskripsi: initial?.deskripsi || "",
    jurusan: initial?.jurusan || "",
    kelas: initial?.kelas || "",
    jadwal: localDateTime(initial?.jadwal || new Date()),
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const change = (e) =>
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  function selectFile(candidate) {
    const message = validateAttachment(candidate);
    setError(message);
    if (!message) setFile(candidate || null);
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!form.judul_materi.trim() || !form.deskripsi.trim())
      return setError("Judul dan deskripsi wajib diisi.");
    setBusy(true);
    try {
      const data = await planPayload(form, file);
      const result = await (id ? updatePlan(id, data) : createPlan(data));
      toast.success(
        id ? "Perubahan berhasil disimpan." : "Rencana berhasil dibuat.",
      );
      navigate("/detail-materi/" + result.id_rencana);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="editor-grid" onSubmit={submit}>
      <div className="panel editor-main">
        <div className="panel-heading">
          <span className="plan-icon">
            <FiFileText />
          </span>
          <div>
            <h2>Informasi materi</h2>
            <p>Lengkapi detail rencana pembelajaran.</p>
          </div>
        </div>
        <div className="fields">
          <label>
            Judul materi
            <input
              name="judul_materi"
              placeholder="Contoh: Hiragana dan Katakana"
              value={form.judul_materi}
              onChange={change}
              maxLength={255}
              required
            />
          </label>
          <div className="field-row">
            <label>
              Jurusan
              <select
                name="jurusan"
                required
                value={form.jurusan}
                onChange={change}
              >
                <option value="">Pilih jurusan</option>
                {[
                  ...new Set([
                    ...DEPARTMENTS,
                    ...(initial?.jurusan ? [initial.jurusan] : []),
                  ]),
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Kelas
              <select
                name="kelas"
                required
                value={form.kelas}
                onChange={change}
              >
                <option value="">Pilih kelas</option>
                {[
                  ...new Set([
                    ...CLASSES,
                    ...(initial?.kelas ? [initial.kelas] : []),
                  ]),
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Deskripsi materi
            <textarea
              name="deskripsi"
              placeholder="Tuliskan tujuan dan isi materi pembelajaran…"
              value={form.deskripsi}
              onChange={change}
              rows={7}
              maxLength={20000}
              required
            />
          </label>
        </div>
      </div>
      <div className="editor-aside">
        <div className="panel editor-main">
          <div className="panel-heading">
            <span className="plan-icon">
              <FiCalendar />
            </span>
            <div>
              <h2>Jadwal</h2>
              <p>Atur waktu pembelajaran.</p>
            </div>
          </div>
          <div className="fields">
            <label>
              Tanggal dan waktu
              <input
                type="datetime-local"
                name="jadwal"
                required
                value={form.jadwal}
                onChange={change}
              />
            </label>
          </div>
        </div>
        <div className="panel editor-main">
          <div className="panel-heading">
            <span className="plan-icon">
              <FiUploadCloud />
            </span>
            <div>
              <h2>Lampiran</h2>
              <p>Opsional · maksimal 20 MB</p>
            </div>
          </div>
          <div className="fields">
            <label
              className={"upload-zone " + (dragging ? "dragging" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                selectFile(e.dataTransfer.files[0]);
              }}
            >
              <input
                type="file"
                accept={FILE_ACCEPT}
                onChange={(e) => selectFile(e.target.files[0])}
              />
              <FiUploadCloud />
              <strong>
                {file ? "Ganti lampiran" : "Pilih atau jatuhkan file"}
              </strong>
              <small>PDF, dokumen Office, gambar, ZIP</small>
            </label>
            {(file || initial?.upload) && (
              <div className="attachment-selected">
                <FiCheck />
                <span>{file?.name || displayFileName(initial.upload)}</span>
                {file && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setFile(null)}
                    aria-label="Hapus pilihan file"
                  >
                    <FiX />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="editor-footer">
        {error && (
          <p role="alert" className="inline-error">
            {error}
          </p>
        )}
        <Link
          to={id ? "/detail-materi/" + id : "/dashboard"}
          className="button secondary"
        >
          Batal
        </Link>
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? "Menyimpan…" : id ? "Simpan perubahan" : "Simpan jadwal"}
          <FiArrowRight />
        </button>
      </div>
    </form>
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
  return (
    <>
      <Link
        className="back-link"
        to={id ? "/detail-materi/" + id : "/dashboard"}
      >
        <FiArrowLeft /> Kembali
      </Link>
      <PageHeader
        title={id ? "Edit jadwal" : "Tambah jadwal"}
        description={
          id
            ? "Perbarui informasi materi dan jadwal."
            : "Susun rencana pembelajaran baru."
        }
      />
      {id ? <EditForm id={id} /> : <PlanForm />}
    </>
  );
}

PlanForm.propTypes = {
  initial: PropTypes.shape({
    judul_materi: PropTypes.string,
    deskripsi: PropTypes.string,
    jurusan: PropTypes.string,
    kelas: PropTypes.string,
    jadwal: PropTypes.string,
    upload: PropTypes.string,
  }),
  id: PropTypes.string,
};
EditForm.propTypes = { id: PropTypes.string.isRequired };
