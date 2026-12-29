
"use client";

import { useState, useEffect } from "react";
import type { AnalysisResponse } from "@/lib/schema";
import AnalysisWorkspace from "./components/AnalysisWorkspace";
import FinalBrief from "./components/FinalBrief";

type BriefDetails = {
  requirements: AnalysisResponse["confirmed"];
  answers: Record<string, string>;
  deliverables: AnalysisResponse["deliverables"];
};

export default function Home() {
  const [request, setRequest] = useState("");
  const [step, setStep] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  const [analysis, setAnalysis] =
    useState<AnalysisResponse | null>(null);
  const [briefDetails, setBriefDetails] =
    useState<BriefDetails | null>(null);
  const [analysedRequest, setAnalysedRequest] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem("briefready-theme");
    const isDark = savedTheme === "dark";
    setDarkMode(isDark);
    document.documentElement.dataset.theme =
      isDark ? "dark" : "light";
  }, []);

  function toggleTheme() {
    const nextTheme = !darkMode;
    setDarkMode(nextTheme);

    document.documentElement.dataset.theme =
      nextTheme ? "dark" : "light";

    localStorage.setItem(
      "briefready-theme",
      nextTheme ? "dark" : "light"
    );
  }

  function changeStep(nextStep: number) {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  async function handleAnalyse() {
    if (!request.trim() || loading) return;

    const submittedRequest = request;

    setLoading(true);
    setError("");
    setAnalysis(null);
    setBriefDetails(null);

    try {
      const response = await fetch("/api/analyse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          request: submittedRequest,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setAnalysedRequest(submittedRequest);
      setAnalysis(data);
      changeStep(2);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const example =
    "I want to build a modern event booking website where users can browse events and book tickets. It should support 500 users.";

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* Navigation */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 print:hidden">
        <button
          onClick={() => changeStep(1)}
          className="flex items-center gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#30362D] text-xl text-[#EDE29A]">
            {"\u2733"}
          </span>

          <span className="text-xl font-bold tracking-tight">
            briefready.
          </span>
        </button>

        <div className="flex items-center gap-4">
          {step === 1 && (
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium hover:underline sm:block"
            >
              How it works
            </a>
          )}

          <button
            onClick={toggleTheme}
            aria-label={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-xl hover:bg-[var(--border)]"
          >
            {darkMode ? "\u2600" : "\u263E"}
          </button>
        </div>
      </header>

      {/* Stage 1: Describe */}
      {step === 1 && (
        <>
          <section className="mx-auto max-w-4xl px-5 pb-5 pt-5">
            <div className="text-center">
              <span className="inline-block -rotate-3 rounded-md bg-[#EDE29A] px-3 py-1.5 text-xs font-semibold text-[#30362D]">
                less mess, more yes.
              </span>

              <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                Make it make{" "}
                <span className="text-[var(--accent)]">
                  sense.
                </span>
                <span className="ml-2 text-[#C9896B]">
                  {"\u2733"}
                </span>
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                Turn a half-formed idea into a project brief
                that is actually ready to use.
              </p>
            </div>

            {/* Request input */}
            <div
              className="mx-auto mt-6 max-w-3xl rounded-2xl border bg-[var(--surface)] p-4 sm:p-5"
              style={{
                borderColor: darkMode
                  ? "#59634F"
                  : "#30362D",
                boxShadow: darkMode
                  ? "4px 4px 0px #151812"
                  : "4px 4px 0px #30362D",
              }}
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <label
                  htmlFor="request"
                  className="text-sm font-semibold"
                >
                  Your project request
                </label>

                <span className="rounded-md bg-[#EDE29A] px-3 py-1 text-xs font-medium text-[#30362D]">
                  01 / 03
                </span>
              </div>

              <textarea
                id="request"
                value={request}
                disabled={loading}
                onChange={(e) =>
                  setRequest(e.target.value)
                }
                placeholder="So basically, I want to make..."
                className="mt-3 min-h-28 w-full resize-y rounded-md bg-transparent p-2 text-sm leading-relaxed text-[var(--foreground)] placeholder:text-[var(--muted)]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                <span className="text-xs text-[var(--muted)]">
                  {request.length} characters
                </span>

                <button
                  onClick={handleAnalyse}
                  disabled={loading || !request.trim()}
                  className="rounded-lg border border-[#30362D] bg-[#B8C8A4] px-4 py-2.5 text-sm font-semibold text-[#30362D] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Analysing..."
                    : "Analyze request \u2197"}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 text-center text-sm text-red-500"
              >
                {error}
              </p>
            )}

            <p className="mt-4 text-center text-sm text-[var(--muted)]">
              Not sure where to start?{" "}
              <button
                disabled={loading}
                onClick={() => setRequest(example)}
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Try an example
              </button>
            </p>

            {analysis &&
              request === analysedRequest &&
              !loading && (
                <div className="mt-4 text-center">
                  <button
                    onClick={() => changeStep(2)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium"
                  >
                    Resume previous scope →
                  </button>
                </div>
              )}
          </section>

          {/* How it works */}
          <section
            id="how-it-works"
            className="mx-auto max-w-4xl px-5 pb-8 pt-4"
          >
            <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Three simple steps
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: "\u270E",
                  title: "Share it.",
                  description: "Start with a rough idea.",
                  color: "#EDE29A",
                },
                {
                  icon: "\u2733",
                  title: "Sort it.",
                  description:
                    "Clarify what really matters.",
                  color: "#CFC4E7",
                },
                {
                  icon: "\u2713",
                  title: "Brief it.",
                  description:
                    "Get an actionable project brief.",
                  color: "#B8C8A4",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    backgroundColor: item.color,
                  }}
                  className="pastel-card rounded-xl border border-[#30362D] p-4 transition-transform hover:-translate-y-1"
                >
                  <span className="text-2xl">
                    {item.icon}
                  </span>

                  <h2 className="mt-2 text-lg font-bold">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-sm">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Stage 2: Refine */}
      {analysis && (
        <div
          className={
            step === 2 ? "print:hidden" : "hidden"
          }
        >
          <AnalysisWorkspace
            request={analysedRequest}
            analysis={analysis}
            onBack={() => changeStep(1)}
            onContinue={(details) => {
              setBriefDetails(details);
              changeStep(3);
            }}
          />
        </div>
      )}

      {/* Stage 3: Finalise */}
      {analysis && briefDetails && (
        <div className={step === 3 ? "" : "hidden"}>
          <FinalBrief
            request={analysedRequest}
            analysis={analysis}
            requirements={briefDetails.requirements}
            answers={briefDetails.answers}
            deliverables={briefDetails.deliverables}
            onBack={() => changeStep(2)}
          />
        </div>
      )}

      {/* Footer */}
      <footer className="mx-auto max-w-6xl border-t border-[var(--border)] px-6 py-4 text-center text-xs text-[var(--muted)] print:hidden">
        Goodbye ambiguity. Hello clarity. {"\u2733"}
      </footer>
    </main>
  );
}
