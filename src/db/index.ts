import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import type { Project } from "@/domain/project";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __inMemoryProjectArchives?: Map<
    string,
    { id: string; name: string; document: Project; updatedAt: Date }
  >;
};

if (!globalForDb.__inMemoryProjectArchives) {
  globalForDb.__inMemoryProjectArchives = new Map();
}

const memoryStore = globalForDb.__inMemoryProjectArchives;

let realDb: any = null;
let pool: Pool | null = null;

const isLocalhostWithoutPostgres =
  Boolean(databaseUrl &&
  (databaseUrl.includes("localhost:5432") ||
    databaseUrl.includes("127.0.0.1:5432") ||
    databaseUrl.trim() === ""));

if (databaseUrl && !isLocalhostWithoutPostgres) {
  try {
    pool =
      globalForDb.__arenaNextJsPostgresqlPool ??
      new Pool({
        connectionString: databaseUrl,
        connectionTimeoutMillis: 1500,
      });

    if (process.env.NODE_ENV !== "production") {
      globalForDb.__arenaNextJsPostgresqlPool = pool;
    }

    realDb = drizzle(pool);
  } catch (err) {
    console.warn(
      "[AI Studio] Database connection failed — using in-memory mock",
      err
    );
  }
} else {
  console.warn("[AI Studio] Database not connected — using in-memory mock");
}

function createMockDb() {
  return {
    execute: async (_query?: unknown) => ({ rows: [{ "?column?": 1 }] }),
    select: () => ({
      from: (_table?: unknown) => ({
        orderBy: (_order?: unknown) => ({
          limit: async (limitCount = 100) => {
            const items = Array.from(memoryStore.values());
            items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
            return items.slice(0, limitCount);
          },
          then: (resolve: (val: any) => void) => {
            const items = Array.from(memoryStore.values());
            items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
            resolve(items);
          },
        }),
        limit: async (limitCount = 100) => {
          const items = Array.from(memoryStore.values());
          return items.slice(0, limitCount);
        },
        then: (resolve: (val: any) => void) => {
          resolve(Array.from(memoryStore.values()));
        },
      }),
    }),
    insert: (_table?: unknown) => ({
      values: (val: {
        id: string;
        name: string;
        document: Project;
        updatedAt?: Date;
      }) => ({
        onConflictDoUpdate: async ({
          set,
        }: {
          target?: unknown;
          set?: Partial<{
            name: string;
            document: Project;
            updatedAt: Date;
          }>;
        }) => {
          const updated = {
            id: val.id,
            name: set?.name ?? val.name,
            document: set?.document ?? val.document,
            updatedAt: set?.updatedAt ?? val.updatedAt ?? new Date(),
          };
          memoryStore.set(val.id, updated);
          return [updated];
        },
        then: (resolve: (val: any) => void) => {
          const entry = {
            id: val.id,
            name: val.name,
            document: val.document,
            updatedAt: val.updatedAt ?? new Date(),
          };
          memoryStore.set(val.id, entry);
          resolve([entry]);
        },
      }),
    }),
    delete: (_table?: unknown) => ({
      where: async (condition?: any) => {
        let targetId = condition?.right?.value ?? condition?.value;
        if (!targetId && condition && typeof condition === "object") {
          for (const key of Object.keys(condition)) {
            if (condition[key]?.value) {
              targetId = condition[key].value;
              break;
            }
          }
        }
        if (targetId && memoryStore.has(targetId)) {
          memoryStore.delete(targetId);
        } else {
          for (const [id] of memoryStore.entries()) {
            if (condition?.right?.value === id || String(condition).includes(id)) {
              memoryStore.delete(id);
            }
          }
        }
        return { rowCount: 1 };
      },
    }),
    query: new Proxy(
      {},
      {
        get: () => ({
          findMany: async () => Array.from(memoryStore.values()),
          findFirst: async () => memoryStore.values().next().value ?? null,
        }),
      }
    ),
  };
}

export const db = (realDb ?? createMockDb()) as unknown as ReturnType<typeof drizzle>;
export { pool };
