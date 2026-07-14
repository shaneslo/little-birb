// LOCAL STUB modeled from the official docs (developers.notion.com/workers/guides/syncs),
// corrected after Copilot's review on PR #1. This is NOT the real @notionhq/workers
// package - install the real SDK on a networked build to replace it. The shapes here
// are doc-derived and UNVERIFIED against a real compile/deploy.
declare module "@notionhq/workers" {
  export interface UpsertChange { type: "upsert"; key: string; properties: Record<string, unknown>; icon?: unknown; cover?: unknown; }
  export interface DeleteChange { type: "delete"; key: string; }
  export interface SyncResult { changes: Array<UpsertChange | DeleteChange>; hasMore: boolean; nextState?: unknown; }
  export interface DatabaseConfig {
    type: "managed";
    initialTitle: string;
    primaryKeyProperty: string;
    schema: { properties: Record<string, unknown> };
  }
  export interface SyncConfig {
    database: unknown;
    mode?: "replace" | "incremental";
    schedule?: string;
    execute: (state?: any) => Promise<SyncResult> | SyncResult;
  }
  export class Worker {
    database(key: string, config: DatabaseConfig): unknown;
    sync(name: string, config: SyncConfig): void;
    tool(name: string, config: unknown): void;
    webhook(name: string, config: unknown): void;
    pacer(name: string, config: { allowedRequests: number; intervalMs: number }): { wait(): Promise<void> };
  }
}
declare module "@notionhq/workers/schema" {
  export function title(): unknown;
  export function richText(): unknown;
  export function relation(db: string, opts?: { twoWay?: boolean; relatedPropertyName?: string }): unknown;
}
declare module "@notionhq/workers/builder" {
  export function title(v: string): unknown;
  export function richText(v: string): unknown;
  export function relation(key: string): unknown;
  export function notionIcon(name: string, color?: string): unknown;
  export function imageCover(url: string, pos?: number): unknown;
}
