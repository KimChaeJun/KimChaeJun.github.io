import type { TimelineProject } from "../src/data/timelineProjects";
// Only active CMS records participate; archived/deleted projects are never revived.
export function featuredProjects(projects: TimelineProject[]) {
  return projects.filter((project) => project.featured === true).slice(0, 4);
}
export function safePublicUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  if (value === "" || /^\/(?!\/)[^\s?#]+\.pdf$/i.test(value)) return true;
  if (/\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}
