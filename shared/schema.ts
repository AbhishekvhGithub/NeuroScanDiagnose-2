import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const scans = pgTable("scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: text("patient_id").notNull(),
  patientName: text("patient_name").notNull(),
  uploadDate: timestamp("upload_date").notNull().defaultNow(),
  imageUrl: text("image_url").notNull(),
  status: text("status").notNull().default("pending"),
  tumorDetected: integer("tumor_detected"),
  tumorType: text("tumor_type"),
  confidence: integer("confidence"),
  tumorSize: text("tumor_size"),
  tumorLocation: text("tumor_location"),
  analysisData: jsonb("analysis_data"),
  reportGenerated: timestamp("report_generated"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertScanSchema = createInsertSchema(scans).omit({
  id: true,
  uploadDate: true,
  reportGenerated: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Scan = typeof scans.$inferSelect;
