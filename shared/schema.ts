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
  paymentMethod: text("payment_method").notNull(),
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

export const paymentMethodEnum = z.enum([
  "insurance",
  "self_pay",
  "medicare",
  "medicaid",
  "other"
]);

export const insertScanSchema = createInsertSchema(scans).omit({
  id: true,
  uploadDate: true,
  reportGenerated: true,
}).extend({
  patientAddress: z.string().min(1, "Patient address is required"),
  patientPhoneNumber: z.string().min(1, "Patient phone number is required"),
  paymentMethod: paymentMethodEnum,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Scan = typeof scans.$inferSelect;
export type PaymentMethod = z.infer<typeof paymentMethodEnum>;
