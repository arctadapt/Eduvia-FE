export const monthKey = (value = new Date()) => {
  const date = new Date(value);
  return (
    date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0")
  );
};
export function reportStatus(plan, now = new Date()) {
  if (new Date(plan.jadwal) > now) return "Terjadwal";
  return plan.is_assigned === true
    ? "Dihadiri"
    : plan.is_assigned === false
      ? "Tidak dihadiri"
      : "Belum dicatat";
}
export function monthlyReport(plans, month, owner = "", now = new Date()) {
  const rows = plans
    .filter(
      (p) =>
        monthKey(p.jadwal) === month &&
        (!owner || String(p.owner_id ?? "unowned") === owner),
    )
    .sort((a, b) => new Date(a.jadwal) - new Date(b.jadwal));
  const counts = {
    total: rows.length,
    attended: 0,
    absent: 0,
    upcoming: 0,
    pending: 0,
  };
  const weeks = Array.from({ length: 5 }, (_, i) => ({
    label: i === 4 ? "29–31" : i * 7 + 1 + "–" + (i + 1) * 7,
    attended: 0,
    absent: 0,
    upcoming: 0,
    pending: 0,
  }));
  for (const row of rows) {
    const status = reportStatus(row, now);
    const key = {
      Dihadiri: "attended",
      "Tidak dihadiri": "absent",
      Terjadwal: "upcoming",
      "Belum dicatat": "pending",
    }[status];
    counts[key]++;
    weeks[Math.floor((new Date(row.jadwal).getDate() - 1) / 7)][key]++;
  }
  const recorded = counts.attended + counts.absent;
  return {
    rows,
    counts,
    weeks,
    percentage: recorded
      ? Math.round((counts.attended / recorded) * 100)
      : null,
  };
}
