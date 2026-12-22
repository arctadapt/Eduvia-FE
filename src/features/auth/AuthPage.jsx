import PropTypes from "prop-types";
import { useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiUser } from "react-icons/fi";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import Brand from "../../components/Brand";
import PageLines from "../../components/PageLines";
import * as auth from "../../services/auth";
import { errorMessage } from "../../services/api";

function PasswordField({ confirm = false, register }) {
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const label = confirm ? "Ulangi kata sandi" : "Kata sandi";
  const id = confirm ? "confirmation" : "password";
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="input-icon">
        <FiLock aria-hidden="true" />
        <input
          id={id}
          name={id}
          type={shown ? "text" : "password"}
          autoComplete={register ? "new-password" : "current-password"}
          required
          minLength={register ? 8 : undefined}
          placeholder={
            confirm
              ? "Ketik ulang kata sandi"
              : register
                ? "Minimal 8 karakter"
                : "Masukkan kata sandi"
          }
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
          onBlur={() => setCaps(false)}
        />
        <button
          className="icon-button"
          type="button"
          aria-label={
            (shown ? "Sembunyikan " : "Tampilkan ") +
            (confirm ? "konfirmasi kata sandi" : "kata sandi")
          }
          onClick={() => setShown(!shown)}
        >
          {shown ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
      {caps && <small role="status">Caps Lock aktif</small>}
    </div>
  );
}
PasswordField.propTypes = { confirm: PropTypes.bool, register: PropTypes.bool };

export default function AuthPage({ register = false }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remembered = useRef(localStorage.getItem("eduvia-name") || "");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const name = data.get("nama_lengkap").trim();
    const password = data.get("password");
    if (!name) return setError("Isi nama pengguna terlebih dahulu.");
    if (register && password !== data.get("confirmation"))
      return setError("Kedua kata sandi belum sama.");
    if (new TextEncoder().encode(password).length > 72)
      return setError("Kata sandi terlalu panjang. Gunakan maksimal 72 byte.");
    setError("");
    setBusy(true);
    const credentials = { nama_lengkap: name, password };
    let created = false;
    try {
      if (register) {
        await auth.register(credentials);
        created = true;
      }
      const result = await auth.login(credentials);
      localStorage.setItem("token", result.token);
      localStorage.setItem("eduvia-user", JSON.stringify(result.data));
      if (data.has("remember")) localStorage.setItem("eduvia-name", name);
      else localStorage.removeItem("eduvia-name");
      if (created) toast.success("Akun berhasil dibuat.");
      navigate(state?.from || "/dashboard", { replace: true });
    } catch (err) {
      if (created) {
        toast.info("Akun berhasil dibuat. Silakan masuk.");
        navigate("/", {
          replace: true,
          state: { username: name, from: state?.from },
        });
      } else
        setError(
          errorMessage(err, "Koneksi gagal. Periksa jaringan dan coba lagi."),
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <Brand />
        <motion.div
          className="auth-intro"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55 }}
        >
          <h2>
            Rencana mengajar,
            <br />
            <em>lebih tertata.</em>
          </h2>
          <p>
            Kelola jadwal, materi, dan kehadiran kelas dalam satu ruang kerja.
          </p>
        </motion.div>
        <PageLines />
      </section>
      <section className="auth-body">
        <motion.div
          className="auth-form"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38 }}
        >
          <h1>{register ? "Buat akun" : "Selamat datang"}</h1>
          <p>
            {register
              ? "Gunakan nama ini untuk masuk ke Eduvia."
              : "Masuk ke akun Eduvia untuk melanjutkan."}
          </p>
          <form onSubmit={submit} onInput={() => error && setError("")}>
            <div className="auth-field">
              <label htmlFor="username">Nama pengguna</label>
              <div className="input-icon">
                <FiUser aria-hidden="true" />
                <input
                  id="username"
                  name="nama_lengkap"
                  autoComplete="username"
                  autoCapitalize="off"
                  spellCheck={false}
                  required
                  maxLength={255}
                  defaultValue={
                    register ? "" : state?.username || remembered.current
                  }
                  placeholder={
                    register ? "Pilih nama pengguna" : "Masukkan nama pengguna"
                  }
                />
              </div>
            </div>
            <PasswordField register={register} />
            {register ? (
              <PasswordField register confirm />
            ) : (
              <label className="remember">
                <input
                  type="checkbox"
                  name="remember"
                  defaultChecked={!!remembered.current}
                />
                Ingat nama pengguna
              </label>
            )}
            {error && (
              <p role="alert" className="inline-error">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="button primary auth-submit"
              disabled={busy}
            >
              {busy ? "Memproses…" : register ? "Daftar dan masuk" : "Masuk"}{" "}
              <FiArrowRight />
            </button>
          </form>
          <p className="auth-switch">
            {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link
              to={register ? "/" : "/register"}
              state={{ from: state?.from }}
            >
              {register ? "Masuk" : "Daftar sekarang"}
            </Link>
          </p>
        </motion.div>
      </section>
    </main>
  );
}
AuthPage.propTypes = { register: PropTypes.bool };
