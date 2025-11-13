import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import express from "express";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertScanSchema } from "@shared/schema";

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

  // Auth routes - from Replit Auth blueprint
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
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
        paymentMethod: req.body.paymentMethod,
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

  const httpServer = createServer(app);
  return httpServer;
}
