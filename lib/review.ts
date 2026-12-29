import { getAI } from "@/lib/gemini";
import { REVIEW_PROMPT } from "@/lib/review-prompt";
import { ReviewResponseSchema } from "@/lib/review-schema";
import type { AnalysisResponse } from "@/lib/schema";

export async function reviewAnalysis(
  originalRequest: string,
  analysis: AnalysisResponse
) {
  const model = process.env.GEMINI_MODEL;

  if (!model) {
    throw new Error("GEMINI_MODEL is not configured.");
  }

  const ai = getAI();

  const response = await ai.models.generateContent({
    model,
    contents: `
${REVIEW_PROMPT}

ORIGINAL PROJECT DESCRIPTION:
${originalRequest}

PROPOSED ANALYSIS:
${JSON.stringify(analysis, null, 2)}
`,
    config: {
      responseMimeType: "application/json"
    }
  });

  if (!response.text) {
    throw new Error("The reviewer returned an empty response.");
  }

  let reviewData: unknown;

  try {
    reviewData = JSON.parse(response.text);
  } catch {
    throw new Error("The reviewer returned invalid JSON.");
  }

  const validatedReview =
    ReviewResponseSchema.safeParse(reviewData);

  if (!validatedReview.success) {
    throw new Error("Reviewer response validation failed.");
  }

  return validatedReview.data;
}