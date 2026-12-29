
"use client";

import { useState } from "react";
import type { AnalysisResponse } from "@/lib/schema";

type FinalBriefProps = {
  request: string;
  analysis: AnalysisResponse;
  requirements: AnalysisResponse["confirmed"];
  answers: Record<string, string>;
  deliverables: AnalysisResponse["deliverables"];
  onBack: () => void;
};

export default function FinalBrief({
  request,
  analysis,
  requirements,
  answers,
  deliverables,
  onBack,
}: FinalBriefProps) {
  const [title, setTitle] = useState("Untitled project");
  const [overview, setOverview] = useState(request);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const decisions = [
    ...analysis.questions.map((item) => ({
      id: item.id,
      text: item.text,
    })),
    ...[...analysis.ambiguous, ...analysis.missing]
      .filter(
        (item) =>
          !analysis.questions.some(
            (q) =>
              q.relatedTo === item.id ||
              q.text.trim().toLowerCase() ===
                item.question.trim().toLowerCase()
          )
      )
      .map((item) => ({
        id: item.id,
        text: item.question,
      })),
  ];

  const questions = decisions.filter(
    (item, index, all) =>
      all.findIndex(
        (q) =>
          q.text.trim().toLowerCase() ===
          item.text.trim().toLowerCase()
      ) === index
  );

  const resolved = questions.filter(
    (item) =>
      answers[item.id]?.trim() &&
      answers[item.id] !== "Not decided yet"
  );

  const unresolved = questions.filter(
    (item) =>
      !answers[item.id]?.trim() ||
      answers[item.id] === "Not decided yet"
  );

  const categories = [
    ...new Set(deliverables.map((item) => item.category)),
  ];

  const inputClass =
    "w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5";

  function buildBrief() {
    return [
      title.trim() || "Untitled project",
      "DRAFT PROJECT BRIEF",
      "PROJECT OVERVIEW",
      overview,
      "CONFIRMED REQUIREMENTS",
      requirements.map((item) => `• ${item.text}`).join("\n") ||
        "None recorded.",
      "AGREED DECISIONS",
      resolved
        .map(
          (item) =>
            `${item.text}\nAnswer: ${answers[item.id]}`
        )
        .join("\n\n") || "None recorded.",
      "DELIVERABLES",
      categories
        .map(
          (category) =>
            `${category}\n${deliverables
              .filter((item) => item.category === category)
              .map((item) => `• ${item.text}`)
              .join("\n")}`
        )
        .join("\n\n") || "None recorded.",
      "OPEN DECISIONS",
      unresolved
        .map((item) => `• ${item.text}`)
        .join("\n") || "No unresolved decisions recorded.",
      "Development preview: based on sample analysis and user selections. Verify against the original request.",
    ].join("\n\n");
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(buildBrief());
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 pb-10 pt-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm print:hidden">
        <button
          onClick={onBack}
          className="text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          ← Edit scope
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[var(--accent)]">
            ✓ Describe
          </span>
          <span>/</span>
          <span className="text-[var(--accent)]">
            ✓ Refine
          </span>
          <span>/</span>
          <span className="font-semibold">
            03 Finalise
          </span>
        </div>
      </div>

      <div className="mb-5 mt-5 print:hidden">
        <h1 className="text-3xl font-bold tracking-tight">
          Your brief, ready to go.
        </h1>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Review, personalise and share your project scope.
        </p>

        <p className="mt-2 text-xs text-[var(--muted)]">
          Development preview · Based on sample analysis
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_240px] print:block">
        {/* Main brief document */}
        <article
          id="brief-document"
          className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
              Project brief
            </span>

            <span className="rounded-md bg-[#EDE29A] px-2.5 py-1 text-xs font-medium text-[#30362D]">
              Draft
            </span>
          </div>

          <div className="mt-4">
            {editing ? (
              <input
                aria-label="Project title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`${inputClass} text-xl font-bold`}
                placeholder="Enter project title"
              />
            ) : (
              <h2 className="break-words text-2xl font-bold sm:text-3xl">
                {title.trim() || "Untitled project"}
              </h2>
            )}
          </div>

          {/* Overview */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">
                Project overview
              </h3>

              <button
                onClick={() => setEditing(!editing)}
                className="text-xs font-medium text-[var(--accent)] print:hidden"
              >
                {editing ? "Done ✓" : "Edit ✎"}
              </button>
            </div>

            {editing ? (
              <textarea
                aria-label="Project overview"
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
                rows={4}
                className={`${inputClass} mt-3 resize-y text-sm`}
              />
            ) : (
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--muted)]">
                {overview}
              </p>
            )}
          </div>

          {/* Requirements */}
          <div className="mt-5 border-t border-[var(--border)] pt-5">
            <h3 className="text-sm font-bold">
              Confirmed requirements
            </h3>

            <div className="mt-3 space-y-2.5">
              {requirements.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2.5 text-sm"
                >
                  <span className="text-[var(--accent)]">
                    ✓
                  </span>
                  <p className="min-w-0 break-words">
                    {item.text}
                  </p>
                </div>
              ))}

              {requirements.length === 0 && (
                <p className="text-sm text-[var(--muted)]">
                  No requirements recorded.
                </p>
              )}
            </div>
          </div>

          {/* Agreed decisions */}
          <div className="mt-5 border-t border-[var(--border)] pt-5">
            <h3 className="text-sm font-bold">
              Agreed decisions
            </h3>

            <div className="mt-3 space-y-4">
              {resolved.map((item) => (
                <div key={item.id}>
                  <p className="text-xs text-[var(--muted)]">
                    {item.text}
                  </p>
                  <p className="mt-1 break-words text-sm font-medium">
                    {answers[item.id]}
                  </p>
                </div>
              ))}

              {resolved.length === 0 && (
                <p className="text-sm text-[var(--muted)]">
                  No decisions confirmed yet.
                </p>
              )}
            </div>
          </div>

          {/* Grouped deliverables */}
          <div className="mt-5 border-t border-[var(--border)] pt-5">
            <h3 className="text-sm font-bold">
              Project deliverables
            </h3>

            {categories.map((category) => (
              <div key={category} className="mt-4">
                <p className="mb-2 text-xs font-medium text-[var(--muted)]">
                  {category}
                </p>

                <div className="space-y-2">
                  {deliverables
                    .filter(
                      (item) => item.category === category
                    )
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        <span className="text-[var(--accent)]">
                          □
                        </span>
                        <p className="min-w-0 break-words">
                          {item.text}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ))}

            {deliverables.length === 0 && (
              <p className="mt-2 text-sm text-[var(--muted)]">
                No deliverables recorded.
              </p>
            )}
          </div>

          {/* Unresolved decisions */}
          <div className="mt-5 border-t border-[var(--border)] pt-5">
            <h3 className="text-sm font-bold">
              Open decisions
            </h3>

            {unresolved.length > 0 ? (
              <div className="mt-3 space-y-3">
                {unresolved.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-2.5 text-sm"
                  >
                    <span className="text-[var(--muted)]">
                      ○
                    </span>
                    <p className="min-w-0 break-words">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--muted)]">
                No unresolved decisions recorded.
              </p>
            )}
          </div>

          <p className="mt-6 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
            Prepared with BriefReady · Development preview.
            Verify this scope against the original request.
          </p>
        </article>

        {/* Actions sidebar */}
        <aside className="space-y-3 lg:sticky lg:top-5 print:hidden">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <h3 className="text-sm font-bold">
              Brief summary
            </h3>

            <div className="mt-4 space-y-3 text-sm">
              {[
                {
                  label: "Requirements",
                  value: requirements.length,
                },
                {
                  label: "Agreed decisions",
                  value: resolved.length,
                },
                {
                  label: "Deliverables",
                  value: deliverables.length,
                },
                {
                  label: "Open decisions",
                  value: unresolved.length,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between gap-2"
                >
                  <span className="text-[var(--muted)]">
                    {item.label}
                  </span>
                  <span className="font-semibold">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-[var(--border)] pt-3">
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                {unresolved.length > 0
                  ? "Some decisions are still open. They are included in your draft."
                  : "All returned clarification questions have been answered. Review the brief before sharing."}
              </p>
            </div>
          </div>

          <button
            onClick={() => window.print()}
            className="w-full rounded-xl bg-[#B8C8A4] px-4 py-3 text-sm font-semibold text-[#30362D]"
          >
            Export as PDF ↓
          </button>

          <button
            onClick={copyBrief}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-medium"
          >
            {copied ? "Copied ✓" : "Copy brief"}
          </button>

          {copyError && (
            <p role="alert" className="text-xs text-[var(--muted)]">
              Unable to copy. Try selecting and copying
              the document manually.
            </p>
          )}

          <button
            onClick={onBack}
            className="w-full rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-medium"
          >
            ← Edit scope
          </button>
        </aside>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            margin: 15mm;
          }

          body {
            background: white !important;
          }

          body * {
            visibility: hidden;
          }

          #brief-document,
          #brief-document * {
            visibility: visible;
            color: #222 !important;
            background: transparent !important;
          }

          #brief-document {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0;
            border: none;
            box-shadow: none;
          }

          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}
