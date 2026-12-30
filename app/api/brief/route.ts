
import { NextResponse } from "next/server";
import { generateBrief } from "@/lib/brief-generation";
import { DocumentTypeSchema } from "@/lib/brief-schema";
import { AnalysisResponseSchema } from "@/lib/schema";
import { readJsonBody } from "@/lib/request-body";

export async function POST(request: Request) {
  const result = await readJsonBody(request, 500 * 1024);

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
    Array.isArray(data)
  ) {
    return NextResponse.json(
      { error: "Invalid request data." },
      { status: 400 }
    );
  }

  const body = data as Record<string, unknown>;

  if (
    typeof body.originalRequest !== "string" ||
    !body.originalRequest.trim() ||
    body.originalRequest.length > 20000
  ) {
    return NextResponse.json(
      { error: "Please provide a valid project description under 20,000 characters." },
      { status: 400 }
    );
  }

  const documentType = DocumentTypeSchema.safeParse(body.documentType);
  const analysis = AnalysisResponseSchema.safeParse(body.analysis);

  const requirements = AnalysisResponseSchema.shape.confirmed.safeParse(
    body.requirements
  );

  const deliverables = AnalysisResponseSchema.shape.deliverables.safeParse(
    body.deliverables
  );

  if (
    !documentType.success ||
    !analysis.success ||
    !requirements.success ||
    !deliverables.success ||
    typeof body.answers !== "object" ||
    body.answers === null ||
    Array.isArray(body.answers)
  ) {
    return NextResponse.json(
      { error: "Invalid or incomplete document-generation data." },
      { status: 400 }
    );
  }

  const answers = body.answers as Record<string, unknown>;

  if (
    Object.keys(answers).length > 100 ||
    !Object.values(answers).every(
      (answer) =>
        typeof answer === "string" &&
        answer.length <= 5000
    )
  ) {
    return NextResponse.json(
      { error: "Invalid clarification answers." },
      { status: 400 }
    );
  }

  try {
    const document = await generateBrief({
      originalRequest: body.originalRequest.trim(),
      documentType: documentType.data,
      analysis: analysis.data,
      requirements: requirements.data,
      answers: answers as Record<string, string>,
      deliverables: deliverables.data,
    });

    return NextResponse.json(document);
  } catch (error) {
    console.error("Brief generation API error:", error);

    return NextResponse.json(
      { error: "Document generation failed. Please try again." },
      { status: 500 }
    );
  }
}
