import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { featuredProjects } from "../shared/presentation.ts";
import { parseSnapshot, snapshotTTL } from "../shared/snapshot.ts";
import {
  isPortfolioContent,
  setFeatured,
  setText,
  archiveProject,
} from "../shared/editor.ts";
const content = JSON.parse(
  readFileSync(
    new URL("./fixtures/published-content.json", import.meta.url),
    "utf8",
  ),
);
test("optional presentation fields preserve legacy records and reject unsafe URLs", () => {
  assert.ok(isPortfolioContent(content));
  const old = structuredClone(content);
  for (const p of old.projects) {
    delete p.featured;
    delete p.githubUrl;
  }
  delete old.profile.resumeUrl;
  delete old.profile.biography;
  assert.ok(isPortfolioContent(old));
  for (const url of [
    "javascript:alert(1)",
    "//evil.example/a.pdf",
    "data:text/html,bad",
  ]) {
    const bad = structuredClone(content);
    bad.profile.resumeUrl = url;
    assert.equal(isPortfolioContent(bad), false);
  }
  assert.throws(() =>
    setText(content, ["projects", 0, "githubUrl"], "javascript:alert(1)"),
  );
});
test("featured ordering follows CMS and archived projects never return", () => {
  assert.equal(featuredProjects(content.projects).length, 4);
  const removed = archiveProject(content, content.projects[0].slug);
  assert.ok(
    !featuredProjects(removed.projects).some(
      (p) => p.slug === content.projects[0].slug,
    ),
  );
  const other = content.projects.find((p: any) => !p.featured);
  assert.throws(() => setFeatured(content, other.slug, true));
  assert.equal(
    featuredProjects([...content.projects].reverse())[0].slug,
    content.projects.filter((p: any) => p.featured).at(-1).slug,
  );
});
test("recent published empty lists replace older snapshots; expired or malformed snapshots are rejected", () => {
  const empty = { ...content, projects: [] };
  const now = 123456789;
  assert.deepEqual(
    parseSnapshot(JSON.stringify({ content: empty, savedAt: now }), now)
      ?.content.projects,
    [],
  );
  assert.equal(
    parseSnapshot(
      JSON.stringify({ content, savedAt: now - snapshotTTL - 1 }),
      now,
    ),
    null,
  );
  assert.equal(
    parseSnapshot(JSON.stringify({ content, savedAt: now + 1 }), now),
    null,
  );
  assert.equal(parseSnapshot("bad", now), null);
  assert.equal(
    parseSnapshot(
      JSON.stringify({ content: { projects: [] }, savedAt: now }),
      now,
    ),
    null,
  );
});
