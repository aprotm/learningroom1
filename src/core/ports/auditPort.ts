/**
 * Port: Audit Repository Port
 * Hexagonal Architecture (Ports & Adapters)
 */

import { AuditEvent, CreateAuditEventInput } from "../domain/audit";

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
}
