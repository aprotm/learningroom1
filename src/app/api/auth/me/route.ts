import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    const session = await getCurrentSession();
    return NextResponse.json({
      success: true,
      user: session,
      isAdmin: session?.role === "admin",
    });
  } catch (err: any) {
    return NextResponse.json({
      success: false,
      user: null,
      isAdmin: false,
    });
  }
}
