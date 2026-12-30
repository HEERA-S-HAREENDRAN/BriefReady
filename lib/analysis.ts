import { getAI, withGeminiRetry } from "@/lib/gemini";
import { ANALYSIS_PROMPT } from "@/lib/prompt";
import { AnalysisResponseSchema } from "@/lib/schema";
import { reviewAnalysis } from "@/lib/review";
import { verifyAnalysis } from "@/lib/quality-check";

export async function analyseRequest(originalRequest: string) {
  const model = process.env.GEMINI_MODEL;

  if (!model) {
    throw new Error("GEMINI_MODEL is not configured.");
  }

  const ai = getAI();
  let lastError = "";

  for (let attempt = 1; attempt <= 2; attempt++) {
    const response = await withGeminiRetry(() =>
  ai.models.generateContent({
    model,
    contents: `
${ANALYSIS_PROMPT}

${attempt === 2 ? `PREVIOUS ATTEMPT FAILED:\n${lastError}\nCorrect these issues.` : ""}

ORIGINAL PROJECT DESCRIPTION:
${originalRequest}
`,
    config: {
      responseMimeType: "application/json"
    }
  })
);

    if (!response.text) {
      throw new Error("The analysis engine returned an empty response.");
    }

    let analysisData: unknown;

    try {
      analysisData = JSON.parse(response.text);
    } catch {
      lastError = "Invalid JSON returned by the analysis engine.";
      continue;
    }

    const validated = AnalysisResponseSchema.safeParse(analysisData);

    if (!validated.success) {
      lastError = `Schema validation failed: ${JSON.stringify(validated.error.issues)}`;
      continue;
    }

    const analysis = validated.data;
    const quality = verifyAnalysis(originalRequest, analysis);

    if (!quality.passed) {
      lastError = `Quality checks failed: ${JSON.stringify(quality.issues)}`;
      continue;
    }

    const review = await reviewAnalysis(originalRequest, analysis);

    if (!review.passed) {
      lastError = `Independent review failed: ${JSON.stringify(review.issues)}`;
      continue;
    }

    return analysis;
  }

  throw new Error(`Analysis rejected after two attempts: ${lastError}`);
}