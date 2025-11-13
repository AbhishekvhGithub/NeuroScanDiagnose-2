import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { diagnosticReports } from "./shared/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

async function migrate() {
  try {
    console.log("Creating diagnostic_reports table...");
    await sql`
      CREATE TABLE IF NOT EXISTS diagnostic_reports (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        scan_id VARCHAR NOT NULL REFERENCES scans(id),
        version INTEGER NOT NULL,
        title TEXT,
        summary TEXT,
        generated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        generated_by VARCHAR REFERENCES users(id),
        file_path TEXT NOT NULL,
        metadata JSONB,
        notes TEXT
      )
    `;
    
    await sql`
      CREATE INDEX IF NOT EXISTS IDX_diagnostic_reports_scan_id ON diagnostic_reports(scan_id)
    `;
    
    await sql`
      CREATE INDEX IF NOT EXISTS IDX_diagnostic_reports_scan_version ON diagnostic_reports(scan_id, version)
    `;
    
    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrate();
