
import { GoogleGenAI } from "@google/genai";

export function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  return new GoogleGenAI({ apiKey });
}

const RETRY_DELAYS = [2000, 4000, 8000];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message : String(error);

  return /\b(429|500|502|503|504)\b/.test(message);
}

export async function withGeminiRetry<T>(
  operation: () => Promise<T>
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (
        attempt === RETRY_DELAYS.length ||
        !isRetryableError(error)
      ) {
        throw error;
      }

      await sleep(RETRY_DELAYS[attempt]);
    }
  }

  throw lastError;
}
