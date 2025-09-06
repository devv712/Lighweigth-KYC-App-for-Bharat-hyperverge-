import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, boolean, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const kycSessions = pgTable("kyc_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().unique(),
  status: varchar("status").notNull().default("pending"), // pending, verified, failed, expired
  language: varchar("language").notNull().default("hindi"), // hindi, english
  documentType: varchar("document_type"), // aadhaar, pan, license, voter_id
  extractedData: jsonb("extracted_data"), // OCR results, face match scores
  referenceId: varchar("reference_id"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  completedAt: timestamp("completed_at"),
  isOfflineSession: boolean("is_offline_session").default(false),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kycSessionId: varchar("kyc_session_id").notNull(),
  documentType: varchar("document_type").notNull(),
  fileName: varchar("file_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  uploadPath: varchar("upload_path").notNull(),
  ocrData: jsonb("ocr_data"),
  verified: boolean("verified").default(false),
  uploadedAt: timestamp("uploaded_at").notNull().default(sql`now()`),
});

export const faceVerifications = pgTable("face_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kycSessionId: varchar("kyc_session_id").notNull(),
  selfieFileName: varchar("selfie_file_name").notNull(),
  selfieUploadPath: varchar("selfie_upload_path").notNull(),
  livenessScore: integer("liveness_score"), // 0-100
  faceMatchScore: integer("face_match_score"), // 0-100
  verified: boolean("verified").default(false),
  processingStrategy: varchar("processing_strategy").default("hybrid"), // device, server, hybrid
  retryCount: integer("retry_count").default(0),
  lastRetryAt: timestamp("last_retry_at"),
  capturedAt: timestamp("captured_at").notNull().default(sql`now()`),
});

// Session state management for resume/retry flows
export const sessionStates = pgTable("session_states", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kycSessionId: varchar("kyc_session_id").notNull(),
  currentStep: varchar("current_step").notNull(), // document_selection, document_capture, face_verification, review
  stepData: jsonb("step_data"), // Serialized state for each step
  isInterrupted: boolean("is_interrupted").default(false),
  canResume: boolean("can_resume").default(true),
  deviceCapabilities: jsonb("device_capabilities"), // Store device info for processing decisions
  networkQuality: varchar("network_quality"), // slow-2g, 2g, 3g, 4g, wifi
  lastActiveAt: timestamp("last_active_at").default(sql`now()`),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

// Offline queue for when network is unavailable
export const offlineQueue = pgTable("offline_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kycSessionId: varchar("kyc_session_id").notNull(),
  actionType: varchar("action_type").notNull(), // document_upload, face_verification, etc.
  actionData: jsonb("action_data").notNull(),
  priority: integer("priority").default(1), // 1 = high, 2 = medium, 3 = low
  retryCount: integer("retry_count").default(0),
  maxRetries: integer("max_retries").default(3),
  status: varchar("status").default("pending"), // pending, processing, completed, failed
  errorMessage: text("error_message"),
  scheduledAt: timestamp("scheduled_at").default(sql`now()`),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// DigiLocker integration records
export const digiLockerIntegrations = pgTable("digilocker_integrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  kycSessionId: varchar("kyc_session_id").notNull(),
  digiLockerRequestId: varchar("digilocker_request_id"),
  status: varchar("status").default("initiated"), // initiated, pending, completed, failed
  documentList: jsonb("document_list"), // Available documents from DigiLocker
  selectedDocuments: jsonb("selected_documents"), // Documents user chose to fetch
  fetchedData: jsonb("fetched_data"), // Actual document data
  errorDetails: jsonb("error_details"),
  initiatedAt: timestamp("initiated_at").default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

// Relations
export const kycSessionsRelations = relations(kycSessions, ({ many, one }) => ({
  documents: many(documents),
  faceVerifications: many(faceVerifications),
  sessionState: one(sessionStates),
  offlineQueue: many(offlineQueue),
  digiLockerIntegration: one(digiLockerIntegrations),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  kycSession: one(kycSessions, {
    fields: [documents.kycSessionId],
    references: [kycSessions.id],
  }),
}));

export const faceVerificationsRelations = relations(faceVerifications, ({ one }) => ({
  kycSession: one(kycSessions, {
    fields: [faceVerifications.kycSessionId],
    references: [kycSessions.id],
  }),
}));

export const sessionStatesRelations = relations(sessionStates, ({ one }) => ({
  kycSession: one(kycSessions, {
    fields: [sessionStates.kycSessionId],
    references: [kycSessions.id],
  }),
}));

export const offlineQueueRelations = relations(offlineQueue, ({ one }) => ({
  kycSession: one(kycSessions, {
    fields: [offlineQueue.kycSessionId],
    references: [kycSessions.id],
  }),
}));

export const digiLockerIntegrationsRelations = relations(digiLockerIntegrations, ({ one }) => ({
  kycSession: one(kycSessions, {
    fields: [digiLockerIntegrations.kycSessionId],
    references: [kycSessions.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertKycSessionSchema = createInsertSchema(kycSessions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploadedAt: true,
});

export const insertFaceVerificationSchema = createInsertSchema(faceVerifications).omit({
  id: true,
  capturedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type KycSession = typeof kycSessions.$inferSelect;
export type InsertKycSession = z.infer<typeof insertKycSessionSchema>;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

export type FaceVerification = typeof faceVerifications.$inferSelect;
export type InsertFaceVerification = z.infer<typeof insertFaceVerificationSchema>;

// Session state schemas
export const insertSessionStateSchema = createInsertSchema(sessionStates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type SessionState = typeof sessionStates.$inferSelect;
export type InsertSessionState = z.infer<typeof insertSessionStateSchema>;

// Offline queue schemas
export const insertOfflineQueueSchema = createInsertSchema(offlineQueue).omit({
  id: true,
  createdAt: true,
});

export type OfflineQueue = typeof offlineQueue.$inferSelect;
export type InsertOfflineQueue = z.infer<typeof insertOfflineQueueSchema>;

// DigiLocker schemas
export const insertDigiLockerIntegrationSchema = createInsertSchema(digiLockerIntegrations).omit({
  id: true,
  initiatedAt: true,
});

export type DigiLockerIntegration = typeof digiLockerIntegrations.$inferSelect;
export type InsertDigiLockerIntegration = z.infer<typeof insertDigiLockerIntegrationSchema>;
