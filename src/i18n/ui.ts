export type Locale = 'en' | 'fr';

export const locales: readonly Locale[] = ['en', 'fr'];
export const defaultLocale: Locale = 'en';

/** The path each locale's home page lives at. English is unprefixed. */
export const localePath: Record<Locale, string> = {
  en: '/',
  fr: '/fr',
};

/** Interface strings that are not part of the site or project content. */
export const ui = {
  en: {
    availableForWork: 'Available for work',
    myProjects: 'My projects',
    contact: 'Contact',
    downloadCv: 'Download CV (PDF)',
    linkedin: 'LinkedIn',
    opensInNewTab: '(opens in a new tab)',
    switchLanguage: 'Language',
  },
  fr: {
    availableForWork: 'Disponible',
    myProjects: 'Mes projets',
    contact: 'Contact',
    downloadCv: 'Télécharger le CV (PDF)',
    linkedin: 'LinkedIn',
    opensInNewTab: '(ouvre un nouvel onglet)',
    switchLanguage: 'Langue',
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type UiKey = keyof (typeof ui)['en'];

export function t(locale: Locale, key: UiKey): string {
  return ui[locale][key];
}
