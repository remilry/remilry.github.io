export interface SortableProject {
  id: string;
  data: {
    /** Internal sort key only; never displayed. */
    startDate: Date;
    featured?: boolean;
  };
}

/**
 * Newest first. Featured projects float to the top regardless of date, then
 * projects are ordered by their internal start date descending, with the id as
 * a stable tiebreaker so equal dates keep a deterministic order.
 */
export function sortProjects<T extends SortableProject>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => {
    const byFeatured = Number(b.data.featured ?? false) - Number(a.data.featured ?? false);
    if (byFeatured !== 0) return byFeatured;

    const byDate = b.data.startDate.getTime() - a.data.startDate.getTime();
    if (byDate !== 0) return byDate;

    return a.id.localeCompare(b.id, 'en');
  });
}
