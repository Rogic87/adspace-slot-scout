// Store link rules: lowercase, hyphens for spaces, no special characters, numbered when taken.
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** Candidate slugs in order: base, base-2, base-3 ... */
export function slugCandidate(base: string, attempt: number): string {
  const b = base || "store";
  return attempt <= 1 ? b : `${b}-${attempt}`;
}

export async function findFreeSlug(name: string, isTaken: (slug: string) => Promise<boolean>, max = 50): Promise<string> {
  const base = slugify(name);
  for (let i = 1; i <= max; i++) {
    const s = slugCandidate(base, i);
    if (!(await isTaken(s))) return s;
  }
  return `${base || "store"}-${Math.random().toString(36).slice(2, 7)}`;
}
