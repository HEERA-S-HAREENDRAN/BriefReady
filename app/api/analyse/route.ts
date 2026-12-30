
import { NextResponse } from "next/server";
import { analyseRequest } from "@/lib/analysis";
import { readJsonBody } from "@/lib/request-body";

export async function POST(request: Request) {
  const result = await readJsonBody(request, 100 * 1024);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  const data = result.data;

  if (
    typeof data !== "object" ||
    data === null ||
    typeof (data as Record<string, unknown>).request !== "string"
  ) {
    return NextResponse.json(
      { error: "Please provide a valid project description." },
      { status: 400 }
    );
  }

  const projectRequest = (
    data as Record<string, unknown>
  ).request as string;

  if (!projectRequest.trim()) {
    return NextResponse.json(
      { error: "Please provide a project description." },
      { status: 400 }
    );
  }

  if (projectRequest.length > 20000) {
    return NextResponse.json(
      { error: "Project description must be under 20,000 characters." },
      { status: 400 }
    );
  }

  try {
    const analysis = await analyseRequest(projectRequest.trim());
    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analysis API error:", error);

    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
