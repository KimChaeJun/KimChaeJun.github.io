import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
const endpoint =
  "https://b9ynv3f4.api.sanity.io/v2026-08-10/data/query/production?query=" +
  encodeURIComponent(
    '*[_id == "portfolio"][0].content.projects[]{slug,title,subtitle,media}',
  );
const response = await fetch(endpoint, { signal: AbortSignal.timeout(20000) });
if (!response.ok)
  throw Error("Project metadata fetch failed: " + response.status);
const { result: projects } = await response.json();
if (
  !Array.isArray(projects) ||
  projects.some(
    (p) =>
      !p ||
      !/^[a-z0-9-]+$/.test(p.slug) ||
      typeof p.title !== "string" ||
      typeof p.subtitle !== "string",
  )
)
  throw Error("Invalid published project metadata");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const base = "https://kimchaejun.github.io";
for (const p of projects) {
  const url = base + "/projects/" + p.slug + "/";
  const src = p.media?.find((m) => m.kind === "image")?.src;
  const image =
    src &&
    ((src.startsWith("/") && !src.startsWith("//")) ||
      src.startsWith("https://"))
      ? new URL(src, base).href
      : base + "/og-image.png";
  const title = escape(p.title + " | 김채준 · Full Stack Developer");
  const dir = "dist/projects/" + p.slug;
  await mkdir(dir, { recursive: true });
  await writeFile(
    dir + "/index.html",
    `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(p.subtitle)}"><meta property="og:title" content="${title}"><meta property="og:description" content="${escape(p.subtitle)}"><meta property="og:image" content="${escape(image)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><link rel="canonical" href="${url}"><script>location.replace('/#/projects/${p.slug}')</script><body><h1>${escape(p.title)}</h1><p>${escape(p.subtitle)}</p><a href="/#/projects/${p.slug}">프로젝트 상세 보기</a></body></html>`,
  );
}
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
    base +
    "/</loc></url>" +
    projects
      .map((p) => "<url><loc>" + base + "/projects/" + p.slug + "/</loc></url>")
      .join("") +
    "</urlset>",
);
console.log(
  `Generated ${projects.length} public project share pages from current CMS content`,
);
