import { useEffect } from "react";
import { toast } from "react-toastify";
import { listReminders } from "../../services/plans";
export const preferenceKey = (id) => "eduvia-reminders:" + id;
export function useReminders(id, location) {
  useEffect(() => {
    if (!id) return;
    let active = true;
    let busy = false;
    async function check() {
      if (
        busy ||
        document.hidden ||
        localStorage.getItem(preferenceKey(id)) !== "on"
      )
        return;
      busy = true;
      try {
        const plans = await listReminders();
        if (!active) return;
        const now = Date.now(),
          key = "eduvia-reminded:" + id;
        let sent = {};
        try {
          sent = JSON.parse(localStorage.getItem(key) || "{}") || {};
        } catch {
          /* reset */
        }
        sent = Object.fromEntries(
          Object.entries(sent).filter(([, at]) => now - at < 86400000),
        );
        const due = plans.filter((p) => {
          const delta = +new Date(p.jadwal) - now;
          return (
            delta >= -60000 &&
            delta <= 15 * 60000 &&
            !sent[p.id_rencana + ":" + p.jadwal]
          );
        });
        if (!due.length) return;
        for (const p of due) sent[p.id_rencana + ":" + p.jadwal] = now;
        localStorage.setItem(key, JSON.stringify(sent));
        toast.info(
          due.length + " jadwal mengajar akan dimulai dalam 15 menit.",
        );
        if (
          "Notification" in window &&
          Notification.permission === "granted" &&
          "serviceWorker" in navigator
        ) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg && active)
            await reg.showNotification("Pengingat Eduvia", {
              body: "Jadwal mengajar akan segera dimulai. Buka agenda untuk detail.",
              icon: "/icon-192.png",
              tag: "eduvia-reminder",
              data: "/dashboard",
            });
        }
      } catch {
        /* next polling cycle retries unavailable network */
      } finally {
        busy = false;
      }
    }
    check();
    const interval = setInterval(check, 60000);
    window.addEventListener("focus", check);
    window.addEventListener("eduvia:reminders", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", check);
      window.removeEventListener("eduvia:reminders", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [id, location]);
}
