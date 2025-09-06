import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertKycSessionSchema, insertDocumentSchema, insertFaceVerificationSchema } from "@shared/schema";
import { randomUUID } from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueName = `${randomUUID()}-${file.originalname}`;
      cb(null, uniqueName);
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Start KYC session
  app.post("/api/kyc/start", async (req, res) => {
    try {
      const validatedData = insertKycSessionSchema.parse({
        sessionId: randomUUID(),
        language: req.body.language || "hindi",
        status: "pending",
        isOfflineSession: req.body.isOfflineSession || false
      });

      const session = await storage.createKycSession(validatedData);
      res.json({ success: true, sessionId: session.sessionId, kycId: session.id });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Get KYC session
  app.get("/api/kyc/:sessionId", async (req, res) => {
    try {
      const session = await storage.getKycSessionBySessionId(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }
      res.json({ success: true, session });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Upload document
  app.post("/api/kyc/:sessionId/document", upload.single('document'), async (req, res) => {
    try {
      const session = await storage.getKycSessionBySessionId(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }

      if (!req.file) {
        return res.status(400).json({ success: false, error: "No file uploaded" });
      }

      const validatedData = insertDocumentSchema.parse({
        kycSessionId: session.id,
        documentType: req.body.documentType,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        uploadPath: req.file.path,
        verified: false,
        ocrData: null
      });

      const document = await storage.createDocument(validatedData);
      
      // Update session with document type
      await storage.updateKycSession(session.id, {
        documentType: req.body.documentType
      });

      // Simulate OCR processing
      const simulatedOcrData = {
        documentNumber: req.body.documentType === 'aadhaar' ? 'XXXX XXXX 1234' : 'ABCDE1234F',
        name: 'राज कुमार शर्मा',
        dateOfBirth: '15/06/1985',
        gender: 'पुरुष',
        address: 'गाँव: सुंदरपुर, जिला: रायबरेली, उत्तर प्रदेश',
        extractedAt: new Date().toISOString()
      };

      // Update document with OCR data
      await storage.updateDocument(document.id, {
        ocrData: simulatedOcrData,
        verified: true
      });

      res.json({ 
        success: true, 
        document: { ...document, ocrData: simulatedOcrData, verified: true }
      });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Upload selfie for face verification
  app.post("/api/kyc/:sessionId/face", upload.single('selfie'), async (req, res) => {
    try {
      const session = await storage.getKycSessionBySessionId(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }

      if (!req.file) {
        return res.status(400).json({ success: false, error: "No selfie uploaded" });
      }

      const validatedData = insertFaceVerificationSchema.parse({
        kycSessionId: session.id,
        selfieFileName: req.file.originalname,
        selfieUploadPath: req.file.path,
        livenessScore: null,
        faceMatchScore: null,
        verified: false
      });

      const faceVerification = await storage.createFaceVerification(validatedData);

      // Simulate face verification processing
      const simulatedScores = {
        livenessScore: Math.floor(Math.random() * 20) + 80, // 80-100
        faceMatchScore: Math.floor(Math.random() * 15) + 85, // 85-100
        verified: true
      };

      // Update with verification results
      const updatedVerification = await storage.updateFaceVerification(faceVerification.id, simulatedScores);

      res.json({ 
        success: true, 
        faceVerification: updatedVerification
      });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Submit KYC for final processing
  app.post("/api/kyc/:sessionId/submit", async (req, res) => {
    try {
      const session = await storage.getKycSessionBySessionId(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }

      const documents = await storage.getDocumentsBySessionId(session.id);
      const faceVerification = await storage.getFaceVerificationBySessionId(session.id);

      if (documents.length === 0) {
        return res.status(400).json({ success: false, error: "No documents uploaded" });
      }

      if (!faceVerification) {
        return res.status(400).json({ success: false, error: "Face verification not completed" });
      }

      const referenceId = `KYC${new Date().getFullYear()}${String(Date.now()).slice(-6)}`;
      
      const updatedSession = await storage.updateKycSession(session.id, {
        status: "verified",
        referenceId,
        completedAt: new Date(),
        extractedData: {
          documents: documents[0].ocrData,
          faceVerification: {
            livenessScore: faceVerification.livenessScore,
            faceMatchScore: faceVerification.faceMatchScore
          },
          submittedAt: new Date().toISOString()
        }
      });

      res.json({ 
        success: true, 
        referenceId,
        status: "verified",
        session: updatedSession
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Get KYC session complete data
  app.get("/api/kyc/:sessionId/complete", async (req, res) => {
    try {
      const session = await storage.getKycSessionBySessionId(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ success: false, error: "Session not found" });
      }

      const documents = await storage.getDocumentsBySessionId(session.id);
      const faceVerification = await storage.getFaceVerificationBySessionId(session.id);

      res.json({ 
        success: true, 
        session,
        documents,
        faceVerification
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Sync offline data
  app.post("/api/kyc/sync", async (req, res) => {
    try {
      const { offlineData } = req.body;
      
      // Process offline KYC data
      for (const sessionData of offlineData) {
        const session = await storage.createKycSession({
          sessionId: sessionData.sessionId,
          language: sessionData.language,
          documentType: sessionData.documentType,
          status: "pending",
          isOfflineSession: true
        });

        // Process offline documents and face verification
        // This would handle the sync of locally stored data
      }

      res.json({ success: true, syncedSessions: offlineData.length });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : String(error) });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
