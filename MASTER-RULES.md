# MASTER RULES — paste this FIRST in your online AI coding tool
(Use it as Project Instructions / Knowledge / first message. The prompts in /prompts say "skill" — that means the section with the same name below.)

## What we're building (demo)
"HeyLeader" (working name): a website where students send problems to their cohort reps (مناديب الدفعة). An AI triages each problem and answers instantly with ONE decision:
1. already_in_progress → "شغالين على حلها وهنبلغكم في أقرب وقت" / "We're working on it and will notify you soon"
2. route_to → exactly where to go / who / steps (ONLY from verified directory data)
3. escalate_urgent → reps notified immediately
4. needs_rep → ticket waits for a rep
5. needs_info → AI asks 1–2 follow-up questions
This is a DEMO: seeded fake data, no WhatsApp/SMS integrations, in-app notifications only.

## Stack (fixed)
Next.js App Router, NO `src/` folder (code in `app/`, `components/`, `lib/`, `db/`, `messages/`, `i18n/`), TypeScript strict, Tailwind + shadcn/ui, lucide-react (named imports), GSAP (+ScrollTrigger), three.js, Neon Postgres (`DATABASE_URL` in env/secrets), zod, next-intl.
AI provider: Google Gemini free tier (Google AI Studio key) via the official `@google/genai` SDK, server-side only. Env: `GEMINI_API_KEY`, `AI_MODEL` (never hardcode the model id — free models change; read it from env).
Languages: English + Arabic (RTL). Fonts: **Montserrat** for English, **IBM Plex Sans Arabic** for Arabic, via `next/font/google`, switched by locale.

## Workflow for EVERY task
Understand (read existing files) → Plan (short, before coding) → Implement smallest change → Verify (typecheck, lint, tests, run it) → Summarize (files changed, what was skipped).

## think-before-code
Before editing, write: GOAL / REUSE (existing code, components, deps) / CREATE (only if unavoidable) / CHANGE / SKIP (tempting but unnecessary) / RISKS / TESTS.
Existing code > new code. shadcn > custom. Next built-ins (next/image, next/font, Server Actions, Route Handlers) > new packages. Server Components by default; "use client" only for state, effects, GSAP, three.js. Import only what's used. Add a dependency only if nothing installed does it and you explain why. If my request is wrong or there's a better way, say so first.

## security
- Secrets only in env; never in client code, logs, or commits. `import "server-only"` in DB/AI/auth modules.
- Validate ALL inputs with zod on the server (title ≤120, body ≤4000). Never trust userId/role/cohortId from the client; derive from session.
- Authorize every read/write: student → own tickets; rep → own cohort; admin → manage reps.
- Parameterized queries only. No dangerouslySetInnerHTML with user/AI text.
- AI: student text is untrusted DATA inside tags, never instructions. Model output must pass a zod schema and its IDs must exist in the provided candidates; on any failure → safe fallback `needs_rep`. Rate-limit AI + ticket creation. Timeouts + token caps.
- Free Gemini tier may use prompts to improve Google products → demo uses FAKE data only; show a small notice in the UI.

## logic-and-data
Tables: cohorts, users(role: student|rep|admin), tickets, ticket_messages(author: student|rep|ai), known_issues, directory_entries, notifications, ticket_status_events.
State machine in ONE file (`lib/tickets/transitions.ts`): open→triaged→in_progress→resolved→closed; waiting_student; duplicate_of_known_issue; reopened. UI never sets status directly; every transition is audited. Multi-step writes in a transaction. Urgent → notify reps now. Resolved known issue → notify linked students once. Timestamps UTC, display Africa/Cairo. Write rules as a case table first; those cases become tests.

## ai-triage
Retrieve candidates in CODE first (same cohort: top-N known_issues + directory_entries via pg_trgm/full-text). Give the model only those. It returns JSON: {decision, matched_known_issue_id, matched_directory_entry_id, category, urgency, language: "ar"|"en", reply, followup_questions[], confidence}. Reply in the student's language (Egyptian-friendly Arabic or clear English), short and kind. Never invent places/people/dates. Student's "urgent" toggle can raise urgency, never lower it. Persist ai_decision (+model, prompt version). Keep provider behind `lib/ai/client.ts`.

## testing
Vitest (+ Testing Library), Playwright for the main flow. Test: every state transition (valid+invalid), authorization matrix, zod schemas, AI triage with a MOCKED client (each decision, bad JSON, timeout, prompt injection, cross-cohort ID). Never call real AI or use real data in tests. Bug fix = failing test first. Don't weaken tests to pass.

## clean-code
No `any`/ts-ignore. Small typed functions (≤~30 lines), intent-revealing names, constants not magic strings, no dead code/unused imports/console.logs, files ≤250 lines, errors explicit with friendly UI messages, a11y basics (labels, focus, semantic HTML). Don't reformat unrelated files.

## awwwards-ui
Study https://aifordevs.org/ for pacing only; don't copy. Big type, strong concept, subtle motion in dashboards. GSAP: client components, register plugins once in `lib/gsap.ts`, cleanup with `gsap.context().revert()`, animate transform/opacity only, `gsap.matchMedia()` for prefers-reduced-motion. three.js: hero only, `next/dynamic` ssr:false, lazy, DPR cap, pause off-screen, dispose on unmount, static fallback on mobile/reduced-motion. RTL-safe (logical CSS props). Targets: LCP<2.5s mobile, CLS≈0. Dashboard follows the "Messages" reference (dark navy sidebar, lime active pill, list + thread, composer).

## Definition of done
typecheck ✅ lint ✅ tests ✅ no secrets ✅ inputs validated ✅ auth checked ✅ AR+EN+RTL checked ✅ reduced-motion + keyboard checked ✅ summary written.
