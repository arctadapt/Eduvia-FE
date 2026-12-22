import { test } from "node:test";
import assert from "node:assert/strict";
import { splitPlans, planStats, searchPlans } from "../src/utils/plans.js";
import { localDateTime } from "../src/utils/dates.js";
import { validateAttachment } from "../src/validations/plan.js";

const now = new Date(2026, 11, 22, 10);
const data = [
  {
    id_rencana: 1,
    judul_materi: "Hiragana",
    kelas: "Kelas X",
    jurusan: "PPLG",
    jadwal: new Date(2026, 11, 22, 11),
    is_assigned: true,
  },
  {
    id_rencana: 2,
    judul_materi: "Katakana",
    jadwal: new Date(2026, 11, 23, 9),
    is_assigned: false,
  },
  {
    id_rencana: 3,
    judul_materi: "Kanji",
    jadwal: new Date(2026, 11, 25, 9),
    is_assigned: null,
  },
  {
    id_rencana: 4,
    judul_materi: "Percakapan",
    jadwal: new Date(2026, 11, 21, 9),
    is_assigned: false,
  },
  {
    id_rencana: 5,
    judul_materi: "Deleted",
    jadwal: new Date(2026, 11, 22, 9),
    is_deleted: true,
    is_assigned: true,
  },
];
test("schedule groups preserve local-day boundaries and deleted records", () => {
  const groups = splitPlans(data, now);
  assert.deepEqual(
    groups.today.map((x) => x.id_rencana),
    [1],
  );
  assert.deepEqual(
    groups.tomorrow.map((x) => x.id_rencana),
    [2],
  );
  assert.deepEqual(
    groups.upcoming.map((x) => x.id_rencana),
    [3],
  );
  assert.deepEqual(
    groups.history.map((x) => x.id_rencana),
    [4],
  );
});
test("statistics and search", () => {
  assert.deepEqual(planStats(data), {
    total: 4,
    attended: 1,
    absent: 2,
    rate: 33,
  });
  assert.equal(searchPlans(data, " pPlG ")[0].id_rencana, 1);
  assert.equal(searchPlans(data, "not found").length, 0);
});
test("local datetime and file validation", () => {
  assert.equal(localDateTime(now), "2026-12-22T10:00");
  assert.equal(validateAttachment({ name: "material.pdf", size: 10 }), "");
  assert.ok(validateAttachment({ name: "malware.exe", size: 10 }));
  assert.ok(validateAttachment({ name: "large.pdf", size: 21 * 1024 * 1024 }));
});

import { asDay, dayKey, weekDates, scheduleFor } from "../src/utils/agenda.js";
test("week strip crosses a year boundary in local time", () => {
  const week = weekDates(new Date(2027, 0, 1));
  assert.equal(dayKey(week[0]), "2026-12-28");
  assert.equal(dayKey(week[6]), "2027-01-03");
  assert.equal(asDay("2027-02-31"), null);
  assert.equal(asDay("a"), null);
});
test("agenda separates future defaults from completed attendance", () => {
  const agenda = scheduleFor(data, {}, now);
  assert.equal(agenda.count, 3);
  assert.equal(agenda.todayCount, 1);
  assert.equal(agenda.weekCount, 3);
  assert.equal(agenda.next.id_rencana, 1);
  assert.equal(agenda.attended.absent, 1);
  assert.equal(agenda.attended.attended, 0);
  assert.equal(
    scheduleFor(data, { history: true, status: "false" }, now).count,
    1,
  );
  assert.equal(
    scheduleFor(
      data,
      { day: "2026-12-22", q: "HiRa", grade: "Kelas X", major: "PPLG" },
      now,
    ).count,
    1,
  );
  assert.equal(
    scheduleFor(data, { day: "2026-12-22", grade: "Kelas XI" }, now).count,
    0,
  );
});
