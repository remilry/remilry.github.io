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

  it('ranks a range above a single year that starts the same year', () => {
    const input = [project('aaa-single', '2025'), project('zzz-ongoing', '2025–26')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['zzz-ongoing', 'aaa-single']);
  });

  it('rolls a two-digit suffix into the next century when it would precede the start', () => {
    // 1999–02 ends in 2002, not 1902 — so it outranks a range ending in 2001.
    const input = [project('ends-2001', '1999–01'), project('ends-2002', '1999–02')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['ends-2002', 'ends-2001']);
  });

  it('accepts a four-digit range suffix', () => {
    const input = [project('shorter', '2020-2021'), project('longer', '2020-2024')];
    expect(sortProjects(input).map((p) => p.id)).toEqual(['longer', 'shorter']);
  });
});
