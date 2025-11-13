import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import express from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertScanSchema, insertDiagnosticReportSchema } from "@shared/schema";
import { generatePDFReport, savePDFToFile } from "./pdfGenerator";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|dcm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'application/dicom';
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only DICOM, JPG, and PNG files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware - from Replit Auth blueprint
  await setupAuth(app);

  // Serve uploaded files - protected by authentication
  app.use('/uploads', isAuthenticated, express.static('uploads'));
  
  // Serve diagnostic report files - protected by authentication
  app.use('/reports', isAuthenticated, express.static('reports'));

  // Validation schemas
  const updateProfileSchema = z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phoneNumber: z.string().optional(),
  });

  const updatePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
  });

  // Helper to remove password from user object
  const sanitizeUser = (user: any) => {
    const { password, ...sanitized } = user;
    return sanitized;
  };

  // Auth routes - from Replit Auth blueprint
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(sanitizeUser(user));
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Update user profile
  app.patch('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validationResult = updateProfileSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid profile data", 
          errors: validationResult.error.errors 
        });
      }

      const updatedUser = await storage.updateUser(userId, validationResult.data);
      res.json(sanitizeUser(updatedUser));
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Update user password
  app.patch('/api/user/password', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validationResult = updatePasswordSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid password data", 
          errors: validationResult.error.errors 
        });
      }

      const { currentPassword, newPassword } = validationResult.data;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify current password if one is set
      if (user.password) {
        const isValid = await bcrypt.compare(currentPassword, user.password);
        if (!isValid) {
          return res.status(401).json({ message: "Current password is incorrect" });
        }
      }

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await storage.updateUser(userId, {
        password: hashedPassword,
      });
      
      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Error updating password:", error);
      res.status(500).json({ message: "Failed to update password" });
    }
  });

  // Upload scan endpoint
  app.post('/api/scans/upload', isAuthenticated, upload.single('scan'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Validate request body with insertScanSchema
      const validationResult = insertScanSchema.safeParse({
        userId,
        patientId: req.body.patientId,
        patientName: req.body.patientName,
        patientAddress: req.body.patientAddress,
        patientPhoneNumber: req.body.patientPhoneNumber,
        hospitalName: req.body.hospitalName,
        imageUrl: `/uploads/${file.filename}`,
        status: 'analyzing',
      });

      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid patient data", 
          errors: validationResult.error.errors 
        });
      }

      const scan = await storage.createScan(validationResult.data);

      // Simulate AI analysis (in real implementation, this would call OpenAI or ML model)
      setTimeout(async () => {
        const mockAnalysis = {
          tumorDetected: Math.random() > 0.3 ? 1 : 0,
          tumorType: Math.random() > 0.5 ? 'Malignant Glioblastoma' : 'Benign Meningioma',
          confidence: Math.floor(Math.random() * 20) + 80,
          tumorSize: '24 × 18 mm',
          tumorLocation: 'Right Frontal Lobe',
          analysisData: {
            features: {
              texture: Math.floor(Math.random() * 20) + 75,
              shape: Math.floor(Math.random() * 20) + 70,
              intensity: Math.floor(Math.random() * 20) + 80,
            },
          },
        };

        await storage.updateScan(scan.id, {
          ...mockAnalysis,
          status: 'completed',
          reportGenerated: new Date(),
        });
      }, 5000);

      res.json(scan);
    } catch (error) {
      console.error("Error uploading scan:", error);
      res.status(500).json({ message: "Failed to upload scan" });
    }
  });

  // Get user's scans
  app.get('/api/scans', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scans = await storage.getUserScans(userId);
      res.json(scans);
    } catch (error) {
      console.error("Error fetching scans:", error);
      res.status(500).json({ message: "Failed to fetch scans" });
    }
  });

  // Get single scan
  app.get('/api/scans/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scan = await storage.getScan(req.params.id);
      
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }

      if (scan.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(scan);
    } catch (error) {
      console.error("Error fetching scan:", error);
      res.status(500).json({ message: "Failed to fetch scan" });
    }
  });

  // Download scan report as PDF
  app.get('/api/scans/:id/report', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scan = await storage.getScan(req.params.id);
      
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }

      if (scan.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Return scan data for client-side PDF generation
      res.json(scan);
    } catch (error) {
      console.error("Error generating report:", error);
      res.status(500).json({ message: "Failed to generate report" });
    }
  });

  // Generate and save diagnostic report validation schema
  const generateReportSchema = z.object({
    title: z.string().optional(),
    summary: z.string().optional(),
    notes: z.string().optional(),
    metadata: z.any().optional(),
  });

  // Generate and save diagnostic report for a scan
  app.post('/api/scans/:scanId/reports/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scanId } = req.params;
      
      const scan = await storage.getScan(scanId);
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }

      if (scan.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      if (scan.status !== 'completed') {
        return res.status(400).json({ message: "Scan analysis must be completed before generating report" });
      }

      const validationResult = generateReportSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: "Invalid report data", 
          errors: validationResult.error.errors 
        });
      }

      const { title, summary, notes, metadata } = validationResult.data;

      const { buffer, filename } = await generatePDFReport(scan);
      const filePath = await savePDFToFile(scanId, buffer, filename);

      const report = await storage.createDiagnosticReport({
        scanId,
        filePath,
        title: title || `Diagnostic Report - ${scan.patientName}`,
        summary: summary || undefined,
        notes: notes || undefined,
        metadata: metadata || undefined,
        generatedBy: userId,
      });

      await storage.updateScan(scanId, {
        reportGenerated: new Date(),
      });

      res.status(201).json(report);
    } catch (error) {
      console.error("Error generating diagnostic report:", error);
      res.status(500).json({ message: "Failed to generate diagnostic report" });
    }
  });

  // Get all reports for a scan
  app.get('/api/scans/:scanId/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scanId } = req.params;
      
      const scan = await storage.getScan(scanId);
      if (!scan) {
        return res.status(404).json({ message: "Scan not found" });
      }

      if (scan.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const reports = await storage.getReportsByScan(scanId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  // Get all reports for the current user
  app.get('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reports = await storage.listUserReports(userId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching user reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  // Get single diagnostic report
  app.get('/api/reports/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const report = await storage.getDiagnosticReport(req.params.id);
      
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }

      const scan = await storage.getScan(report.scanId);
      if (!scan || scan.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
