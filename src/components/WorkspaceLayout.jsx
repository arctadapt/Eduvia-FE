import { useState, useEffect, useRef } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FiCalendar,
  FiPlus,
  FiClock,
  FiUser,
  FiLogOut,
  FiChevronDown,
  FiBarChart2,
  FiUsers,
  FiSmartphone,
} from "react-icons/fi";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import { profile } from "../services/auth";
import { useReminders } from "../features/app/reminders";
import Brand from "./Brand";
import { asDay, dayKey } from "../utils/agenda";
import { startOfDay } from "../utils/dates";
import { initials, storedName } from "../utils/account";

const items = [
  { to: "/dashboard", label: "Agenda", icon: FiCalendar },
  { to: "/add", label: "Tambah", icon: FiPlus, mobile: true },
  { to: "/history", label: "Riwayat", icon: FiClock },
  { to: "/profile", label: "Profil", icon: FiUser, mobile: true },
];
export default function WorkspaceLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [name, setName] = useState(storedName);
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  useReminders(user?.id_user, location.pathname);
  useEffect(() => {
    let active = true;
    profile()
      .then((data) => {
        if (active) {
          setUser(data);
          setName(data.nama_lengkap);
          localStorage.setItem("eduvia-user", JSON.stringify(data));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setUserLoading(false);
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);
  const selected =
    location.pathname === "/dashboard"
      ? asDay(new URLSearchParams(location.search).get("day"))
      : null;
  const addPath =
    selected && selected >= startOfDay()
      ? "/add?day=" + dayKey(selected)
      : "/add";
  const menu = useRef(null);
  const main = useRef(null);
  useEffect(() => {
    const panel = menu.current;
    const close = (e) => {
      if (!panel.contains(e.target)) panel.open = false;
    };
    const escape = (e) => {
      if (e.key === "Escape" && panel.open) {
        panel.open = false;
        panel.querySelector("summary").focus();
      }
    };
    const update = () => {
      setName(storedName());
      try {
        setUser(JSON.parse(localStorage.getItem("eduvia-user")));
      } catch {
        /* ignore invalid storage */
      }
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    window.addEventListener("eduvia:profile", update);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      window.removeEventListener("eduvia:profile", update);
    };
  }, []);
  useEffect(() => {
    menu.current.open = false;
    window.scrollTo(0, 0);
    main.current.focus({ preventScroll: true });
  }, [location.pathname]);
  useEffect(() => {
    const expired = () => {
      toast.info("Sesi berakhir. Silakan masuk kembali.");
      navigate("/", {
        replace: true,
        state: { from: location.pathname + location.search },
      });
    };
    window.addEventListener("eduvia:expired", expired);
    return () => window.removeEventListener("eduvia:expired", expired);
  }, [navigate, location.pathname, location.search]);
  const signOut = () => navigate("/logout", { replace: true });
  return (
    <div className="workspace">
      <a href="#content" className="skip">
        Lewati navigasi
      </a>
      <header className="topbar">
        <div className="shell topbar-inner">
          <Link to="/dashboard" aria-label="Beranda Eduvia">
            <Brand />
          </Link>
          <nav className="workspace-nav" aria-label="Navigasi utama">
            {[
              ...items,
              {
                to: "/reports",
                label: "Laporan",
                icon: FiBarChart2,
                desktop: true,
              },
            ].map(({ to, label, icon: Icon, mobile, desktop }) => (
              <NavLink
                key={to}
                to={to === "/add" ? addPath : to}
                state={
                  to === "/add" && location.pathname === "/dashboard"
                    ? { back: location.pathname + location.search }
                    : undefined
                }
                className={({ isActive }) =>
                  "nav-item" +
                  (mobile ? " mobile-only" : "") +
                  (desktop ? " desktop-only" : "") +
                  (isActive ? " active" : "")
                }
              >
                <Icon />
                {label}
              </NavLink>
            ))}
          </nav>
          <details className="account-menu" ref={menu}>
            <summary aria-label="Menu akun">
              <span className="avatar">{initials(name)}</span>
              <span className="account-name">{name}</span>
              <FiChevronDown />
            </summary>
            <div className="popover">
              <Link to="/profile">
                <FiUser />
                Profil saya
              </Link>
              <Link to="/reports" className="mobile-report-link">
                <FiBarChart2 /> Laporan
              </Link>
              {user?.role === "admin" && (
                <Link to="/admin">
                  <FiUsers /> Kelola pengguna
                </Link>
              )}
              <Link to="/app-settings">
                <FiSmartphone /> Aplikasi & pengingat
              </Link>
              <button onClick={signOut}>
                <FiLogOut />
                Keluar
              </button>
            </div>
          </details>
        </div>
      </header>
      <motion.main
        ref={main}
        tabIndex={-1}
        id="content"
        className="shell page"
        key={location.pathname}
        initial={{ opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.21 }}
      >
        <Outlet context={{ name, signOut, user, userLoading }} />
      </motion.main>
    </div>
  );
}
