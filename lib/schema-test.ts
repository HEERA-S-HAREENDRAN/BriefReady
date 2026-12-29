import { AnalysisResponseSchema } from "./schema";

const testData = {
  confirmed: [
    {
      id: "REQ-001",
      text: "Users can book tickets.",
      category: "Functionality",
      priority: "Urgent",
      evidence: "Users can book tickets."
    }
  ],
  ambiguous: [],
  missing: [],
  deliverables: [],
  questions: []
};

const result = AnalysisResponseSchema.safeParse(testData);

if (result.success) {
  console.log("Valid response!");
} else {
  console.log(result.error.issues);
}