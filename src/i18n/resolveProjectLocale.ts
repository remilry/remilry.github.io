import type { Locale } from './ui';

/** The project fields that carry a French translation. */
export interface LocalizedFields {
  role: string;
  summary: string;
  contribution?: string;
  coverAlt?: string;
}

type WithFr<T> = T & { fr?: Partial<LocalizedFields> };

/**
 * Returns a project's data in the requested locale. English is the source of
 * truth, so `en` returns the data untouched; `fr` overlays whichever fields the
 * `fr` block provides and falls back to English for anything it omits.
 */
export function resolveProjectLocale<T extends WithFr<LocalizedFields>>(
  data: T,
  locale: Locale,
): T {
  if (locale === 'en' || !data.fr) return data;

  return {
    ...data,
    role: data.fr.role ?? data.role,
    summary: data.fr.summary ?? data.summary,
    contribution: data.fr.contribution ?? data.contribution,
    coverAlt: data.fr.coverAlt ?? data.coverAlt,
  };
}
