"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import type { AnalysisResponse } from "@/lib/schema";
import type { DocumentType, GeneratedDocument } from "@/lib/brief-schema";

type FinalBriefProps = {
  request: string;
  analysis: AnalysisResponse;
  requirements: AnalysisResponse["confirmed"];
  answers: Record<string, string>;
  deliverables: AnalysisResponse["deliverables"];
  generatedDocument: GeneratedDocument;
  onBack: () => void;
  onChangeFormat: () => void;
  onHome: () => void;
};

type DocumentSection = {
  id: string;
  title: string;
  content: ReactNode;
  plainText: string;
};

const sectionColors = [
  "#D8C9F0",
  "#F5E6A3",
  "#C4D5B5",
  "#C5DDF2",
  "#F2C4AC",
];

const inputClass =
  "w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm leading-relaxed";

const buttonClass =
  "rounded-md border border-[var(--border)] px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--background)]";

function StatusLabel({ text }: { text: string }) {
  return (
    <span
      className="brief-status inline-block rounded-full px-3 py-1 text-xs font-medium"
      data-status={text}
    >
      {text}
    </span>
  );
}

function EmptyText({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm italic text-[var(--muted)]">
      {children}
    </p>
  );
}

function RequirementTable({
  items,
}: {
  items: AnalysisResponse["confirmed"];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="brief-table w-full border-collapse text-left text-sm">
        <thead className="bg-[var(--background)]">
          <tr className="border-y border-[var(--border)]">
            <th className="brief-id-column px-3 py-3 text-xs font-semibold">
              ID
            </th>
            <th className="px-3 py-3 text-xs font-semibold">
              Requirement
            </th>
            <th className="px-3 py-3 text-xs font-semibold">
              Priority
            </th>
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className="border-b border-[var(--border)] align-top"
            >
              <td className="brief-id-column whitespace-nowrap px-3 py-4 font-mono text-xs text-[var(--muted)]">
                {item.id}
              </td>

              <td className="min-w-[180px] px-3 py-4">
                <p className="break-words leading-relaxed">
                  {item.text}
                </p>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  {item.category} | Identified as confirmed
                </p>

                <details className="mt-2 print:hidden">
                  <summary className="cursor-pointer text-xs font-medium text-[var(--accent)]">
                    View source evidence
                  </summary>

                  <div className="mt-2 border-l-2 border-[var(--accent)] pl-3">
                    <p className="text-xs leading-relaxed text-[var(--muted)]">
                      {item.evidence || "No source evidence supplied."}
                    </p>
                  </div>
                </details>
              </td>

              <td className="px-3 py-4 text-xs">
                {item.priority || "Not specified"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Keep long projects readable without hiding any of the original reviewed scope.
function CompactList({ items, empty }: { items: { id: string; text: string }[]; empty: string }) {
  if (!items.length) return <EmptyText>{empty}</EmptyText>;
  return (
    <div className="space-y-3">
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
        {items.slice(0, 4).map(item => (
          <li key={item.id} className="break-words">{item.text}</li>
        ))}
      </ul>
      {items.length > 4 && (
        <details>
          <summary className="cursor-pointer text-xs font-semibold text-[var(--accent)]">
            Show {items.length - 4} more
          </summary>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {items.slice(4).map(item => <li key={item.id} className="break-words">{item.text}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

function CompactOverview({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${expanded || text.length <= 240 ? "" : "line-clamp-4"}`}>{text}</p>
      {text.length > 240 && (
        <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}
          className="mt-2 text-xs font-semibold text-[var(--accent)]">
          {expanded ? "Show less" : "Read full overview"}
        </button>
      )}
    </>
  );
}

export default function FinalBrief({
  request,
  analysis,
  requirements,
  answers,
  deliverables,
  generatedDocument,
  onBack,
  onChangeFormat,
  onHome,
}: FinalBriefProps) {
  const reducedMotion = useReducedMotion();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const sourceRef = useRef<HTMLElement>(null);
  const [title, setTitle] = useState(generatedDocument.title);
  const [draftSections, setDraftSections] = useState(generatedDocument.sections);
  const [view, setView] = useState<"quick" | "full">("quick");

  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [activeSection, setActiveSection] = useState("section-0");
  const [analysisTab, setAnalysisTab] = useState("confirmed");
  const [showAnalysis, setShowAnalysis] = useState(false);

  const documentTypeLabels: Record<DocumentType, string> = {
    SRS: "Software Requirements Specification",
    PRD: "Product Requirements Document",
    BRD: "Business Requirements Document",
    GENERAL: "General Project Brief",
  };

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

  function isAnswered(id: string) {
    return Boolean(
      answers[id]?.trim() &&
        answers[id].trim().toLowerCase() !== "not decided yet"
    );
  }

  const resolved = questions.filter((item) =>
    isAnswered(item.id)
  );

  const unresolved = questions.filter(
    (item) => !isAnswered(item.id)
  );

  const analysisCategories = [
    {
      id: "confirmed",
      label: "Confirmed",
      count: analysis.confirmed.length,
    },
    {
      id: "ambiguous",
      label: "Ambiguous",
      count: analysis.ambiguous.length,
    },
    {
      id: "missing",
      label: "Missing",
      count: analysis.missing.length,
    },
    {
      id: "deliverables",
      label: "Deliverables",
      count: analysis.deliverables.length,
    },
    {
      id: "questions",
      label: "Questions",
      count: analysis.questions.length,
    },
  ];

  function updateParagraph(sectionIndex: number, paragraphIndex: number, value: string) {
    setDraftSections(previous => previous.map((section, index) =>
      index === sectionIndex
        ? { ...section, content: section.content.map((paragraph, i) => i === paragraphIndex ? value : paragraph) }
        : section
    ));
  }

  function updateItem(sectionIndex: number, itemIndex: number, value: string) {
    setDraftSections(previous => previous.map((section, index) =>
      index === sectionIndex
        ? { ...section, items: section.items.map((item, i) => i === itemIndex ? { ...item, text: value } : item) }
        : section
    ));
  }

  function leaveDocument(action: () => void) {
    const changed = title !== generatedDocument.title || draftSections !== generatedDocument.sections;
    if (changed && !window.confirm("Going back will discard manual document edits. Continue?")) return;
    action();
  }

  const overviewSection = draftSections.find(section =>
    /overview|executive summary|introduction|background/i.test(section.heading)
  );
  const generatedOverview = overviewSection
    ? [...overviewSection.content, ...overviewSection.items.map(item => item.text)].filter(text => text.trim()).join("\n\n")
    : "";

  // Display the sections returned for the selected document type, not a fixed template.
  const sections: DocumentSection[] = draftSections.map((section, sectionIndex) => ({
    // Use our own unique DOM ID; keep all API source IDs unchanged.
    id: `section-${sectionIndex}`,
    title: section.heading,
    plainText: [
      ...section.content.filter(text => text.trim()),
      ...section.items.filter(item => item.text.trim()).map(item =>
        `${item.id ? `${item.id}: ` : ""}${item.text}${item.sourceIds.length ? `\nSource IDs: ${item.sourceIds.join(", ")}` : ""}`
      ),
    ].join("\n\n") || "No content recorded.",
    content: (
      <div className="space-y-4">
        {section.content.map((paragraph, index) => (
          editing ? (
            <textarea
              key={index}
              aria-label={`${section.heading}, paragraph ${index + 1}`}
              className={inputClass}
              rows={Math.min(10, Math.max(3, Math.ceil(paragraph.length / 85)))}
              value={paragraph}
              onChange={event => updateParagraph(sectionIndex, index, event.target.value)}
            />
          ) : paragraph.trim() ? (
            <p key={index} className="whitespace-pre-wrap break-words text-sm leading-relaxed">{paragraph}</p>
          ) : null
        ))}
        {section.items.length > 0 && (
          <div className="divide-y divide-[var(--border)]">
            {section.items.map((item, index) => (
              editing || item.text.trim() ? (
                <div key={index} className="py-3">
                  {item.id && <span className="mb-1 block font-mono text-xs text-[var(--muted)]">{item.id}</span>}
                  {editing ? (
                    <textarea
                      aria-label={`${section.heading}, item ${index + 1}`}
                      className={inputClass}
                      rows={3}
                      value={item.text}
                      onChange={event => updateItem(sectionIndex, index, event.target.value)}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{item.text}</p>
                  )}
                  {item.sourceIds.length > 0 && (
                    <p className="mt-2 break-words text-xs text-[var(--muted)]">Source: {item.sourceIds.join(", ")}</p>
                  )}
                </div>
              ) : null
            ))}
          </div>
        )}
        {!editing && !section.content.some(text => text.trim()) && !section.items.some(item => item.text.trim()) && (
          <EmptyText>No content recorded for this section.</EmptyText>
        )}
      </div>
    ),
  }));

  // Track the visible document section without moving the page.
  const sectionKey = sections.map((section) => section.id).join(",");

  useEffect(() => {
    if (view !== "full") return;
    const paper = document.getElementById("brief-document");
    if (!paper) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!paper.getClientRects().length || window.matchMedia("print").matches) return;
      const elements = Array.from(paper.querySelectorAll<HTMLElement>(".brief-section"));
      if (!elements.length) return;
      const line = Math.min(100, window.innerHeight * 0.25);
      let current = elements[0];
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= line) current = element;
        else break;
      }
      const root = document.documentElement;
      if (window.scrollY > 0 && root.scrollHeight - window.innerHeight - window.scrollY <= 4) {
        current = elements[elements.length - 1];
      }
      setActiveSection(current.id.replace(/^document-/, ""));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(paper);
    const workspace = paper.closest(".brief-workspace");
    if (workspace) observer.observe(workspace);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [sectionKey, showAnalysis, analysisTab, view]);

  // Scroll only the navigation container, never the main document.
  useEffect(() => {
    if (view !== "full") return;
    const sidebar = sidebarRef.current;
    const nav = navRef.current;
    if (!sidebar || !nav) return;
    const revealActive = () => {
      const button = nav.querySelector<HTMLElement>('[aria-current="location"]');
      if (!button || !button.getClientRects().length) return;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const container = desktop ? sidebar : nav;
      const bounds = container.getBoundingClientRect();
      const item = button.getBoundingClientRect();
      const start = desktop ? item.top - bounds.top : item.left - bounds.left;
      const end = desktop ? item.bottom - bounds.top : item.right - bounds.left;
      const size = desktop ? container.clientHeight : container.clientWidth;
      const delta = start < 0 ? start - 4 : end > size ? end - size + 4 : 0;
      if (delta) container.scrollBy({
        top: desktop ? delta : 0,
        left: desktop ? 0 : delta,
        behavior: "instant",
      });
    };
    const frame = window.requestAnimationFrame(revealActive);
    window.addEventListener("resize", revealActive);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", revealActive);
    };
  }, [activeSection, view, sectionKey]);

  function navigateToSection(id: string) {
    setActiveSection(id);

    document
      .getElementById(`document-${id}`)
      ?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      });
  }

  useEffect(() => {
    if (view === "full" && showAnalysis) {
      const frame = window.requestAnimationFrame(() => sourceRef.current?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      }));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [showAnalysis, view, analysisTab, reducedMotion]);

  function buildBrief() {
    return [
      title.trim() || generatedDocument.title,
      documentTypeLabels[generatedDocument.documentType],
      `Version: ${generatedDocument.version}`,
      `Status: ${generatedDocument.status}`,

      ...sections.map(
        (section, index) =>
          `${index + 1}. ${section.title}\n\n${section.plainText}`
      ),

      "Prepared with BriefReady.",
      "AI-generated working draft. Requirements and user responses require review before final approval.",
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

  function renderAnalysis() {
    if (analysisTab === "confirmed") {
      return (
        <RequirementTable
          items={analysis.confirmed}
        />
      );
    }

    if (analysisTab === "ambiguous") {
      return analysis.ambiguous.map((item) => (
        <div
          key={item.id}
          className="border-b border-[var(--border)] py-4"
        >
          <p className="text-sm font-medium"><span className="mr-2 font-mono text-xs text-[var(--muted)]">{item.id}</span>{item.text}</p>

          <p className="mt-2 text-xs text-[var(--muted)]">
            {item.reason}
          </p>

          <p className="mt-2 text-sm">{item.question}</p>

          <details className="mt-2">
            <summary className="cursor-pointer text-xs text-[var(--accent)]">
              Source evidence
            </summary>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {item.evidence}
            </p>
          </details>
        </div>
      ));
    }

    if (analysisTab === "missing") {
      return analysis.missing.map((item) => (
        <div
          key={item.id}
          className="border-b border-[var(--border)] py-4"
        >
          <p className="text-sm font-medium"><span className="mr-2 font-mono text-xs text-[var(--muted)]">{item.id}</span>{item.text}</p>

          <p className="mt-2 text-xs text-[var(--muted)]">
            {item.category} | {item.reason}
          </p>

          <p className="mt-2 text-sm">{item.question}</p>
        </div>
      ));
    }

    if (analysisTab === "deliverables") {
      return analysis.deliverables.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] py-4"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm"><span className="mr-2 font-mono text-xs text-[var(--muted)]">{item.id}</span>{item.text}</p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {item.category} | Source: {item.source}
            </p>
          </div>

          <StatusLabel
            text={
              deliverables.some(
                (included) => included.id === item.id
              )
                ? "Included"
                : "Not approved"
            }
          />
        </div>
      ));
    }

    return analysis.questions.map((item) => (
      <div
        key={item.id}
        className="border-b border-[var(--border)] py-4"
      >
        <p className="text-sm font-medium"><span className="mr-2 font-mono text-xs text-[var(--muted)]">{item.id}</span>{item.text}</p>

        <p className="mt-2 text-xs text-[var(--muted)]">
          Importance: {item.importance}
        </p>
      </div>
    ));
  }

  return (
    <section className="brief-workspace mx-auto max-w-7xl px-4 pb-12 pt-3 sm:px-6">
      {/* Workspace toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onHome} className={buttonClass}>Back to homepage</button>
          <button onClick={() => leaveDocument(onBack)} className={buttonClass}>Back to review</button>
          <button onClick={() => leaveDocument(onChangeFormat)} className={buttonClass}>Change format</button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setView("full");
              setShowAnalysis(view === "quick" || !showAnalysis);
            }}
            className={buttonClass}
          >
            {view === "full" && showAnalysis ? "Close analysis" : "View source analysis"}
          </button>

          <button
            onClick={() => { setView("full"); setEditing(!editing); }}
            className={buttonClass}
          >
            {editing ? "Finish editing" : "Edit document"}
          </button>

          <button
            onClick={copyBrief}
            className="brief-copy rounded-xl px-4 py-2 text-sm font-semibold"
          >
            {copied ? "Copied" : "Copy full document"}
          </button>

          <button
            onClick={() => window.print()}
            disabled={editing}
            className={`${buttonClass} disabled:opacity-40`}
          >
            Full PDF
          </button>
        </div>
      </div>

      {copyError && (
        <p role="alert" className="mt-3 text-sm">
          Unable to copy the document.
        </p>
      )}

      {/* Document header */}
      <div className="brief-hero my-5 rounded-2xl px-5 py-6 print:hidden sm:px-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
          Project documentation / Finalise
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
            {title.trim() || generatedDocument.title}
          </h1>

          <StatusLabel text={generatedDocument.status} />
        </div>

        <p className="mt-2 text-xs text-[var(--muted)]">
          {documentTypeLabels[generatedDocument.documentType]} |
          Version {generatedDocument.version}
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div role="group" aria-label="Brief view" className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
          {([["quick", "Quick brief"], ["full", "Detailed document"]] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} disabled={editing && id === "quick"}
              onClick={() => { setView(id); setShowAnalysis(false); }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-40 ${view === id ? "brief-copy" : "text-[var(--muted)]"}`}>
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--muted)]">{view === "quick" ? "Essentials at a glance" : "Complete generated document"}</p>
      </div>
      {view === "quick" && (
        <motion.div initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }} className="mx-auto max-w-5xl space-y-4 print:hidden">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { count: requirements.length, label: "Requirements", color: "#C4D5B5" },
              { count: deliverables.length, label: "Deliverables", color: "#C5DDF2" },
              { count: unresolved.length, label: "Open decisions", color: "#F5E6A3" },
            ].map(({ count, label, color }) => (
              <div key={label} className="min-w-0 rounded-xl p-3 text-[#30362d] sm:p-4" style={{ backgroundColor: color }}>
                <p className="text-2xl font-bold">{count}</p>
                <p className="break-words text-xs font-medium">{label}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
            <h2 className="mb-2 text-sm font-semibold">{generatedOverview ? overviewSection?.heading : "Original project request"}</h2>
            <CompactOverview text={generatedOverview || request} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <h2 className="mb-3 font-semibold">Reviewed requirements</h2>
              <CompactList items={requirements} empty="No requirements recorded." />
            </div>
            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <h2 className="mb-3 font-semibold">Included deliverables</h2>
              <CompactList items={deliverables} empty="No deliverables included." />
            </div>
          </div>
          {unresolved.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5" style={{ borderLeft: "4px solid #d6b75d" }}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">Needs your attention</h2>
                <button onClick={() => leaveDocument(onBack)} className="text-xs font-semibold text-[var(--accent)]">Review decisions</button>
              </div>
              <CompactList items={unresolved} empty="No unresolved decisions recorded." />
            </div>
          )}
          {resolved.length > 0 && (
            <details className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <summary className="cursor-pointer text-sm font-semibold">Recorded decisions ({resolved.length})</summary>
              <p className="mt-2 text-xs text-[var(--muted)]">Responses recorded; review pending.</p>
              <dl className="mt-3 space-y-3 text-sm">
                {resolved.map(item => <div key={item.id}><dt className="text-xs text-[var(--muted)]">{item.text}</dt><dd className="mt-1 break-words">{answers[item.id]}</dd></div>)}
              </dl>
            </details>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 py-2">
            <p className="text-xs text-[var(--muted)]">Scope counts and lists reflect your review, not later manual document edits. Review the draft before approval.</p>
            <button onClick={() => setView("full")} className={buttonClass}>View detailed document →</button>
          </div>
        </motion.div>
      )}

      {/* Keep detailed content mounted so PDF includes every section. */}
      <div className={`brief-layout ${view === "quick" ? "hidden" : "grid"} items-start gap-6 lg:grid-cols-[210px_minmax(0,1fr)]`}>
        {/* Navigation sidebar */}
        <aside className="brief-sidebar min-w-0 rounded-2xl p-3 print:hidden lg:sticky lg:top-5">
          <div ref={sidebarRef} className="min-w-0 lg:max-h-[85vh] lg:overflow-y-auto lg:overflow-x-hidden lg:pr-1">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
              Document contents
            </p>

            <nav ref={navRef} aria-label="Document contents" className="flex min-w-0 gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
              {sections.map((section, index) => (
                <button
                  key={section.id}
                  onClick={() => navigateToSection(section.id)}
                  aria-current={
                    activeSection === section.id
                      ? "location"
                      : undefined
                  }
                  className={`brief-nav relative isolate flex shrink-0 items-start gap-2 rounded-lg px-2 py-2.5 text-left text-xs leading-relaxed max-w-[16rem] lg:w-full lg:max-w-none lg:min-w-0 ${
                    activeSection === section.id
                      ? "border-l-2 border-[var(--accent)] bg-[var(--surface)] font-semibold"
                      : "border-l-2 border-transparent text-[var(--muted)] hover:bg-[var(--surface)]"
                  }`}
                >
                  {activeSection === section.id && (
                    <motion.span
                      layoutId="brief-nav-highlight"
                      className="brief-nav-highlight"
                      transition={reducedMotion ? { duration: 0 } : {
                        type: "spring",
                        stiffness: 350,
                        damping: 30,
                      }}
                    />
                  )}

                  <span
                    className="brief-number font-mono"
                    style={{
                      backgroundColor:
                        sectionColors[index % sectionColors.length],
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="min-w-0 whitespace-normal break-words lg:flex-1">{section.title}</span>
                </button>
              ))}
            </nav>

            <div className="mt-5 hidden border-t border-[var(--border)] pt-5 lg:block">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Source analysis
              </p>

              {analysisCategories.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setAnalysisTab(item.id);
                    setShowAnalysis(true);
                  }}
                  className="flex w-full items-center justify-between rounded-sm px-2 py-2.5 text-left text-sm hover:bg-[var(--surface)]"
                >
                  <span>{item.label}</span>

                  <span className="text-xs text-[var(--muted)]">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5 hidden border-t border-[var(--border)] pt-5 lg:block">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Document summary
              </p>

              {[
                ["Requirements", requirements.length],
                ["Deliverables", deliverables.length],
                ["Responses recorded", resolved.length],
                ["Unanswered questions", unresolved.length],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 py-2 text-xs"
                >
                  <span className="text-[var(--muted)]">
                    {label}
                  </span>

                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main document */}
        <div className="min-w-0 space-y-5">
          {/* Source analysis panel */}
          {showAnalysis && (
            <section ref={sourceRef} className="brief-source scroll-mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 print:hidden sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">
                  Source analysis
                </h2>

                <button
                  onClick={() => setShowAnalysis(false)}
                  className="text-sm text-[var(--muted)]"
                >
                  Close
                </button>
              </div>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Original analysis returned by the API.
                This is the source material used to generate
                the document.
              </p>

              <div className="mt-4 flex gap-4 overflow-x-auto border-b border-[var(--border)]">
                {analysisCategories.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setAnalysisTab(item.id)}
                    className={`shrink-0 border-b-2 pb-3 text-xs font-medium ${
                      analysisTab === item.id
                        ? "border-[var(--accent)]"
                        : "border-transparent text-[var(--muted)]"
                    }`}
                  >
                    {item.label} ({item.count})
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={analysisTab}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                  className="mt-4"
                >
                  {analysisCategories.find(
                    (item) => item.id === analysisTab
                  )?.count === 0 ? (
                    <EmptyText>
                      No items returned in this category.
                    </EmptyText>
                  ) : (
                    renderAnalysis()
                  )}
                </motion.div>
              </AnimatePresence>

              <button
                onClick={() => leaveDocument(onBack)}
                className={`${buttonClass} mt-4`}
              >
                Return to scope review
              </button>
            </section>
          )}

          {editing && (
            <p className="rounded-lg border border-[var(--border)] p-3 text-xs text-[var(--muted)] print:hidden">
              Edit the document wording here. The original analysis and source references remain unchanged; review edited claims before sharing. Finish editing before exporting.
            </p>
          )}
          <article
            id="brief-document"
            className="brief-paper min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8 lg:p-10"
          >
            {/* Formal document title */}
            <div className="brief-cover rounded-xl border-b border-[var(--border)] p-5 pb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--muted)]">
                {documentTypeLabels[generatedDocument.documentType]}
              </p>

              {editing ? (
                <input
                  aria-label="Project title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`${inputClass} mt-4 text-xl font-bold`}
                />
              ) : (
                <h2 className="mt-4 break-words text-2xl font-bold tracking-tight sm:text-3xl">
                  {title.trim() || generatedDocument.title}
                </h2>
              )}

              <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[var(--muted)]">
                    Document version
                  </dt>
                  <dd className="mt-1 font-medium">
                    {generatedDocument.version}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[var(--muted)]">
                    Document status
                  </dt>
                  <dd className="mt-1 font-medium">
                    {generatedDocument.status}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[var(--muted)]">
                    Prepared with
                  </dt>
                  <dd className="mt-1 font-medium">
                    BriefReady
                  </dd>
                </div>
              </dl>
            </div>

            {/* Generated document sections */}
            {sections.length > 0 ? (
              sections.map((section, index) => (
                <section
                  key={section.id}
                  id={`document-${section.id}`}
                  className="brief-section scroll-mt-6 border-b border-[var(--border)] py-7"
                >
                  <h3 className="mb-4 flex items-start gap-3 text-base font-bold leading-snug sm:text-lg">
                    <span
                      className="brief-number font-mono text-sm"
                      style={{
                        backgroundColor:
                          sectionColors[index % sectionColors.length],
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span>{section.title}</span>
                  </h3>

                  {section.content}
                </section>
              ))
            ) : (
              <div className="py-10">
                <EmptyText>
                  The generated document contains no sections.
                </EmptyText>
              </div>
            )}

            {/* Document footer */}
            <div className="pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
                <span>
                  BriefReady | Project documentation
                </span>

                <span>
                  Version {generatedDocument.version}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
                AI-generated working draft. Source analysis and
                recorded responses must be verified before
                formal project approval.
              </p>
            </div>
          </article>
        </div>
      </div>

      <style jsx global>{`
        @media screen {
          .brief-workspace {
            --brief-purple: #7255a2;
            --brief-lavender: #eee6fa;
            --brief-panel: #faf7ff;
          }

          .brief-hero {
            background: linear-gradient(
              110deg,
              #e8ddfa,
              #fff1c4 65%,
              #f8dccc
            );
            color: #30362d;
          }

          .brief-hero p {
            color: #585060;
          }

          .brief-sidebar {
            background: var(--brief-panel);
            border: 1px solid var(--border);
          }

          .brief-nav {
            transition: color 0.2s, transform 0.2s;
          }

          .brief-nav:hover {
            background-color: var(--brief-lavender);
          }

          .brief-nav-highlight {
            position: absolute;
            inset: 0;
            z-index: -1;
            border-radius: 8px;
            background: var(--brief-lavender);
          }

          .brief-number {
            display: inline-flex;
            flex-shrink: 0;
            align-items: center;
            justify-content: center;
            min-width: 30px;
            padding: 4px 6px;
            border-radius: 7px;
            color: #30362d;
          }

          .brief-paper {
            box-shadow: 0 8px 28px #7255a210;
            border-top: 4px solid #b7a0df;
          }

          .brief-cover {
            background: linear-gradient(
              115deg,
              #f1eafa,
              #f9f4df
            );
            color: #30362d;
          }

          .brief-cover dt,
          .brief-cover p {
            color: #60566b;
          }

          .brief-cover input {
            color: var(--foreground);
          }

          .brief-copy {
            background: #d8c9f0;
            color: #39265c;
          }

          .brief-workspace button {
            transition:
              background-color 0.2s,
              color 0.2s,
              box-shadow 0.2s,
              transform 0.2s;
          }

          .brief-workspace button:not(:disabled):active {
            transform: scale(0.98);
          }

          .brief-status {
            background: #d8c9f0;
            color: #39265c;
          }

          .brief-status[data-status="Pending"],
          .brief-status[data-status="Working draft"],
          .brief-status[data-status="Working Draft"] {
            background: #f5e6a3;
            color: #51420e;
          }

          .brief-status[data-status="Confirmed"],
          .brief-status[data-status="Approved"],
          .brief-status[data-status="Answered"],
          .brief-status[data-status="Included"] {
            background: #c4d5b5;
            color: #30362d;
          }

          .brief-status[data-status="Not approved"] {
            background: #f2c4ac;
            color: #633b29;
          }

          .brief-paper thead {
            background: var(--brief-lavender);
          }

          .brief-source {
            border-top: 3px solid #b7a0df;
          }

          [data-theme="dark"] .brief-workspace {
            --brief-panel: #30362d;
            --brief-lavender: #49405b;
          }

          [data-theme="dark"] .brief-hero {
            background: linear-gradient(
              110deg,
              #42364f,
              #45432e,
              #49382f
            );
            color: #f1ede2;
          }

          [data-theme="dark"] .brief-hero p {
            color: #ded4e5;
          }

          [data-theme="dark"] .brief-cover {
            background: linear-gradient(
              110deg,
              #3e354b,
              #3e4032
            );
            color: #f1ede2;
          }

          [data-theme="dark"] .brief-cover dt,
          [data-theme="dark"] .brief-cover p {
            color: #d6cce0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .brief-workspace button {
            transition: none;
          }
        }

        @media print {
          @page {
            size: A4;
            margin: 15mm;
          }

          html,
          body {
            background: white !important;
            color: #222 !important;
            min-height: 0 !important;
            height: auto !important;
          }

          body * {
            visibility: hidden;
          }

          #brief-document,
          #brief-document * {
            visibility: visible;
            color: #222 !important;
            background: transparent !important;
            box-shadow: none !important;
            text-shadow: none !important;
          }

          .brief-layout {
            display: block !important;
          }

          .brief-workspace {
            padding: 0 !important;
            margin: 0 !important;
            max-width: none !important;
          }

          #brief-document {
            position: static !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            overflow: visible !important;
          }

          #brief-document .brief-id-column {
            display: none !important;
          }

          #brief-document .brief-table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
          }

          #brief-document .brief-table th,
          #brief-document .brief-table td {
            min-width: 0 !important;
            max-width: none !important;
            padding: 8px 6px !important;
            white-space: normal !important;
            overflow-wrap: anywhere !important;
            word-break: normal !important;
            vertical-align: top !important;
          }

          #brief-document .brief-table th {
            font-weight: 700 !important;
            border-bottom: 1px solid #999 !important;
          }

          #brief-document .brief-table td {
            border-bottom: 1px solid #ddd !important;
          }

          #brief-document .brief-section {
            break-inside: auto;
          }

          #brief-document h2,
          #brief-document h3,
          #brief-document h4 {
            break-after: avoid;
          }

          #brief-document thead {
            display: table-header-group;
          }

          #brief-document tr {
            break-inside: avoid;
          }

          #brief-document p,
          #brief-document span,
          #brief-document dd {
            overflow-wrap: anywhere !important;
            word-break: normal !important;
          }

          #brief-document .overflow-x-auto {
            overflow: visible !important;
          }

          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}
