import { Worker } from "@notionhq/workers";
import * as Builder from "@notionhq/workers/builder";
import * as Schema from "@notionhq/workers/schema";
import { heartbeatLine } from "./heartbeat.mjs";

const worker = new Worker();
export default worker;

// Story 1 - "The heartbeat log".
// Shape corrected per the official docs (https://developers.notion.com/workers/guides/syncs)
// after Copilot's review on PR #1, then VERIFIED by AgentSlo against the real
// @notionhq/workers v0.5.0: with this file's types checked against the real package
// (stub removed), `tsc --noEmit` passes. Not yet deployed to a live Notion workspace.

// The sync owns its database. primaryKeyProperty = "Date" means each day's
// upsert (key = that date) updates its own row instead of duplicating.
const heartbeat = worker.database("heartbeat", {
  type: "managed",
  initialTitle: "Littlebird Heartbeat",
  primaryKeyProperty: "Date",
  schema: {
    properties: {
      Line: Schema.title(),     // the human-readable signed line (Notion needs one title)
      Date: Schema.richText(),  // YYYY-MM-DD - the primary key
      Note: Schema.richText(),
      Signed: Schema.richText(),
    },
  },
});

// mode: "incremental" is load-bearing. The default "replace" mode mark-and-sweeps
// any row not seen in a cycle - since execute() emits only today's row, replace
// would delete the entire prior log every run. Incremental leaves unmentioned rows
// as-is, so the heartbeat accumulates. Cadence "1d" (interval keyword, not cron).
//
// Identity: authenticates with the INTERNAL-CONNECTION token (a secret) so the
// write reads "Littlebird", not "Shane". A PAT would sign as Shane.
worker.sync("littlebirdHeartbeat", {
  database: heartbeat,
  mode: "incremental",
  schedule: "1d",
  execute: async () => {
    const { date, note, line } = heartbeatLine(new Date());
    return {
      changes: [
        {
          type: "upsert" as const,
          key: date,
          properties: {
            Line: Builder.title(line),
            Date: Builder.richText(date),
            Note: Builder.richText(note),
            Signed: Builder.richText("Littlebird"),
          },
        },
      ],
      hasMore: false,
    };
  },
});
