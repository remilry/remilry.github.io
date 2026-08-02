export interface SiteConfig {
  /** Displayed top-left. */
  name: string;
  /** Used in the page title, not rendered on the page itself. */
  role: string;
  /** The large serif headline. One sentence. */
  pitch: string;
  /** The muted paragraph under the headline. */
  intro: string;
  /** Shows the "Available for work" marker when true. */
  available: boolean;
  email: string;
  linkedin: string;
  /** Path to a PDF in `public/`, or null to hide the CV link entirely. */
  cv: string | null;
  /** Canonical origin, used for canonical and Open Graph URLs. */
  url: string;
}

export const site: SiteConfig = {
  name: 'Rémi Leroy',
  role: 'Mobile & web engineer',
  pitch: 'I build mobile and web products that ship.',
  intro:
    'Ten years across React Native and React, from public-health platforms to streaming apps used by millions.',
  available: true,
  email: 'remi.leroy@theodo.com',
  linkedin: 'https://www.linkedin.com/in/CHANGE-ME',
  cv: null,
  url: 'https://example.com',
};
