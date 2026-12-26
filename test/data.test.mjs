// Links the build can't check: a renamed CV would 404, and a renamed section would leave its navbar link dead.
// Plain .mjs (like scripts/portfolio-pdf.mjs) so Node loads the .ts data directly and `next build` doesn't type-check it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { profile } from "../src/data/profile.ts";
import { education, experience } from "../src/data/experience.ts";
import { navLinks } from "../src/data/navigation.ts";

test("every file linked from src/data exists in public/", () => {
    const paths = [...profile.cvs.map((cv) => cv.path), ...education.flatMap((ed) => (ed.thesis ? [ed.thesis.pdfPath] : []))];
    assert.ok(paths.length >= 2, "expected at least the CV and the thesis");
    for (const path of paths) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), `missing public${path}`);
});

test("every navbar link points at a section", () => {
    const dir = new URL("../src/components/sections/", import.meta.url);
    const source = readdirSync(dir).map((file) => readFileSync(new URL(file, dir), "utf8")).join("\n");
    for (const { href } of navLinks) assert.ok(source.includes(`id="${href.slice(1)}"`), `no section for ${href}`);
});

test("the job shown as \"currently\" is a current one", () => {
    assert.ok(experience[0].current, "the first job has ended: reword the \"currently\" lines in src/data/profile.ts");
});
