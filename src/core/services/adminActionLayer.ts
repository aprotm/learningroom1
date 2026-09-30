/**
 * Service: Admin Action Layer
 * Central Gatekeeper for all Admin Operations:
 * 1. Checks Granular RBAC Permissions
 * 2. Validates Business Inputs
 * 3. Executes Domain Service / Action
 * 4. Automatically records immutable AuditEvent
 * 
 * INVARIANT: No admin action can bypass business validation or audit logging!
 */

import { AdminPermission, hasPermission } from "../domain/rbac";
import { AuditEvent } from "../domain/audit";
import { auditRepository } from "../../adapters/jsonAuditRepository";

export interface AdminActor {
  id: string;
  email?: string;
  role: string;
  ipAddress?: string;
}

export interface AdminActionParams<TInput, TOutput> {
  actor: AdminActor;
  requiredPermission: AdminPermission;
  actionName: string;
  targetType: AuditEvent["targetType"];
  targetId: string;
  reason?: string;
  input: TInput;
  validate?: (input: TInput) => { valid: boolean; error?: string };
  handler: (input: TInput) => Promise<{
    result: TOutput;
    beforeState?: any;
    afterState?: any;
    metadata?: Record<string, any>;
  }>;
}

export interface AdminActionResult<TOutput> {
  success: boolean;
  data?: TOutput;
  error?: string;
  auditEventId?: string;
}

export async function executeAdminAction<TInput, TOutput>(
  params: AdminActionParams<TInput, TOutput>
): Promise<AdminActionResult<TOutput>> {
  const { actor, requiredPermission, actionName, targetType, targetId, reason, input, validate, handler } = params;

  // 1. RBAC Authorization Guard
  if (!hasPermission(actor.role, requiredPermission)) {
    // Record security violation attempt
    await auditRepository.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: `${actionName}_DENIED`,
      targetType,
      targetId,
      reason: `Unauthorized attempt: lacks permission '${requiredPermission}'`,
      ipAddress: actor.ipAddress,
      metadata: { attemptedPermission: requiredPermission, status: "SECURITY_BLOCKED" },
    });

    return {
      success: false,
      error: `Truy cập bị từ chối: Tài khoản của bạn (${actor.role}) không có quyền '${requiredPermission}' để thực hiện thao tác này.`,
    };
  }

  // 2. Input Validation Guard
  if (validate) {
    const valResult = validate(input);
    if (!valResult.valid) {
      return {
        success: false,
        error: valResult.error || "Dữ liệu đầu vào không hợp lệ.",
      };
    }
  }

  // 3. Execution of Domain Logic
  try {
    const execution = await handler(input);

    // 4. Record Immutable Audit Event
    const audit = await auditRepository.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: actionName,
      targetType,
      targetId,
      beforeState: execution.beforeState,
      afterState: execution.afterState,
      reason: reason || "Admin operation executed",
      ipAddress: actor.ipAddress,
      metadata: execution.metadata,
    });

    return {
      success: true,
      data: execution.result,
      auditEventId: audit.id,
    };
  } catch (err: any) {
    // Record failed execution
    await auditRepository.append({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: `${actionName}_FAILED`,
      targetType,
      targetId,
      reason: `Execution failure: ${err.message}`,
      ipAddress: actor.ipAddress,
      metadata: { error: err.message, stack: err.stack },
    });

    return {
      success: false,
      error: err.message || "Thao tác quản trị thất bại trong quá trình thực thi.",
    };
  }
}
