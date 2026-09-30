/**
 * Domain Types: Append-Only Audit Event
 * HSA Master Admin Control Plane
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
}

export type CreateAuditEventInput = Omit<AuditEvent, "id" | "timestamp">;
