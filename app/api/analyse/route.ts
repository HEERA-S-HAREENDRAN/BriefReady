import { NextResponse } from "next/server";
import { analyseRequest } from "@/lib/analysis";

export async function POST(request: Request) {
  let data;

  try {
    data = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON format." },
      { status: 400 }
    );
  }

  if (
    typeof data?.request !== "string" ||
    data.request.trim() === ""
  ) {
    return NextResponse.json(
      { error: "Please provide a project description." },
      { status: 400 }
    );
  }

  try {
    const analysis = await analyseRequest(data.request.trim());

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analysis API error:", error);

    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}