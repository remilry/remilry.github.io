import { describe, expect, it } from 'vitest';
import { sortProjects, type SortableProject } from './sortProjects';

const project = (id: string, year: string, featured = false): SortableProject => ({
  id,
  data: { year, featured },
});

describe('sortProjects', () => {
  it('puts featured projects first regardless of year', () => {
    const input = [project('recent', '2025'), project('old-but-featured', '2019', true)];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['old-but-featured', 'recent']);
  });

  it('orders by year descending', () => {
    const input = [project('b', '2021'), project('c', '2019'), project('a', '2024')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });

  it('compares year ranges by their leading four digits', () => {
    const input = [project('older-range', '2019–20'), project('newer-range', '2023–24')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['newer-range', 'older-range']);
  });

  it('breaks ties on equal featured and year by id ascending', () => {
    const input = [project('zebra', '2022'), project('apple', '2022')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['apple', 'zebra']);
  });

  it('treats a missing featured flag as false', () => {
    const input: SortableProject[] = [
      { id: 'no-flag', data: { year: '2024' } },
      { id: 'flagged', data: { year: '2018', featured: true } },
    ];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['flagged', 'no-flag']);
  });

  it('sorts an unparseable year last rather than throwing', () => {
    const input = [project('broken', 'n/a'), project('fine', '2020')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['fine', 'broken']);
  });

  it('does not mutate its input', () => {
    const input = [project('b', '2020'), project('a', '2024')];
    const snapshot = input.map((p) => p.id);
    sortProjects(input);
    expect(input.map((p) => p.id)).toEqual(snapshot);
  });
});
