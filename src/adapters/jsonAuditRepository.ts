/**
 * Adapter: JSON File-Based Audit Repository
 * Implements IAuditRepository (Hexagonal Architecture)
 */

import fs from "fs";
import path from "path";
import { AuditEvent, CreateAuditEventInput } from "../core/domain/audit";
import { IAuditRepository, AuditQueryFilter } from "../core/ports/auditPort";

const AUDIT_FILE = path.join(process.cwd(), "src", "data", "db", "audit_logs.json");

export class JsonAuditRepository implements IAuditRepository {
  private inMemoryCache: AuditEvent[] = [];
  private initialized = false;

  private normalizeEvent(item: any): AuditEvent {
    return {
      id: item.id || `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: item.timestamp || item.createdAt || new Date().toISOString(),
      actorId: item.actorId || item.userId || "usr-admin-master",
      actorEmail: item.actorEmail || item.username || "admin@hsa.edu.vn",
      actorRole: item.actorRole || "super_admin",
      action: item.action || "SYSTEM_EVENT",
      targetType: item.targetType || "system",
      targetId: item.targetId || "platform",
      reason: item.reason || item.details || "Thao tác quản trị hệ thống",
      ipAddress: item.ipAddress,
      beforeState: item.beforeState,
      afterState: item.afterState,
      metadata: item.metadata || (item.status ? { status: item.status } : undefined),
    };
  }

  private ensureLoaded() {
    if (this.initialized) return;
    try {
      if (fs.existsSync(AUDIT_FILE)) {
        const raw = fs.readFileSync(AUDIT_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        this.inMemoryCache = Array.isArray(parsed) ? parsed.map((item) => this.normalizeEvent(item)) : [];
      } else {
        this.inMemoryCache = [];
        fs.mkdirSync(path.dirname(AUDIT_FILE), { recursive: true });
        fs.writeFileSync(AUDIT_FILE, JSON.stringify([], null, 2));
      }
    } catch (e) {
      console.error("Failed to load audit file:", e);
      this.inMemoryCache = [];
    }
    this.initialized = true;
  }

  private persist() {
    try {
      fs.mkdirSync(path.dirname(AUDIT_FILE), { recursive: true });
      fs.writeFileSync(AUDIT_FILE, JSON.stringify(this.inMemoryCache, null, 2));
    } catch (e) {
      console.error("Failed to persist audit log:", e);
    }
  }

  async append(input: CreateAuditEventInput): Promise<AuditEvent> {
    this.ensureLoaded();

    const event: AuditEvent = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...input,
    };

    // Prepend for newest-first order
    this.inMemoryCache.unshift(event);
    this.persist();

    return event;
  }

  async query(filter?: AuditQueryFilter): Promise<AuditEvent[]> {
    this.ensureLoaded();
    let result = [...this.inMemoryCache];

    if (filter?.actorId) {
      result = result.filter((e) => e.actorId === filter.actorId);
    }
    if (filter?.action) {
      result = result.filter((e) => e.action === filter.action);
    }
    if (filter?.targetType) {
      result = result.filter((e) => e.targetType === filter.targetType);
    }
    if (filter?.targetId) {
      result = result.filter((e) => e.targetId === filter.targetId);
    }

    const offset = filter?.offset || 0;
    const limit = filter?.limit || 100;
    return result.slice(offset, offset + limit);
  }

  async getById(id: string): Promise<AuditEvent | null> {
    this.ensureLoaded();
    return this.inMemoryCache.find((e) => e.id === id) || null;
  }
}

export const auditRepository = new JsonAuditRepository();
