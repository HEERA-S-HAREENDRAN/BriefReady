
import { getAI } from "@/lib/gemini";
import { REVIEW_PROMPT } from "@/lib/review-prompt";
import { ReviewResponseSchema } from "@/lib/review-schema";
import type { AnalysisResponse } from "@/lib/schema";

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function isRetryableError(error: unknown): boolean {
  const status = (error as { status?: number })?.status;

  return [429, 500, 502, 503, 504].includes(status ?? 0);
}

export async function reviewAnalysis(
  originalRequest: string,
  analysis: AnalysisResponse
) {
  const model = process.env.GEMINI_MODEL;

  if (!model) {
    throw new Error("GEMINI_MODEL is not configured.");
  }

  const ai = getAI();

  let response;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      response = await ai.models.generateContent({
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

      break;
    } catch (error) {
      if (!isRetryableError(error) || attempt === 2) {
        throw error;
      }

      await sleep(1000 * 2 ** attempt);
    }
  }

  if (!response?.text) {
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
