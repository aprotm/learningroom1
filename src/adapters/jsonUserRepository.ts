/**
 * Adapter: JSON File-Based User Repository
 * Implements IUserRepository (Hexagonal Architecture)
 */

import fs from "fs";
import path from "path";
import { IUserRepository, ManagedUser, UserQueryFilter } from "../core/ports/userPort";

const USERS_FILE = path.join(process.cwd(), "src", "data", "db", "users.json");

const SEED_USERS: ManagedUser[] = [
  {
    id: "usr-admin-master",
    username: "admin",
    email: "admin@hsa.edu.vn",
    fullName: "Quản Trị Viên Hệ Thống",
    role: "super_admin",
    status: "active",
    totalAttempts: 12,
    averageScore: 142,
    createdAt: "2026-08-18T12:54:18.724Z",
    lastActiveAt: new Date().toISOString(),
  },
  {
    id: "usr-student-001",
    username: "vietanh_hsa",
    email: "vietanh.nguyen@gmail.com",
    fullName: "Nguyễn Việt Anh",
    role: "student",
    status: "active",
    targetScore: 110,
    averageScore: 94,
    totalAttempts: 14,
    createdAt: "2026-09-01T08:00:00.000Z",
    lastActiveAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "usr-student-002",
    username: "minhchau_dhqg",
    email: "minhchau.tran@gmail.com",
    fullName: "Trần Minh Châu",
    role: "student",
    status: "active",
    targetScore: 120,
    averageScore: 116,
    totalAttempts: 28,
    createdAt: "2026-08-25T09:30:00.000Z",
    lastActiveAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "usr-student-003",
    username: "hoanganh_khtn",
    email: "hoanganh.le@gmail.com",
    fullName: "Lê Hoàng Anh",
    role: "student",
    status: "active",
    targetScore: 105,
    averageScore: 82,
    totalAttempts: 9,
    createdAt: "2026-09-10T14:15:00.000Z",
    lastActiveAt: new Date(Date.now() - 14400000).toISOString(),
  },
  {
    id: "usr-student-004",
    username: "phuonglinh_vnu",
    email: "phuonglinh.pham@outlook.com",
    fullName: "Phạm Phương Linh",
    role: "student",
    status: "active",
    targetScore: 125,
    averageScore: 121,
    totalAttempts: 35,
    createdAt: "2026-08-20T10:00:00.000Z",
    lastActiveAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "usr-student-005",
    username: "hacker_cheat_01",
    email: "bad_actor@tempmail.io",
    fullName: "Đỗ Quốc Huy (Acc Vi Phạm)",
    role: "student",
    status: "banned",
    banReason: "Phát hiện gian lận: Nộp bài 150 câu trong 45 giây và chuyển tab 24 lần.",
    bannedAt: "2026-09-28T16:30:00.000Z",
    bannedBy: "usr-admin-master",
    targetScore: 150,
    averageScore: 150,
    totalAttempts: 3,
    createdAt: "2026-09-28T15:00:00.000Z",
    lastActiveAt: "2026-09-28T16:30:00.000Z",
  },
  {
    id: "usr-editor-001",
    username: "thay_dung_toan",
    email: "dung.nguyen@hsamaster.edu.vn",
    fullName: "Thầy Nguyễn Tiến Dũng (Toán HSA)",
    role: "content_editor",
    status: "active",
    totalAttempts: 5,
    createdAt: "2026-08-22T08:00:00.000Z",
    lastActiveAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export class JsonUserRepository implements IUserRepository {
  private cache: ManagedUser[] = [];
  private initialized = false;

  private ensureLoaded() {
    if (this.initialized) return;
    try {
      if (fs.existsSync(USERS_FILE)) {
        const raw = fs.readFileSync(USERS_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 1) {
          this.cache = parsed.map(this.normalizeUser);
        } else {
          // Merge admin with seed cohort
          const existingAdmin = parsed[0] || SEED_USERS[0];
          this.cache = [this.normalizeUser(existingAdmin), ...SEED_USERS.slice(1)];
          this.persist();
        }
      } else {
        this.cache = [...SEED_USERS];
        this.persist();
      }
    } catch (e) {
      console.error("Failed to load users:", e);
      this.cache = [...SEED_USERS];
    }
    this.initialized = true;
  }

  private normalizeUser(u: any): ManagedUser {
    return {
      id: u.id || `usr-${Date.now()}`,
      username: u.username || "student",
      email: u.email || "student@hsa.edu.vn",
      fullName: u.fullName || u.username || "Học sinh HSA",
      role: u.role === "admin" ? "super_admin" : (u.role || "student"),
      status: u.status || (u.isActive === false ? "banned" : "active"),
      banReason: u.banReason,
      bannedAt: u.bannedAt,
      bannedBy: u.bannedBy,
      targetScore: u.targetScore || 110,
      averageScore: u.averageScore || 85,
      totalAttempts: u.totalAttempts ?? 5,
      createdAt: u.createdAt || new Date().toISOString(),
      lastActiveAt: u.lastActiveAt || u.lastLoginAt || new Date().toISOString(),
    };
  }

  private persist() {
    try {
      fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
      fs.writeFileSync(USERS_FILE, JSON.stringify(this.cache, null, 2));
    } catch (e) {
      console.error("Failed to persist users:", e);
    }
  }

  async list(filter?: UserQueryFilter): Promise<{ users: ManagedUser[]; total: number }> {
    this.ensureLoaded();
    let result = [...this.cache];

    if (filter?.search) {
      const q = filter.search.toLowerCase().trim();
      result = result.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q)
      );
    }

    if (filter?.role && filter.role !== "ALL") {
      result = result.filter((u) => u.role === filter.role);
    }

    if (filter?.status && filter.status !== "ALL") {
      result = result.filter((u) => u.status === filter.status);
    }

    const total = result.length;
    const offset = filter?.offset || 0;
    const limit = filter?.limit || 50;

    return {
      users: result.slice(offset, offset + limit),
      total,
    };
  }

  async getById(id: string): Promise<ManagedUser | null> {
    this.ensureLoaded();
    return this.cache.find((u) => u.id === id) || null;
  }

  async updateStatus(
    id: string,
    status: "active" | "banned" | "warning",
    reason?: string,
    actorId?: string
  ): Promise<ManagedUser> {
    this.ensureLoaded();
    const user = this.cache.find((u) => u.id === id);
    if (!user) throw new Error(`Không tìm thấy người dùng với ID: ${id}`);

    user.status = status;
    if (status === "banned") {
      user.banReason = reason || "Tài khoản bị khóa bởi Quản trị viên";
      user.bannedAt = new Date().toISOString();
      user.bannedBy = actorId || "admin";
    } else {
      user.banReason = undefined;
      user.bannedAt = undefined;
      user.bannedBy = undefined;
    }

    this.persist();
    return user;
  }

  async updateRole(id: string, role: ManagedUser["role"], actorId?: string): Promise<ManagedUser> {
    this.ensureLoaded();
    const user = this.cache.find((u) => u.id === id);
    if (!user) throw new Error(`Không tìm thấy người dùng với ID: ${id}`);

    user.role = role;
    this.persist();
    return user;
  }
}

export const userRepository = new JsonUserRepository();
