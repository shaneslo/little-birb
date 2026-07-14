// LOCAL STUB - shape assumed from Notion Workers docs (developers.notion.com/workers).
// NOT the real @notionhq/workers types. Registry was unreachable at build time.
// VERIFY every field against the real SDK before trusting the typecheck.
declare module "@notionhq/workers" {
  export interface SyncRow { [key: string]: string | number | boolean | null; }
  export interface SyncContext {
    // Secrets injected at runtime via `ntn` CLI - never hardcoded.
    secrets: Record<string, string | undefined>;
  }
  export interface SyncConfig {
    // Declarative DB schema the sync owns. Keys = property names.
    schema: Record<string, { type: string; title?: boolean }>;
    // Stable per-row key so re-runs upsert instead of duplicating.
    primaryKey: string;
    // Cron-ish cadence; docs default = every 30 min.
    schedule?: string;
    // Produces the rows to upsert on each run.
    fetch: (ctx: SyncContext) => Promise<SyncRow[]> | SyncRow[];
  }
  export class Worker {
    sync(name: string, config: SyncConfig): void;
    tool(name: string, config: unknown): void;
    webhook(name: string, config: unknown): void;
  }
}
