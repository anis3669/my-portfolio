import { mysqlTable, text, int, timestamp } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const skillsTable = mysqlTable("skills", {
  id: int("id").autoincrement().primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  iconKey: text("icon_key").notNull().default(""),
  level: int("level").notNull().default(80),
  order: int("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const insertSkillSchema = createInsertSchema(skillsTable)
  .omit({ id: true, createdAt: true, updatedAt: true })
  .extend({
    name: z.string().trim().min(1).max(255),
    category: z.string().trim().min(1).max(100),
    iconKey: z.string().max(100),
    level: z.number().int().min(0).max(100),
    order: z.number().int().min(0),
  });
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skillsTable.$inferSelect;
