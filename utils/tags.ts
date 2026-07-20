
export const TAG_PALETTE = [
  "#2563eb",
  "#16a34a",
  "#9333ea",
  "#ea580c",
  "#0891b2",
  "#be123c",
  "#ca8a04",
  "#4f46e5",
];

export function normalizeTag(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 64);
}

export function pickTagColor(tag: string, existing: { tag?: string | null; tag_color?: string | null }[]): string {
  const normalized = normalizeTag(tag);
  const known = existing.find((e) => e.tag === normalized && e.tag_color);
  if (known?.tag_color) return known.tag_color;

  const used = new Set(existing.map((e) => e.tag_color).filter(Boolean) as string[]);
  const free = TAG_PALETTE.find((c) => !used.has(c));
  return free ?? TAG_PALETTE[used.size % TAG_PALETTE.length];
}

export function tagChipStyle(color: string): React.CSSProperties {
  return { backgroundColor: `${color}22`, color, border: `1px solid ${color}66` };
}
