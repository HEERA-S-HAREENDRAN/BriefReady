
import { z } from "zod";

const ID = z.string().regex(
  /^[A-Z]{3}-\d{3,}$/,
  "Invalid ID format"
);

const RequiredText = z.string().trim().min(1);

const Category = z.enum([
  "Functionality",
  "Design",
  "Technical",
  "Business"
]);

const Priority = z.enum([
  "High",
  "Medium",
  "Low"
]);

export const ConfirmedSchema = z.object({
  id: ID.regex(/^REQ-/),
  text: RequiredText,
  category: Category,
  priority: Priority.nullable(),
  evidence: RequiredText
}).strict();

export const AmbiguousSchema = z.object({
  id: ID.regex(/^AMB-/),
  text: RequiredText,
  evidence: RequiredText,
  reason: RequiredText,
  question: RequiredText
}).strict();

export const MissingSchema = z.object({
  id: ID.regex(/^MIS-/),
  text: RequiredText,
  category: Category,
  reason: RequiredText,
  question: RequiredText
}).strict();

export const DeliverableSchema = z.object({
  id: ID.regex(/^DEL-/),
  text: RequiredText,
  category: Category,
  source: z.enum([
    "confirmed",
    "ambiguous",
    "suggested"
  ]),
  sourceId: z.string().trim().min(1).nullable()
}).strict();

export const QuestionSchema = z.object({
  id: ID.regex(/^QUE-/),
  text: RequiredText,
  relatedTo: z.string().nullable(),
  importance: Priority
}).strict();

export const AnalysisResponseSchema = z.object({
  confirmed: z.array(ConfirmedSchema),
  ambiguous: z.array(AmbiguousSchema),
  missing: z.array(MissingSchema),
  deliverables: z.array(DeliverableSchema),
  questions: z.array(QuestionSchema)
}).strict().superRefine((data, ctx) => {
  const allItems = [
    ...data.confirmed,
    ...data.ambiguous,
    ...data.missing,
    ...data.deliverables,
    ...data.questions
  ];

  const seen = new Set<string>();

  for (const item of allItems) {
    if (seen.has(item.id)) {
      ctx.addIssue({
        code: "custom",
        message: `Duplicate ID: ${item.id}`
      });
    }

    seen.add(item.id);
  }

  const validReferences = new Set([
    ...data.ambiguous.map(item => item.id),
    ...data.missing.map(item => item.id)
  ]);

  data.questions.forEach((question, index) => {
    if (
      question.relatedTo !== null &&
      !validReferences.has(question.relatedTo)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["questions", index, "relatedTo"],
        message: "Question references a nonexistent item."
      });
    }
  });
});

export type AnalysisResponse = z.infer<
  typeof AnalysisResponseSchema
>;
