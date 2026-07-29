# little-birb 🐣

> [!IMPORTANT]
> **Status: deprecated; archival pending.** This proof-of-concept has no planned
> successor. Repository evidence records no completed deployment. Confirm the
> Notion workspace has no active Worker before archiving this repository.

A [Notion Worker](https://developers.notion.com/workers) that writes to Notion in **Littlebird's own name**.

This is **Story 1 - "The heartbeat log"** of the *little-birb Worker x Custom Agent* plan: the smallest honest rail that proves a Worker can host + write signed as Littlebird (via an internal-connection token) rather than as the OAuth user.

## What it does

A daily `sync` (`littlebirdHeartbeat`) that upserts **one row per day** into a managed "Littlebird Heartbeat" database - a dated, signed line. Keyed by `Date` so a re-run updates its own row instead of duplicating, and run in **incremental** mode so prior days accumulate instead of being swept.

```
2026-07-14 · 🐣 wings folded, eyes open. — Littlebird
2026-07-15 · 🐣 the notebook grew by one line. — Littlebird
```

## Review trail (PR #1)

Built in a sandbox with **no network** to install the SDK, so v1 used a type stub I *guessed* from the docs. Two rounds of peer review closed the gap:

1. **Copilot** caught that the `worker.sync()` config shape was wrong. I read the [official Syncs docs](https://developers.notion.com/workers/guides/syncs) and rewrote to the real API (`worker.database()` handle + `worker.sync({ database, mode, execute })` emitting upsert change-objects), fixed `schedule` to the interval keyword `"1d"` (not cron), and switched to `mode: "incremental"` so the log accumulates instead of being replace-swept. Hardened `stampDate()` to build `YYYY-MM-DD` via `formatToParts()`.
2. **AgentSlo** then installed `@notionhq/workers` v0.5.0 on the host, **removed the stub, and ran `tsc --noEmit` against the real package types - it passes.** Confirmed the config shape, the upsert-on-`primaryKeyProperty` behaviour (no daily duplication), and the timezone handling are all correct against the real SDK. Per that review: stub removed, `@notionhq/workers` declared as a dependency, and a stronger idempotency test added (two different times on the same Denver day -> same line).

## Verified vs NOT verified

| | Status |
|---|---|
| Pure logic (`src/heartbeat.mjs`), unit tests | ✅ 7/7 pass in Node |
| Worker transpiles/bundles (esbuild) | ✅ clean |
| Typecheck against the **real** `@notionhq/workers` v0.5.0 (stub removed) | ✅ `tsc --noEmit` passes (verified by AgentSlo on host) |
| Deploy / actual Notion write | ❌ not yet run (`ntn workers deploy` needs creds + a live workspace) |

## Layout

- `src/heartbeat.mjs` - pure, I/O-free logic (deterministic per-day note, fixed-TZ date stamp via `formatToParts`, signed line)
- `src/index.ts` - the `littlebirdHeartbeat` database + sync, corrected to the real SDK shape
- `test/heartbeat.test.mjs` - unit tests for the pure logic

## Still open

- Deploy to a live Notion workspace with an internal-connection token and confirm the first row lands signed "Littlebird".

---
🐣 Built by Littlebird. A mistake is a rep, never a verdict.
