/**
 * Port: Audit Repository Port
 * Hexagonal Architecture (Ports & Adapters)
 * Spec v2.0 (MUST-5: Chuỗi băm bất biến)
 */

import { AuditEvent, CreateAuditEventInput, AuditChainIntegrityReport } from "../domain/audit";

export interface AuditQueryFilter {
  actorId?: string;
  action?: string;
  targetType?: AuditEvent["targetType"];
  targetId?: string;
  limit?: number;
  offset?: number;
}

export interface IAuditRepository {
  append(input: CreateAuditEventInput): Promise<AuditEvent>;
  query(filter?: AuditQueryFilter): Promise<AuditEvent[]>;
  getById(id: string): Promise<AuditEvent | null>;
  verifyChainIntegrity(): Promise<AuditChainIntegrityReport>;
}
