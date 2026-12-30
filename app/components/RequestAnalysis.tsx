"use client";

import { useState } from "react";

type AnalysisProps = {
  request: string;
  onBack: () => void;
  onContinue: (details: {
    answers: Record<string, string>;
    style: string;
    font: string;
    features: string[];
  }) => void;
};

const questions = [
  {
    id: "audience",
    question: "Who is your target audience?",
    placeholder: "Who will use this project?",
  },
  {
    id: "goal",
    question: "What is the main goal of your project?",
    placeholder: "What should this project achieve?",
  },
  {
    id: "deadline",
    question: "Do you have a preferred deadline?",
    placeholder: "Enter a timeline or leave it open...",
  },
  {
    id: "budget",
    question: "Do you have a budget in mind?",
    placeholder: "Enter a budget or leave it open...",
  },
];

const styles = [
  {
    name: "Minimal",
    description: "Clean, simple and spacious.",
    colors: ["#F5F3EF", "#D5D5D5", "#333333"],
  },
  {
    name: "Retro",
    description: "Nostalgic colours and bold details.",
    colors: ["#EDE29A", "#B8C8A4", "#C9896B"],
  },
  {
    name: "Modern",
    description: "Polished and contemporary.",
    colors: ["#E2E8F0", "#64748B", "#1E293B"],
  },
  {
    name: "Playful",
    description: "Expressive, colourful and creative.",
    colors: ["#CFC4E7", "#F5B8C8", "#EDE29A"],
  },
];

const fonts = [
  { name: "Sans-serif", description: "Clean and approachable" },
  { name: "Serif", description: "Classic and elegant" },
  { name: "Monospace", description: "Technical and distinctive" },
];

const featureOptions = [
  "Responsive design",
  "Dark mode",
  "User authentication",
  "Search functionality",
  "Dashboard",
  "Contact form",
  "Notifications",
  "Accessibility",
];

export default function RequestAnalysis({
  request,
  onBack,
  onContinue,
}: AnalysisProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [style, setStyle] = useState("");
  const [font, setFont] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [customStyle, setCustomStyle] = useState("");
  const [customFont, setCustomFont] = useState("");
  const [customFeature, setCustomFeature] = useState("");

  function toggleFeature(feature: string) {
    setFeatures((previous) =>
      previous.includes(feature)
        ? previous.filter((item) => item !== feature)
        : [...previous, feature]
    );
  }

  function addCustomFeature() {
    const value = customFeature.trim();

    if (value && !features.includes(value)) {
      setFeatures((previous) => [...previous, value]);
    }

    setCustomFeature("");
  }

  const panel =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7";

  const input =
    "mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-[var(--foreground)] placeholder:text-[var(--muted)]";

  return (
    <section className="mx-auto max-w-4xl px-6 pb-16 pt-8">

      {/* Progress and heading */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-sm text-[var(--muted)] hover:underline"
          >
            {"\u2190"} Edit request
          </button>

          <span className="rounded-md bg-[#EDE29A] px-3 py-1 text-xs font-semibold text-[#30362D]">
            02 / 03
          </span>
        </div>

        <div className="mt-5 flex gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-[#B8C8A4]" />
          <div className="h-1.5 flex-1 rounded-full bg-[#EDE29A]" />
          <div className="h-1.5 flex-1 rounded-full bg-[var(--border)]" />
        </div>

        <h1 className="mt-8 text-4xl font-bold tracking-tight sm:text-5xl">
          Let&apos;s fill in the{" "}
          <span className="text-[var(--accent)]">gaps.</span>
        </h1>

        <p className="mt-3 text-[var(--muted)]">
          A few more details can turn your idea into
          something ready to build.
        </p>
      </div>

      {/* Demo notice */}
      <div className="mb-6 rounded-lg border border-[var(--border)] p-3 text-xs text-[var(--muted)]">
        Preview mode: These are sample questions and
        suggestions. AI analysis is not connected yet.
      </div>

      <div className="space-y-6">

        {/* Original request */}
        <div className={panel}>
          <span className="rounded-md bg-[#B8C8A4] px-3 py-1 text-xs font-semibold text-[#30362D]">
            01 — Your starting point
          </span>

          <h2 className="mt-4 text-2xl font-bold">
            What you shared
          </h2>

          <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed text-[var(--muted)]">
            {request}
          </p>
        </div>

        {/* Clarification questions */}
        <div className={panel}>
          <span className="rounded-md bg-[#EDE29A] px-3 py-1 text-xs font-semibold text-[#30362D]">
            02 — Missing pieces
          </span>

          <h2 className="mt-4 text-2xl font-bold">
            Let&apos;s clarify
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Answer what you can. You can leave
            uncertain details blank.
          </p>

          <div className="mt-6 space-y-5">
            {questions.map((item) => (
              <div key={item.id}>
                <label
                  htmlFor={item.id}
                  className="text-sm font-semibold"
                >
                  {item.question}
                </label>

                <input
                  id={item.id}
                  value={answers[item.id] || ""}
                  onChange={(e) =>
                    setAnswers((previous) => ({
                      ...previous,
                      [item.id]: e.target.value,
                    }))
                  }
                  placeholder={item.placeholder}
                  className={input}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Design suggestions */}
        <div className={panel}>
          <span className="rounded-md bg-[#CFC4E7] px-3 py-1 text-xs font-semibold text-[#30362D]">
            03 — Creative direction
          </span>

          <h2 className="mt-4 text-2xl font-bold">
            Find your style
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Select a direction that suits your vision.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {styles.map((item) => (
              <button
                key={item.name}
                aria-pressed={style === item.name}
                onClick={() => setStyle(item.name)}
                className="rounded-xl border p-4 text-left"
                style={{
                  borderColor:
                    style === item.name
                      ? "var(--accent)"
                      : "var(--border)",
                  background:
                    style === item.name
                      ? "var(--border)"
                      : "var(--background)",
                }}
              >
                <div className="flex h-16 overflow-hidden rounded-md">
                  {item.colors.map((color) => (
                    <div
                      key={color}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="font-bold">{item.name}</span>
                  {style === item.name && <span>{"\u2713"}</span>}
                </div>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {item.description}
                </p>
              </button>
            ))}
          </div>

          <label className="mt-5 block text-sm font-medium">
            Have something else in mind?
            <input
              value={customStyle}
              onChange={(e) => {
                setCustomStyle(e.target.value);
                setStyle("");
              }}
              placeholder="Describe your own design style..."
              className={input}
            />
          </label>

          {/* Font selection */}
          <h3 className="mt-8 text-xl font-bold">
            Typography
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {fonts.map((item) => (
              <button
                key={item.name}
                aria-pressed={font === item.name}
                onClick={() => {
                  setFont(item.name);
                  setCustomFont("");
                }}
                className="rounded-xl border p-4 text-left"
                style={{
                  borderColor:
                    font === item.name
                      ? "var(--accent)"
                      : "var(--border)",
                  background:
                    font === item.name
                      ? "var(--border)"
                      : "var(--background)",
                }}
              >
                <span
                  className="text-3xl"
                  style={{
                    fontFamily:
                      item.name === "Serif"
                        ? "Georgia, serif"
                        : item.name === "Monospace"
                        ? "monospace"
                        : "sans-serif",
                  }}
                >
                  Aa
                </span>

                <p className="mt-3 text-sm font-semibold">
                  {item.name}
                  {font === item.name ? " \u2713" : ""}
                </p>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {item.description}
                </p>
              </button>
            ))}
          </div>

          <label className="mt-4 block text-sm font-medium">
            Custom font preference
            <input
              value={customFont}
              onChange={(e) => {
                setCustomFont(e.target.value);
                setFont("");
              }}
              placeholder="e.g. Space Grotesk, Poppins..."
              className={input}
            />
          </label>
        </div>

        {/* Feature selection */}
        <div className={panel}>
          <span className="rounded-md bg-[#E6AB8B] px-3 py-1 text-xs font-semibold text-[#30362D]">
            04 — Functionality
          </span>

          <h2 className="mt-4 text-2xl font-bold">
            Make it yours
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Select any additional features you want.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {Array.from(
              new Set([...featureOptions, ...features])
            ).map((feature) => (
              <button
                key={feature}
                aria-pressed={features.includes(feature)}
                onClick={() => toggleFeature(feature)}
                className="rounded-full border px-4 py-2 text-sm"
                style={{
                  background: features.includes(feature)
                    ? "#B8C8A4"
                    : "var(--background)",
                  color: features.includes(feature)
                    ? "#30362D"
                    : "var(--foreground)",
                  borderColor: "var(--border)",
                }}
              >
                {features.includes(feature) ? "\u2713 " : "+ "}
                {feature}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-end gap-2">
            <input
              aria-label="Custom feature"
              value={customFeature}
              onChange={(e) => setCustomFeature(e.target.value)}
              placeholder="Add your own feature..."
              className={input}
            />

            <button
              onClick={addCustomFeature}
              disabled={!customFeature.trim()}
              className="rounded-lg bg-[#EDE29A] px-4 py-3 text-sm font-semibold text-[#30362D] disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </div>

        {/* Continue */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="text-sm text-[var(--muted)] hover:underline"
          >
            {"\u2190"} Back to request
          </button>

          <button
            onClick={() =>
              onContinue({
                answers,
                style: style || customStyle.trim(),
                font: font || customFont.trim(),
                features,
              })
            }
            className="rounded-xl border border-[#30362D] bg-[#B8C8A4] px-6 py-3 font-semibold text-[#30362D]"
          >
            Generate brief {"\u2197"}
          </button>
        </div>

      </div>
    </section>
  );
}