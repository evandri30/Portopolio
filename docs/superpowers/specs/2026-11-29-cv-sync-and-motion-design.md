# Sync site to the single CV + "every section runs a query" motion

## Context

The owner replaced the two role CVs (`_SWE.pdf`, `_DE.pdf`, now deleted) with one: `public/cv/CV_Evandri_Ridho_Hasmono.pdf`. The hero's two download buttons now 404, and the site copy lags the new CV (old "~200 essays per run, in staging" claim, missing ±5 pts / ~10 min per 100 essays, BLIP 93/100, Tomato 10,000 images / 10 classes, 3,137 SIBI images, 6th certification, 7 skill categories incl. AI/ML).
Second ask: "animasi yang lebih baik". Diagnosis from the owner: animation feels **too calm ("kurang kerasa")**. Everything is a fade-up, and only the hero has a moment.

Goal: the site mirrors the one CV exactly, and every section gets a felt, on-theme signature moment that extends the hero's SQL console idea.

Non-goals: no new sections, no per-role modes, no layout redesign, no Contact/Navbar/Footer changes, no new dependencies.
Anti-goals: motion that slows reading (content must never wait for a typing animation to finish), hydration mismatches, horizontal scroll on mobile, anything that ignores reduced motion.

## Approaches (decided)

1. **Each section "runs a query" (chosen, owner went with this recommendation).** A typed `SELECT …` line above every section heading, rows "stream" in with a left-to-right wipe plus a brief new-row highlight, and numbers decode. Most of the work is in shared primitives, so every section benefits.
2. Polish what exists (mask reveals, blur-in cards, magnetic buttons). Cheapest, but still reads as a template.
3. One big scroll-pinned RAG pipeline scene. Most "wow", but most expensive and heaviest on mobile.

Hospital Database Design leaves Projects and becomes the detail line of the BNSP certification, where the CV puts it (owner went with this recommendation). That leaves 5 projects, which matches the owner's earlier "at least 5" request.

## Part A: Content sync (CV = only source of truth)

Copy comes from `public/cv/CV_Evandri_Ridho_Hasmono.pdf`. Use the CV wording, not paraphrase.

- `src/data/profile.ts`
  - `cvs`: one entry `{ label: "Download CV", path: "/cv/CV_Evandri_Ridho_Hasmono.pdf" }` (keep the array type, so Hero needs no change). Update the comment.
  - `summary` = the CV SUMMARY paragraph.
  - `tagline`: add "and analysis" ("…and the data pipelines and analysis behind them").
  - `queryResult.currently` = "Software Engineer, Mahkamah Konstitusi RI".
  - `facts.Currently` = "Software Engineer at Mahkamah Konstitusi RI (National Internship Program)".
  - `facts.Certified` = "Associate Data Engineer (BNSP)".
- `src/data/experience.ts`
  - MK: role "Software Engineer", company "Mahkamah Konstitusi RI (National Internship Program)", the 5 CV bullets verbatim (bold lead-ins "Grading AI:", "SIMPONI Chatbot:", etc. stay as plain text prefixes).
  - Pelita: role "Frontend Engineer", company "PT Pelita Air Service (Independent Internship)", the 2 CV bullets verbatim. This drops "one of 3 frontend developers", which is not on the CV.
  - Education: degree "Bachelor of Informatics". The thesis block stays (it comes from skripsi.pdf, consistent with the CV).
  - Certifications: the 6 from the CV, in CV order, with month-year dates as on the CV:
    1. Associate Data Engineer (Okupasi Insinyur Data Madya), BNSP via LSP Universitas Gunadarma, Jul 2026. Detail: competency area AI, valid to Jul 2029, plus the hospital DB assessment sentence.
    2. React & Back-End with AI, Asah led by Dicoding in association with Accenture, Jan 2026. Detail: ~960 learning hours…
    3. Final Project Mentoring: Data Analysis, MySkill, Sep 2026. Detail: Certificate of Mastery, Distinction, 92/100.
    4. Data Analysis: Fullstack Intensive Bootcamp, MySkill, Jul 2026. Detail: SQL, Python, statistics, data visualization.
    5. Advanced Database Systems Training, Universitas Gunadarma, Jun 2026. Detail: advanced SQL, data integration, database monitoring.
    6. Fundamentals of Database Systems Training, Universitas Gunadarma, Sep 2025. No detail.
- `src/types/index.ts`: `Certification.detail?: string`. `Credentials.tsx` renders it as one muted line under issuer/date.
- `src/data/projects.ts`: CV order DeteksiSIBI → Tokopaedi → BLIP → Tomato → Rizquna. Remove Hospital DB.
  - Descriptions merge each project's CV bullets.
  - Tech arrays follow the CV (add Docker to DeteksiSIBI, BigQuery stays on Tokopaedi, XGBoost + React to BLIP).
  - BLIP gets `metrics: [{ label: "Capstone score", value: 93, decimals: 0, suffix: "/100" }]` and subtitle "Asah by Dicoding × Accenture Capstone".
  - Tokopaedi subtitle "E-Commerce Data Analysis".
  - Existing `link`s stay.
  - Update the header comment ("CV order").
- `src/data/skills.ts`: restructure into the CV's 7 categories, with items exactly as listed: Languages, Frontend, Backend, Databases, Data Engineering & Analytics, AI/ML, DevOps & Tools.
  - Brand logos from `react-icons/si` where they exist (verify each name exists in the installed version, e.g. `SiJira`). Otherwise a generic `react-icons/fa` icon (database/code/chart/server style). Never a wrong brand.
  - Spoken languages unchanged.
  - Remove the "BigQuery not on the CVs" comment (it is on the CV now).
- `Skills.tsx`: with 7 + 1 tiles in the existing 2-col grid, replace `truncate` on skill names with wrapping, so long CV items ("ETL/ingestion pipelines (parsing, chunking, embedding)") stay readable. Keeping those long names verbatim is my call; shortening them would drop CV facts.
- Docs/memory:
  - `CLAUDE.md` "Source of truth": one CV, no union rule, "Done means" item 3 = "checked against the CV", `public/cv/` line.
  - `README.md` lines ~70 and ~85.
  - Memory `portfolio-projects-scope.md`: one CV as of 2026-11-29, Hospital DB moved to certs.

## Part B: Motion, "every section runs a query"

Shared primitives first, then sections consume them. Easing stays `EASE_OUT` from `@/lib/motion`. No CSS keyframes.

1. **`ui/QueryLine.tsx` (new) + move `Caret` there** (Hero imports it).
   - Types a mono prompt line `portfolio=# <query>` the first time it enters view: ~22 ms/char, keywords amber, rest muted.
   - Blinking caret while typing, gone after.
   - `aria-hidden`.
   - Initial render = empty on server and client. Reduced motion shows the full text, set inside an effect (same pattern as `Hero.tsx:60-83`).
   - Reuse Hero's token/typing logic by extracting it here, rather than duplicating it.
2. **`ui/SectionHeading.tsx`**: new `query` prop rendered by `QueryLine` above the h2.
   - Sequence: query types → `RiseText` title rises (delay ~0.35 s) → rule draws → row count decodes.
   - Content below does not wait: existing reveals keep their own in-view timing.
   - Queries:
     - About: `SELECT summary FROM profile;`
     - Experience: `SELECT * FROM experience ORDER BY start DESC;`
     - Projects: `SELECT * FROM projects;`
     - Skills: `SELECT name FROM skills GROUP BY category;`
     - Education: `SELECT * FROM education, certifications;`
   - Queries are plain string props in the section files, like `title` is today.
3. **`ui/Reveal.tsx`**: new `row` boolean, a streamed result row.
   - `clipPath: inset(0 100% 0 0)` → `inset(0 0% 0 0)` over ~0.6 s.
   - At the same time, a background flash from `amber/10` to transparent over ~0.9 s, like a freshly inserted row.
   - Under reduced motion, set transition duration 0 (decided client-side via `useReducedMotion` inside `transition`, never in `initial`, so SSR markup is identical).
   - Applied to:
     - experience highlight `li`s
     - About facts
     - certification rows
     - skill items inside each category
     - project tech tags
   - Plain fade-up stays for large blocks (cards, panels).
4. **`ui/CountUp.tsx` → `ui/DecodeNumber.tsx`** (rename and update the 3–4 importers).
   - On view, digits cycle through random 0–9 and resolve left to right into the final string over ~1.3 s, written to `textContent` directly.
   - Non-digit chars (`.`, `%`, `/100`) are fixed from the start.
   - `tabular-nums` keeps width stable.
   - Server renders the final value. Reduced motion means no scramble.
5. **Experience** (`sections/Experience.tsx`): the amber dash before each highlight draws (`scaleX` 0→1, origin-left) as the row streams in, so the timeline rail visibly "commits" each bullet.
6. **Projects** (`sections/Projects.tsx`): only while `pinned`, the track gets a velocity skew. `skewX` from `useVelocity(smooth)`, clamped to ±3°, and settles to 0 when scrolling stops (0 under reduced motion, inside the transform as Hero does). Metrics decode. Titles keep the existing reveal.
7. **Credentials**: GPA and thesis metrics decode. Cert rows stream (row variant) with the new detail line.

Builder's own calls: exact durations and stagger steps within the ranges above, which generic fa icon fits each logo-less skill, and the internal shape of `QueryLine`.

## Files touched

`src/data/{profile,experience,projects,skills}.ts`, `src/types/index.ts`, `src/components/ui/{SectionHeading,Reveal,QueryLine(new),DecodeNumber(renamed from CountUp)}.tsx`, `src/components/sections/{Hero,About,Experience,Projects,Skills,Credentials}.tsx`, `CLAUDE.md`, `README.md`, memory file. The design is also saved to `docs/superpowers/specs/2026-11-29-cv-sync-and-motion-design.md`. Committing is left to the owner.

## Verification

1. `npm run lint` and `npm run build` pass.
2. `grep` finds no `_SWE`, `_DE.pdf`, `~200 essays`, `in staging`, `3,000+`, `both CVs`, or `Hospital Database Design` in `src/`.
3. Browser (Playwright MCP, `npm run dev`) at 1440px and 375px:
   - Every section's query types once on scroll, rows stream, numbers decode.
   - The hero CV button downloads the new PDF (200, not 404).
   - The pinned projects skew and settle.
   - No console errors (no hydration warnings).
   - `document.documentElement.scrollWidth === clientWidth` (no horizontal scroll).
4. Run again with `emulate_media({ reducedMotion: "reduce" })`: queries show fully, no wipes or scramble, content visible.
5. Read the rendered page text side by side with the CV PDF. Every changed string matches the CV.
