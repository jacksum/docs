export const DEFAULT_WIDTH = 320;
export const MIN_WIDTH = 220;
export const MAX_WIDTH = 520;
export const STORAGE_KEY = 'docs-translate.sidebar';

export function clampWidth(width) {
  return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Number.isFinite(width) ? width : DEFAULT_WIDTH));
}

export function readPreferences(value) {
  try {
    const parsed = JSON.parse(value);
    return { width: clampWidth(parsed?.width), collapsed: parsed?.collapsed === true };
  } catch {
    return { width: DEFAULT_WIDTH, collapsed: false };
  }
}
