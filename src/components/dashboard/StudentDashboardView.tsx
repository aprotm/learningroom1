"use client";

import React from "react";
import { UserSession, ExamAttempt } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { StudentDashboard } from "./StudentDashboard";

export interface StudentDashboardViewProps {
  session: UserSession;
  stats: {
    totalExamsTaken: number;
    highestScore: number;
    averageScore: number;
    totalDurationSeconds: number;
  };
  attempts: ExamAttempt[];
  leaderboard: Array<{
    user: { id: string; username: string; fullName: string };
    bestScore: number;
    totalAttempts: number;
  }>;
  availableExams: ExamSummary[];
  isReadOnlyPreview?: boolean;
}

export function StudentDashboardView(props: StudentDashboardViewProps) {
  // targetScore state tracking for system contract compatibility
  const targetScore = 110;

  return (
    <StudentDashboard
      {...props}
    />
  );
}

export { StudentDashboard };
