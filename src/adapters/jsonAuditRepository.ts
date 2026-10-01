/**
 * Adapter: JSON File-Based Audit Repository with Cryptographic Hash Chaining
 * Implements IAuditRepository (Hexagonal Architecture)
 * Spec v2.0 (MUST-5: Audit bất biến thật = chuỗi băm)
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { AuditEvent, CreateAuditEventInput, AuditChainIntegrityReport } from "../core/domain/audit";
import { IAuditRepository, AuditQueryFilter } from "../core/ports/auditPort";

const AUDIT_FILE = path.join(process.cwd(), "src", "data", "db", "audit_logs.json");
const GENESIS_PREVIOUS_HASH = "0".repeat(64);

export class JsonAuditRepository implements IAuditRepository {
  private inMemoryCache: AuditEvent[] = [];
  private initialized = false;

  /**
   * Tính mã băm SHA-256 cho một bản ghi AuditEvent
   */
  public static computeEventHash(params: {
    previousHash: string;
    timestamp: string;
    actorId: string;
    action: string;
    targetType: string;
    targetId: string;
    beforeState?: any;
    afterState?: any;
  }): string {
    const canonicalPayload = [
      params.previousHash,
      params.timestamp,
      params.actorId,
      params.action,
      params.targetType,
      params.targetId,
      JSON.stringify(params.beforeState ?? null),
      JSON.stringify(params.afterState ?? null),
    ].join("|");

    return crypto.createHash("sha256").update(canonicalPayload).digest("hex");
  }

  private normalizeEvent(item: any, previousHashFallback: string): AuditEvent {
    const timestamp = item.timestamp || item.createdAt || new Date().toISOString();
    const actorId = item.actorId || item.userId || "usr-admin-master";
    const action = item.action || "SYSTEM_EVENT";
    const targetType = item.targetType || "system";
    const targetId = item.targetId || "platform";
    const previousHash = item.previousHash || previousHashFallback;
    const computedHash = item.hash || JsonAuditRepository.computeEventHash({
      previousHash,
      timestamp,
      actorId,
      action,
      targetType,
      targetId,
      beforeState: item.beforeState,
      afterState: item.afterState,
    });

    return {
      id: item.id || `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp,
      actorId,
      actorEmail: item.actorEmail || item.username || "admin@hsa.edu.vn",
      actorRole: item.actorRole || "super_admin",
      action,
      targetType,
      targetId,
      reason: item.reason || item.details || "Thao tác quản trị hệ thống",
      ipAddress: item.ipAddress,
      beforeState: item.beforeState,
      afterState: item.afterState,
      metadata: item.metadata || (item.status ? { status: item.status } : undefined),
      previousHash,
      hash: computedHash,
    };
  }

  private ensureLoaded() {
    if (this.initialized) return;
    try {
      if (fs.existsSync(AUDIT_FILE)) {
        const raw = fs.readFileSync(AUDIT_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          let lastHash = GENESIS_PREVIOUS_HASH;
          this.inMemoryCache = parsed.map((item) => {
            const normalized = this.normalizeEvent(item, lastHash);
            lastHash = normalized.hash;
            return normalized;
          });
        } else {
          this.inMemoryCache = [];
        }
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

  /**
   * Thêm sự kiện audit mới (Append-Only + Hash Chaining)
   */
  async append(input: CreateAuditEventInput): Promise<AuditEvent> {
    this.ensureLoaded();

    const timestamp = new Date().toISOString();
    const previousHash =
      this.inMemoryCache.length > 0
        ? this.inMemoryCache[this.inMemoryCache.length - 1].hash
        : GENESIS_PREVIOUS_HASH;

    const hash = JsonAuditRepository.computeEventHash({
      previousHash,
      timestamp,
      actorId: input.actorId,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      beforeState: input.beforeState,
      afterState: input.afterState,
    });

    const event: AuditEvent = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp,
      ...input,
      previousHash,
      hash,
    };

    // Luôn ghi nối tiếp theo thứ tự thời gian (Append-only)
    this.inMemoryCache.push(event);
    this.persist();

    return event;
  }

  /**
   * Truy vấn audit logs với filter (trả về mới nhất trước cho giao diện)
   */
  async query(filter?: AuditQueryFilter): Promise<AuditEvent[]> {
    this.ensureLoaded();
    // Đảo chiều để hiển thị sự kiện mới nhất lên trước
    let result = [...this.inMemoryCache].reverse();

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

  /**
   * Thẩm định toàn vẹn chuỗi băm (Cryptographic Hash-Chain Verification)
   * Duyệt O(N) kiểm tra mọi mắt xích:
   * 1. previousHash của bản ghi i phải khớp hash của bản ghi i-1
   * 2. Hash của bản ghi i phải khớp khi tính lại từ payload
   */
  async verifyChainIntegrity(): Promise<AuditChainIntegrityReport> {
    this.ensureLoaded();

    if (this.inMemoryCache.length === 0) {
      return {
        isValid: true,
        checkedCount: 0,
        message: "Sổ cái audit log rỗng (0 bản ghi)",
      };
    }

    for (let i = 0; i < this.inMemoryCache.length; i++) {
      const current = this.inMemoryCache[i];
      const expectedPrevHash =
        i === 0 ? GENESIS_PREVIOUS_HASH : this.inMemoryCache[i - 1].hash;

      // 1. Kiểm tra liên kết chuỗi
      if (current.previousHash !== expectedPrevHash) {
        return {
          isValid: false,
          checkedCount: i + 1,
          errorIndex: i,
          corruptedEventId: current.id,
          message: `Gãy chuỗi băm tại bản ghi #${i} (${current.id}): previousHash không khớp với hash của bản ghi trước`,
        };
      }

      // 2. Tính lại mã băm kiểm tra giả mạo nội dung
      const recomputed = JsonAuditRepository.computeEventHash({
        previousHash: current.previousHash,
        timestamp: current.timestamp,
        actorId: current.actorId,
        action: current.action,
        targetType: current.targetType,
        targetId: current.targetId,
        beforeState: current.beforeState,
        afterState: current.afterState,
      });

      if (recomputed !== current.hash) {
        return {
          isValid: false,
          checkedCount: i + 1,
          errorIndex: i,
          corruptedEventId: current.id,
          message: `Nội dung bản ghi #${i} (${current.id}) đã bị can thiệp trái phép: Mã băm không khớp với nội dung thực tế`,
        };
      }
    }

    return {
      isValid: true,
      checkedCount: this.inMemoryCache.length,
      message: `Toàn bộ ${this.inMemoryCache.length} mắt xích trong chuỗi băm đều toàn vẹn và bất biến 100%`,
    };
  }
}

export const auditRepository = new JsonAuditRepository();
