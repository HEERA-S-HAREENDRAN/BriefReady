
import { z } from "zod";

export const DocumentTypeSchema = z.enum([
  "SRS",
  "PRD",
  "BRD",
  "GENERAL",
]);

export const DocumentItemSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(1),
  sourceIds: z.array(z.string()),
});

export const DocumentSectionSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(1),
  content: z.array(z.string()),
  items: z.array(DocumentItemSchema),
});

export const GeneratedDocumentSchema = z.object({
  documentType: DocumentTypeSchema,
  title: z.string().min(1),
  version: z.string().min(1),
  status: z.string().min(1),
  sections: z.array(DocumentSectionSchema).min(1),
});

export type DocumentType = z.infer<typeof DocumentTypeSchema>;
export type GeneratedDocument = z.infer<typeof GeneratedDocumentSchema>;
