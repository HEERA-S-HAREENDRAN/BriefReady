"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { AnalysisResponse } from "@/lib/schema";
import AnalysisWorkspace from "./components/AnalysisWorkspace";
import FinalBrief from "./components/FinalBrief";
import { GeneratedDocumentSchema, type DocumentType, type GeneratedDocument } from "@/lib/brief-schema";

type BriefDetails = {
  requirements: AnalysisResponse["confirmed"];
  answers: Record<string, string>;
  deliverables: AnalysisResponse["deliverables"];
};

function getFriendlyError(
  status: number,
  data: { error?: string },
  stage: "analysis" | "document"
) {
  const name = stage === "analysis" ? "analysis" : "document generation";

  if (status === 429 || status === 503) {
    return "The AI service is temporarily busy. Your work is safe. Please wait a moment and try again.";
  }

  if (status >= 500) {
    return `We couldn't complete ${name} right now. Your information has been kept. Please try again.`;
  }

  return data.error || `We couldn't complete ${name}. Please check your input and try again.`;
}

function getNetworkError() {
  return "Could not connect to the service. Check your internet connection and try again.";
}

export default function Home() {
  const reducedMotion = useReducedMotion();

  const [request, setRequest] = useState("");
  const [step, setStep] = useState(1);
  const [darkMode, setDarkMode] = useState<boolean | null>(null);

  const [analysis, setAnalysis] =
    useState<AnalysisResponse | null>(null);

  const [briefDetails, setBriefDetails] =
    useState<BriefDetails | null>(null);

  const [analysedRequest, setAnalysedRequest] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);

  const inFlight = useRef(false);
  const generationInFlight = useRef(false);

  const [documentType, setDocumentType] =
    useState<DocumentType | null>(null);

  const [generatedDocument, setGeneratedDocument] =
    useState<GeneratedDocument | null>(null);

  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");

  useEffect(() => {
    if (!loading) return;

    const started = Date.now();

    const timer = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - started) / 1000));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [loading]);

  const waitingMessages = [
    "Looking at your project description.",
    "Analysis includes requirements and open decisions.",
    "The AI also checks the quality of its response.",
    "Still working. Complex requests may take longer.",
  ];

  useEffect(() => {
  const savedTheme = localStorage.getItem("briefready-theme");
  const isDark = savedTheme === "dark";

  document.documentElement.dataset.theme =
    isDark ? "dark" : "light";

  const timer = window.setTimeout(() => {
    setDarkMode(isDark);
  }, 0);

  return () => window.clearTimeout(timer);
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

  function backToHomepage() {
    if (!window.confirm("Return to the homepage? The current project and any unsaved edits will be cleared. Copy or export your document first if needed.")) return;
    setRequest("");
    setAnalysis(null);
    setBriefDetails(null);
    setAnalysedRequest("");
    setGeneratedDocument(null);
    setDocumentType(null);
    setError("");
    setGenerationError("");
    setElapsed(0);
    changeStep(1);
  }

  async function handleAnalyse() {
    if (!request.trim() || inFlight.current) return;

    inFlight.current = true;
    setElapsed(0);

    const submittedRequest = request;

    setLoading(true);
    setError("");
    setAnalysis(null);
    setBriefDetails(null);
    setAnalysedRequest("");
    setDocumentType(null);
    setGeneratedDocument(null);
    setGenerationError("");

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

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getFriendlyError(response.status, data, "analysis")
        );
      }

      setAnalysedRequest(submittedRequest);
      setAnalysis(data);
      changeStep(2);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? getNetworkError()
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      );
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  async function handleGenerateBrief() {
    if (
      !analysis ||
      !briefDetails ||
      !documentType ||
      generating ||
      generationInFlight.current
    ) {
      return;
    }

    generationInFlight.current = true;

    setGenerating(true);
    setGenerationError("");
    setGeneratedDocument(null);

    try {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalRequest: analysedRequest,
          documentType,
          analysis,
          requirements: briefDetails.requirements,
          answers: briefDetails.answers,
          deliverables: briefDetails.deliverables,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getFriendlyError(response.status, data, "document")
        );
      }

      const validated = GeneratedDocumentSchema.safeParse(data);
      if (!validated.success || validated.data.documentType !== documentType) {
        throw new Error("The returned document did not match the selected format. Please try again.");
      }

      setGeneratedDocument(validated.data);
      changeStep(4);
    } catch (err) {
      setGenerationError(
        err instanceof TypeError
          ? getNetworkError()
          : err instanceof Error
            ? err.message
            : "Something went wrong while generating the document."
      );
    } finally {
      generationInFlight.current = false;
      setGenerating(false);
    }
  }

  const examples = [
    {
      label: "Event website",
      color: "#CFC4E7",
      text: "I want to build a modern event booking website where users can browse events and book tickets. It should support 500 users.",
    },
    {
      label: "Mobile app",
      color: "#B9CDE7",
      text: "I want to create a mobile app that helps students track their daily expenses.",
    },
    {
      label: "College project",
      color: "#EDE29A",
      text: "I need to build a student result analysis system with charts and reports.",
    },
    {
      label: "Business idea",
      color: "#E6AB8B",
      text: "I want to create an online platform for local businesses to showcase their products.",
    },
  ];

  const enter = (delay = 0) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reducedMotion ? 0 : 0.45,
      delay: reducedMotion ? 0 : delay,
    },
  });

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* Navigation */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 print:hidden">
        <button
          onClick={() => step === 4 ? backToHomepage() : changeStep(1)}
          disabled={loading || generating}
          className="flex items-center gap-3 disabled:opacity-60"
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
        <div
          className="relative isolate overflow-hidden print:hidden"
          style={
            darkMode
              ? undefined
              : {
                  background:
                    "radial-gradient(ellipse at 5% 8%, #E6D9FA 0%, transparent 43%), radial-gradient(ellipse at 95% 12%, #FFF0B9 0%, transparent 42%), radial-gradient(ellipse at 8% 70%, #D6E9F8 0%, transparent 45%), radial-gradient(ellipse at 95% 65%, #FAD9CB 0%, transparent 44%), #FBF8F2",
                }
          }
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          >
            {[
              {
                color: "#CFC4E7",
                position: "left-[3%] top-12",
                shape: "rounded-[38%]",
                rotate: -15,
              },
              {
                color: "#EDE29A",
                position: "right-[4%] top-24",
                shape: "rounded-full",
                rotate: 12,
              },
              {
                color: "#B9CDE7",
                position: "left-[8%] top-[420px]",
                shape: "rounded-full",
                rotate: 0,
              },
              {
                color: "#E6AB8B",
                position: "right-[7%] top-[460px]",
                shape: "rounded-[35%]",
                rotate: 20,
              },
            ].map((shape, i) => (
              <motion.div
                key={i}
                className={`absolute hidden h-24 w-24 lg:block ${shape.position} ${shape.shape}`}
                style={{
                  backgroundColor: shape.color,
                  opacity: darkMode ? 0.13 : 0.85,
                  rotate: shape.rotate,
                }}
                animate={reducedMotion ? { y: 0 } : { y: [0, -10, 0] }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 5 + i,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
              />
            ))}
          </div>

          <section className="mx-auto max-w-4xl px-5 pb-5 pt-6 sm:pt-8">
            <motion.div {...enter()} className="text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#CFC4E7] px-4 py-1.5 text-xs font-semibold text-[#30362D]">
                <span aria-hidden="true">✳</span> From ideas to clarity
              </span>

              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                Make it make{" "}
                <span
                  className="relative inline-block text-[var(--accent)]"
                  style={darkMode ? undefined : { color: "#7256A0" }}
                >
                  sense.
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-[#EDE29A] opacity-100"
                  />
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                Big ideas, messy requests, unfinished plans. Turn them into
                a clear project brief, one step at a time.
              </p>
            </motion.div>

            <motion.div
              {...enter(0.12)}
              className="mx-auto mt-6 max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition-shadow focus-within:shadow-md sm:p-6"
              style={
                darkMode
                  ? undefined
                  : {
                      background: "#FFFDFC",
                      borderColor: "#D9C8EC",
                      boxShadow: "0 12px 40px #75609A18",
                      borderTop: "4px solid #B8A1DE",
                    }
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="request" className="text-lg font-semibold">
                  What are you working on?
                </label>

                <span className="rounded-full bg-[#EDE29A] px-3 py-1 text-xs font-medium text-[#30362D]">
                  Describe
                </span>
              </div>

              <p
                id="request-help"
                className="mt-2 text-xs leading-relaxed text-[var(--muted)]"
              >
                Write in your own words. A rough idea is enough to get started.
              </p>

              <textarea
                id="request"
                aria-describedby="request-help"
                value={request}
                disabled={loading}
                onChange={(e) => {
                  setRequest(e.target.value);
                  setError("");
                }}
                placeholder="I want to build..."
                style={
                  darkMode
                    ? undefined
                    : {
                        backgroundColor: "#F5EFFC",
                        borderColor: "#DED0EF",
                      }
                }
                className="mt-4 min-h-28 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm leading-relaxed text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--muted)]">
                  {request.length} characters
                </span>

                <motion.button
                  whileHover={
                    reducedMotion || loading || !request.trim()
                      ? undefined
                      : { y: -2 }
                  }
                  whileTap={
                    reducedMotion ? undefined : { scale: 0.97 }
                  }
                  onClick={handleAnalyse}
                  disabled={loading || !request.trim()}
                  aria-busy={loading}
                  style={
                    darkMode
                      ? undefined
                      : {
                          backgroundColor: "#BDA7E7",
                          color: "#302344",
                        }
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#B8C8A4] px-5 py-3 text-sm font-semibold text-[#30362D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading && (
                    <motion.span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border-2 border-[#30362D]/25 border-t-[#30362D]"
                      animate={
                        reducedMotion ? { rotate: 0 } : { rotate: 360 }
                      }
                      transition={{
                        duration: 0.9,
                        repeat: reducedMotion ? 0 : Infinity,
                        ease: "linear",
                      }}
                    />
                  )}

                  {loading ? "Analysing request..." : "Analyse request →"}
                </motion.button>
              </div>

              {loading && (
                <div
                  className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">
                      Preparing your project analysis
                    </span>

                    <span
                      className="text-xs tabular-nums text-[var(--muted)]"
                      aria-hidden="true"
                    >
                      {elapsed}s
                    </span>
                  </div>

                  <div
                    className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border)]"
                    aria-hidden="true"
                  >
                    <motion.div
                      className="h-full w-1/3 rounded-full bg-[#BDA7E7]"
                      animate={
                        reducedMotion
                          ? { x: 0 }
                          : { x: ["-100%", "300%"] }
                      }
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : {
                              duration: 1.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }
                      }
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
                    {
                      waitingMessages[
                        Math.min(
                          Math.floor(elapsed / 5),
                          waitingMessages.length - 1
                        )
                      ]
                    }
                  </p>
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                  <p role="alert" className="text-sm font-medium">
                    {error}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Your project description has been kept.
                  </p>

                  <button
                    type="button"
                    onClick={handleAnalyse}
                    disabled={loading || !request.trim()}
                    className="mt-3 rounded-lg bg-[#CFC4E7] px-4 py-2 text-xs font-semibold text-[#30362D] disabled:opacity-50"
                  >
                    Try again
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              {...enter(0.22)}
              className="mx-auto mt-5 max-w-3xl text-center"
            >
              <p className="text-xs text-[var(--muted)]">
                Not sure where to start? Try an example.
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {examples.map((item) => (
                  <motion.button
                    key={item.label}
                    disabled={loading}
                    aria-pressed={request === item.text}
                    whileHover={
                      reducedMotion || loading ? undefined : { y: -3 }
                    }
                    whileTap={
                      reducedMotion ? undefined : { scale: 0.96 }
                    }
                    onClick={() => {
                      setRequest(item.text);
                      setError("");
                    }}
                    style={{
                      backgroundColor: darkMode
                        ? item.color
                        : ({
                            "Event website": "#DCC7FA",
                            "Mobile app": "#C5E2F8",
                            "College project": "#F9E49A",
                            "Business idea": "#F8C6B3",
                          }[item.label] || item.color),
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-medium text-[#30362D] disabled:opacity-60 ${
                      request === item.text
                        ? "border-[#30362D]"
                        : "border-transparent"
                    }`}
                  >
                    {item.label}
                    {request === item.text ? " ✓" : ""}
                  </motion.button>
                ))}
              </div>

              <p className="mt-3 text-xs text-[var(--muted)]">
                AI-powered analysis. Your decisions shape the final brief.
              </p>

              {analysis && request === analysedRequest && !loading && (
                <button
                  onClick={() => changeStep(2)}
                  className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium"
                >
                  Resume previous scope →
                </button>
              )}
            </motion.div>
          </section>

          <motion.section
            {...enter(0.3)}
            id="how-it-works"
            className="mx-auto max-w-4xl px-5 pb-10 pt-7"
          >
            <h2 className="text-center text-xl font-bold">
              A little clarity goes a long way.
            </h2>

            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              Three simple steps, from first idea to project brief.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: "✎",
                  title: "Describe",
                  description: "Start with your idea, however rough it is.",
                  color: "#EDE29A",
                },
                {
                  icon: "✳",
                  title: "Refine",
                  description:
                    "Review requirements and work through open decisions.",
                  color: "#CFC4E7",
                },
                {
                  icon: "✓",
                  title: "Finalise",
                  description: "Review a structured brief ready to share.",
                  color: "#B8C8A4",
                },
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  whileHover={reducedMotion ? undefined : { y: -4 }}
                  style={{
                    backgroundColor: darkMode
                      ? item.color
                      : ["#F9E49A", "#DCC7FA", "#C9E4D2"][index],
                  }}
                  className="rounded-2xl p-5 text-[#30362D]"
                >
                  <div className="flex items-center justify-between">
                    <span aria-hidden="true" className="text-2xl">
                      {item.icon}
                    </span>

                    <span className="text-xs font-medium opacity-70">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold">{item.title}</h3>

                  <p className="mt-1 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        </div>
      )}

      {/* Stage 2: Refine */}
      {analysis && (
        <div className={step === 2 ? "print:hidden" : "hidden"}>
          <AnalysisWorkspace
            request={analysedRequest}
            analysis={analysis}
            onBack={() => changeStep(1)}
            onContinue={(details) => {
              setBriefDetails(details);
              setGenerationError("");
              changeStep(3);
            }}
          />
        </div>
      )}

      {/* Stage 3: Choose document format */}
      {analysis && briefDetails && step === 3 && (
        <motion.section {...enter()} className="mx-auto max-w-4xl px-5 py-8 print:hidden">
          <div className="text-center">
            <span className="rounded-full bg-[#EDE29A] px-4 py-2 text-xs font-semibold text-[#30362D]">
              Document format
            </span>

            <h1 className="mt-6 text-3xl font-bold">
              How would you like your document?
            </h1>

            <p className="mt-3 text-sm text-[var(--muted)]">
              Choose a format that suits your project&apos;s purpose.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                id: "SRS",
                title: "Software Requirements Specification",
                description:
                  "A structured technical specification of software requirements, behaviour and constraints.",
              },
              {
                id: "PRD",
                title: "Product Requirements Document",
                description:
                  "Focuses on product goals, users, features and expected outcomes.",
              },
              {
                id: "BRD",
                title: "Business Requirements Document",
                description:
                  "Documents business needs, objectives, stakeholders and expected outcomes.",
              },
              {
                id: "GENERAL",
                title: "General Project Brief",
                description:
                  "A straightforward, flexible overview of the project, its scope and requirements.",
              },
            ].map((format) => (
              <motion.button
                key={format.id}
                type="button"
                disabled={generating}
                aria-pressed={documentType === format.id}
                whileHover={reducedMotion || generating ? undefined : { y: -3 }}
                whileTap={reducedMotion || generating ? undefined : { scale: 0.98 }}
                onClick={() => {
                  setDocumentType(format.id as DocumentType);
                  setGenerationError("");
                }}
                className={`rounded-xl border p-5 text-left transition-colors disabled:opacity-60 ${
                  documentType === format.id
                    ? "border-[#8D75B5] bg-[#CFC4E7]/30 ring-2 ring-[#B8A1DE]"
                    : "border-[var(--border)] bg-[var(--surface)] hover:border-[#B8A1DE]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="mb-2 inline-block rounded-md bg-[#D8C9F0] px-2 py-1 text-xs font-semibold text-[#39265c]">
                      {format.id === "GENERAL" ? "General" : format.id}
                    </span>
                    <h2 className="font-semibold">{format.title}</h2>
                  </div>

                  <span className="text-lg">
                    {documentType === format.id ? "✓" : "○"}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {format.description}
                </p>
              </motion.button>
            ))}
          </div>

          {!documentType && (
            <p className="mt-4 text-center text-sm text-[var(--muted)]">
              Select one format to continue.
            </p>
          )}

          {generating && (
            <div role="status" className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center text-sm">
              Preparing your {documentType === "GENERAL" ? "project brief" : documentType} from your reviewed requirements and decisions. This may take a moment.
            </div>
          )}

          {generationError && (
            <div className="mt-5 rounded-xl border border-red-300/50 bg-[var(--surface)] p-4">
              <p role="alert" className="text-sm font-medium text-red-500">
                {generationError}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Your analysis and decisions have been kept. You can safely
                retry document generation.
              </p>

              <button
                type="button"
                onClick={handleGenerateBrief}
                disabled={generating || !documentType}
                className="mt-3 rounded-lg bg-[#CFC4E7] px-4 py-2 text-xs font-semibold text-[#30362D] disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => changeStep(2)}
              disabled={generating}
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold"
            >
              ← Back
            </button>

            <button
              type="button"
              onClick={handleGenerateBrief}
              disabled={generating || !documentType}
              aria-busy={generating}
              className="rounded-xl bg-[#B8C8A4] px-6 py-3 text-sm font-semibold text-[#30362D] disabled:opacity-60"
            >
              {generating
                ? "Generating document..."
                : "Generate document →"}
            </button>
          </div>
        </motion.section>
      )}

      {/* Stage 4: Finalise. Mount only when the API has returned the document. */}
      {step === 4 && analysis && briefDetails && generatedDocument && (
        <FinalBrief
          request={analysedRequest}
          analysis={analysis}
          requirements={briefDetails.requirements}
          answers={briefDetails.answers}
          deliverables={briefDetails.deliverables}
          onBack={() => changeStep(2)}
          onChangeFormat={() => changeStep(3)}
          onHome={backToHomepage}
          generatedDocument={generatedDocument}
        />
      )}

      {/* Footer */}
      <footer className="mx-auto max-w-6xl border-t border-[var(--border)] px-6 py-4 text-center text-xs text-[var(--muted)] print:hidden">
        Goodbye ambiguity. Hello clarity. {"\u2733"}
      </footer>
    </main>
  );
}