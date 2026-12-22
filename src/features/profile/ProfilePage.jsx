import { useOutletContext } from "react-router-dom";
import { initials } from "../../utils/account";
import PageLines from "../../components/PageLines";
import { useEffect, useState } from "react";
import { FiEdit2, FiUser, FiCheck, FiLogOut } from "react-icons/fi";
import { toast } from "react-toastify";
import PageHeader from "../../components/PageHeader";
import { Feedback } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import { profile, updateProfile } from "../../services/auth";
import { errorMessage } from "../../services/api";
export default function ProfilePage() {
  const { signOut } = useOutletContext();
  const resource = useResource(profile);
  const user = resource.data;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (user) {
      localStorage.setItem("eduvia-user", JSON.stringify(user));
      window.dispatchEvent(new Event("eduvia:profile"));
    }
  }, [user]);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      resource.setData(await updateProfile({ nama_lengkap: name }));
      setEditing(false);
      toast.success("Profil diperbarui.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader title="Profil saya" />
      <Feedback {...resource}>
        {user && (
          <div className="profile-grid">
            <div className="panel profile-card">
              <div className="profile-cover">
                <PageLines />
              </div>
              <div className="profile-avatar">
                {initials(user.nama_lengkap)}
              </div>
              <h2>{user.nama_lengkap}</h2>
              <button className="button secondary" onClick={signOut}>
                <FiLogOut />
                Keluar
              </button>
            </div>
            <div className="panel editor-main">
              <div className="panel-heading">
                <span className="plan-icon">
                  <FiUser />
                </span>
                <div>
                  <h2>Informasi akun</h2>
                  <p>Gunakan nama pengguna terbaru saat masuk kembali.</p>
                </div>
                {!editing && (
                  <button
                    className="button secondary"
                    onClick={() => {
                      setName(user.nama_lengkap);
                      setEditing(true);
                    }}
                  >
                    <FiEdit2 /> Edit
                  </button>
                )}
              </div>
              {editing ? (
                <form className="fields" onSubmit={save}>
                  <label>
                    Nama pengguna
                    <input
                      required
                      maxLength={255}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  {error && (
                    <p className="inline-error" role="alert">
                      {error}
                    </p>
                  )}
                  <div className="actions">
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => {
                        setEditing(false);
                        setError("");
                      }}
                    >
                      Batal
                    </button>
                    <button
                      className="button primary"
                      disabled={
                        busy ||
                        !name.trim() ||
                        name.trim() === user.nama_lengkap
                      }
                    >
                      <FiCheck /> {busy ? "Menyimpan…" : "Simpan"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="fields">
                  <div className="profile-field">
                    <small>Nama pengguna</small>
                    <strong>{user.nama_lengkap}</strong>
                  </div>
                  <div className="profile-field">
                    <small>
                      ID akun · {user.role === "admin" ? "Admin" : "Guru"}
                    </small>
                    <strong>#{user.id_user}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Feedback>
    </>
  );
}
