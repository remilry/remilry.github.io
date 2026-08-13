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
  name: "Rémi Leroy",
  role: "Tech Lead, mobile & web",
  pitch:
    "I build mobile and web products that scale from a first release to millions of users.",
  intro:
    "Tech Lead at Theodo Apps in Paris, building with React Native, Expo and Next.js across media, sport, health and fintech. Relocating to the Geneva–Lausanne area.",
  available: true,
  email: "leroy.remi59@gmail.com",
  linkedin: "https://www.linkedin.com/in/remi-leroy-2000",
  cv: "/cv.pdf",
  url: "https://example.com",
};
