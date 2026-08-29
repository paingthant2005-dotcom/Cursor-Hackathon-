import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;
type GlobalDb = typeof globalThis & { loopDb?: Db };

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local.");
  }
  return drizzle(neon(url), { schema });
}

export function getDb() {
  const globalDb = globalThis as GlobalDb;
  if (!globalDb.loopDb) {
    globalDb.loopDb = createDb();
  }
  return globalDb.loopDb;
}

export { schema };
