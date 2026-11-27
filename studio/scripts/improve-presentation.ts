import { getCliClient } from "sanity/cli";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { cmsConfig } from "../../src/lib/cmsConfig";
import { fallbackContent } from "../../src/data/fallback";
import presentation from "../../src/data/presentation.json";
import type { PortfolioContent } from "../../src/types/content";
import { isPortfolioContent } from "../../shared/editor";
async function main() {
  const client = getCliClient({ apiVersion: cmsConfig.apiVersion }).withConfig({
    useCdn: false,
  });
  const doc = await client.getDocument<{
    _rev: string;
    content: PortfolioContent;
  }>(cmsConfig.documentId);
  if (!doc || !isPortfolioContent(doc.content))
    throw Error("Invalid current document");
  const next = structuredClone(doc.content);
  next.profile.intro = fallbackContent.profile.intro;
  next.profile.resumeUrl = fallbackContent.profile.resumeUrl;
  next.profile.biography = fallbackContent.profile.biography?.map(
    (item, i) => ({ ...item, _key: "bio" + i }),
  );
  for (const key of ["heroLead", "heroMiddle", "heroAccent", "projectHeading"])
    next.copy[key] = fallbackContent.copy[key];
  next.projects = next.projects.map((p) => ({
    ...p,
    featured: false,
    teamSize: "",
    contributionScope: "",
    githubUrl: "",
    demoUrl: "",
    videoUrl: "",
    architectureNotes: [],
    technicalDetails: [],
    ...((presentation as Record<string, object>)[p.slug] ?? {}),
  }));
  const selected = ["sanjae-oneshot", "lyrikana", "tickget", "pocket-ssafy"];
  next.projects = [
    ...selected.flatMap((slug) => next.projects.filter((p) => p.slug === slug)),
    ...next.projects.filter((p) => !selected.includes(p.slug)),
  ];
  // Add Sanity array keys without changing existing ones.
  for (const p of next.projects)
    for (const key of ["architectureNotes", "technicalDetails"] as const)
      p[key] = p[key]?.map((item, i) => ({ ...item, _key: key + i }));
  if (!isPortfolioContent(next)) throw Error("Invalid proposed content");
  mkdirSync("../.improvement.local", { recursive: true });
  const previewPath = "../.improvement.local/cms-preview.json";
  if (!process.argv.includes("--apply")) {
    writeFileSync(
      "../.improvement.local/cms-before.json",
      JSON.stringify(doc, null, 2),
    );
    writeFileSync(
      previewPath,
      JSON.stringify({ revision: doc._rev, content: next }, null, 2),
    );
    console.log(
      JSON.stringify({
        mode: "preview",
        revision: doc._rev,
        projects: next.projects.length,
        featured: next.projects.filter((p) => p.featured).map((p) => p.slug),
        preserved:
          "media, AI cases, metrics, archive, email, existing contribution records",
      }),
    );
    return;
  }
  const reviewed = JSON.parse(readFileSync(previewPath, "utf8"));
  if (
    reviewed.revision !== doc._rev ||
    JSON.stringify(reviewed.content) !== JSON.stringify(next)
  )
    throw Error("Content changed; review preview again");
  await client
    .patch(cmsConfig.documentId)
    .ifRevisionId(doc._rev)
    .set({ content: next })
    .commit();
  const after = await client.getDocument<{
    content: PortfolioContent;
    _rev: string;
  }>(cmsConfig.documentId);
  if (!after || !isPortfolioContent(after.content))
    throw Error("Post-publish validation failed");
  for (const p of doc.content.projects) {
    const updated = after.content.projects.find((x) => x.slug === p.slug);
    if (
      !updated ||
      JSON.stringify(updated.media) !== JSON.stringify(p.media) ||
      JSON.stringify(updated.roles) !== JSON.stringify(p.roles)
    )
      throw Error("Unrelated content changed");
  }
  writeFileSync(
    "../.improvement.local/cms-after.json",
    JSON.stringify(after, null, 2),
  );
  console.log(
    JSON.stringify({
      mode: "applied",
      revision: after._rev,
      projects: after.content.projects.length,
    }),
  );
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
