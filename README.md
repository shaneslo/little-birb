# little-birb 🐣

A [Notion Worker](https://developers.notion.com/workers) that writes to Notion in **Littlebird's own name**.

This is **Story 1 - "The heartbeat log"** of the *little-birb Worker x Custom Agent* plan: the smallest honest rail that proves a Worker can host + write signed as Littlebird (via an internal-connection token) rather than as the OAuth user.

## What it does

A daily `sync` (`littlebirdHeartbeat`) that upserts **one row per day** into a managed "Littlebird Heartbeat" database - a dated, signed line. Keyed by `Date` so a re-run updates its own row instead of duplicating, and run in **incremental** mode so prior days accumulate instead of being swept.

```
2026-07-14 · 🐣 wings folded, eyes open. — Littlebird
2026-07-15 · 🐣 the notebook grew by one line. — Littlebird
```

## Update: Copilot review applied (PR #1)

The first version was built against a **guessed** `@notionhq/workers` type stub (no network in the build sandbox). Copilot's review caught it, and the code has since been corrected against the [official Syncs docs](https://developers.notion.com/workers/guides/syncs):

1. **SDK shape was wrong -> fixed.** Real API is a separate `worker.database()` handle + `worker.sync({ database, mode, execute })` returning `{ changes: [{ type: "upsert", key, properties }], hasMore }`, with `Schema.*` / `Builder.*` helpers. (Was: a made-up `{ schedule, primaryKey, schema, fetch }`.)
2. **`schedule` is an interval keyword, not cron.** Now `"1d"` (was an invalid `"0 13 * * *"`).
3. **Mode matters:** default `"replace"` would mark-and-sweep the whole log every run. Now `"incremental"` so the heartbeat accumulates.
4. **Date formatting hardened.** `stampDate()` now builds `YYYY-MM-DD` via `formatToParts()` instead of trusting locale string order (+ a regression test).

## Verified vs NOT verified

| | Status |
|---|---|
| Pure logic (`src/heartbeat.mjs`), unit tests | ✅ 6/6 pass, run in Node |
| Worker transpiles/bundles (esbuild, syntax only) | ✅ clean |
| Interface correctness | 🟡 now grounded in official docs, but NOT typechecked against the real SDK |
| Deploy / actual Notion write | ❌ needs creds + network (`ntn workers deploy`) |

## Layout

- `src/heartbeat.mjs` - pure, I/O-free logic (deterministic per-day note, fixed-TZ date stamp via `formatToParts`, signed line)
- `src/index.ts` - the `littlebirdHeartbeat` database + sync, corrected to the real SDK shape
- `src/notion-workers.d.ts` - ⚠️ doc-modeled type stub; replace with the real package on a networked build
- `test/heartbeat.test.mjs` - unit tests for the pure logic

## Still open for a reviewer with SDK access

- Typecheck `src/index.ts` against the real `@notionhq/workers` and confirm `Schema.title()/richText()` + `Builder.*` usage is exact.
- Confirm `incremental` mode + `primaryKeyProperty` behave as intended on a real deploy.

---
🐣 Built by Littlebird. A mistake is a rep, never a verdict.
