/**
 * Core Service: System State & Emergency Break-Glass Controls
 * Hexagonal Domain Service handling Maintenance Mode and Submission Locking
 */

import fs from "fs";
import path from "path";
import { JsonAuditRepository } from "../../adapters/jsonAuditRepository";

const SYSTEM_STATE_FILE = path.join(process.cwd(), "src", "data", "db", "system_state.json");

export interface SystemEmergencyState {
  maintenanceMode: boolean;
  pauseSubmissions: boolean;
  lastUpdated: string;
  updatedBy: string;
  maintenanceReason?: string;
  pauseReason?: string;
  revocationCount?: number;
}

const DEFAULT_STATE: SystemEmergencyState = {
  maintenanceMode: false,
  pauseSubmissions: false,
  lastUpdated: new Date().toISOString(),
  updatedBy: "usr-admin-master",
  maintenanceReason: "",
  pauseReason: "",
};

export class SystemStateService {
  private auditRepo: JsonAuditRepository;

  constructor() {
    this.auditRepo = new JsonAuditRepository();
  }

  public getState(): SystemEmergencyState {
    try {
      if (fs.existsSync(SYSTEM_STATE_FILE)) {
        const raw = fs.readFileSync(SYSTEM_STATE_FILE, "utf-8");
        return { ...DEFAULT_STATE, ...JSON.parse(raw) };
      }
    } catch (e) {
      console.error("Error reading system state, fallback to default:", e);
    }
    return DEFAULT_STATE;
  }

  private saveState(state: SystemEmergencyState) {
    try {
      fs.mkdirSync(path.dirname(SYSTEM_STATE_FILE), { recursive: true });
      fs.writeFileSync(SYSTEM_STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
    } catch (e) {
      console.error("Error saving system state:", e);
    }
  }

  public async setMaintenanceMode(
    enabled: boolean, 
    reason: string = "Admin toggled maintenance mode via Control Plane",
    actor: { id: string; email: string; role: string; ipAddress?: string }
  ): Promise<SystemEmergencyState> {
    const current = this.getState();
    const beforeState = { ...current };

    current.maintenanceMode = enabled;
    current.maintenanceReason = enabled ? reason : "";
    current.lastUpdated = new Date().toISOString();
    current.updatedBy = actor.id || "usr-admin-master";

    this.saveState(current);

    await this.auditRepo.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: enabled ? "BREAK_GLASS_MAINTENANCE_ENABLED" : "BREAK_GLASS_MAINTENANCE_DISABLED",
      targetType: "system",
      targetId: "maintenance_mode",
      beforeState: { maintenanceMode: beforeState.maintenanceMode },
      afterState: { maintenanceMode: enabled },
      reason: reason || (enabled ? "Kích hoạt chế độ bảo trì hệ thống" : "Tắt bảo trì, khôi phục hệ thống"),
      ipAddress: actor.ipAddress,
      metadata: { enabled, timestamp: current.lastUpdated },
    });

    return current;
  }

  public async setPauseSubmissions(
    enabled: boolean, 
    reason: string = "Admin toggled submission lock via Control Plane",
    actor: { id: string; email: string; role: string; ipAddress?: string }
  ): Promise<SystemEmergencyState> {
    const current = this.getState();
    const beforeState = { ...current };

    current.pauseSubmissions = enabled;
    current.pauseReason = enabled ? reason : "";
    current.lastUpdated = new Date().toISOString();
    current.updatedBy = actor.id || "usr-admin-master";

    this.saveState(current);

    await this.auditRepo.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: enabled ? "BREAK_GLASS_SUBMISSIONS_PAUSED" : "BREAK_GLASS_SUBMISSIONS_RESUMED",
      targetType: "system",
      targetId: "pause_submissions",
      beforeState: { pauseSubmissions: beforeState.pauseSubmissions },
      afterState: { pauseSubmissions: enabled },
      reason: reason || (enabled ? "Khóa endpoint nộp bài thi" : "Mở lại nộp bài thi bình thường"),
      ipAddress: actor.ipAddress,
      metadata: { enabled, timestamp: current.lastUpdated },
    });

    return current;
  }

  public async revokeAllSessions(
    reason: string = "Emergency session revocation requested by administrator",
    actor: { id: string; email: string; role: string; ipAddress?: string }
  ): Promise<SystemEmergencyState> {
    const current = this.getState();
    current.revocationCount = (current.revocationCount || 0) + 1;
    current.lastUpdated = new Date().toISOString();
    current.updatedBy = actor.id || "usr-admin-master";

    this.saveState(current);

    await this.auditRepo.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "BREAK_GLASS_ALL_SESSIONS_REVOKED",
      targetType: "break_glass",
      targetId: "jwt_sessions",
      reason: reason || "Thu hồi tất cả phiên đăng nhập hệ thống",
      ipAddress: actor.ipAddress,
      metadata: { revocationCount: current.revocationCount, timestamp: current.lastUpdated },
    });

    return current;
  }
}
