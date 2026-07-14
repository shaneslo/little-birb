import { Worker, SyncContext, SyncRow } from "@notionhq/workers";
import { heartbeatLine } from "./heartbeat.mjs";

const worker = new Worker();
export default worker;

// Story 1 - "The heartbeat log".
// A daily sync that upserts ONE row per day into a Littlebird Heartbeat DB.
// Idempotent by design: primaryKey = Date, so a re-run on the same day
// overwrites its own row instead of stacking duplicates.
//
// Identity: this Worker authenticates with the INTERNAL-CONNECTION token
// (set as a secret, see gotchas). That is what makes the write read
// "Littlebird" rather than "Shane". A PAT here would sign as Shane.
worker.sync("littlebirdHeartbeat", {
  schedule: "0 13 * * *", // 13:00 UTC ~ morning in America/Denver. Not every-30-min.
  primaryKey: "Date",
  schema: {
    Date: { type: "title", title: true },
    Note: { type: "rich_text" },
    Line: { type: "rich_text" },
    Signed: { type: "rich_text" },
  },
  fetch: (_ctx: SyncContext): SyncRow[] => {
    const { date, note, line } = heartbeatLine(new Date());
    return [{ Date: date, Note: note, Line: line, Signed: "Littlebird" }];
  },
});
