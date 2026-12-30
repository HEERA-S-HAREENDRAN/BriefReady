
import { getAI, withGeminiRetry } from "./gemini";
import { getBriefPrompt } from "./brief-prompt";
import { GeneratedDocumentSchema, type DocumentType } from "./brief-schema";
import type { AnalysisResponse } from "./schema";

type GenerateBriefInput = {
  originalRequest: string;
  documentType: DocumentType;
  analysis: AnalysisResponse;
  requirements: AnalysisResponse["confirmed"];
  answers: Record<string, string>;
  deliverables: AnalysisResponse["deliverables"];
};

export async function generateBrief(input: GenerateBriefInput) {
  const ai = getAI();
  const model = process.env.GEMINI_MODEL;

  if (!model) {
    throw new Error("GEMINI_MODEL is not configured.");
  }

  const prompt = `
${getBriefPrompt(input.documentType)}

PROJECT INFORMATION:

${JSON.stringify(
  {
    originalRequest: input.originalRequest,
    analysis: input.analysis,
    reviewedRequirements: input.requirements,
    clarificationAnswers: input.answers,
    approvedDeliverables: input.deliverables,
  },
  null,
  2
)}
`;

  const response = await withGeminiRetry(() =>
  ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  })
);

  const responseText = response.text;

  if (!responseText) {
    throw new Error("The AI returned an empty document.");
  }

  let parsedResponse: unknown;

  try {
    parsedResponse = JSON.parse(responseText);
  } catch {
    throw new Error("The AI returned invalid JSON.");
  }

  const validation = GeneratedDocumentSchema.safeParse(parsedResponse);

  if (!validation.success) {
    console.error("Document validation failed:", validation.error.flatten());

    throw new Error("The generated document did not match the required structure.");
  }

  return validation.data;
}
