import { Router } from "express";
import { db, profileTable, insertProfileSchema } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/require-admin";

const router = Router();

router.get("/profile", async (_req, res): Promise<void> => {
  const [profile] = await db.select().from(profileTable).limit(1);
  res.json(profile ?? null);
});

router.put("/profile", requireAdmin, async (req, res): Promise<void> => {
  const [existing] = await db.select().from(profileTable).limit(1);
  if (existing) {
    const parsed = insertProfileSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    await db
      .update(profileTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(profileTable.id, existing.id));
    const [updated] = await db
      .select()
      .from(profileTable)
      .where(eq(profileTable.id, existing.id));
    res.json(updated);
    return;
  }
  const parsed = insertProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const [{ id: insertId }] = await db
    .insert(profileTable)
    .values(parsed.data)
    .$returningId();
  const [created] = await db.select().from(profileTable).where(eq(profileTable.id, insertId));
  res.status(201).json(created);
});

export default router;
