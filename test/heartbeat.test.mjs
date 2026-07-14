import { heartbeatLine, dayIndex, stampDate, NOTES } from "../src/heartbeat.mjs";
import assert from "node:assert/strict";
let pass = 0, fail = 0;
const t = (name, fn) => { try { fn(); pass++; console.log("  \u2713", name); }
  catch (e) { fail++; console.log("  \u2717", name, "\n    ", e.message); } };

t("date stamp is fixed-TZ YYYY-MM-DD", () => {
  const s = stampDate(new Date("2026-07-15T04:00:00Z")); // 22:00 MDT on the 14th
  assert.equal(s, "2026-07-14");
});
t("dayIndex deterministic + in range", () => {
  assert.equal(dayIndex("2026-07-14"), dayIndex("2026-07-14"));
  const a = dayIndex("2026-07-14"); assert.ok(a >= 0 && a < NOTES.length);
});
t("consecutive days rotate the note", () => {
  assert.notEqual(dayIndex("2026-07-14"), dayIndex("2026-07-15"));
});
t("IDEMPOTENCY: same day -> identical line", () => {
  const now = new Date("2026-07-14T15:00:00Z");
  assert.equal(heartbeatLine(now).line, heartbeatLine(now).line);
});
t("line is signed, dated, hatchlinged", () => {
  const { line, date } = heartbeatLine(new Date("2026-07-14T15:00:00Z"));
  assert.ok(line.startsWith(date)); assert.ok(line.endsWith("Littlebird"));
  assert.ok(line.includes("\ud83d\udc23"));
});
t("stampDate returns strict YYYY-MM-DD via parts (Copilot PR#1)", () => {
  const s = stampDate(new Date("2026-01-05T12:00:00Z"));
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(s), `bad format: ${s}`);
});
t("IDEMPOTENCY (real): diff times, same Denver day -> same line (AgentSlo review)", () => {
  const morning = new Date("2026-07-14T15:00:00Z"); // 09:00 MDT
  const evening = new Date("2026-07-14T23:00:00Z"); // 17:00 MDT
  assert.equal(heartbeatLine(morning).line, heartbeatLine(evening).line);
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
