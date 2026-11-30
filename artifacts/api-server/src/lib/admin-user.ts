import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, adminTable } from "@workspace/db";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const rawAdminUsername = process.env.ADMIN_USERNAME;
const rawAdminPassword = process.env.ADMIN_PASSWORD;
const isProduction = process.env.NODE_ENV === "production";

if (!rawAdminUsername) {
  throw new Error("ADMIN_USERNAME must be set in the environment.");
}

if (!rawAdminPassword) {
  throw new Error("ADMIN_PASSWORD must be set in the environment.");
}

if (isProduction && rawAdminPassword.length < 12) {
  throw new Error("ADMIN_PASSWORD must be at least 12 characters in production.");
}

const adminUsername: string = rawAdminUsername;
const adminPassword: string = rawAdminPassword;

export async function ensureDefaultAdminUser() {
  const [existing] = await db
    .select()
    .from(adminTable)
    .where(eq(adminTable.username, adminUsername));

  if (!existing) {
    const desiredPasswordHash = await bcrypt.hash(adminPassword, 12);
    await db.insert(adminTable).values({
      username: adminUsername,
      passwordHash: desiredPasswordHash,
    });
  }
}