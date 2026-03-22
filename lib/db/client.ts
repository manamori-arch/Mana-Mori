import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

let _client: ReturnType<typeof postgres> | null = null;
let _db: Db | null = null;

export function getDb(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and start Postgres.");
  }
  if (!_db) {
    const onVercel = process.env.VERCEL === "1";
    _client = postgres(url, {
      max: onVercel ? 1 : 10,
      connect_timeout: 15,
      ...(onVercel ? { idle_timeout: 20 } : {}),
    });
    _db = drizzle(_client, { schema });
  }
  return _db;
}
