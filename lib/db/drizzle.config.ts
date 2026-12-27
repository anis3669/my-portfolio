import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const connectionUrl = process.env.DATABASE_URL ?? process.env.MYSQL_URL;

if (!connectionUrl) {
  throw new Error("DATABASE_URL or MYSQL_URL must be set");
}

const url = new URL(connectionUrl);
const host = url.hostname;
const port = url.port ? Number(url.port) : 3306;
const user = decodeURIComponent(url.username);
const password = decodeURIComponent(url.password);
const database = url.pathname.replace(/^\//, "");

const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(host);

export default defineConfig({
  schema: "./src/schema",
  dialect: "mysql",
  dbCredentials: {
    host,
    port,
    user,
    database,
    ...(password ? { password } : {}),
    ...(isLocal ? {} : { ssl: { rejectUnauthorized: true } }),
  },
});
