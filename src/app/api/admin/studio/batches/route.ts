import { NextResponse } from "next/server";
import { getStudioBatches } from "@/lib/studioService";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get("subject") || "all";

    const batches = await getStudioBatches(subject);
    return NextResponse.json({ success: true, ...batches });
  } catch (error: any) {
    console.error("Studio Batches API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch studio batches" },
      { status: 500 }
    );
  }
}
