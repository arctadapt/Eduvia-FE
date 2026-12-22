import test from "node:test";
import assert from "node:assert/strict";
import { monthlyReport, monthKey } from "../src/utils/reports.js";
import { calendarText } from "../src/utils/calendar.js";
test("report scopes month and owner; future attendance is excluded", () => {
  const now = new Date("2026-12-15T12:00:00");
  const month = monthKey(now);
  const plans = [
    { jadwal: "2026-12-01T08:00:00", is_assigned: true, owner_id: 1 },
    { jadwal: "2026-12-08T08:00:00", is_assigned: false, owner_id: 1 },
    { jadwal: "2026-12-10T08:00:00", is_assigned: null, owner_id: 1 },
    { jadwal: "2026-12-28T08:00:00", is_assigned: true, owner_id: 1 },
    { jadwal: "2026-11-01T08:00:00", is_assigned: true, owner_id: 1 },
    { jadwal: "2026-12-01T08:00:00", is_assigned: true, owner_id: 2 },
  ];
  const report = monthlyReport(plans, month, "1", now);
  assert.deepEqual(report.counts, {
    total: 4,
    attended: 1,
    absent: 1,
    upcoming: 1,
    pending: 1,
  });
  assert.equal(report.percentage, 50);
  assert.equal(monthlyReport([], month, "", now).percentage, null);
});
test("calendar exports UTC event and alarm; escapes untrusted text", () => {
  const ics = calendarText(
    {
      id_rencana: 5,
      jadwal: "2026-12-22T08:00:00+07:00",
      judul_materi: "Kelas; A\nBEGIN:VEVENT",
      kelas: "X",
      jurusan: "PPLG",
    },
    new Date("2026-12-20T00:00:00Z"),
  );
  assert.match(ics, /DTSTART:20261222T010000Z/);
  assert.match(ics, /TRIGGER:-PT15M/);
  assert.equal(
    ics.split("\r\n").filter((line) => line === "BEGIN:VEVENT").length,
    1,
  );
});
