const escape = (value) =>
  String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
const stamp = (value) =>
  new Date(value).toISOString().replace(/[-:]|\.\d{3}/g, "");
function fold(line) {
  const encoder = new TextEncoder();
  let result = "",
    size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      result += "\r\n ";
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
}
export function calendarText(plan, now = new Date()) {
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Eduvia//Jadwal Mengajar//ID",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:eduvia-" + plan.id_rencana + "@eduvia-fe.vercel.app",
      "DTSTAMP:" + stamp(now),
      "DTSTART:" + stamp(plan.jadwal),
      "SUMMARY:" + escape(plan.judul_materi),
      "LOCATION:" + escape(plan.kelas + " · " + plan.jurusan),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-PT15M",
      "DESCRIPTION:Pengingat jadwal mengajar Eduvia",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}
export function downloadCalendar(plan) {
  const url = URL.createObjectURL(
    new Blob([calendarText(plan)], { type: "text/calendar;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "eduvia-jadwal-" + plan.id_rencana + ".ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
