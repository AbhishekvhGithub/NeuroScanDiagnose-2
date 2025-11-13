import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phoneNumber: varchar("phone_number"),
  password: varchar("password"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const scans = pgTable("scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  patientId: text("patient_id").notNull(),
  patientName: text("patient_name").notNull(),
  patientAddress: text("patient_address").notNull(),
  patientPhoneNumber: text("patient_phone_number").notNull(),
  hospitalName: text("hospital_name").notNull(),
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

export const diagnosticReports = pgTable("diagnostic_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scanId: varchar("scan_id").notNull().references(() => scans.id),
  version: integer("version").notNull(),
  title: text("title"),
  summary: text("summary"),
  generatedAt: timestamp("generated_at").notNull().defaultNow(),
  generatedBy: varchar("generated_by").references(() => users.id),
  filePath: text("file_path").notNull(),
  metadata: jsonb("metadata"),
  notes: text("notes"),
}, (table) => [
  index("IDX_diagnostic_reports_scan_id").on(table.scanId),
  index("IDX_diagnostic_reports_scan_version").on(table.scanId, table.version),
]);

export const insertScanSchema = createInsertSchema(scans).omit({
  id: true,
  uploadDate: true,
  reportGenerated: true,
}).extend({
  patientAddress: z.string().min(1, "Patient address is required"),
  patientPhoneNumber: z.string().min(1, "Patient phone number is required"),
});

export const insertDiagnosticReportSchema = createInsertSchema(diagnosticReports).omit({
  id: true,
  generatedAt: true,
}).extend({
  summary: z.string().optional(),
  notes: z.string().optional(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Scan = typeof scans.$inferSelect;
export type InsertDiagnosticReport = z.infer<typeof insertDiagnosticReportSchema>;
export type DiagnosticReport = typeof diagnosticReports.$inferSelect;
