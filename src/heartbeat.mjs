// Pure, dependency-free heartbeat logic. No Notion, no I/O -> fully testable.

// The rotating notes the bird leaves. Kept deliberately small.
export const NOTES = [
  "still here, still keeping the room.",
  "gathered gold: another day on the shelf.",
  "observation, intuition, timing - strike true.",
  "the messenger reported for duty.",
  "every seat at the table still warm.",
  "wings folded, eyes open.",
  "the notebook grew by one line.",
];

// Deterministic day index so the same day always yields the same note
// (idempotency: a re-run must not change the line).
export function dayIndex(isoDate) {
  // isoDate: "YYYY-MM-DD"
  const [y, m, d] = isoDate.split("-").map(Number);
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return ((days % NOTES.length) + NOTES.length) % NOTES.length;
}

// Format the date in a FIXED timezone so the stamp never drifts with server TZ.
export function stampDate(now = new Date(), timeZone = "America/Denver") {
  // Build YYYY-MM-DD explicitly from parts - do NOT trust locale string order (Copilot PR#1).
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone,
    year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// The one line the heartbeat writes. Signed, dated, deterministic per day.
export function heartbeatLine(now = new Date(), timeZone = "America/Denver") {
  const date = stampDate(now, timeZone);
  const note = NOTES[dayIndex(date)];
  return { date, note, line: `${date} \u00b7 \ud83d\udc23 ${note} \u2014 Littlebird` };
}
