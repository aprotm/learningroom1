export type AnnouncementCategory = "system" | "exam" | "maintenance" | "internal";

export type AnnouncementPriority = "normal" | "important" | "urgent";

export type AnnouncementAudience = "all" | "students" | "staff";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  audience: AnnouncementAudience;
  authorId: string;
  authorName: string;
  authorRole: string;
  isPinned: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnnouncementInput {
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  audience: AnnouncementAudience;
  isPinned?: boolean;
  authorId: string;
  authorName: string;
  authorRole: string;
}

export interface UpdateAnnouncementInput {
  title?: string;
  content?: string;
  category?: AnnouncementCategory;
  priority?: AnnouncementPriority;
  audience?: AnnouncementAudience;
  isPinned?: boolean;
  isActive?: boolean;
}
