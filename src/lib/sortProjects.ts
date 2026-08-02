export interface SortableProject {
  id: string;
  data: {
    year: string;
    featured?: boolean;
  };
}

function startYear(year: string): number {
  const parsed = Number.parseInt(year.slice(0, 4), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * The year a project finished. For a single year that is the year itself; for a
 * range it is the suffix, widened to four digits against the start's century so
 * `2023–24` ends in 2024. Ongoing work sorts above work that ended earlier in
 * the same year it started.
 */
function endYear(year: string): number {
  const start = startYear(year);
  const suffix = year.slice(5);
  if (!suffix) return start;

  const parsed = Number.parseInt(suffix, 10);
  if (Number.isNaN(parsed)) return start;
  if (suffix.length === 4) return parsed;

  const sameCentury = Math.floor(start / 100) * 100 + parsed;
  return sameCentury < start ? sameCentury + 100 : sameCentury;
}

export function sortProjects<T extends SortableProject>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => {
    const byFeatured = Number(b.data.featured ?? false) - Number(a.data.featured ?? false);
    if (byFeatured !== 0) return byFeatured;

    const byStart = startYear(b.data.year) - startYear(a.data.year);
    if (byStart !== 0) return byStart;

    const byEnd = endYear(b.data.year) - endYear(a.data.year);
    if (byEnd !== 0) return byEnd;

    return a.id.localeCompare(b.id, 'en');
  });
}
