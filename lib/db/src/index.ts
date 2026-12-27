import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import path from "node:path";
import * as schema from "./schema";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const connectionUrl = process.env.DATABASE_URL ?? process.env.MYSQL_URL;

if (!connectionUrl) {
  throw new Error("DATABASE_URL or MYSQL_URL must be set.");
}

const databaseUrl = new URL(connectionUrl);
const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(databaseUrl.hostname);

export const pool = mysql.createPool({
  uri: connectionUrl,
  ...(isLocal ? {} : { ssl: { rejectUnauthorized: true } }),
  waitForConnections: true,
  connectionLimit: 10,
  enableKeepAlive: true,
  keepAliveInitialDelay: 30000,
});

export const db = drizzle(pool, { schema, mode: "default" });

export * from "./schema";
