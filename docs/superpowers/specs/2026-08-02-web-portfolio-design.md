# Web Portfolio — Design

Date: 2026-08-02
Status: Approved

## Purpose

A single-page portfolio for Rémi Leroy, aimed at recruiters and prospective freelance
clients. Its job is to let a reader understand, in about thirty seconds, what he builds,
at what level, and how to reach him. Every project links out to the live site or App Store
listing; the portfolio itself makes no argument the projects can't back up.

Success criteria:

- A reader can skim the whole page without clicking anything and come away with an
  accurate picture of the work.
- Adding a project takes one Markdown file and no other edits.
- The page loads instantly and ships no JavaScript.

## Non-goals

- No blog, no CMS, no analytics.
- No per-project case-study pages. Cards link out; that is the whole depth model.
- No dark mode. The visual direction is a warm-paper editorial look; a dark variant would
  dilute it rather than extend it. Reversible later.
- No GitHub link anywhere. Most of the work is private client code.
- No automated screenshot/og:image capture. Covers are static files added by hand, later.

## Visual direction

"Editorial" — chosen from three mockups. Warm paper background, serif display headline,
generous whitespace, small-caps uppercase labels, hairline rules. Reads calm and senior
rather than loud or engineer-coded.

Theme tokens (defined once in `src/styles/global.css`, consumed by Tailwind):

| Token       | Value     | Contrast on paper | Use                                                |
| ----------- | --------- | ----------------- | -------------------------------------------------- |
| `paper`     | `#faf9f7` | —                 | page background                                     |
| `ink`       | `#17150f` | 16.9:1            | primary text                                        |
| `ink-muted` | `#6b6456` | 5.6:1             | body copy, roles, descriptions                      |
| `ink-faint` | `#6f685a` | 5.3:1             | eyebrows, metadata, uppercase labels                |
| `rule`      | `#ddd8cd` | —                 | hairline dividers, card borders (non-text)          |
| `tile`      | `#e8e3d8` | —                 | cover-fallback tile background (non-text)           |
| `tile-ink`  | `#a09883` | 2.7:1             | cover-fallback lettering only — decorative, see below |

The mockup's faint tone `#a09883` measures 2.7:1 against paper, below the 4.5:1 WCAG AA
floor for small text. It is therefore demoted to `tile-ink` and permitted in exactly one
place: the oversized title inside `CoverFallback`. That text is decorative — the same title
is rendered as a real heading directly beneath the tile — so it carries no information a
reader can lose. All actual small text uses `ink-faint` at `#6f685a`, which passes.

Type: two roles only. The hero uses a Georgia/Times serif stack; everything else uses the
system sans stack. No web fonts are loaded — this keeps the page at zero blocking requests
and is part of why it renders instantly.

## Architecture

Astro 7 (static output) + Tailwind 4 via `@tailwindcss/vite` + TypeScript 5. Astro renders
to plain HTML and ships zero client JavaScript by default; nothing on this page needs a
runtime, so that default stands.

```
portfolio/
  astro.config.mjs
  tsconfig.json
  package.json
  site.config.ts              # identity + contact, single source of truth
  src/
    content.config.ts         # zod schema for the projects collection
    content/projects/*.md     # one file per project — the only routine edit
    assets/covers/            # static cover images, added by hand over time
    components/
      Hero.astro
      ProjectGrid.astro
      ProjectCard.astro
      CoverFallback.astro
      ContactBlock.astro
    lib/
      sortProjects.ts       # pure sort comparator — the only unit-tested code
      sortProjects.test.ts
    layouts/BaseLayout.astro
    pages/index.astro
    styles/global.css
  public/
    cv.pdf                    # placeholder until the real one is dropped in
    favicon.svg
  docs/superpowers/specs/
```

### Component boundaries

Each component takes typed props and reads no global state except `site.config.ts`.

- **`BaseLayout`** — `<html>` shell, `<head>` meta, Open Graph tags, global stylesheet.
  Props: `title`, `description`. Depends on: `site.config.ts`.
- **`Hero`** — name, one-line pitch, availability marker. Props: none; reads
  `site.config.ts` directly. This is the only component that reaches into config
  without props, and it does so because it is the identity block.
- **`ProjectGrid`** — queries the `projects` collection, filters drafts, sorts, renders
  cards. Props: none. Owns sort order so `ProjectCard` stays presentational.
- **`ProjectCard`** — one project. Props: the validated project entry. Decides between a
  real cover and `CoverFallback`, and between a linked and a static card. Presentational;
  no data access.
- **`CoverFallback`** — the typographic tile. Props: `title`. Pure presentation.
- **`ContactBlock`** — email, LinkedIn, CV download. Props: none; reads `site.config.ts`.

`ProjectCard` is the only component with branching logic, and both branches are one
ternary each. If it grows a third axis of variation, split it.

### `site.config.ts`

```ts
export const site = {
  name: "Rémi Leroy",
  role: "Mobile & web engineer",
  pitch: "…one sentence…",
  available: true,
  email: "remi.leroy@theodo.com",
  linkedin: "https://www.linkedin.com/in/…",
  cv: "/cv.pdf",
  url: "https://…", // canonical, for OG tags
} as const;
```

### Content model

`src/content.config.ts` defines a `projects` collection via `glob()` with this zod schema:

| Field     | Type       | Required | Notes                                            |
| --------- | ---------- | -------- | ------------------------------------------------ |
| `title`   | string     | yes      | Project name as shown on the card                |
| `client`  | string     | no       | Organisation, if distinct from the title         |
| `year`    | string     | yes      | String, not number — supports ranges like `2023–24` |
| `role`    | string     | yes      | e.g. "Lead engineer"                             |
| `summary` | string     | yes      | Max 160 chars, enforced by schema                |
| `stack`   | string[]   | yes      | Min 1 entry                                      |
| `url`     | string.url | no       | Live site or App Store listing                   |
| `cover`   | `image()`  | no       | Path into `src/assets/covers/`                   |
| `coverAlt`| string     | no       | Alt text. Defaults to `"<title> — site cover"`   |
| `featured`| boolean    | no       | Defaults false; pins to the top of the grid      |
| `draft`   | boolean    | no       | Defaults false; excluded from the grid           |

Example file — `src/content/projects/francetv-kepler.md`:

```yaml
---
title: France TV — Kepler
client: France Télévisions
year: "2023–24"
role: Lead engineer
summary: Rebuilt TV navigation for 4M monthly viewers across six platforms.
stack: [React Native, TypeScript, tvOS]
url: https://www.france.tv
featured: true
---
```

The Markdown body is unused today. It is left available so a future case-study page can
consume it without a schema migration.

Sort order, owned by `ProjectGrid`: `featured` descending, then `year` descending
(comparing the leading four digits), then filename ascending as a stable tiebreak.

### Cover images

Covers are static files committed under `src/assets/covers/`, added by hand as they become
available. There is no capture tooling. A project references its cover explicitly in
frontmatter, so Astro's `image()` schema helper validates the path at build time and
`<Image />` handles resizing and format negotiation.

When `cover` is absent — which is every project at launch — the card renders
`CoverFallback`: the project title set in the page serif on the `tile` tone, at the same
aspect ratio as a real cover. It reads as a deliberate variant of the card rather than a
missing image, so a mixed grid stays coherent while covers are filled in over time.

### Page composition

`src/pages/index.astro` renders, in order:

1. `Hero` — name, pitch, availability.
2. `ProjectGrid` under a `Selected work` eyebrow.
3. `ContactBlock` — email (mailto), LinkedIn, CV download.

No about section and no skills row: the hero pitch covers identity, and the per-project
`role` and `stack` lines cover capability. Adding either would repeat information the page
already carries.

Responsive behaviour: two-column grid at Tailwind's `md` breakpoint (768px) and above,
single column below. Cards keep a 16:10 cover ratio at every width.

## Error handling

The failure modes worth designing for are content mistakes, since content is the only
thing that changes routinely.

- **Malformed frontmatter** — zod rejects it and the build fails, naming the offending
  file and field. This is deliberate: a bad card should never reach production.
- **Missing cover file** — `image()` resolves paths at build time, so a typo'd cover path
  fails the build rather than shipping a broken `<img>`.
- **No cover at all** — not an error. Renders `CoverFallback`.
- **No `url`** — not an error. The card renders without a link or `↗` affordance.
- **External links** — `target="_blank"` with `rel="noopener noreferrer"`.
- **No CV yet** — `site.cv` is nullable. When null, `ContactBlock` omits the CV link
  entirely rather than shipping a placeholder PDF that downloads as a blank page. A dead
  link costs a recruiter's trust; an absent one costs nothing.

## Verification

- `npx astro check` — TypeScript and content-schema validation.
- `npm run build` — the real gate. Schema violations and unresolvable image paths fail here.
- Manual check of the built output at two viewport widths.

- `npm test` — Vitest against `src/lib/sortProjects.ts`.

The sort comparator is the one piece of genuine logic in the repository: featured-first,
then year descending across values like `2023–24`, then a stable tiebreak. An earlier draft
of this spec claimed there was nothing worth unit-testing; that was wrong — the comparator
is exactly the kind of ordering rule that breaks silently and is invisible in a build. It
is extracted to a pure function and tested directly.

Everything else is Astro rendering and zod validation, and gets no unit tests, because
testing it would assert that other people's libraries work.

## Deployment

Vercel, static output. Vercel auto-detects Astro, so no `vercel.json` is needed — connect
the repository or run `vercel --prod`. A custom domain can be attached afterwards without
code changes.

## Open items for the user

These block nothing; they are placeholders in the scaffold to be replaced.

- Final hero pitch line.
- LinkedIn URL.
- Real `cv.pdf`.
- The three real projects that replace the scaffolded examples.
- Canonical site URL, for Open Graph tags.
