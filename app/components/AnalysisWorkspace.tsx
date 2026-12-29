
"use client";

import { useState } from "react";
import type { AnalysisResponse } from "@/lib/schema";

type WorkspaceProps = {
  request: string;
  analysis: AnalysisResponse;
  onBack: () => void;
  onContinue: (details: {
    requirements: AnalysisResponse["confirmed"];
    answers: Record<string, string>;
    deliverables: AnalysisResponse["deliverables"];
  }) => void;
};

function shortLabel(text: string) {
  return text
    .replace(/^Users must be able to\s+/i, "")
    .replace(/^Users should be able to\s+/i, "")
    .replace(/^The website must have a\s+/i, "")
    .replace(/^The website should have a\s+/i, "")
    .replace(/\.$/, "")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default function AnalysisWorkspace({
  request,
  analysis,
  onBack,
  onContinue,
}: WorkspaceProps) {
  const [requirements, setRequirements] = useState(
    analysis.confirmed
  );
  const [answers, setAnswers] = useState<
    Record<string, string>
  >({});
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [editing, setEditing] = useState(false);
  const [approved, setApproved] = useState<string[]>([]);
  const [tab, setTab] = useState("clarify");
  const [showRequest, setShowRequest] = useState(false);
  const [customOpen, setCustomOpen] = useState<
    Record<string, boolean>
  >({});

  const decisions = [
    ...analysis.questions.map((item) => ({
      id: item.id,
      text: item.text,
      reason: "",
      importance: item.importance,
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
        reason: item.reason,
        importance: null,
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

  const question = questions[activeQuestion];

  function isResolved(id: string) {
    return Boolean(
      answers[id]?.trim() &&
      answers[id] !== "Not decided yet"
    );
  }

  const resolved = questions.filter((item) =>
    isResolved(item.id)
  ).length;

  const remaining = questions.length - resolved;

  const validRequirements = requirements.filter(
    (item) => item.text.trim()
  );

  const deliverables = analysis.deliverables.filter(
    (item) =>
      item.source === "confirmed" ||
      approved.includes(item.id)
  );

  const suggestions = analysis.deliverables.filter(
    (item) => item.source !== "confirmed"
  );

  const panel =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5";

  const input =
    "w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm focus:border-[var(--accent)]";

  function updateAnswer(id: string, value: string) {
    setAnswers((previous) => ({
      ...previous,
      [id]: value,
    }));
  }

  function toggleApproval(id: string) {
    setApproved((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function getExampleOptions(text: string) {
    const lower = text.toLowerCase();

    if (
      lower.includes("payment") &&
      (lower.includes("ticket") ||
        lower.includes("online"))
    ) {
      return [
        "Online payment",
        "Pay at the venue",
        "Both",
      ];
    }

    if (
      lower.includes("500") &&
      lower.includes("user")
    ) {
      return [
        "500 registered users",
        "500 simultaneous users",
      ];
    }

    return [];
  }

  const options = question
    ? getExampleOptions(question.text)
    : [];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-8 pt-2 sm:px-6">
      {/* Compact navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <button
          onClick={onBack}
          className="text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          ← Edit request
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[var(--accent)]">
            ✓ Describe
          </span>
          <span className="text-[var(--muted)]">/</span>
          <span className="font-semibold">02 Refine</span>
          <span className="text-[var(--muted)]">/</span>
          <span className="text-[var(--muted)]">
            03 Finalise
          </span>
        </div>
      </div>

      {/* Compact heading */}
      <div className="mb-4 mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Refine your scope.
          </h1>

          <button
            aria-expanded={showRequest}
            onClick={() => setShowRequest(!showRequest)}
            className="text-xs font-medium text-[var(--accent)] hover:underline sm:text-sm"
          >
            {showRequest
              ? "Hide original request ↑"
              : "View original request ↗"}
          </button>
        </div>

        <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">
          Review your requirements and resolve open decisions.
        </p>

        <p className="mt-2 text-xs text-[var(--muted)]">
          Development preview · Sample analysis, not live AI results
        </p>

        {showRequest && (
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {request}
            </p>
          </div>
        )}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Main workspace */}
        <div className="min-w-0 space-y-4">

          {/* Requirements */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                Your requirements
              </h2>

              <button
                onClick={() => setEditing(!editing)}
                className="text-xs font-medium text-[var(--accent)] hover:underline"
              >
                {editing ? "Done ✓" : "Edit ↗"}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {requirements.map((item) => (
                <div
                  key={item.id}
                  className={editing ? "w-full" : ""}
                >
                  {editing ? (
                    <div className="flex items-center gap-2">
                      <input
                        aria-label="Edit requirement"
                        className={input}
                        value={item.text}
                        onChange={(e) =>
                          setRequirements((previous) =>
                            previous.map((requirement) =>
                              requirement.id === item.id
                                ? {
                                    ...requirement,
                                    text: e.target.value,
                                  }
                                : requirement
                            )
                          )
                        }
                      />

                      <button
                        aria-label={`Remove ${item.text}`}
                        onClick={() =>
                          setRequirements((previous) =>
                            previous.filter(
                              (r) => r.id !== item.id
                            )
                          )
                        }
                        className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <span
                      title={`${item.text}\nOriginal evidence: ${item.evidence}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium"
                    >
                      <span className="text-[var(--accent)]">
                        ✓
                      </span>
                      {shortLabel(item.text)}
                    </span>
                  )}
                </div>
              ))}

              {requirements.length === 0 && (
                <p className="text-xs text-[var(--muted)]">
                  No requirements selected.
                </p>
              )}
            </div>
          </div>

          {/* Understated tabs */}
          <div className="flex gap-5 border-b border-[var(--border)]">
            {[
              { id: "clarify", label: "Clarify" },
              { id: "deliverables", label: "Deliverables" },
              { id: "review", label: "Review" },
            ].map((item) => (
              <button
                key={item.id}
                aria-pressed={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`border-b-2 px-1 pb-2.5 pt-1 text-sm font-medium transition-colors ${
                  tab === item.id
                    ? "border-[var(--accent)] text-[var(--foreground)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Clarification card */}
          {tab === "clarify" && (
            <div className={panel}>
              {question ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--muted)]">
                      Decision {activeQuestion + 1} of{" "}
                      {questions.length}
                    </span>

                    {question.importance === "High" && (
                      <span className="text-xs font-medium text-[var(--accent)]">
                        ● High priority
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {questions.map((item, index) => (
                      <button
                        key={item.id}
                        aria-label={`Go to decision ${index + 1}`}
                        aria-current={
                          index === activeQuestion
                            ? "step"
                            : undefined
                        }
                        onClick={() =>
                          setActiveQuestion(index)
                        }
                        className="flex-1 py-1"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-colors ${
                            index === activeQuestion
                              ? "bg-[var(--accent)]"
                              : isResolved(item.id)
                                ? "bg-[#B8C8A4]"
                                : "bg-[var(--border)]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <h2 className="mt-4 text-lg font-bold leading-snug sm:text-xl">
                    {question.text}
                  </h2>

                  {question.reason && (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                      {question.reason}
                    </p>
                  )}

                  {options.length > 0 && (
                    <p className="mt-3 text-xs text-[var(--muted)]">
                      Example answer choices
                    </p>
                  )}

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {[
                      ...options,
                      "Not decided yet",
                    ].map((option) => (
                      <button
                        key={option}
                        aria-pressed={
                          answers[question.id] === option
                        }
                     onClick={() => {
  updateAnswer(question.id, option);
  setCustomOpen((previous) => ({
    ...previous,
    [question.id]: false,
  }));

  if (activeQuestion < questions.length - 1) {
    setActiveQuestion(activeQuestion + 1);
  } else {
    setTab("review");
  }
}}
                        className={`flex items-center gap-2.5 rounded-lg border px-3 py-3 text-left text-sm transition-colors ${
                          answers[question.id] === option
                            ? "border-[var(--accent)] bg-[#B8C8A4] text-[#30362D]"
                            : "border-[var(--border)] hover:border-[var(--accent)]"
                        }`}
                      >
                        <span>
                          {answers[question.id] === option
                            ? "●"
                            : "○"}
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>

                  {/* Expandable custom response */}
                  <button
                    aria-expanded={
                      Boolean(customOpen[question.id])
                    }
                    onClick={() =>
                      setCustomOpen((previous) => ({
                        ...previous,
                        [question.id]:
                          !previous[question.id],
                      }))
                    }
                    className="mt-4 text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    {customOpen[question.id]
                      ? "− Hide custom answer"
                      : "+ Write my own answer"}
                  </button>

                  {customOpen[question.id] && (
                    <textarea
                      aria-label="Custom answer"
                      rows={2}
                      value={
                        [
                          ...options,
                          "Not decided yet",
                        ].includes(
                          answers[question.id] || ""
                        )
                          ? ""
                          : answers[question.id] || ""
                      }
                      onChange={(e) =>
                        updateAnswer(
                          question.id,
                          e.target.value
                        )
                      }
                      placeholder="Describe your preference..."
                      className={`${input} mt-3 resize-y`}
                    />
                  )}

                  {!customOpen[question.id] &&
                    answers[question.id]?.trim() &&
                    ![
                      ...options,
                      "Not decided yet",
                    ].includes(answers[question.id]) && (
                      <p className="mt-2 break-words text-sm text-[var(--muted)]">
                        Your answer: {answers[question.id]}
                      </p>
                    )}

                  {/* Question navigation */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                    <button
                      disabled={activeQuestion === 0}
                      onClick={() =>
                        setActiveQuestion(
                          activeQuestion - 1
                        )
                      }
                      className="text-xs text-[var(--muted)] disabled:opacity-30"
                    >
                      ← Previous
                    </button>

                    <button
                      onClick={() => {
                        if (
                          activeQuestion <
                          questions.length - 1
                        ) {
                          setActiveQuestion(
                            activeQuestion + 1
                          );
                        } else {
                          setTab("review");
                        }
                      }}
                      className="rounded-lg bg-[#B8C8A4] px-4 py-2.5 text-xs font-semibold text-[#30362D]"
                    >
                      {activeQuestion <
                      questions.length - 1
                        ? "Next decision →"
                        : "Review decisions →"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold">
                    No clarification questions returned
                  </h2>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    Review your requirements and deliverables.
                  </p>
                </>
              )}
            </div>
          )}

          {/* Deliverables */}
          {tab === "deliverables" && (
            <div className={panel}>
              <h2 className="text-lg font-bold">
                Project deliverables
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Items currently included in your scope.
              </p>

              <div className="mt-3 divide-y divide-[var(--border)]">
                {deliverables.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 py-3"
                  >
                    <span className="text-[var(--accent)]">
                      ✓
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {item.text}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        {item.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {suggestions.length > 0 && (
                <div className="mt-4 border-t border-[var(--border)] pt-4">
                  <h3 className="text-sm font-semibold">
                    Items requiring approval
                  </h3>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Only approved items will be added.
                  </p>

                  <div className="mt-3 space-y-2">
                    {suggestions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm">
                            {item.text}
                          </p>
                          <p className="mt-1 text-xs capitalize text-[var(--muted)]">
                            {item.source}
                          </p>
                        </div>

                        <button
                          aria-pressed={approved.includes(
                            item.id
                          )}
                          onClick={() =>
                            toggleApproval(item.id)
                          }
                          className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                            approved.includes(item.id)
                              ? "border-[#B8C8A4] bg-[#B8C8A4] text-[#30362D]"
                              : "border-[var(--border)]"
                          }`}
                        >
                          {approved.includes(item.id)
                            ? "Added ✓"
                            : "+ Add"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Review decisions */}
          {tab === "review" && (
            <div className={panel}>
              <h2 className="text-lg font-bold">
                Your decisions
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Review or change any answer.
              </p>

              <div className="mt-3 divide-y divide-[var(--border)]">
                {questions.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 py-3"
                  >
                    <span
                      className={
                        isResolved(item.id)
                          ? "text-[var(--accent)]"
                          : "text-[var(--muted)]"
                      }
                    >
                      {isResolved(item.id) ? "✓" : "○"}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {item.text}
                      </p>
                      <p className="mt-1 break-words text-xs text-[var(--muted)]">
                        {answers[item.id]?.trim() ||
                          "Not answered"}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveQuestion(index);
                        setTab("clarify");
                      }}
                      className="text-xs font-semibold text-[var(--accent)]"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {remaining > 0 && (
                <p className="mt-3 text-xs text-[var(--muted)]">
                  {remaining} open{" "}
                  {remaining === 1
                    ? "decision remains"
                    : "decisions remain"}
                  . These will be retained in your draft.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Compact scope summary */}
        <aside className="lg:sticky lg:top-5">
          <div className={panel}>
            <h2 className="text-sm font-bold">
              Scope summary
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-2xl font-bold text-[var(--accent)]">
                  {validRequirements.length}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Requirements
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">
                  {remaining}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Open decisions
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold">
                  Clarifications
                </h3>

                <span className="text-xs text-[var(--muted)]">
                  {resolved}/{questions.length}
                </span>
              </div>

              <div className="mt-2 flex gap-1">
                {questions.map((item) => (
                  <div
                    key={item.id}
                    className={`h-1.5 flex-1 rounded-full ${
                      isResolved(item.id)
                        ? "bg-[#B8C8A4]"
                        : "bg-[var(--border)]"
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <p>
                  <span className="mr-2 text-[var(--accent)]">
                    {validRequirements.length > 0
                      ? "✓"
                      : "○"}
                  </span>
                  Requirements identified
                </p>

                <p>
                  <span className="mr-2 text-[var(--accent)]">
                    {remaining === 0 ? "✓" : "○"}
                  </span>
                  {remaining === 0
                    ? "No open decisions returned"
                    : "Clarifications in progress"}
                </p>

                <p className="text-[var(--muted)]">
                  <span className="mr-2">○</span>
                  Brief awaiting review
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <button
                onClick={() => setTab("deliverables")}
                className="flex w-full items-center justify-between text-left text-sm font-semibold"
              >
                <span>Deliverables</span>
                <span className="text-xs text-[var(--muted)]">
                  {deliverables.length} ↗
                </span>
              </button>

              <div className="mt-2 space-y-1.5">
                {deliverables.map((item) => (
                  <p
                    key={item.id}
                    className="break-words text-xs text-[var(--muted)]"
                  >
                    • {item.text}
                  </p>
                ))}
              </div>
            </div>

            <button
              onClick={() => setTab("review")}
              className="mt-4 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium"
            >
              Review scope
            </button>

            <button
              onClick={() =>
                onContinue({
                  requirements: validRequirements,
                  answers,
                  deliverables,
                })
              }
              className="mt-2 w-full rounded-lg bg-[#B8C8A4] px-3 py-2.5 text-sm font-semibold text-[#30362D]"
            >
              {remaining > 0
                ? "Generate draft brief"
                : "Generate project brief"}{" "}
              ↗
            </button>

            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              {remaining > 0
                ? "Open decisions will remain in the draft."
                : "Ready for brief review."}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
