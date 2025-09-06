import { 
  users, kycSessions, documents, faceVerifications,
  type User, type InsertUser, 
  type KycSession, type InsertKycSession,
  type Document, type InsertDocument,
  type FaceVerification, type InsertFaceVerification
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // KYC Sessions
  createKycSession(session: InsertKycSession): Promise<KycSession>;
  getKycSession(id: string): Promise<KycSession | undefined>;
  getKycSessionBySessionId(sessionId: string): Promise<KycSession | undefined>;
  updateKycSession(id: string, updates: Partial<KycSession>): Promise<KycSession | undefined>;
  
  // Documents
  createDocument(document: InsertDocument): Promise<Document>;
  getDocumentsBySessionId(sessionId: string): Promise<Document[]>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;
  
  // Face Verification
  createFaceVerification(verification: InsertFaceVerification): Promise<FaceVerification>;
  getFaceVerificationBySessionId(sessionId: string): Promise<FaceVerification | undefined>;
  updateFaceVerification(id: string, updates: Partial<FaceVerification>): Promise<FaceVerification | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // KYC Sessions
  async createKycSession(session: InsertKycSession): Promise<KycSession> {
    const [kycSession] = await db
      .insert(kycSessions)
      .values(session)
      .returning();
    return kycSession;
  }

  async getKycSession(id: string): Promise<KycSession | undefined> {
    const [session] = await db
      .select()
      .from(kycSessions)
      .where(eq(kycSessions.id, id));
    return session || undefined;
  }

  async getKycSessionBySessionId(sessionId: string): Promise<KycSession | undefined> {
    const [session] = await db
      .select()
      .from(kycSessions)
      .where(eq(kycSessions.sessionId, sessionId));
    return session || undefined;
  }

  async updateKycSession(id: string, updates: Partial<KycSession>): Promise<KycSession | undefined> {
    const [updated] = await db
      .update(kycSessions)
      .set(updates)
      .where(eq(kycSessions.id, id))
      .returning();
    return updated || undefined;
  }

  // Documents
  async createDocument(document: InsertDocument): Promise<Document> {
    const [doc] = await db
      .insert(documents)
      .values(document)
      .returning();
    return doc;
  }

  async getDocumentsBySessionId(sessionId: string): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.kycSessionId, sessionId));
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const [updated] = await db
      .update(documents)
      .set(updates)
      .where(eq(documents.id, id))
      .returning();
    return updated || undefined;
  }

  // Face Verification
  async createFaceVerification(verification: InsertFaceVerification): Promise<FaceVerification> {
    const [faceVerif] = await db
      .insert(faceVerifications)
      .values(verification)
      .returning();
    return faceVerif;
  }

  async getFaceVerificationBySessionId(sessionId: string): Promise<FaceVerification | undefined> {
    const [verification] = await db
      .select()
      .from(faceVerifications)
      .where(eq(faceVerifications.kycSessionId, sessionId));
    return verification || undefined;
  }

  async updateFaceVerification(id: string, updates: Partial<FaceVerification>): Promise<FaceVerification | undefined> {
    const [updated] = await db
      .update(faceVerifications)
      .set(updates)
      .where(eq(faceVerifications.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
