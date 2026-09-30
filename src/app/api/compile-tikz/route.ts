import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const { tikzCode, fileName } = await req.json();

    if (!tikzCode || typeof tikzCode !== "string") {
      return NextResponse.json({ error: "Missing or invalid tikzCode" }, { status: 400 });
    }

    const texDocument = `\\documentclass[tikz,border=6pt]{standalone}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath,amssymb}
\\usepackage{tikz}
\\usetikzlibrary{arrows.meta,calc}
\\begin{document}
${tikzCode}
\\end{document}`;

    // Call Kroki TikZ service
    const response = await fetch("https://kroki.io/tikz/svg", {
      method: "POST",
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) HSA-Platform/1.0",
      },
      body: texDocument,
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: "LaTeX TikZ compilation failed", details: errorText },
        { status: 400 }
      );
    }

    const svgContent = await response.text();

    // Optionally save to public/tikz if fileName is provided
    let publicUrl: string | null = null;
    if (fileName && typeof fileName === "string") {
      const sanitizedName = fileName.replace(/[^a-zA-Z0-9_-]/g, "") + ".svg";
      const publicDir = path.join(process.cwd(), "public", "tikz");
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true });
      }
      fs.writeFileSync(path.join(publicDir, sanitizedName), svgContent, "utf-8");
      publicUrl = `/tikz/${sanitizedName}`;
    }

    return NextResponse.json({
      success: true,
      svg: svgContent,
      publicUrl,
      sizeBytes: Buffer.byteLength(svgContent, "utf-8"),
    });
  } catch (error: any) {
    console.error("TikZ API Error:", error);
    return NextResponse.json(
      { error: "Internal server error during TikZ compilation", details: error.message },
      { status: 500 }
    );
  }
}
