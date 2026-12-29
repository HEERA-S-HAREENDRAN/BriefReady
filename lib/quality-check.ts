import type { AnalysisResponse } from "@/lib/schema";

export type QualityIssue = {
  code: string;
  message: string;
  itemId: string;
};

export type QualityResult = {
  passed: boolean;
  issues: QualityIssue[];
};

export function verifyAnalysis(
  originalRequest: string,
  analysis: AnalysisResponse
): QualityResult {
  const issues: QualityIssue[] = [];

  const normalise = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim();

  const original = normalise(originalRequest);

  // 1. Check evidence for confirmed requirements.
  for (const item of analysis.confirmed) {
    const evidence = normalise(item.evidence);

    if (!evidence || !original.includes(evidence)) {
      issues.push({
        code: "UNSUPPORTED_CONFIRMED",
        message:
          "Confirmed requirement has no matching evidence in the original request.",
        itemId: item.id
      });
    }
  }

  // 2. Check evidence for ambiguous requirements.
  for (const item of analysis.ambiguous) {
    const evidence = normalise(item.evidence);

    if (!evidence || !original.includes(evidence)) {
      issues.push({
        code: "UNSUPPORTED_AMBIGUOUS",
        message:
          "Ambiguous requirement has no matching evidence in the original request.",
        itemId: item.id
      });
    }
  }

  // 3. Check exact duplicate requirements.
  const requirementItems = [
    ...analysis.confirmed,
    ...analysis.ambiguous,
    ...analysis.missing
  ];

  const seenRequirements = new Map<string, string>();

  for (const item of requirementItems) {
    const key = normalise(item.text);

    if (seenRequirements.has(key)) {
      issues.push({
        code: "DUPLICATE_REQUIREMENT",
        message:
          `Exact duplicate of requirement ${seenRequirements.get(key)}.`,
        itemId: item.id
      });
    } else {
      seenRequirements.set(key, item.id);
    }
  }

  // 4. Build valid source ID collections.
  const confirmedIds = new Set(
    analysis.confirmed.map(item => item.id)
  );

  const ambiguousIds = new Set(
    analysis.ambiguous.map(item => item.id)
  );

  // 5. Verify exact deliverable traceability.
  for (const item of analysis.deliverables) {

    if (item.source === "confirmed") {
      if (
        !item.sourceId ||
        !confirmedIds.has(item.sourceId)
      ) {
        issues.push({
          code: "INVALID_CONFIRMED_SOURCE",
          message:
            "Confirmed deliverable must reference an existing confirmed requirement.",
          itemId: item.id
        });
      }
    }

    if (item.source === "ambiguous") {
      if (
        !item.sourceId ||
        !ambiguousIds.has(item.sourceId)
      ) {
        issues.push({
          code: "INVALID_AMBIGUOUS_SOURCE",
          message:
            "Ambiguous deliverable must reference an existing ambiguous requirement.",
          itemId: item.id
        });
      }
    }

    if (
      item.source === "suggested" &&
      item.sourceId !== null
    ) {
      issues.push({
        code: "INVALID_SUGGESTED_SOURCE",
        message:
          "Suggested deliverables must have a null sourceId.",
        itemId: item.id
      });
    }
  }

  return {
    passed: issues.length === 0,
    issues
  };
}