import { type User, type UpsertUser, type Scan, type InsertScan, type DiagnosticReport, type InsertDiagnosticReport } from "@shared/schema";
import { randomUUID } from "crypto";

// Interface for storage operations
export interface IStorage {
  // User operations - Required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User>;
  
  // Scan operations
  createScan(scan: InsertScan): Promise<Scan>;
  getScan(id: string): Promise<Scan | undefined>;
  getUserScans(userId: string): Promise<Scan[]>;
  updateScan(id: string, data: Partial<Scan>): Promise<Scan>;
  
  // Diagnostic Report operations
  createDiagnosticReport(report: Omit<InsertDiagnosticReport, 'version'> & { scanId: string }): Promise<DiagnosticReport>;
  getDiagnosticReport(id: string): Promise<DiagnosticReport | undefined>;
  getReportsByScan(scanId: string): Promise<DiagnosticReport[]>;
  getLatestReportByScan(scanId: string): Promise<DiagnosticReport | undefined>;
  listUserReports(userId: string): Promise<DiagnosticReport[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private scans: Map<string, Scan> = new Map();
  private diagnosticReports: Map<string, DiagnosticReport> = new Map();

  // User operations - Required for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    const now = new Date();
    
    const user: User = {
      id: userData.id!,
      email: userData.email ?? null,
      firstName: userData.firstName ?? null,
      lastName: userData.lastName ?? null,
      profileImageUrl: userData.profileImageUrl ?? null,
      phoneNumber: userData.phoneNumber ?? null,
      password: userData.password ?? null,
      createdAt: existingUser?.createdAt ?? now,
      updatedAt: now,
    };
    
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const existingUser = this.users.get(id);
    if (!existingUser) {
      throw new Error(`User with id ${id} not found`);
    }
    
    const updatedUser: User = {
      ...existingUser,
      ...data,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Scan operations
  async createScan(scanData: InsertScan): Promise<Scan> {
    const id = randomUUID();
    const now = new Date();
    
    const scan: Scan = {
      id,
      userId: scanData.userId,
      patientId: scanData.patientId,
      patientName: scanData.patientName,
      patientAddress: scanData.patientAddress,
      patientPhoneNumber: scanData.patientPhoneNumber,
      hospitalName: scanData.hospitalName,
      uploadDate: now,
      imageUrl: scanData.imageUrl,
      status: scanData.status ?? "pending",
      tumorDetected: scanData.tumorDetected ?? null,
      tumorType: scanData.tumorType ?? null,
      confidence: scanData.confidence ?? null,
      tumorSize: scanData.tumorSize ?? null,
      tumorLocation: scanData.tumorLocation ?? null,
      analysisData: scanData.analysisData ?? null,
      reportGenerated: null,
    };
    
    this.scans.set(id, scan);
    return scan;
  }

  async getScan(id: string): Promise<Scan | undefined> {
    return this.scans.get(id);
  }

  async getUserScans(userId: string): Promise<Scan[]> {
    return Array.from(this.scans.values())
      .filter(scan => scan.userId === userId)
      .sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime());
  }

  async updateScan(id: string, data: Partial<Scan>): Promise<Scan> {
    const existingScan = this.scans.get(id);
    if (!existingScan) {
      throw new Error(`Scan with id ${id} not found`);
    }
    
    const updatedScan: Scan = {
      ...existingScan,
      ...data,
    };
    
    this.scans.set(id, updatedScan);
    return updatedScan;
  }

  async createDiagnosticReport(reportData: Omit<InsertDiagnosticReport, 'version'> & { scanId: string }): Promise<DiagnosticReport> {
    const id = randomUUID();
    const now = new Date();
    
    const existingReports = Array.from(this.diagnosticReports.values())
      .filter(report => report.scanId === reportData.scanId);
    const version = existingReports.length > 0 
      ? Math.max(...existingReports.map(r => r.version)) + 1 
      : 1;
    
    const report: DiagnosticReport = {
      id,
      scanId: reportData.scanId,
      version,
      title: reportData.title ?? null,
      summary: reportData.summary ?? null,
      generatedAt: now,
      generatedBy: reportData.generatedBy ?? null,
      filePath: reportData.filePath,
      metadata: reportData.metadata ?? null,
      notes: reportData.notes ?? null,
    };
    
    this.diagnosticReports.set(id, report);
    return report;
  }

  async getDiagnosticReport(id: string): Promise<DiagnosticReport | undefined> {
    return this.diagnosticReports.get(id);
  }

  async getReportsByScan(scanId: string): Promise<DiagnosticReport[]> {
    return Array.from(this.diagnosticReports.values())
      .filter(report => report.scanId === scanId)
      .sort((a, b) => b.version - a.version);
  }

  async getLatestReportByScan(scanId: string): Promise<DiagnosticReport | undefined> {
    const reports = await this.getReportsByScan(scanId);
    return reports.length > 0 ? reports[0] : undefined;
  }

  async listUserReports(userId: string): Promise<DiagnosticReport[]> {
    const userScans = await this.getUserScans(userId);
    const scanIds = new Set(userScans.map(scan => scan.id));
    
    return Array.from(this.diagnosticReports.values())
      .filter(report => scanIds.has(report.scanId))
      .sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime());
  }
}

export const storage = new MemStorage();
