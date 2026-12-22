import { activePlans, planStats, searchPlans } from "./plans.js";
import { localDateTime, dayOffset, startOfDay } from "./dates.js";

export const dayKey = (value) => localDateTime(value).slice(0, 10);
export function asDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const parsed = new Date(value + "T00:00");
  return Number.isFinite(+parsed) && dayKey(parsed) === value ? parsed : null;
}
export function weekDates(value) {
  const monday = dayOffset(value, -((value.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => dayOffset(monday, i));
}
export function groupByDay(plans) {
  const groups = new Map();
  for (const plan of plans) {
    const key = dayKey(plan.jadwal);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(plan);
  }
  return [...groups];
}
export function scheduleFor(plans, filters = {}, now = new Date()) {
  const today = startOfDay(now);
  const date = asDay(filters.day);
  const sorted = activePlans(plans).sort(
    (a, b) => +new Date(a.jadwal) - new Date(b.jadwal),
  );
  const scoped = sorted.filter((plan) => {
    if (filters.history) return new Date(plan.jadwal) < today;
    if (date) return dayKey(plan.jadwal) === filters.day;
    return new Date(plan.jadwal) >= today;
  });
  const matches = searchPlans(scoped, filters.q || "").filter(
    (plan) =>
      (!filters.grade || plan.kelas === filters.grade) &&
      (!filters.major || plan.jurusan === filters.major) &&
      (!filters.status || String(plan.is_assigned) === filters.status),
  );
  if (filters.history) matches.reverse();
  return {
    groups: groupByDay(matches),
    count: matches.length,
    attended: planStats(sorted.filter((p) => new Date(p.jadwal) <= now)),
    next: sorted.find((p) => new Date(p.jadwal) > now),
    todayCount: sorted.filter((p) => dayKey(p.jadwal) === dayKey(today)).length,
    weekCount: sorted.filter(
      (p) =>
        new Date(p.jadwal) >= today && new Date(p.jadwal) < dayOffset(today, 7),
    ).length,
  };
}
