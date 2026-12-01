import { getCliClient } from "sanity/cli";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cmsConfig } from "../../src/lib/cmsConfig";
import { isPortfolioContent } from "../../shared/editor";
import type { PortfolioContent } from "../../src/types/content";
import type { TimelineProject } from "../../src/data/timelineProjects";
import project from "../../src/data/rexrun.json";
const sourceBlob = "b273bcc3f589de41e9977dff8bc91f4c725d0fb4";
function keys(value: unknown, path = "p"): unknown {
  if (Array.isArray(value))
    return value.map((x, i) =>
      x && typeof x === "object"
        ? { ...(keys(x, path + i) as object), _key: path + i }
        : x,
    );
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, keys(v, path + k)]),
    );
  return value;
}
async function main() {
  const client = getCliClient({ apiVersion: cmsConfig.apiVersion }).withConfig({
    useCdn: false,
  });
  const doc = await client.getDocument<{
    _rev: string;
    content: PortfolioContent;
  }>(cmsConfig.documentId);
  if (!doc || !isPortfolioContent(doc.content))
    throw Error("Invalid current published content");
  if (
    [...doc.content.projects, ...(doc.content.archivedProjects ?? [])].some(
      (p) => p.slug === project.slug,
    )
  )
    throw Error(
      "Project already exists or is archived; review instead of overwriting",
    );
  const item = {
    ...(keys(project) as TimelineProject),
    _key: "project-rexrun",
  };
  const next = { ...doc.content, projects: [...doc.content.projects, item] };
  if (!isPortfolioContent(next)) throw Error("Invalid proposed content");
  const dir = "../.timeline-import.local";
  mkdirSync(dir, { recursive: true });
  const proposed = { revision: doc._rev, sourceBlob, content: next };
  if (!process.argv.includes("--apply")) {
    writeFileSync(dir + "/cms-before.json", JSON.stringify(doc, null, 2));
    writeFileSync(dir + "/cms-preview.json", JSON.stringify(proposed, null, 2));
    console.log(
      JSON.stringify({
        mode: "preview",
        revision: doc._rev,
        sourceBlob,
        newSlug: item.slug,
        totalProjects: next.projects.length,
        roles: item.roles.length,
        aiCases: item.aiCollaboration?.length,
        media: item.media?.length,
        featured: item.featured,
      }),
    );
    return;
  }
  const reviewed = JSON.parse(readFileSync(dir + "/cms-preview.json", "utf8"));
  if (JSON.stringify(reviewed) !== JSON.stringify(proposed))
    throw Error("Content or source changed after preview; review again");
  await client
    .patch(cmsConfig.documentId)
    .ifRevisionId(doc._rev)
    .set({ "content.projects": next.projects })
    .commit();
  const after = await client.getDocument<{
    _rev: string;
    content: PortfolioContent;
  }>(cmsConfig.documentId);
  if (
    !after ||
    !isPortfolioContent(after.content) ||
    after.content.projects.length !== next.projects.length
  )
    throw Error("Post-publish validation failed");
  const originalAfter = {
    ...after.content,
    projects: after.content.projects.filter((p) => p.slug !== item.slug),
  };
  if (JSON.stringify(originalAfter) !== JSON.stringify(doc.content))
    throw Error("Existing content changed; inspect latest document");
  writeFileSync(dir + "/cms-after.json", JSON.stringify(after, null, 2));
  console.log(
    JSON.stringify({
      mode: "applied",
      revision: after._rev,
      newSlug: item.slug,
      totalProjects: after.content.projects.length,
      existingContentPreserved: true,
    }),
  );
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
