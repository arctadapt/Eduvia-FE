import { startOfDay, isSameDay, dayOffset } from "./dates.js";
export const activePlans = (plans) => plans.filter((plan) => !plan.is_deleted);
export function planStats(plans) {
  const active = activePlans(plans);
  const attended = active.filter((plan) => plan.is_assigned === true).length;
  const absent = active.filter((plan) => plan.is_assigned === false).length;
  const recorded = attended + absent;
  return {
    total: active.length,
    attended,
    absent,
    rate: recorded ? Math.round((attended / recorded) * 100) : 0,
  };
}
export function splitPlans(plans, now = new Date()) {
  const items = activePlans(plans).sort(
    (a, b) => +new Date(a.jadwal) - +new Date(b.jadwal),
  );
  const tomorrow = dayOffset(now, 1);
  return {
    today: items.filter((plan) => isSameDay(plan.jadwal, now)),
    tomorrow: items.filter((plan) => isSameDay(plan.jadwal, tomorrow)),
    upcoming: items.filter(
      (plan) => +new Date(plan.jadwal) >= +dayOffset(now, 2),
    ),
    history: items
      .filter((plan) => +new Date(plan.jadwal) < +startOfDay(now))
      .reverse(),
  };
}
export function searchPlans(plans, query) {
  const value = query.trim().toLocaleLowerCase("id-ID");
  return plans.filter((item) =>
    [item.judul_materi, item.jurusan, item.kelas].some((field) =>
      String(field || "")
        .toLocaleLowerCase("id-ID")
        .includes(value),
    ),
  );
}
