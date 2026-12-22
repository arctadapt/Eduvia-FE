import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiBookOpen,
  FiCalendar,
  FiCheck,
  FiEye,
  FiEyeOff,
  FiLock,
  FiUser,
} from "react-icons/fi";
import { motion } from "motion/react";
import Brand from "../../components/Brand";
import * as auth from "../../services/auth";
import { errorMessage } from "../../services/api";

function AuthVisual() {
  return (
    <div className="auth-visual">
      <div className="auth-orbit orbit-one" />
      <div className="auth-orbit orbit-two" />
      <div className="auth-visual-content">
        <Brand light />
        <motion.div
          className="auth-intro"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <h2>
            Rencanakan kelas.
            <br /> <em>Ajarkan lebih baik.</em>
          </h2>
          <p>
            Kelola materi, jadwal, dan catatan kehadiran dalam satu ruang kerja
            yang terorganisir.
          </p>
        </motion.div>
        <motion.div
          className="auth-preview"
          initial={{ opacity: 0, y: 36, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="preview-header">
            <div>
              <FiCalendar />
              <strong>Jadwal pembelajaran</strong>
            </div>
            <span>Contoh tampilan</span>
          </div>
          <div className="preview-lesson">
            <div className="preview-date">
              <strong>08</strong>
              <small>Sen</small>
            </div>
            <div>
              <strong>Hiragana &amp; Katakana</strong>
              <small>Kelas X · PPLG</small>
            </div>
            <span className="preview-check">
              <FiCheck />
            </span>
          </div>
          <div className="preview-lesson">
            <div className="preview-date light">
              <strong>09</strong>
              <small>Sel</small>
            </div>
            <div>
              <strong>Percakapan sehari-hari</strong>
              <small>Kelas XI · TKJ</small>
            </div>
            <FiBookOpen className="preview-book" />
          </div>
          <div className="preview-bottom">
            <div>
              <span /> Materi siap digunakan
            </div>
            <FiArrowRight />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
export default function AuthPage({ register = false }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nama_lengkap: "", password: "" });
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (register) {
        await auth.register(form);
        toast.success("Akun berhasil dibuat. Silakan masuk.");
        navigate("/", { replace: true, state: { registered: true } });
      } else {
        const result = await auth.login(form);
        localStorage.setItem("token", result.token);
        localStorage.setItem("eduvia-user", JSON.stringify(result.data));
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-layout">
      <AuthVisual />
      <div className="auth-body">
        <div className="auth-mobile-brand">
          <Brand />
        </div>
        <motion.div
          className="auth-form"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1>{register ? "Buat akun baru" : "Selamat datang kembali."}</h1>
          <p className="muted">
            {register
              ? "Daftar untuk mulai mengelola rencana pembelajaran."
              : "Masuk untuk melanjutkan ke ruang kerja pembelajaran Anda."}
          </p>
          <form onSubmit={submit}>
            {error && (
              <p className="inline-error" role="alert">
                {error}
              </p>
            )}
            <label htmlFor="username">Nama pengguna</label>
            <div className="input-icon">
              <FiUser />
              <input
                id="username"
                name="nama_lengkap"
                autoComplete="username"
                placeholder="Masukkan nama pengguna"
                required
                maxLength={255}
                value={form.nama_lengkap}
                onChange={(e) =>
                  setForm({ ...form, nama_lengkap: e.target.value })
                }
              />
            </div>
            <label htmlFor="password">Password</label>
            <div className="input-icon password-input">
              <FiLock />
              <input
                id="password"
                name="password"
                type={shown ? "text" : "password"}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder="Masukkan password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                aria-label={
                  shown ? "Sembunyikan password" : "Tampilkan password"
                }
                onClick={() => setShown((v) => !v)}
              >
                {shown ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            <button type="submit" className="button primary auth-submit" disabled={busy}>
              {busy
                ? "Memproses…"
                : register
                  ? "Daftar sekarang"
                  : "Masuk ke Eduvia"}
              <FiArrowRight />
            </button>
          </form>
          <div className="auth-switch">
            {register ? "Sudah memiliki akun?" : "Belum memiliki akun?"}{" "}
            <Link to={register ? "/" : "/register"}>
              {register ? "Masuk" : "Daftar akun"}
            </Link>
          </div>
        </motion.div>
        <footer className="auth-footer">
          Eduvia · Rencana Pelaksanaan Pembelajaran Online
        </footer>
      </div>
    </div>
  );
}

AuthPage.propTypes = { register: PropTypes.bool };
