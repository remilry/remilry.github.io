import { describe, expect, it } from 'vitest';
import { sortProjects, type SortableProject } from './sortProjects';

const project = (id: string, startDate: string, featured = false): SortableProject => ({
  id,
  data: { startDate: new Date(startDate), featured },
});

describe('sortProjects', () => {
  it('puts featured projects first regardless of date', () => {
    const input = [project('recent', '2025-01'), project('old-but-featured', '2019-01', true)];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['old-but-featured', 'recent']);
  });

  it('orders by start date descending', () => {
    const input = [project('b', '2021-01'), project('c', '2019-01'), project('a', '2024-01')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });

  it('orders by month within the same year', () => {
    const input = [project('jan', '2025-01'), project('nov', '2025-11'), project('jun', '2025-06')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['nov', 'jun', 'jan']);
  });

  it('breaks ties on equal featured and date by id ascending', () => {
    const input = [project('zebra', '2022-03'), project('apple', '2022-03')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['apple', 'zebra']);
  });

  it('treats a missing featured flag as false', () => {
    const input: SortableProject[] = [
      { id: 'no-flag', data: { startDate: new Date('2024-01') } },
      { id: 'flagged', data: { startDate: new Date('2018-01'), featured: true } },
    ];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['flagged', 'no-flag']);
  });

  it('does not mutate its input', () => {
    const input = [project('b', '2020-01'), project('a', '2024-01')];
    const snapshot = input.map((p) => p.id);
    sortProjects(input);
    expect(input.map((p) => p.id)).toEqual(snapshot);
  });
});
