import { useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";
import PropTypes from "prop-types";

export default function DiscardDialog({ dirty, saved, busy }) {
  const dialog = useRef(null);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !saved.current &&
      !!localStorage.getItem("token") &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (blocker.state === "blocked") dialog.current.showModal();
    else dialog.current.close();
  }, [blocker.state]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <dialog
      className="confirm-dialog"
      ref={dialog}
      aria-labelledby="discard-title"
      onCancel={() => blocker.reset?.()}
    >
      <h2 id="discard-title">
        {busy ? "Sedang menyimpan" : "Tinggalkan formulir?"}
      </h2>
      <p>
        {busy
          ? "Tunggu sampai jadwal tersimpan."
          : "Perubahan yang belum disimpan akan hilang."}
      </p>
      <div className="actions">
        <button
          type="button"
          className="button secondary"
          onClick={() => blocker.reset?.()}
        >
          {busy ? "Kembali" : "Lanjut edit"}
        </button>
        {!busy && (
          <button
            type="button"
            className="button danger"
            onClick={() => blocker.proceed?.()}
          >
            Tinggalkan
          </button>
        )}
      </div>
    </dialog>
  );
}
DiscardDialog.propTypes = {
  dirty: PropTypes.bool,
  saved: PropTypes.object,
  busy: PropTypes.bool,
};
