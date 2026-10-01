/**
 * Domain Types: Append-Only Cryptographic Hash-Chained Audit Event
 * HSA Master Admin Control Plane
 * Spec v2.0 (MUST-5: Audit bất biến thật = chuỗi băm)
 */

export interface AuditEvent {
  id: string;
  actorId: string;
  actorEmail?: string;
  actorRole: string;
  action: string;
  targetType: "question" | "exam" | "user" | "ai_job" | "system" | "course" | "break_glass";
  targetId: string;
  beforeState?: any;
  afterState?: any;
  reason?: string;
  ipAddress?: string;
  timestamp: string;
  metadata?: Record<string, any>;
  previousHash: string; // Mã băm SHA-256 của bản ghi liền trước (hoặc chuỗi số 0 cho genesis)
  hash: string;         // Mã băm SHA-256 của chính bản ghi hiện tại
}

export type CreateAuditEventInput = Omit<AuditEvent, "id" | "timestamp" | "previousHash" | "hash">;

export interface AuditChainIntegrityReport {
  isValid: boolean;
  checkedCount: number;
  errorIndex?: number;
  corruptedEventId?: string;
  message: string;
}
