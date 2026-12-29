"use client";
import type { AnalysisResponse } from "@/lib/schema";
import { useState, useEffect } from "react";

export default function Home() {
  const [request, setRequest] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const savedTheme = localStorage.getItem("briefready-theme");
    const isDark = savedTheme === "dark";

    setDarkMode(isDark);
    document.documentElement.dataset.theme = isDark
      ? "dark"
      : "light";
  }, []);

  function toggleTheme() {
    const nextTheme = !darkMode;

    setDarkMode(nextTheme);

    document.documentElement.dataset.theme = nextTheme
      ? "dark"
      : "light";

    localStorage.setItem(
      "briefready-theme",
      nextTheme ? "dark" : "light"
    );
  }

  async function handleAnalyse() {
  setLoading(true);
  setError("");
  setAnalysis(null);

  try {
    const response = await fetch("/api/analyse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ request }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Analysis failed.");
    }

    setAnalysis(data);
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    );
  } finally {
    setLoading(false);
  }
}

  const example =
    "I want to build a website for a small coffee shop with a cozy design, an online menu, and a table booking feature.";

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* Navigation */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#30362D] text-2xl text-[#EDE29A]">
            {"\u2733"}
          </span>

          <span className="text-xl font-bold tracking-tight">
            briefready.
          </span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="#how-it-works"
            className="hidden text-sm font-medium hover:underline sm:block"
          >
            How it works
          </a>

          <button
            onClick={toggleTheme}
            aria-label={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            title={darkMode ? "Light mode" : "Dark mode"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-xl hover:bg-[var(--border)]"
          >
            {darkMode ? "\u2600" : "\u263E"}
          </button>
        </div>
      </header>

      {/* Hero section */}
      <section className="mx-auto max-w-4xl px-6 pb-6 pt-8">

        <div className="text-center">
          <span className="inline-block -rotate-3 rounded-md bg-[#EDE29A] px-4 py-2 text-sm font-semibold text-[#30362D]">
            less mess, more yes.
          </span>

          <h1 className="mt-5 text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Make it make
            <br />
            <span className="text-[var(--accent)]">
              sense.
            </span>
            <span className="ml-2 text-[#C9896B]">
              {"\u2733"}
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Turn a half-formed idea into a project brief
            that is actually ready to use.
          </p>
        </div>

        {/* Request input */}
        <div
          className="mx-auto mt-7 max-w-3xl rounded-2xl border bg-[var(--surface)] p-5 sm:p-6"
          style={{
            borderColor: darkMode ? "#59634F" : "#30362D",
            boxShadow: darkMode
              ? "4px 4px 0px #151812"
              : "4px 4px 0px #30362D",
          }}
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
            <label
              htmlFor="request"
              className="font-semibold"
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
            onChange={(e) => setRequest(e.target.value)}
            placeholder="So basically, I want to make..."
            className="mt-4 min-h-32 w-full resize-y rounded-md bg-transparent p-2 text-base leading-relaxed text-[var(--foreground)] placeholder:text-[var(--muted)]"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
            <span className="text-xs text-[var(--muted)]">
              {request.length} characters
            </span>

            <button
  onClick={handleAnalyse}
  disabled={loading || !request.trim()}
  title="Analyse your project request"
  className="rounded-lg border border-[#30362D] bg-[#B8C8A4] px-5 py-3 text-sm font-semibold text-[#30362D] disabled:cursor-not-allowed disabled:opacity-70"
>
  {loading ? "Analysing..." : "Analyze request ↗"}
</button>
          </div>
        </div>
        {error && (
  <p className="mt-3 text-center text-sm text-red-500">
    {error}
  </p>
)}
        <p className="mt-5 text-center text-sm text-[var(--muted)]">
          Not sure where to start?{" "}
          <button
            onClick={() => setRequest(example)}
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Try an example
          </button>
        </p>
      </section>
      {/* Analysis Results */}
{analysis && (
  <section className="mx-auto max-w-4xl px-6 pb-12 pt-8">
    <h2 className="text-2xl font-bold mb-5">
      Your Project Analysis
    </h2>

    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h3 className="text-xl font-semibold mb-4">
        Confirmed Requirements
      </h3>

      {analysis.confirmed.map((item) => (
        <div key={item.id} className="border-b border-[var(--border)] py-3">
          <p className="font-medium">{item.text}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {item.category} · Evidence: "{item.evidence}"
          </p>
        </div>
      ))}
    </div>
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h3 className="text-xl font-semibold mb-4">
        Ambiguous Requirements
      </h3>

      {analysis.ambiguous.map((item) => (
        <div key={item.id} className="border-b border-[var(--border)] py-3">
          <p className="font-medium">{item.text}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Evidence: "{item.evidence}"
          </p>
          <p className="mt-2 text-sm">{item.reason}</p>
          <p className="mt-2 text-sm font-medium">
            Clarification: {item.question}
          </p>
        </div>
      ))}
    </div>
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h3 className="text-xl font-semibold mb-4">
        Missing Information
      </h3>

      {analysis.missing.map((item) => (
        <div key={item.id} className="border-b border-[var(--border)] py-3">
          <p className="font-medium">{item.text}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {item.category}
          </p>
          <p className="mt-2 text-sm">{item.reason}</p>
          <p className="mt-2 text-sm font-medium">
            Question: {item.question}
          </p>
        </div>
      ))}
    </div>
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h3 className="text-xl font-semibold mb-4">
        Project Deliverables
      </h3>

      {analysis.deliverables.map((item) => (
        <div key={item.id} className="border-b border-[var(--border)] py-3">
          <p className="font-medium">{item.text}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {item.category} · Source: {item.source}
          </p>
        </div>
      ))}
    </div>
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h3 className="text-xl font-semibold mb-4">
        Questions for You
      </h3>

      {analysis.questions.map((item) => (
        <div key={item.id} className="border-b border-[var(--border)] py-3">
          <p className="font-medium">{item.text}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Importance: {item.importance}
          </p>
        </div>
      ))}
    </div>
  </section>
)}
  
      {/* How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-4xl px-6 pb-12 pt-8"
      >
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Three simple steps
        </p>

        <div className="grid gap-4 sm:grid-cols-3">

          <div className="pastel-card rounded-xl border border-[#30362D] bg-[#EDE29A] p-6 transition-transform hover:-translate-y-1">
            <span className="text-3xl">{"\u270E"}</span>

            <h2 className="mt-4 text-xl font-bold">
              Share it.
            </h2>

            <p className="mt-2 text-sm leading-relaxed">
              Start with a rough idea or an incomplete
              project request.
            </p>
          </div>

          <div className="pastel-card rounded-xl border border-[#30362D] bg-[#CFC4E7] p-6 transition-transform hover:-translate-y-1">
            <span className="text-3xl">{"\u2733"}</span>

            <h2 className="mt-4 text-xl font-bold">
              Sort it.
            </h2>

            <p className="mt-2 text-sm leading-relaxed">
              Identify missing details and clarify
              what really matters.
            </p>
          </div>

          <div className="pastel-card rounded-xl border border-[#30362D] bg-[#B8C8A4] p-6 transition-transform hover:-translate-y-1">
            <span className="text-3xl">{"\u2713"}</span>

            <h2 className="mt-4 text-xl font-bold">
              Brief it.
            </h2>

            <p className="mt-2 text-sm leading-relaxed">
              Get a structured, actionable brief
              ready for your next step.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl border-t border-[var(--border)] px-6 py-6 text-center text-sm text-[var(--muted)]">
        Goodbye ambiguity. Hello clarity. {"\u2733"}
      </footer>

    </main>
  );
}