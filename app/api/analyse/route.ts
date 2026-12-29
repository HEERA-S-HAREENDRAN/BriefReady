import { AnalysisResponseSchema } from "@/lib/schema";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (
      typeof data.request !== "string" ||
      data.request.trim() === ""
    ) {
      return NextResponse.json(
        { error: "Please provide a project description." },
        { status: 400 }
      );
    }

    const analysis = {
  confirmed: [
    {
      id: "REQ-001",
      text: "Users must be able to browse events.",
      category: "Functionality",
      priority: null,
      evidence: "users can browse events"
    },
    {
      id: "REQ-002",
      text: "Users must be able to book tickets.",
      category: "Functionality",
      priority: null,
      evidence: "book tickets"
    },
    {
      id: "REQ-003",
      text: "The website must have a modern design.",
      category: "Design",
      priority: null,
      evidence: "modern design"
    }
  ],
  ambiguous: [
    {
      id: "AMB-001",
      text: "The website must support 500 users.",
      evidence: "support 500 users",
      reason: "It is unclear whether 500 users means registered users or simultaneous users.",
      question: "Should 500 users be able to access the website simultaneously?"
    }
  ],
  missing: [
    {
      id: "MIS-001",
      text: "Payment processing method has not been specified.",
      category: "Business",
      reason: "The request mentions ticket booking but does not explain how payments should work.",
      question: "Should users pay online when booking tickets?"
    }
  ],
  deliverables: [
    {
      id: "DEL-001",
      text: "Event browsing interface.",
      category: "Functionality",
      source: "confirmed"
    },
    {
      id: "DEL-002",
      text: "Ticket booking functionality.",
      category: "Functionality",
      source: "confirmed"
    },
    {
      id: "DEL-003",
      text: "Modern website interface.",
      category: "Design",
      source: "confirmed"
    }
  ],
  questions: [
    {
      id: "QUE-001",
      text: "Should 500 users be able to access the website simultaneously?",
      relatedTo: "AMB-001",
      importance: "High"
    },
    {
      id: "QUE-002",
      text: "Should users pay online when booking tickets?",
      relatedTo: "MIS-001",
      importance: "High"
    }
  ]
};

const validatedAnalysis = AnalysisResponseSchema.safeParse(analysis);

if (!validatedAnalysis.success) {
  return NextResponse.json(
    { error: "Analysis response validation failed." },
    { status: 500 }
  );
}

return NextResponse.json(validatedAnalysis.data);

  } catch {
    return NextResponse.json(
      { error: "Invalid JSON format." },
      { status: 400 }
    );
  }
}