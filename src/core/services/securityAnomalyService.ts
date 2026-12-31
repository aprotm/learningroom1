/**
 * Service: Security & Anti-Cheat Anomaly Detection Center
 * Core Domain: SECURITY & OPERATIONS
 *
 * Enforces:
 * 1. Real Heuristic Detection from Exam Attempts, Audit Logs & Live Client Telemetry
 *    - Speed Anomaly (Rapid submission / Automated solver)
 *    - Tab Switch / Focus Loss Abuse (>= 3 blur events during exam)
 *    - DevTools / DOM Tampering Attempts
 *    - Brute-Force / Security Blocked Bursts
 *    - Concurrent IP Hopping (Account sharing)
 * 2. Persistent Incident Storage (src/data/db/security_incidents.json)
 * 3. Incident Triage & Mitigation Actions with Immutable Audit Trail
 */

import fs from "fs";
import path from "path";
import { executeAdminAction, AdminActor } from "./adminActionLayer";
import { userRepository } from "../../adapters/jsonUserRepository";
import { db } from "@/lib/db";

const INCIDENTS_FILE = path.join(process.cwd(), "src", "data", "db", "security_incidents.json");

export type AnomalyType =
  | "SPEED_ANOMALY"
  | "TAB_BLUR_ABUSE"
  | "CONCURRENT_IP_HOPPING"
  | "BRUTE_FORCE_POLLING"
  | "DEVTOOLS_TAMPER"
  | "SUSPICIOUS_SCORE_LEAP";

export type ThreatSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface SecurityIncident {
  id: string;
  sourceKey?: string;
  userId: string;
  userName: string;
  userEmail: string;
  examId?: string;
  examTitle?: string;
  anomalyType: AnomalyType;
  severity: ThreatSeverity;
  evidence: string;
  ipAddress: string;
  warningCount?: number;
  status: "UNRESOLVED" | "RESOLVED_BANNED" | "RESOLVED_WARNED" | "RESOLVED_INVALIDATED" | "DISMISSED";
  detectedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNote?: string;
}

export interface SecurityTelemetry {
  unresolvedCount: number;
  criticalCount: number;
  bannedToday: number;
  eventsLast24h: number;
  totalAttemptsScanned: number;
  integrityScorePercent: number;
  lastScannedAt: string;
}

class SecurityAnomalyService {
  private incidents: SecurityIncident[] = [];
  private loaded = false;
  private lastScannedAt = new Date().toISOString();
  private totalAttemptsScanned = 0;

  private loadFromDisk() {
    if (this.loaded) return;
    try {
      if (fs.existsSync(INCIDENTS_FILE)) {
        const raw = fs.readFileSync(INCIDENTS_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.incidents = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to load security_incidents.json:", err);
      this.incidents = [];
    }
    this.loaded = true;
  }

  private persistToDisk() {
    if (process.env.VERCEL) return;
    try {
      const dir = path.dirname(INCIDENTS_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(INCIDENTS_FILE, JSON.stringify(this.incidents.slice(0, 500), null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to persist security_incidents.json:", err);
    }
  }

  private async resolveUserInfo(userId: string): Promise<{ name: string; email: string }> {
    try {
      const u = await userRepository.getById(userId);
      if (u) {
        return { name: u.fullName || u.username, email: u.email };
      }
    } catch {
      // Fallback
    }
    return { name: userId, email: `${userId}@hsa.edu.vn` };
  }

  /**
   * Scans real exam attempts and audit logs for suspicious patterns.
   * Idempotent via `sourceKey` so repeated scans never duplicate existing incidents.
   */
  async scanRealAttemptsAndLogs(): Promise<{ newIncidentsCount: number; attemptsScanned: number }> {
    this.loadFromDisk();
    let newIncidentsCount = 0;
    const existingKeys = new Set(this.incidents.map((i) => i.sourceKey).filter(Boolean));

    try {
      const attempts = await db.attempts.getAll();
      this.totalAttemptsScanned = attempts.length;

      for (const att of attempts) {
        const answeredCount = att.answers ? Object.keys(att.answers).length : 0;
        const duration = att.durationSeconds || 0;
        if (answeredCount < 10 || duration <= 0) continue;

        const secPerQuestion = duration / answeredCount;
        const isExtremeSpeed = secPerQuestion < 5;
        const isHighScoreRush = (att.score || 0) >= 120 && duration < 300;

        if (isExtremeSpeed || isHighScoreRush) {
          const sourceKey = `attempt_speed:${att.id}`;
          if (existingKeys.has(sourceKey)) continue;

          const user = await this.resolveUserInfo(att.userId);
          const severity: ThreatSeverity = secPerQuestion < 2 || isHighScoreRush ? "CRITICAL" : "HIGH";

          this.incidents.unshift({
            id: `sec-att-${att.id.slice(-8)}-${Date.now().toString(36)}`,
            sourceKey,
            userId: att.userId,
            userName: user.name,
            userEmail: user.email,
            examId: att.examId,
            examTitle: att.examTitle,
            anomalyType: "SPEED_ANOMALY",
            severity,
            evidence: `Nộp ${answeredCount} câu trong ${duration} giây (trung bình ${secPerQuestion.toFixed(1)}s/câu), đạt ${att.score}/${att.maxScore} điểm.`,
            ipAddress: "Ghi nhận từ hệ thống chấm bài",
            status: "UNRESOLVED",
            detectedAt: att.createdAt || new Date().toISOString(),
          });
          existingKeys.add(sourceKey);
          newIncidentsCount += 1;
        }
      }
    } catch (err) {
      console.error("Error scanning attempts for anti-cheat:", err);
    }

    try {
      const logs = await db.audit.getRecent(300);
      const failureBuckets = new Map<string, { count: number; latestAt: string; ip: string; userId: string }>();
      const loginIpBuckets = new Map<string, Set<string>>();

      for (const log of logs) {
        const logTime = new Date(log.createdAt || (log as any).timestamp || Date.now()).getTime();
        const ageHours = (Date.now() - logTime) / (1000 * 60 * 60);
        if (ageHours > 24) continue;

        const actorId = log.userId || (log as any).actorId || "anonymous";
        const ip = log.ipAddress || "127.0.0.1";

        if (log.status === "FAILED" || log.status === "SECURITY_BLOCKED" || log.action === "LOGIN_FAILED") {
          const bucketKey = `${actorId}:${ip}`;
          const prev = failureBuckets.get(bucketKey) || {
            count: 0,
            latestAt: log.createdAt || new Date().toISOString(),
            ip,
            userId: actorId,
          };
          prev.count += 1;
          failureBuckets.set(bucketKey, prev);
        }

        if (log.action === "LOGIN_SUCCESS" && ip !== "::1" && ip !== "127.0.0.1") {
          const ips = loginIpBuckets.get(actorId) || new Set<string>();
          ips.add(ip);
          loginIpBuckets.set(actorId, ips);
        }
      }

      for (const [bucketKey, bucket] of failureBuckets.entries()) {
        if (bucket.count < 5) continue;
        const sourceKey = `audit_burst:${bucketKey}:${bucket.latestAt.slice(0, 13)}`;
        if (existingKeys.has(sourceKey)) continue;

        const user = await this.resolveUserInfo(bucket.userId);
        this.incidents.unshift({
          id: `sec-aud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          sourceKey,
          userId: bucket.userId,
          userName: user.name,
          userEmail: user.email,
          anomalyType: "BRUTE_FORCE_POLLING",
          severity: bucket.count >= 10 ? "CRITICAL" : "HIGH",
          evidence: `Phát hiện ${bucket.count} lần truy cập/đăng nhập thất bại hoặc bị chặn trong 24 giờ gần nhất.`,
          ipAddress: bucket.ip,
          status: "UNRESOLVED",
          detectedAt: bucket.latestAt,
        });
        existingKeys.add(sourceKey);
        newIncidentsCount += 1;
      }

      for (const [actorId, ips] of loginIpBuckets.entries()) {
        if (ips.size < 2) continue;
        const ipList = Array.from(ips);
        const sourceKey = `ip_hop:${actorId}:${ipList.sort().join(",")}`;
        if (existingKeys.has(sourceKey)) continue;

        const user = await this.resolveUserInfo(actorId);
        this.incidents.unshift({
          id: `sec-ip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          sourceKey,
          userId: actorId,
          userName: user.name,
          userEmail: user.email,
          anomalyType: "CONCURRENT_IP_HOPPING",
          severity: "MEDIUM",
          evidence: `Tài khoản đăng nhập từ ${ips.size} địa chỉ IP khác nhau (${ipList.slice(0, 3).join(", ")}) trong 24 giờ.`,
          ipAddress: ipList.slice(0, 2).join(" & "),
          status: "UNRESOLVED",
          detectedAt: new Date().toISOString(),
        });
        existingKeys.add(sourceKey);
        newIncidentsCount += 1;
      }
    } catch (err) {
      console.error("Error scanning audit logs for anti-cheat:", err);
    }

    this.lastScannedAt = new Date().toISOString();
    if (newIncidentsCount > 0) {
      this.persistToDisk();
    }
    return { newIncidentsCount, attemptsScanned: this.totalAttemptsScanned };
  }

  /**
   * Ingests live client telemetry reported by AntiCheatWrapper during an exam.
   */
  async recordClientTelemetry(params: {
    userId: string;
    userName: string;
    userEmail: string;
    examId?: string;
    examTitle?: string;
    eventType: "TAB_BLUR" | "WINDOW_BLUR" | "DEVTOOLS_ATTEMPT" | "COPY_TAMPER" | "DOM_INJECTION";
    warningCount: number;
    details?: string;
    ipAddress: string;
  }): Promise<{ recorded: boolean; incident?: SecurityIncident }> {
    this.loadFromDisk();

    const isImmediateTamper =
      params.eventType === "DEVTOOLS_ATTEMPT" || params.eventType === "DOM_INJECTION";

    if (!isImmediateTamper && params.warningCount < 3) {
      return { recorded: false };
    }

    const anomalyType: AnomalyType = isImmediateTamper ? "DEVTOOLS_TAMPER" : "TAB_BLUR_ABUSE";
    const severity: ThreatSeverity = isImmediateTamper
      ? "HIGH"
      : params.warningCount >= 8
        ? "CRITICAL"
        : params.warningCount >= 5
          ? "HIGH"
          : "MEDIUM";

    const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
    const existing = this.incidents.find(
      (i) =>
        i.status === "UNRESOLVED" &&
        i.userId === params.userId &&
        i.anomalyType === anomalyType &&
        (i.examId || "") === (params.examId || "") &&
        new Date(i.detectedAt).getTime() >= twoHoursAgo
    );

    const evidenceText = isImmediateTamper
      ? `Phát hiện thao tác can thiệp (${params.eventType})${params.details ? `: ${params.details}` : ""}.`
      : `Rời màn hình / chuyển cửa sổ ${params.warningCount} lần trong phiên thi${params.details ? ` (${params.details})` : ""}.`;

    if (existing) {
      existing.warningCount = Math.max(existing.warningCount || 0, params.warningCount);
      existing.severity = severity;
      existing.evidence = evidenceText;
      existing.ipAddress = params.ipAddress;
      existing.detectedAt = new Date().toISOString();
      this.persistToDisk();
      return { recorded: true, incident: existing };
    }

    const created: SecurityIncident = {
      id: `sec-live-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      sourceKey: `live:${params.userId}:${params.examId || "general"}:${anomalyType}:${Date.now()}`,
      userId: params.userId,
      userName: params.userName,
      userEmail: params.userEmail,
      examId: params.examId,
      examTitle: params.examTitle || "Phòng luyện thi HSA",
      anomalyType,
      severity,
      evidence: evidenceText,
      ipAddress: params.ipAddress,
      warningCount: params.warningCount,
      status: "UNRESOLVED",
      detectedAt: new Date().toISOString(),
    };

    this.incidents.unshift(created);
    this.persistToDisk();
    return { recorded: true, incident: created };
  }

  async getTelemetry(): Promise<SecurityTelemetry> {
    this.loadFromDisk();
    if (this.totalAttemptsScanned === 0) {
      await this.scanRealAttemptsAndLogs();
    }

    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const unresolved = this.incidents.filter((i) => i.status === "UNRESOLVED");
    const critical = unresolved.filter((i) => i.severity === "CRITICAL").length;
    const high = unresolved.filter((i) => i.severity === "HIGH").length;
    const bannedToday = this.incidents.filter(
      (i) =>
        i.status === "RESOLVED_BANNED" &&
        i.resolvedAt &&
        new Date(i.resolvedAt).getTime() >= startOfToday.getTime()
    ).length;
    const eventsLast24h = this.incidents.filter(
      (i) => now - new Date(i.detectedAt).getTime() <= 24 * 60 * 60 * 1000
    ).length;

    const penalty = Math.min(30, critical * 2.5 + high * 0.8);
    const integrityScorePercent = Number((100 - penalty).toFixed(1));

    return {
      unresolvedCount: unresolved.length,
      criticalCount: critical,
      bannedToday,
      eventsLast24h,
      totalAttemptsScanned: this.totalAttemptsScanned,
      integrityScorePercent,
      lastScannedAt: this.lastScannedAt,
    };
  }

  async getIncidents(filter?: { status?: string; severity?: string }) {
    this.loadFromDisk();
    let result = [...this.incidents].sort(
      (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
    );
    if (filter?.status && filter.status !== "ALL") {
      result = result.filter((i) => i.status === filter.status);
    }
    if (filter?.severity && filter.severity !== "ALL") {
      result = result.filter((i) => i.severity === filter.severity);
    }
    return result;
  }

  async resolveIncident(params: {
    incidentId: string;
    resolution: "BAN_USER" | "WARN_USER" | "INVALIDATE_EXAM" | "DISMISS";
    reason: string;
    actor: AdminActor;
  }) {
    this.loadFromDisk();
    return executeAdminAction({
      actor: params.actor,
      requiredPermission: "system.settings.write",
      actionName: `SECURITY_INCIDENT_RESOLVE_${params.resolution}`,
      targetType: "system",
      targetId: params.incidentId,
      reason: params.reason,
      input: params,
      validate: (input) => {
        const incident = this.incidents.find((i) => i.id === input.incidentId);
        if (!incident) return { valid: false, error: "Không tìm thấy sự cố an ninh" };
        if (!input.reason || input.reason.trim().length < 5) {
          return { valid: false, error: "Ghi chú xử lý bắt buộc tối thiểu 5 ký tự" };
        }
        return { valid: true };
      },
      handler: async (input) => {
        const incident = this.incidents.find((i) => i.id === input.incidentId)!;
        const beforeStatus = incident.status;

        if (input.resolution === "BAN_USER") {
          incident.status = "RESOLVED_BANNED";
          await userRepository.updateStatus(
            incident.userId,
            "banned",
            `Gian lận: ${incident.evidence}`,
            input.actor.id
          );
        } else if (input.resolution === "WARN_USER") {
          incident.status = "RESOLVED_WARNED";
        } else if (input.resolution === "INVALIDATE_EXAM") {
          incident.status = "RESOLVED_INVALIDATED";
        } else if (input.resolution === "DISMISS") {
          incident.status = "DISMISSED";
        }

        incident.resolvedAt = new Date().toISOString();
        incident.resolvedBy = input.actor.id;
        incident.resolutionNote = input.reason;
        this.persistToDisk();

        return {
          result: { incidentId: incident.id, status: incident.status },
          beforeState: { status: beforeStatus },
          afterState: { status: incident.status, resolution: input.resolution },
        };
      },
    });
  }
}

export const securityAnomalyService = new SecurityAnomalyService();
