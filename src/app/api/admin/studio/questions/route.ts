import { NextResponse } from "next/server";
import { getStudioQuestions, updateStudioQuestion } from "@/lib/studioService";
import { getCurrentSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const book = searchParams.get("book") || undefined;
    const subject = searchParams.get("subject") || undefined;
    const status = searchParams.get("status") || undefined;
    const category = searchParams.get("category") || undefined;
    const subcategory = searchParams.get("subcategory") || undefined;
    const search = searchParams.get("search") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const result = await getStudioQuestions({
      book,
      subject,
      status,
      category,
      subcategory,
      search,
      page,
      limit,
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error("Studio Questions API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch studio questions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const body = await request.json();
    const { id, ...patch } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing question ID" },
        { status: 400 }
      );
    }

    const result = await updateStudioQuestion(id, patch);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Studio Question Update Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update question" },
      { status: 500 }
    );
  }
}
