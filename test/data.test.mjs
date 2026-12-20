// Files the site links to must exist in public/: a renamed CV would otherwise 404 while lint and build still pass.
// Plain .mjs (like scripts/portfolio-pdf.mjs) so Node loads the .ts data directly and `next build` doesn't type-check it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { profile } from "../src/data/profile.ts";
import { education } from "../src/data/experience.ts";

test("every file linked from src/data exists in public/", () => {
    const paths = [...profile.cvs.map((cv) => cv.path), ...education.flatMap((ed) => (ed.thesis ? [ed.thesis.pdfPath] : []))];
    assert.ok(paths.length >= 2, "expected at least the CV and the thesis");
    for (const path of paths) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), `missing public${path}`);
});
