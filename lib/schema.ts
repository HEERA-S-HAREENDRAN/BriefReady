import { z } from "zod";

export const ConfirmedSchema = z.object({
  id: z.string(),
  text: z.string(),
  category: z.enum([
    "Functionality",
    "Design",
    "Technical",
    "Business"
  ]),
  priority: z.enum([
    "High",
    "Medium",
    "Low"
  ]).nullable(),
  evidence: z.string()
});
export const AmbiguousSchema = z.object({
  id: z.string(),
  text: z.string(),
  evidence: z.string(),
  reason: z.string(),
  question: z.string()
});
export const MissingSchema = z.object({
  id: z.string(),
  text: z.string(),
  category: z.enum([
    "Functionality",
    "Design",
    "Technical",
    "Business"
  ]),
  reason: z.string(),
  question: z.string()
});
export const DeliverableSchema = z.object({
  id: z.string(),
  text: z.string(),
  category: z.enum([
    "Functionality",
    "Design",
    "Technical",
    "Business"
  ]),
  source: z.enum([
    "confirmed",
    "ambiguous",
    "suggested"
  ])
});
export const QuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  relatedTo: z.string().nullable(),
  importance: z.enum([
    "High",
    "Medium",
    "Low"
  ])
});
export const AnalysisResponseSchema = z.object({
  confirmed: z.array(ConfirmedSchema),
  ambiguous: z.array(AmbiguousSchema),
  missing: z.array(MissingSchema),
  deliverables: z.array(DeliverableSchema),
  questions: z.array(QuestionSchema)
});
export type AnalysisResponse = z.infer<
  typeof AnalysisResponseSchema
>;