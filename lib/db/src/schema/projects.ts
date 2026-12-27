import { mysqlTable, text, boolean, int, json, timestamp } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const projectsTable = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  description: text("description").notNull(),
  technologies: json("technologies").notNull().$type<string[]>(),
  githubUrl: text("github_url"),
  liveUrl: text("live_url"),
  featured: boolean("featured").notNull().default(false),
  highlight: text("highlight"),
  adminFeatures: json("admin_features").$type<string[]>().notNull(),
  order: int("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

const stringList = z.array(z.string().trim().min(1).max(100)).max(50);
const nullableWebUrl = z.union([
  z.string().refine((value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, "Must be an HTTP or HTTPS URL"),
  z.null(),
]);

export const insertProjectSchema = createInsertSchema(projectsTable)
  .omit({ id: true, createdAt: true, updatedAt: true })
  .extend({
    title: z.string().trim().min(1).max(255),
    subtitle: z.string().max(500),
    description: z.string().trim().min(1).max(10000),
    technologies: stringList,
    githubUrl: nullableWebUrl,
    liveUrl: nullableWebUrl,
    highlight: z.string().max(100).nullable(),
    adminFeatures: stringList,
    order: z.number().int().min(0),
  });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
