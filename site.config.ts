import type { Locale } from "./src/i18n/ui";

/** Copy that differs between languages. */
export interface LocalizedSite {
  /** Used in the page title, not rendered on the page itself. */
  role: string;
  /** The large serif headline. One sentence. */
  pitch: string;
  /** The muted paragraph under the headline. */
  intro: string;
}

export interface SiteConfig {
  /** Displayed top-left. */
  name: string;
  /** Shows the "Available for work" marker when true. */
  available: boolean;
  email: string;
  linkedin: string;
  /** Path to a PDF in `public/` per locale, or null to hide the CV link. */
  cv: Record<Locale, string | null>;
  /** Canonical origin, used for canonical and Open Graph URLs. */
  url: string;
  /** Per-locale copy, keyed by locale. */
  content: Record<Locale, LocalizedSite>;
}

export const site: SiteConfig = {
  name: "Rémi Leroy",
  available: true,
  email: "leroy.remi59@gmail.com",
  linkedin: "https://www.linkedin.com/in/remi-leroy-2000",
  cv: { en: "/cv.pdf", fr: "/cv-fr.pdf" },
  url: "https://remilry.github.io",
  content: {
    en: {
      role: "Software Engineer, mobile & web",
      pitch:
        "I build mobile and web products that scale from a first release to millions of users.",
      intro:
        "Software engineer based in Lausanne, building with React Native, Expo and Next.js across media, sport, health and fintech. Previously Tech Lead at Theodo Apps. Open to new opportunities.",
    },
    fr: {
      role: "Software Engineer, mobile & web",
      pitch:
        "Je conçois des produits mobiles et web, du premier lancement à des millions d'utilisateurs.",
      intro:
        "Software engineer basé à Lausanne, je développe avec React Native, Expo et Next.js dans les médias, le sport, la santé et la fintech. Ex-Tech Lead chez Theodo Apps. Ouvert à de nouvelles opportunités.",
    },
  },
};
