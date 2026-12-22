import { useState, useEffect } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FiGrid,
  FiPlusSquare,
  FiClock,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiChevronRight,
} from "react-icons/fi";
import { motion } from "motion/react";
import Brand from "./Brand";
import { logout } from "../services/auth";
import { formatDay } from "../utils/dates";

const items = [
  { to: "/dashboard", label: "Ringkasan", icon: FiGrid },
  { to: "/add", label: "Tambah jadwal", icon: FiPlusSquare },
  { to: "/history", label: "Riwayat", icon: FiClock },
  { to: "/profile", label: "Profil", icon: FiUser },
];
function storedName() {
  try {
    return (
      JSON.parse(localStorage.getItem("eduvia-user"))?.nama_lengkap || "Pengguna"
    );
  } catch {
    return "Pengguna";
  }
}
export default function WorkspaceLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [name, setName] = useState(storedName);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    const update = () => setName(storedName());
    const expire = () => navigate("/", { replace: true });
    window.addEventListener("eduvia:profile", update);
    window.addEventListener("eduvia:expired", expire);
    return () => {
      window.removeEventListener("eduvia:profile", update);
      window.removeEventListener("eduvia:expired", expire);
    };
  }, [navigate]);
  async function signOut() {
    setBusy(true);
    try {
      await logout();
    } catch {
      /* Local logout is still possible offline. */
    }
    localStorage.removeItem("token");
    localStorage.removeItem("eduvia-user");
    navigate("/", { replace: true });
  }
  const activeLabel =
    items.find((item) => location.pathname === item.to)?.label ||
    (location.pathname.startsWith("/edit") ? "Edit jadwal" : "Detail materi");
  return (
    <div className="workspace">
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Tutup navigasi"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={"sidebar" + (mobileOpen ? " sidebar-open" : "")}>
        <Link to="/dashboard" aria-label="Eduvia, ringkasan">
          <Brand light />
        </Link>
        <nav aria-label="Navigasi utama">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                "nav-item" + (isActive ? " active" : "")
              }
              key={to}
              to={to}
            >
              <Icon />
              <span>{label}</span>
              <FiChevronRight className="nav-chevron" />
            </NavLink>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="account">
            <div className="avatar">{name.slice(0, 2).toUpperCase()}</div>
            <div>
              <strong>{name}</strong>
              <small>Akun Eduvia</small>
            </div>
          </div>
          <button className="nav-item logout" onClick={signOut} disabled={busy}>
            <FiLogOut />
            {busy ? "Keluar…" : "Keluar"}
          </button>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-toggle icon-button"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <FiX /> : <FiMenu />}
            </button>
            <span>Ruang kerja</span>
            <FiChevronRight />
            <strong>{activeLabel}</strong>
          </div>
          <div className="topbar-date">{formatDay(new Date())}</div>
          <Link to="/profile" className="top-avatar" aria-label="Buka profil">
            {name[0]?.toUpperCase()}
          </Link>
        </header>
        <motion.main
          key={location.pathname}
          className="page"
          initial={{ opacity: 0, y: 9 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
