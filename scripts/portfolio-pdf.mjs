// Renders the portfolio from src/data into a print layout and saves it as a PDF with headless Chrome.
// Run: node scripts/portfolio-pdf.mjs   (Node 23.6+ loads the .ts data files directly; set CHROME_PATH if Chrome lives elsewhere)
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { profile } from "../src/data/profile.ts";
import { experience, education, certifications, certificatesUrl } from "../src/data/experience.ts";
import { projects } from "../src/data/projects.ts";
import { skillCategories, spokenLanguages } from "../src/data/skills.ts";

const SITE = "https://portopolio-tan.vercel.app";
const PROMPT = "portfolio=#";
const OUT = resolve("Portfolio_Evandri_Ridho_Hasmono.pdf");
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "");
const KEYWORDS = new Set(["SELECT", "FROM", "WHERE", "ORDER", "GROUP", "BY", "DESC", "ASC"]);
const sql = (q) => esc(q).replace(/'[^']*'|\b[A-Z]+\b/g, (t) => (KEYWORDS.has(t) ? `<b class="kw">${t}</b>` : t.startsWith("'") ? `<span class="str">${t}</span>` : t));
// Data stores brand colors tuned for the dark site; the near-white ones become ink on paper.
const icon = (Icon, color) => renderToStaticMarkup(createElement(Icon, { size: 12, color: color === "#E4E9F0" ? "#0D1520" : color, "aria-hidden": true }));
const metric = (m) => `${m.value.toFixed(m.decimals)}${m.suffix}`;
const chips = (items) => `<ul class="chips">${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const rows = (n) => `<span class="rows">(${n} ${n === 1 ? "row" : "rows"})</span>`;
// "Grading AI: Solo-built …" → bold lead-in, as a reader skims for it.
const lead = (h) => {
    const i = h.indexOf(": ");
    return i > 0 && i < 30 ? `<strong>${esc(h.slice(0, i))}:</strong> ${esc(h.slice(i + 2))}` : esc(h);
};

const heading = (title, query, n) => `
<header class="sh">
  <p class="q"><span class="prompt">${PROMPT}</span> ${sql(query)}</p>
  <div class="sh-row"><h2>${esc(title)}</h2>${n ? rows(n) : ""}</div>
</header>`;

const queryText = `SELECT ${profile.queryResult.map((c) => c.column).join(", ")}\nFROM engineers\nWHERE name = '${profile.shortName}';`;
const github = profile.socials.find((s) => s.label === "GitHub");
const linkedin = profile.socials.find((s) => s.label === "LinkedIn");
const contacts = [
    { label: "Email", href: `mailto:${profile.email}`, text: profile.email },
    { label: "LinkedIn", href: linkedin.href, text: host(linkedin.href) },
    { label: "GitHub", href: github.href, text: host(github.href) },
    { label: "Website", href: SITE, text: host(SITE) },
];
const contactList = contacts.map((c) => `<div><dt>${c.label}</dt><dd><a href="${esc(c.href)}">${esc(c.text)}</a></dd></div>`).join("");
const allSkills = skillCategories.reduce((n, c) => n + c.skills.length, 0);
const edu = education[0];

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Portfolio, ${esc(profile.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800&family=JetBrains+Mono:wght@400;500;600&display=block" rel="stylesheet">
<style>
:root { --ink:#0D1520; --panel:#142030; --line:#22324A; --text:#E4E9F0; --muted:#8B98AB; --amber:#F3B33D; --teal:#4FC1B0;
        --paper-line:#DCE2EA; --paper-panel:#F5F7FA; --paper-muted:#556377; --amber-ink:#9A6000; --teal-ink:#1C7F71; }
@page { size: A4; margin: 17mm 17mm 19mm;
  @bottom-left { content: "${profile.name}, ${profile.role}"; font: 400 7.5pt "JetBrains Mono", monospace; color: #8B98AB; }
  @bottom-right { content: counter(page) " / " counter(pages); font: 400 7.5pt "JetBrains Mono", monospace; color: #8B98AB; } }
@page cover { margin: 0; @bottom-left { content: none } @bottom-right { content: none } }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
p, li, dd { text-wrap: pretty; }
h1, h2, h3, h4 { text-wrap: balance; }
body { font-family: "Bricolage Grotesque", sans-serif; font-optical-sizing: auto; color: var(--ink); font-size: 9.6pt; line-height: 1.5; }
a { color: inherit; text-decoration: none; }
.mono, .q, .rows, .chips, .period, dt, .metric b, .badge, .cover-top { font-family: "JetBrains Mono", monospace; }
.display, h1, h2, h3 { font-stretch: 88%; letter-spacing: -0.015em; line-height: 1.1; }
ul { list-style: none; }

/* Cover */
.cover { page: cover; height: 297mm; background: var(--ink); color: var(--text); padding: 18mm 18mm 16mm; display: flex; flex-direction: column; position: relative; overflow: hidden; }
.cover::before { content: ""; position: absolute; inset: 0; background-image: radial-gradient(circle, #22324A 1px, transparent 1.2px); background-size: 7mm 7mm; opacity: .55; }
.cover > * { position: relative; }
.cover-top { display: flex; justify-content: space-between; font-size: 8pt; color: var(--muted); padding-bottom: 5mm; border-bottom: 1px solid var(--line); }
.cover-top a { color: var(--amber); }
.cover-main { margin-top: 30mm; }
.cover .role { font-size: 13pt; color: var(--amber); font-weight: 600; }
.cover h1 { font-size: 54pt; font-weight: 700; margin-top: 3mm; }
.cover .tagline { margin-top: 7mm; font-size: 13pt; line-height: 1.45; color: var(--muted); max-width: 135mm; }
.console { margin-top: auto; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); font-family: "JetBrains Mono", monospace; font-size: 8.6pt; line-height: 1.6; overflow: hidden; }
.console-bar { display: flex; gap: 5px; align-items: center; padding: 3mm 4mm; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 7.5pt; }
.console-bar i { width: 7px; height: 7px; border-radius: 50%; background: var(--line); }
.console-bar span { margin-left: 2mm; }
.console-body { padding: 4.5mm 5mm 5mm; }
.console pre { font: inherit; white-space: pre-wrap; color: var(--muted); }
.console .kw, .q .kw { color: var(--amber); font-weight: 500; }
.console .str { color: var(--text); }
.record { margin-top: 4mm; }
.record > p:first-child { color: var(--muted); font-size: 7.5pt; border-bottom: 1px dashed var(--line); padding-bottom: 1mm; margin-bottom: 1.5mm; }
.record div { display: grid; grid-template-columns: 26mm 3mm 1fr; }
.record dt { color: var(--muted); } .record span { color: var(--line); } .record dd { color: var(--text); }
.record .ok { margin-top: 2mm; color: var(--teal); font-size: 7.5pt; }
.cover-contacts { margin-top: 9mm; display: grid; grid-template-columns: repeat(4, auto); justify-content: space-between; gap: 4mm; padding-top: 5mm; border-top: 1px solid var(--line); }
.cover-contacts dt { font-size: 7pt; color: var(--muted); }
.cover-contacts dd { font-size: 9pt; color: var(--text); margin-top: .5mm; }

/* Section heading */
section.s { margin-bottom: 7mm; }
.sh { margin-bottom: 4.5mm; break-after: avoid; }
.q { font-size: 7.8pt; color: var(--paper-muted); }
.q .prompt { color: #9AA6B6; } .q .kw { color: var(--amber-ink); } .q .str { color: var(--ink); }
.sh-row { display: flex; align-items: baseline; justify-content: space-between; gap: 4mm; margin-top: 1.5mm; padding-bottom: 2.5mm; border-bottom: 2px solid var(--ink); position: relative; }
.sh-row::after { content: ""; position: absolute; left: 0; bottom: -2px; width: 18mm; height: 2px; background: var(--amber); }
h2 { font-size: 22pt; font-weight: 700; }
.rows { font-size: 7.8pt; color: var(--teal-ink); }

/* About */
.summary { font-size: 10.2pt; line-height: 1.5; }
.facts { margin-top: 4mm; display: grid; grid-template-columns: auto 2.3fr 1.2fr 1.4fr; gap: 0 5mm; }
.facts div { padding: 2mm 0; border-top: 1px solid var(--paper-line); }
.facts dt { font-size: 7.5pt; color: var(--paper-muted); }
.facts dd { margin-top: .5mm; font-weight: 500; font-size: 8.8pt; line-height: 1.4; }

/* Experience */
.job { padding: 4mm 0; border-top: 1px solid var(--paper-line); break-inside: avoid; }
.job:first-of-type { border-top: 0; padding-top: 0; }
.period { font-size: 8pt; color: var(--paper-muted); }
.badge { display: inline-block; margin-right: 2mm; font-size: 7pt; color: var(--teal-ink); border: 1px solid currentColor; border-radius: 99px; padding: .4mm 2.2mm; }
h3 { font-size: 13.5pt; font-weight: 700; }
.company { color: var(--paper-muted); margin-top: .5mm; }
.bullets { margin-top: 2.5mm; }
.bullets li { position: relative; padding-left: 5mm; margin-top: 1mm; }
.bullets li::before { content: ""; position: absolute; left: 0; top: .72em; width: 2.6mm; height: 1.5px; background: var(--amber); }
.bullets strong { font-weight: 650; }
.chips { display: flex; flex-wrap: wrap; gap: 1.4mm; margin-top: 3.5mm; }
.chips li { font-size: 7.2pt; padding: .5mm 2.2mm; border: 1px solid var(--paper-line); border-radius: 99px; color: #33415A; background: #fff; }

/* Projects */
.project { border: 1px solid var(--paper-line); border-radius: 12px; background: var(--paper-panel); padding: 4.5mm 5.5mm; margin-top: 3.5mm; break-inside: avoid; }
.project:first-of-type { margin-top: 0; }
.p-top { display: flex; justify-content: space-between; align-items: baseline; gap: 4mm; }
.p-sub { color: var(--paper-muted); margin-top: .5mm; }
.project p.desc { margin-top: 2.5mm; }
.metrics { display: flex; gap: 8mm; margin-top: 3.5mm; padding-top: 3mm; border-top: 1px dashed var(--paper-line); }
.metric b { display: block; font-size: 14pt; font-weight: 600; color: var(--amber-ink); line-height: 1.1; }
.metric span { font-size: 7.5pt; color: var(--paper-muted); }
.p-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 4mm; }
.p-link { font-family: "JetBrains Mono", monospace; font-size: 7.5pt; color: var(--amber-ink); white-space: nowrap; border-bottom: 1px solid currentColor; }

/* Skills */
.skills { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 8mm; }
.cat { break-inside: avoid; }
.cat h3 { font-size: 10.5pt; padding-bottom: 1.5mm; border-bottom: 1px solid var(--paper-line); }
.cat ul { display: flex; flex-wrap: wrap; gap: 1.6mm; margin-top: 2.5mm; }
.cat li { display: inline-flex; align-items: center; gap: 1.5mm; font-size: 8.2pt; padding: .7mm 2.4mm .7mm 1.8mm; border: 1px solid var(--paper-line); border-radius: 99px; }
.cat li svg { flex: none; }
.langs { margin-top: 6mm; display: flex; gap: 8mm; }
.langs dt { font-size: 7.5pt; color: var(--paper-muted); } .langs dd { font-weight: 500; }

/* Education & certifications */
.edu { border: 1px solid var(--paper-line); border-radius: 12px; padding: 5mm 5.5mm; break-inside: avoid; }
.edu .p-top { align-items: flex-start; }
.edu .gpa { text-align: right; }
.edu .gpa b { font-family: "JetBrains Mono", monospace; font-size: 18pt; font-weight: 600; color: var(--amber-ink); }
.edu .gpa span { display: block; font-size: 7.5pt; color: var(--paper-muted); }
.thesis { margin-top: 4mm; padding-top: 4mm; border-top: 1px dashed var(--paper-line); }
.thesis .label { font-size: 7.5pt; color: var(--paper-muted); font-family: "JetBrains Mono", monospace; }
.thesis h4 { font-size: 11pt; font-weight: 650; margin-top: 1mm; font-stretch: 92%; }
.thesis .orig { font-style: italic; color: var(--paper-muted); margin-top: .5mm; font-size: 8.6pt; }
.thesis p.desc { margin-top: 2.5mm; }
.thesis .sup { margin-top: 2mm; font-size: 8.2pt; color: var(--paper-muted); }
.subhead { display: flex; justify-content: space-between; align-items: baseline; margin: 7mm 0 1mm; }
.subhead h3 { font-size: 12pt; }
.subhead a { font-family: "JetBrains Mono", monospace; font-size: 7.5pt; color: var(--amber-ink); border-bottom: 1px solid currentColor; }
.cert { display: grid; grid-template-columns: 1fr 20mm; gap: 4mm; padding: 2.4mm 0; border-top: 1px solid var(--paper-line); break-inside: avoid; }
.cert h4 { font-size: 9.8pt; font-weight: 600; }
.cert .issuer { color: var(--paper-muted); font-size: 8.6pt; }
.cert .detail { margin-top: 1mm; font-size: 8.6pt; }
.cert .period { text-align: right; }

/* Contact */
.contact { margin-top: 9mm; background: var(--ink); color: var(--text); border-radius: 12px; padding: 8mm 8mm 7mm; break-inside: avoid; }
.contact .q { color: var(--muted); } .contact .q .prompt { color: #5D6B80; } .contact .q .kw { color: var(--amber); } .contact .q .str { color: var(--text); }
.contact h2 { font-size: 20pt; margin-top: 2.5mm; max-width: 140mm; }
.contact dl { margin-top: 6mm; display: grid; grid-template-columns: repeat(4, auto); justify-content: space-between; gap: 4mm; }
.contact dt { font-size: 7pt; color: var(--muted); } .contact dd { font-size: 8.8pt; margin-top: .5mm; white-space: nowrap; }
.contact dd a { color: var(--amber); }
</style></head>
<body>

<section class="cover">
  <div class="cover-top"><span>Portfolio</span><a href="${SITE}">${host(SITE)}</a></div>
  <div class="cover-main">
    <p class="role">${esc(profile.role)}</p>
    <h1>${esc(profile.name)}</h1>
    <p class="tagline">${esc(profile.tagline)}</p>
  </div>
  <div class="console">
    <div class="console-bar"><i></i><i></i><i></i><span>psql: ${host(SITE)}</span></div>
    <div class="console-body">
      <pre><span class="prompt">${PROMPT}</span> ${sql(queryText)}</pre>
      <div class="record">
        <p>-[ RECORD 1 ]</p>
        <dl>${profile.queryResult.map((r) => `<div><dt>${esc(r.column)}</dt><span>|</span><dd>${esc(r.value)}</dd></div>`).join("")}</dl>
        <p class="ok">(1 row)</p>
      </div>
    </div>
  </div>
  <dl class="cover-contacts">${contactList}</dl>
</section>

<section class="s">
  ${heading("About", "SELECT summary FROM profile;")}
  <p class="summary">${esc(profile.summary)}</p>
  <dl class="facts">${profile.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl>
</section>

<section class="s">
  ${heading("Experience", "SELECT * FROM experience ORDER BY start DESC;", experience.length)}
  ${experience.map((j) => `
  <article class="job">
    <div class="p-top"><h3>${esc(j.role)}</h3><p class="period">${j.current ? `<span class="badge">current</span>` : ""}${esc(j.period)}</p></div>
    <p class="company">${esc(j.company)}</p>
    <ul class="bullets">${j.highlights.map((h) => `<li>${lead(h)}</li>`).join("")}</ul>
    ${chips(j.tech)}
  </article>`).join("")}
</section>

<section class="s">
  ${heading("Projects", "SELECT * FROM projects;", projects.length)}
  ${projects.map((p) => `
  <article class="project">
    <div class="p-top"><h3>${esc(p.title)}</h3><span class="period">${esc(p.period)}</span></div>
    ${p.subtitle ? `<p class="p-sub">${esc(p.subtitle)}</p>` : ""}
    <p class="desc">${esc(p.description)}</p>
    ${p.metrics?.length ? `<div class="metrics">${p.metrics.map((m) => `<div class="metric"><b>${metric(m)}</b><span>${esc(m.label)}</span></div>`).join("")}</div>` : ""}
    <div class="p-foot">${chips(p.tech)}${p.link ? `<a class="p-link" href="${esc(p.link.href)}">${esc(p.link.label)} &#8599;</a>` : ""}</div>
  </article>`).join("")}
</section>

<section class="s">
  ${heading("Skills", "SELECT name FROM skills GROUP BY category;", allSkills)}
  <div class="skills">${skillCategories.map((c) => `
    <div class="cat"><h3>${esc(c.title)}</h3><ul>${c.skills.map((s) => `<li>${icon(s.icon, s.color)}${esc(s.name)}</li>`).join("")}</ul></div>`).join("")}
  </div>
  <dl class="langs">${spokenLanguages.map((l) => `<div><dt>${esc(l.level)}</dt><dd>${esc(l.name)}</dd></div>`).join("")}</dl>
</section>

<section class="s">
  ${heading("Education & certifications", "SELECT * FROM education, certifications;")}
  <article class="edu">
    <div class="p-top">
      <div><h3>${esc(edu.degree)}</h3><p class="company">${esc(edu.institution)}, ${esc(edu.location)}</p><p class="period" style="margin-top:1mm">${esc(edu.period)}</p></div>
      <div class="gpa"><b>${edu.gpa.toFixed(2)}</b><span>GPA / ${edu.gpaScale.toFixed(2)}</span></div>
    </div>
    <div class="thesis">
      <p class="label">${esc(edu.thesis.status)}</p>
      <h4>${esc(edu.thesis.title)}</h4>
      <p class="orig">${esc(edu.thesis.titleOriginal)}</p>
      <p class="desc">${esc(edu.thesis.description)}</p>
      <div class="metrics">${edu.thesis.metrics.map((m) => `<div class="metric"><b>${metric(m)}</b><span>${esc(m.label)}</span></div>`).join("")}</div>
      <p class="sup">Supervisor: ${esc(edu.thesis.supervisor)}</p>
    </div>
  </article>
  <div class="subhead"><h3>Certifications</h3><a href="${esc(certificatesUrl)}">View certificates &#8599;</a></div>
  ${certifications.map((c) => `
  <div class="cert">
    <div><h4>${esc(c.name)}</h4><p class="issuer">${esc(c.issuer)}</p>${c.detail ? `<p class="detail">${esc(c.detail)}</p>` : ""}</div>
    <p class="period">${esc(c.date)}</p>
  </div>`).join("")}

  <div class="contact">
    <p class="q"><span class="prompt">${PROMPT}</span> ${sql("SELECT email, linkedin, github FROM contact;")}</p>
    <h2>${esc(profile.contactHeadline)}</h2>
    <dl>${contactList}</dl>
  </div>
</section>

</body></html>`;

if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME}; set CHROME_PATH.`);
const htmlPath = join(mkdtempSync(join(tmpdir(), "portfolio-pdf-")), "portfolio.html");
writeFileSync(htmlPath, html);
// virtual-time-budget gives the web fonts time to load before printing.
execFileSync(CHROME, ["--headless", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=15000", `--print-to-pdf=${OUT}`, pathToFileURL(htmlPath).href], { stdio: "inherit" });
console.log(`Saved ${OUT}\nHTML: ${htmlPath}`);
