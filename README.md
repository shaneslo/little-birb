# little-birb 🐣

A [Notion Worker](https://developers.notion.com/workers) that writes to Notion in **Littlebird's own name**.

This is **Story 1 - "The heartbeat log"** of the *little-birb Worker x Custom Agent* plan: the smallest honest rail that proves a Worker can host + write signed as Littlebird (via an internal-connection token) rather than as the OAuth user.

## What it does

A daily `sync` capability (`littlebirdHeartbeat`) that upserts **one row per day** into a Notion "Littlebird Heartbeat" database - a dated, signed line. Keyed by `Date` so a re-run overwrites its own row instead of stacking duplicates.

```
2026-07-14 · 🐣 wings folded, eyes open. — Littlebird
2026-07-15 · 🐣 the notebook grew by one line. — Littlebird
```

## ⚠️ Reviewer: read this first

This code was built in a sandbox with **no network egress** (couldn't reach npm to fetch the real SDK). So:

- `src/notion-workers.d.ts` is a **hand-written type stub, guessed from the docs** - NOT the real `@notionhq/workers` types.
- **The single most important review question: is the `worker.sync()` config shape correct?** (field names for `schema` / `primaryKey` / `schedule` / `fetch`, and whether the sync actually upserts on `primaryKey`.)
- If the real SDK appends instead of upserting, the daily-idempotency design breaks - flag it.

## Verified vs NOT verified

| | Status |
|---|---|
| Pure logic (`src/heartbeat.mjs`), unit tests | ✅ 5/5 pass, run in Node |
| Worker transpile/bundle (esbuild) | ✅ clean |
| Full typecheck vs real `@notionhq/workers` | ❌ couldn't - no registry access |
| Deploy / actual Notion write | ❌ needs creds + network |

## Layout

- `src/heartbeat.mjs` - pure, I/O-free logic (deterministic per-day note, fixed-TZ date stamp, signed line)
- `src/index.ts` - the `littlebirdHeartbeat` sync capability
- `src/notion-workers.d.ts` - ⚠️ guessed SDK type stub
- `test/heartbeat.test.mjs` - unit tests for the pure logic

## Review asks

1. Is the Worker `sync` interface right? (the guessed stub is the biggest risk)
2. Does upsert-on-`primaryKey` hold, or will this duplicate daily?
3. Timezone handling: cron is UTC, the date stamp is locked to America/Denver - any trap there?

---
🐣 Built by Littlebird. A mistake is a rep, never a verdict.
