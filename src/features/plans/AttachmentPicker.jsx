import PropTypes from "prop-types";
import { useState } from "react";
import { FiFileText, FiUploadCloud, FiX } from "react-icons/fi";
import { FILE_ACCEPT, validateAttachment } from "../../validations/plan";
import { displayFileName } from "../../services/plans";
export default function AttachmentPicker({ file, onChange, existing }) {
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  function select(files) {
    if (!files.length) return;
    const error =
      files.length > 1 ? "Pilih satu file saja." : validateAttachment(files[0]);
    setError(error);
    if (!error) onChange(files[0]);
  }
  return (
    <div className="attachment-picker">
      <div className="label-row">
        <strong>Lampiran</strong>
        <small>Opsional · Maks. 20 MB</small>
      </div>
      {(file || existing) && (
        <div className="attachment-selected">
          <FiFileText />
          <span>{file ? file.name : displayFileName(existing)}</span>
          {file && (
            <button
              type="button"
              aria-label="Batalkan pilihan file"
              className="icon-button"
              onClick={() => {
                onChange(null);
                setError("");
              }}
            >
              <FiX />
            </button>
          )}
        </div>
      )}
      <label
        className={"upload-zone" + (dragging ? " dragging" : "")}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          select(e.dataTransfer.files);
        }}
      >
        <input
          type="file"
          accept={FILE_ACCEPT}
          onChange={(e) => {
            select(e.target.files);
            e.target.value = "";
          }}
        />
        <FiUploadCloud />
        <span>
          {file || existing ? "Ganti file" : "Pilih atau tarik file ke sini"}
        </span>
        <small>PDF, Office, gambar, teks, atau ZIP</small>
      </label>
      {error && (
        <p className="inline-error" role="alert">
          {error}{" "}
          {file || existing
            ? "Lampiran sebelumnya tetap dipakai."
            : "File tidak dilampirkan."}
        </p>
      )}
    </div>
  );
}
AttachmentPicker.propTypes = {
  file: PropTypes.object,
  onChange: PropTypes.func.isRequired,
  existing: PropTypes.string,
};
