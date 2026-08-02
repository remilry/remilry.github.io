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

export function sortProjects<T extends SortableProject>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => {
    const byFeatured = Number(b.data.featured ?? false) - Number(a.data.featured ?? false);
    if (byFeatured !== 0) return byFeatured;

    const byYear = startYear(b.data.year) - startYear(a.data.year);
    if (byYear !== 0) return byYear;

    return a.id.localeCompare(b.id, 'en');
  });
}
