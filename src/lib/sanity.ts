import { createClient } from "@sanity/client";
import { cmsConfig } from "./cmsConfig";
import { isPortfolioContent } from "../../shared/editor";
import { parseSnapshot, snapshotKey } from "../../shared/snapshot";
import type { PortfolioContent } from "../types/content";
const client = createClient({
  ...cmsConfig,
  useCdn: false,
  perspective: "published",
});
let snapshotAt: number | null = null;
export function getSnapshotTime() {
  return snapshotAt;
}
function saveSnapshot(content: PortfolioContent) {
  try {
    sessionStorage.setItem(
      snapshotKey,
      JSON.stringify({ content, savedAt: Date.now() }),
    );
  } catch {
    /* Storage may be disabled. */
  }
}
export async function getPortfolioContent(): Promise<PortfolioContent> {
  let content: unknown;
  try {
    content = await client.fetch(
      '*[_id == $id && _type == "portfolio"][0].content',
      { id: cmsConfig.documentId },
    );
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    // Access denial is not an outage; never resurrect cached content for it.
    if (status && status < 500) {
      try {
        sessionStorage.removeItem(snapshotKey);
      } catch {}
      throw error;
    }
    let snapshot = null;
    try {
      snapshot = parseSnapshot(sessionStorage.getItem(snapshotKey));
    } catch {}
    if (!snapshot) throw error;
    snapshotAt = snapshot.savedAt;
    return snapshot.content;
  }
  if (!isPortfolioContent(content)) {
    try {
      sessionStorage.removeItem(snapshotKey);
    } catch {}
    throw new Error("공개 콘텐츠를 불러오지 못했습니다.");
  }
  // An empty published list is authoritative. Never merge local seed projects.
  snapshotAt = null;
  saveSnapshot(content as PortfolioContent);
  return content as PortfolioContent;
}
export function subscribePortfolio(onChange: () => void) {
  const sub = client
    .listen(
      "*[_id == $id]",
      { id: cmsConfig.documentId },
      { includeResult: false, visibility: "query" },
    )
    .subscribe({ next: onChange, error: () => undefined });
  return () => sub.unsubscribe();
}
