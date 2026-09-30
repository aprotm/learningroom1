/**
 * Port: User Repository Port (Hexagonal Architecture)
 * Core Domain: USERS
 */

export interface ManagedUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: "super_admin" | "content_editor" | "academic_reviewer" | "operations_manager" | "student_view_only" | "student" | "admin";
  status: "active" | "banned" | "warning";
  banReason?: string;
  bannedAt?: string;
  bannedBy?: string;
  targetScore?: number;
  averageScore?: number;
  totalAttempts: number;
  createdAt: string;
  lastActiveAt?: string;
}

export interface UserQueryFilter {
  search?: string;
  role?: string;
  status?: string;
  offset?: number;
  limit?: number;
}

export interface IUserRepository {
  list(filter?: UserQueryFilter): Promise<{ users: ManagedUser[]; total: number }>;
  getById(id: string): Promise<ManagedUser | null>;
  updateStatus(id: string, status: "active" | "banned" | "warning", reason?: string, actorId?: string): Promise<ManagedUser>;
  updateRole(id: string, role: ManagedUser["role"], actorId?: string): Promise<ManagedUser>;
}
