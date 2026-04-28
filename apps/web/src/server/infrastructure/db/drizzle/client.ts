import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as relations from "./relations";

// postgres-js supports both TCP and WebSocket connections.
// On Cloudflare Edge, use the ?sslmode=require parameter
// and Supabase's connection pooler (port 6543).
const connectionString = process.env.DATABASE_URL!;

const client = postgres(connectionString, {
  prepare: false, // required for Supabase transaction pooler
});

export const db = drizzle(client, {
  schema: { ...schema, ...relations },
});
