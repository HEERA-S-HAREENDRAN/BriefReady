import { z } from "zod";

export const ReviewIssueSchema = z.object({
  code: z.string().trim().min(1),
  severity: z.enum([
    "CRITICAL",
    "HIGH",
    "MEDIUM",
    "LOW"
  ]),
  itemId: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
  recommendation: z.string().trim().min(1)
}).strict();

export const ReviewResponseSchema = z.object({
  passed: z.boolean(),
  issues: z.array(ReviewIssueSchema),
  overallAssessment: z.string().trim().min(1)
}).strict().superRefine((data, ctx) => {
  const hasBlockingIssue = data.issues.some(
    issue =>
      issue.severity === "CRITICAL" ||
      issue.severity === "HIGH"
  );

  if (hasBlockingIssue && data.passed) {
    ctx.addIssue({
      code: "custom",
      path: ["passed"],
      message: "Review cannot pass with CRITICAL or HIGH issues."
    });
  }

  if (!hasBlockingIssue && !data.passed) {
    ctx.addIssue({
      code: "custom",
      path: ["passed"],
      message: "Review should pass when only MEDIUM or LOW issues exist."
    });
  }
});

export type ReviewResponse = z.infer<
  typeof ReviewResponseSchema
>;