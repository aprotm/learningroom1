import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAllExams } from "@/lib/examService";
import { userRepository } from "@/adapters/jsonUserRepository";
import { StudentDashboardView } from "@/components/dashboard/StudentDashboardView";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { VIEW_AS_COOKIE_NAME } from "@/components/layout/ViewAsStudentBanner";

export const dynamic = "force-dynamic";

interface StudentDashboardPageProps {
  searchParams?: Promise<{ viewAs?: string }>;
}

export default async function StudentDashboardPage({ searchParams }: StudentDashboardPageProps) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login?from=/dashboard");
  }

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const cookieStore = await cookies();
  const viewAsCookie = cookieStore.get(VIEW_AS_COOKIE_NAME)?.value;
  const requestedViewAsId = resolvedSearchParams.viewAs || (viewAsCookie ? decodeURIComponent(viewAsCookie) : undefined);

  let effectiveSession = session;
  let effectiveUserId = session.userId;
  let isReadOnlyPreview = false;

  // Strictly only Admin sessions can observe another student's real telemetry in read-only mode
  if (session.role === "admin" && requestedViewAsId) {
    const targetStudent = await userRepository.getById(requestedViewAsId).catch(() => null);
    if (targetStudent) {
      effectiveUserId = targetStudent.id;
      isReadOnlyPreview = true;
      effectiveSession = {
        ...session,
        userId: targetStudent.id,
        username: targetStudent.username,
        fullName: targetStudent.fullName,
        email: targetStudent.email,
        avatarUrl: (targetStudent as { avatarUrl?: string }).avatarUrl,
        role: "student",
      };
    }
  }

  const stats = await db.attempts.getUserStats(effectiveUserId).catch((e: unknown) => {
    console.error("Error in getUserStats:", e);
    return { totalExamsTaken: 0, highestScore: 0, averageScore: 0, totalDurationSeconds: 0 };
  });

  const attempts = await db.attempts.getByUserId(effectiveUserId).catch((e: unknown) => {
    console.error("Error in getByUserId:", e);
    return [];
  });

  const leaderboard = await db.attempts.getLeaderboard(10).catch((e: unknown) => {
    console.error("Error in getLeaderboard:", e);
    return [];
  });

  const availableExams = await getAllExams().catch((e: unknown) => {
    console.error("Error in getAllExams:", e);
    return [];
  });

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#141413] flex flex-col font-sans selection:bg-[#047857] selection:text-white">
      <Header />
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 flex-1">
        <StudentDashboardView
          session={effectiveSession}
          stats={stats}
          attempts={attempts}
          leaderboard={leaderboard}
          availableExams={availableExams}
          isReadOnlyPreview={isReadOnlyPreview}
        />
      </main>
      <Footer />
    </div>
  );
}
