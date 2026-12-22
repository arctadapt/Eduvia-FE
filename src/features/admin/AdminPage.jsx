import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { FiUsers, FiCalendar, FiSearch, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import PageHeader from "../../components/PageHeader";
import { Feedback } from "../../components/Feedback";
import { useResource } from "../../hooks/useResource";
import { listUsers } from "../../services/auth";
import { listPlans, transferPlan } from "../../services/plans";
import { errorMessage } from "../../services/api";
import { formatShortDate } from "../../utils/dates";
const load = async () => {
  const [users, plans] = await Promise.all([listUsers(), listPlans()]);
  return { users, plans };
};
function AdminWorkspace() {
  const resource = useResource(load);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState({});
  const [busy, setBusy] = useState(null);
  const { users = [], plans = [] } = resource.data || {};
  const filtered = plans.filter((p) =>
    [p.judul_materi, p.owner_name, p.kelas]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  async function save(id) {
    setBusy(id);
    try {
      await transferPlan(id, selected[id]);
      toast.success("Pemilik jadwal diperbarui.");
      setSelected({});
      resource.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <PageHeader
        title="Kelola pengguna"
        description="Lihat akun dan kelola kepemilikan jadwal pembelajaran."
      />
      <Feedback {...resource}>
        <div className="report-stats admin-stats">
          {[
            [FiUsers, "Guru", users.filter((u) => u.role === "guru").length],
            [FiCalendar, "Jadwal aktif", plans.length],
            [
              FiCalendar,
              "Tanpa pemilik",
              plans.filter((p) => !p.owner_id).length,
            ],
          ].map(([Icon, l, v]) => (
            <div className="panel report-stat" key={l}>
              <span>
                <Icon /> {l}
              </span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
        <section className="panel report-table-panel">
          <div className="panel-heading">
            <h2>Akun terdaftar</h2>
          </div>
          <div className="table-scroll">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Peran</th>
                  <th>Jadwal aktif</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id_user}>
                    <td data-label="Nama">{u.nama_lengkap}</td>
                    <td data-label="Peran">
                      {u.role === "admin" ? "Admin" : "Guru"}
                    </td>
                    <td data-label="Jadwal aktif">
                      {plans.filter((p) => p.owner_id === u.id_user).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel report-table-panel">
          <div className="panel-heading">
            <h2>Kepemilikan jadwal</h2>
            <div className="input-icon">
              <FiSearch />
              <input
                type="search"
                aria-label="Cari jadwal"
                placeholder="Cari jadwal atau guru"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          {filtered.length ? (
            <div className="admin-plans">
              {filtered.map((p) => (
                <div className="admin-plan" key={p.id_rencana}>
                  <div>
                    <Link
                      className="text-link"
                      to={"/detail-materi/" + p.id_rencana}
                    >
                      {p.judul_materi} <FiArrowRight />
                    </Link>
                    <p className="muted">
                      {formatShortDate(p.jadwal)} · {p.kelas} ·{" "}
                      {p.owner_name || "Belum ditetapkan"}
                    </p>
                  </div>
                  <label>
                    <span>Pindahkan ke</span>
                    <select
                      value={selected[p.id_rencana] || ""}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          [p.id_rencana]: e.target.value,
                        })
                      }
                    >
                      <option value="">Pilih pengguna</option>
                      {users
                        .filter((u) => u.id_user !== p.owner_id)
                        .map((u) => (
                          <option value={u.id_user} key={u.id_user}>
                            {u.nama_lengkap}
                          </option>
                        ))}
                    </select>
                  </label>
                  <button
                    className="button secondary"
                    disabled={busy !== null || !selected[p.id_rencana]}
                    onClick={() => save(p.id_rencana)}
                  >
                    {busy === p.id_rencana ? "Menyimpan…" : "Simpan"}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="report-empty muted">Tidak ada jadwal yang cocok.</p>
          )}
        </section>
      </Feedback>
    </>
  );
}
export default function AdminPage() {
  const { user, userLoading } = useOutletContext();
  if (userLoading)
    return (
      <div className="skeleton" role="status" aria-label="Memuat hak akses" />
    );
  if (user?.role !== "admin")
    return (
      <div className="panel empty">
        <h2>Akses terbatas</h2>
        <p>Halaman ini khusus administrator.</p>
        <Link to="/dashboard" className="button primary">
          Kembali ke agenda
        </Link>
      </div>
    );
  return <AdminWorkspace />;
}
