import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { FiDownload, FiBell, FiCalendar } from "react-icons/fi";
import PageHeader from "../../components/PageHeader";
import { isInstalled, getInstallPrompt, promptInstall } from "./install";
import { preferenceKey } from "./reminders";
export default function AppPage() {
  const { user } = useOutletContext();
  const id = user?.id_user;
  const [, refresh] = useState(0);
  const [message, setMessage] = useState("");
  const enabled = id && localStorage.getItem(preferenceKey(id)) === "on";
  const permission =
    "Notification" in window ? Notification.permission : "unsupported";
  useEffect(() => {
    const update = () => refresh((v) => v + 1);
    window.addEventListener("eduvia:install", update);
    return () => window.removeEventListener("eduvia:install", update);
  }, []);
  async function install() {
    if (getInstallPrompt()) {
      try {
        await promptInstall();
        setMessage("");
      } catch {
        setMessage("Gunakan menu browser untuk memasang Eduvia.");
      }
    } else
      setMessage(
        "Android/desktop: buka menu browser lalu pilih Instal aplikasi atau Tambahkan ke layar utama. iPhone/iPad: buka Safari, tekan Bagikan, lalu Tambah ke Layar Utama.",
      );
    refresh((v) => v + 1);
  }
  async function toggle() {
    if (!id) return;
    localStorage.setItem(preferenceKey(id), enabled ? "off" : "on");
    if (!enabled && permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        /* in-app reminders still work */
      }
    }
    window.dispatchEvent(new Event("eduvia:reminders"));
    refresh((v) => v + 1);
  }
  return (
    <>
      <PageHeader
        title="Aplikasi & pengingat"
        description="Pasang Eduvia dan atur pengingat jadwal mengajar."
      />
      <div className="panel editor-main app-settings">
        <div className="app-setting">
          <div>
            <h2>
              <FiDownload /> Pasang Eduvia
            </h2>
            <p>
              {isInstalled()
                ? "Eduvia sedang berjalan sebagai aplikasi."
                : "Akses Eduvia dari layar utama HP atau desktop."}
            </p>
          </div>
          <button
            className="button primary"
            disabled={isInstalled()}
            onClick={install}
          >
            {isInstalled() ? "Terpasang" : "Pasang aplikasi"}
          </button>
        </div>
        {message && (
          <p className="muted" role="status">
            {message}
          </p>
        )}
      </div>
      <div className="panel editor-main app-settings">
        <div className="app-setting">
          <div>
            <h2>
              <FiBell /> Pengingat 15 menit
            </h2>
            <p>
              Pengingat aplikasi bekerja saat Eduvia aktif. Notifikasi sistem
              membutuhkan izin browser.
            </p>
          </div>
          <button
            className={"button " + (enabled ? "secondary" : "primary")}
            disabled={!id}
            aria-pressed={!!enabled}
            onClick={toggle}
          >
            {enabled ? "Nonaktifkan" : "Aktifkan pengingat"}
          </button>
        </div>
        <p className="muted" role="status">
          {permission === "denied"
            ? "Notifikasi sistem diblokir. Pengingat dalam Eduvia tetap tersedia. Ubah izin dari pengaturan browser."
            : permission === "granted"
              ? "Izin notifikasi sistem diberikan."
              : "Izin notifikasi sistem belum tersedia."}
        </p>
      </div>
      <div className="panel editor-main app-settings">
        <h2>
          <FiCalendar /> Pengingat saat aplikasi ditutup
        </h2>
        <p className="muted">
          Buka detail jadwal lalu pilih Tambah ke kalender. Impor file kalender
          ke aplikasi kalender perangkat. Pengingat 15 menit sebelum jadwal akan
          mengikuti pengaturan kalender. Jika jadwal berubah, perbarui acara
          kalender.
        </p>
      </div>
    </>
  );
}
