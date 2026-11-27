import { isPortfolioContent } from "./editor.ts";
import type { PortfolioContent } from "../src/types/content";
export const snapshotKey = "portfolio:published:v1";
export const snapshotTTL = 15 * 60 * 1000;
export function parseSnapshot(
  raw: string | null,
  now = Date.now(),
): { content: PortfolioContent; savedAt: number } | null {
  try {
    const value = JSON.parse(raw || "null");
    if (
      !value ||
      !Number.isFinite(value.savedAt) ||
      value.savedAt > now ||
      now - value.savedAt > snapshotTTL ||
      !isPortfolioContent(value.content)
    )
      return null;
    return value;
  } catch {
    return null;
  }
}
