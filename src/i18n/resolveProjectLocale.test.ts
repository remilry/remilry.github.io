import { describe, expect, it } from 'vitest';
import { resolveProjectLocale } from './resolveProjectLocale';

const base = {
  title: 'ComPaRe EMA',
  role: 'Software Engineer',
  summary: 'A research app.',
  contribution: 'Built the app.',
  coverAlt: 'The app icon',
  fr: {
    role: 'Développeur',
    summary: "Une application de recherche.",
    contribution: "J'ai construit l'application.",
    coverAlt: "L'icône de l'application",
  },
};

describe('resolveProjectLocale', () => {
  it('returns English data untouched', () => {
    expect(resolveProjectLocale(base, 'en')).toBe(base);
  });

  it('overlays the French fields for the fr locale', () => {
    const fr = resolveProjectLocale(base, 'fr');
    expect(fr.role).toBe('Développeur');
    expect(fr.summary).toBe('Une application de recherche.');
    expect(fr.contribution).toBe("J'ai construit l'application.");
    expect(fr.coverAlt).toBe("L'icône de l'application");
  });

  it('keeps non-localized fields intact in French', () => {
    const fr = resolveProjectLocale(base, 'fr');
    expect(fr.title).toBe('ComPaRe EMA');
  });

  it('falls back to English for any field the fr block omits', () => {
    const partial = {
      role: 'Tech Lead',
      summary: 'English summary.',
      contribution: 'English contribution.',
      fr: { summary: 'Résumé français.' },
    };
    const fr = resolveProjectLocale(partial, 'fr');
    expect(fr.summary).toBe('Résumé français.');
    expect(fr.role).toBe('Tech Lead');
    expect(fr.contribution).toBe('English contribution.');
  });

  it('returns English data when there is no fr block at all', () => {
    const noFr = { role: 'Tech Lead', summary: 'Only English.' };
    expect(resolveProjectLocale(noFr, 'fr')).toBe(noFr);
  });

  it('does not mutate the input', () => {
    const snapshot = JSON.stringify(base);
    resolveProjectLocale(base, 'fr');
    expect(JSON.stringify(base)).toBe(snapshot);
  });
});
