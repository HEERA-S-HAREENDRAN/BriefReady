# BriefReady

**AI-powered Project Scoping and Professional Document Generation**

Developed by **Team Excelites** for CodeOfDuty Hackathon – Round 2.

BriefReady transforms unstructured project ideas into structured, reviewable project briefs using AI-powered requirement analysis and document generation.

## Live Demo

https://brief-ready-jjskyuqzu-heera-s-hareendran.vercel.app

## The Problem

Vague project requirements often lead to misunderstandings, scope creep and avoidable rework. Teams need a clear understanding of project expectations before planning and development begin.

## Our Solution

BriefReady guides users through four stages:

1. **Describe:** Enter an initial project idea.
2. **Analyse:** Identify confirmed requirements, ambiguities, missing information, deliverables and clarification questions.
3. **Clarify & Review:** Answer questions, edit requirements and review suggested deliverables.
4. **Generate:** Create a structured project document in the selected format.

## Key Features

- AI-powered requirement analysis.
- Ambiguity and missing information detection.
- Interactive clarification and scope refinement.
- Source evidence for confirmed requirements.
- Deliverable review and approval.
- Four document formats:
  - SRS – Software Requirements Specification
  - PRD – Product Requirements Document
  - BRD – Business Requirements Document
  - General Project Brief
- Compact and detailed document views.
- Document editing, copying and print/PDF output.
- Structured validation, AI review and error handling.
- Light and dark themes.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework and API routes |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling |
| Motion | UI animations |
| Google Gemini API | AI analysis and document generation |
| Zod | Schema validation |
| GitHub | Version control |
| Vercel | Deployment |

## Architecture

The application uses two server-side API endpoints:

- `POST /api/analyse` – Analyses project descriptions and returns structured requirements and clarification questions.
- `POST /api/brief` – Generates a document using the reviewed scope, user responses and selected document format.

AI outputs are validated using Zod schemas, programmatic quality checks and an additional AI review process.

## Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### Installation

Clone the repository:

```bash
git clone https://github.com/HEERA-S-HAREENDRAN/BriefReady.git
cd BriefReady
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Keep API credentials private. Never commit `.env.local` to GitHub.

### Run Locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Current Limitations

- Projects are not persistently saved.
- Adaptive clarification and follow-up questions are planned.
- Document version history is not yet implemented.
- Availability depends on the external Gemini API.

## Future Scope

1. Adaptive AI clarification and context-aware follow-up questions.
2. Persistent project workspaces with version history.
3. Intelligent document verification for unsupported assumptions and conflicting requirements.
4. Collaboration and integration with project management platforms.
5. Multilingual project analysis.

## Team Excelites

- **Devika Prathap** – Frontend and UI/UX
- **Heera S Hareendran** – Backend and AI
- **Anvitha Bijunesh** – Research, Development and Integration

---

**BriefReady – From vague ideas to structured project briefs.**