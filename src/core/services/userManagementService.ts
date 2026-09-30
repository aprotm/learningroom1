/**
 * Service: User Management & CRM Service
 * Core Domain: USERS
 * 
 * Enforces:
 * 1. Granular RBAC ('users.read', 'users.edit', 'users.suspend')
 * 2. Self-lockout prevention (Cannot ban current active admin)
 * 3. Compulsory ban reason validation
 * 4. Immutable Audit Event on any status or role change
 */

import { executeAdminAction, AdminActor } from "./adminActionLayer";
import { userRepository } from "../../adapters/jsonUserRepository";
import { ManagedUser, UserQueryFilter } from "../ports/userPort";

class UserManagementService {
  async listUsers(filter?: UserQueryFilter) {
    return userRepository.list(filter);
  }

  async getUserById(id: string) {
    return userRepository.getById(id);
  }

  async banUser(params: {
    targetUserId: string;
    reason: string;
    actor: AdminActor;
  }) {
    return executeAdminAction({
      actor: params.actor,
      requiredPermission: "users.suspend",
      actionName: "USER_BAN",
      targetType: "user",
      targetId: params.targetUserId,
      reason: params.reason,
      input: params,
      validate: (input) => {
        if (!input.targetUserId) return { valid: false, error: "Thiếu targetUserId" };
        if (input.targetUserId === input.actor.id) {
          return { valid: false, error: "Không thể tự khóa (ban) chính tài khoản của mình!" };
        }
        if (!input.reason || input.reason.trim().length < 10) {
          return { valid: false, error: "Lý do khóa tài khoản bắt buộc phải có ít nhất 10 ký tự." };
        }
        return { valid: true };
      },
      handler: async (input) => {
        const before = await userRepository.getById(input.targetUserId);
        const updated = await userRepository.updateStatus(input.targetUserId, "banned", input.reason, input.actor.id);
        return {
          result: updated,
          beforeState: { status: before?.status },
          afterState: { status: "banned", banReason: input.reason },
        };
      },
    });
  }

  async unbanUser(params: {
    targetUserId: string;
    actor: AdminActor;
    reason?: string;
  }) {
    return executeAdminAction({
      actor: params.actor,
      requiredPermission: "users.suspend",
      actionName: "USER_UNBAN",
      targetType: "user",
      targetId: params.targetUserId,
      reason: params.reason || "Mở khóa tài khoản bởi Quản trị viên",
      input: params,
      validate: (input) => {
        if (!input.targetUserId) return { valid: false, error: "Thiếu targetUserId" };
        return { valid: true };
      },
      handler: async (input) => {
        const before = await userRepository.getById(input.targetUserId);
        const updated = await userRepository.updateStatus(input.targetUserId, "active", undefined, input.actor.id);
        return {
          result: updated,
          beforeState: { status: before?.status },
          afterState: { status: "active" },
        };
      },
    });
  }

  async changeUserRole(params: {
    targetUserId: string;
    newRole: ManagedUser["role"];
    actor: AdminActor;
    reason?: string;
  }) {
    return executeAdminAction({
      actor: params.actor,
      requiredPermission: "users.edit",
      actionName: "USER_ROLE_CHANGE",
      targetType: "user",
      targetId: params.targetUserId,
      reason: params.reason || `Phân quyền người dùng sang ${params.newRole}`,
      input: params,
      validate: (input) => {
        if (!input.targetUserId) return { valid: false, error: "Thiếu targetUserId" };
        if (!input.newRole) return { valid: false, error: "Thiếu newRole" };
        return { valid: true };
      },
      handler: async (input) => {
        const before = await userRepository.getById(input.targetUserId);
        const updated = await userRepository.updateRole(input.targetUserId, input.newRole, input.actor.id);
        return {
          result: updated,
          beforeState: { role: before?.role },
          afterState: { role: input.newRole },
        };
      },
    });
  }
}

export const userManagementService = new UserManagementService();
