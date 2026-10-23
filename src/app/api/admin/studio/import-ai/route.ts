import { NextResponse } from "next/server";
import { importAiBatch } from "@/lib/studioService";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawJson = body.raw_json || body.rawJson;

    if (!rawJson || typeof rawJson !== "string") {
      return NextResponse.json(
        { success: false, error: "Missing raw_json string payload" },
        { status: 400 }
      );
    }

    const result = await importAiBatch(rawJson);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Studio Import AI Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to import AI batch" },
      { status: 400 }
    );
  }
}
