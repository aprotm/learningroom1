/**
 * Domain Types: Granular Role-Based Access Control (RBAC)
 * HSA Master Admin Control Plane
 */

export type AdminPermission =
  // 01. Content Intelligence
  | "questions.read"
  | "questions.create"
  | "questions.edit"
  | "questions.publish"
  | "questions.delete"
  | "questions.lint"
  // 02. Assessment
  | "exams.read"
  | "exams.create"
  | "exams.edit"
  | "exams.publish"
  | "exams.regrade"
  // 03. Learning
  | "courses.read"
  | "courses.edit"
  | "skills.manage"
  // 04. User CRM
  | "users.read"
  | "users.edit"
  | "users.suspend"
  | "users.view_as"
  // 05. AI Operations
  | "ai.jobs.read"
  | "ai.jobs.retry"
  | "ai.jobs.cancel"
  // 06. Analytics
  | "analytics.read"
  // 07. Security & Operations
  | "security.audit.read"
  | "system.health.read"
  | "system.settings.write"
  | "system.break_glass";

export type AdminRole = 
  | "super_admin" 
  | "content_editor" 
  | "academic_reviewer" 
  | "operations_manager" 
  | "student_view_only";

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  super_admin: [
    "questions.read", "questions.create", "questions.edit", "questions.publish", "questions.delete", "questions.lint",
    "exams.read", "exams.create", "exams.edit", "exams.publish", "exams.regrade",
    "courses.read", "courses.edit", "skills.manage",
    "users.read", "users.edit", "users.suspend", "users.view_as",
    "ai.jobs.read", "ai.jobs.retry", "ai.jobs.cancel",
    "analytics.read",
    "security.audit.read", "system.health.read", "system.settings.write", "system.break_glass"
  ],
  content_editor: [
    "questions.read", "questions.create", "questions.edit", "questions.lint",
    "courses.read", "courses.edit", "skills.manage",
    "ai.jobs.read"
  ],
  academic_reviewer: [
    "questions.read", "questions.lint", "questions.publish",
    "exams.read", "exams.create", "exams.edit", "exams.publish",
    "analytics.read", "skills.manage"
  ],
  operations_manager: [
    "ai.jobs.read", "ai.jobs.retry", "ai.jobs.cancel",
    "system.health.read", "security.audit.read", "analytics.read", "users.read"
  ],
  student_view_only: [
    "questions.read", "exams.read", "courses.read"
  ]
};

/**
 * Kiểm tra phân quyền Granular RBAC
 */
export function hasPermission(role: string | undefined, permission: AdminPermission): boolean {
  if (!role) return false;
  // Super admin fallback for legacy 'admin' string
  if (role === "admin" || role === "super_admin") return true;

  const perms = ROLE_PERMISSIONS[role as AdminRole];
  if (!perms) return false;
  return perms.includes(permission);
}
