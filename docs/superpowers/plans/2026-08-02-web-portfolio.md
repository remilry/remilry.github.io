# Web Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page, zero-JavaScript static portfolio that showcases Rémi Leroy's projects to recruiters and freelance clients, where adding a project means dropping one Markdown file.

**Architecture:** Astro renders a single static page at `/`. Project data lives in a zod-validated content collection of Markdown files; a pure sort comparator orders them; presentational Astro components render them. Identity and contact details come from one typed config module. No client-side JavaScript is shipped.

**Tech Stack:** Astro 7, Tailwind CSS 4 (via `@tailwindcss/vite`), TypeScript 5, Vitest 4, deployed static to Vercel.

## Global Constraints

- **Node `>=22.12.0`** — required by Astro 7. Verified present: v22.14.0.
- **TypeScript pinned to `^5.9.3`.** Do NOT install TypeScript 7, even though it is the
  latest release. `@astrojs/check@0.9.10` declares `peerDependencies: { typescript: "^5.0.0 || ^6.0.0" }`,
  and TS 7 breaks `astro check`.
- **Exact dependency versions:** `astro@^7.1.6`, `tailwindcss@^4.3.3`,
  `@tailwindcss/vite@^4.3.3`, `@astrojs/check@^0.9.10`, `typescript@^5.9.3`, `vitest@^4.1.10`.
- **Zero client JavaScript.** No `client:*` directives, no `<script>` tags. If a task seems
  to need one, stop and flag it.
- **No web fonts.** Serif is the Georgia/Times system stack; sans is the system stack.
- **No dark mode.** Light warm-paper only.
- **No GitHub link** anywhere on the page or in config. Most of the work is private.
- **Colour tokens are fixed** (see Task 1). Small text (< 18px) must only ever use `ink`,
  `ink-muted`, or `ink-faint`. `tile-ink` is decorative-only and is permitted in exactly one
  component, `CoverFallback`.
- **All external links** carry `target="_blank" rel="noopener noreferrer"`.
- **Commit after every task.** Conventional-commit prefixes (`chore:`, `feat:`, `test:`, `docs:`).

## Testing approach — read this before Task 1

This plan does not apply a test-first cycle to every task, and that is deliberate rather
than an omission. The repository contains exactly one piece of real logic — the sort
comparator in Task 3 — and that task is strict TDD: failing test, run it, implement, pass,
commit.

Every other task produces Astro templates and configuration. A unit test over those would
assert that Astro renders and that zod validates, which tests other people's libraries. So
those tasks are gated on `npm run build` (which fails hard on schema violations, bad image
paths, and type errors) plus a specified visual check with exact expected output. Each task
below states its gate explicitly. Do not invent unit tests for template rendering to
satisfy a habit; do not skip the stated gate either.

## File structure

| File | Responsibility |
| --- | --- |
| `package.json` | Scripts and pinned dependencies |
| `astro.config.mjs` | Static output, site URL, Tailwind Vite plugin |
| `tsconfig.json` | Strict TS, Astro base config |
| `site.config.ts` | Identity + contact. Single source of truth, imported by 3 components |
| `src/styles/global.css` | Tailwind import + `@theme` colour and font tokens |
| `src/layouts/BaseLayout.astro` | HTML shell, head meta, Open Graph |
| `src/content.config.ts` | `projects` collection zod schema |
| `src/content/projects/*.md` | One file per project — the only routine edit |
| `src/assets/covers/` | Static cover images, added by hand later |
| `src/lib/sortProjects.ts` | Pure sort comparator |
| `src/lib/sortProjects.test.ts` | Unit tests for the comparator |
| `src/components/CoverFallback.astro` | Typographic tile when a project has no cover |
| `src/components/ProjectCard.astro` | One project. Presentational, no data access |
| `src/components/ProjectGrid.astro` | Queries collection, filters drafts, sorts, renders cards |
| `src/components/Hero.astro` | Name, pitch, intro, availability |
| `src/components/ContactBlock.astro` | Email, LinkedIn, optional CV |
| `src/pages/index.astro` | Page composition |
| `public/favicon.svg` | Favicon |
| `README.md` | How to add a project, add a cover, deploy |

---

### Task 1: Scaffold, theme, and page shell

Creates a building Astro site with the editorial theme tokens and an HTML shell. Ends with
a page that serves and builds, so every later task has a working gate.

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `site.config.ts`
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`
- Create: `src/pages/index.astro`
- Create: `public/favicon.svg`

**Interfaces:**
- Consumes: nothing (first task).
- Produces:
  - `site` — a `const` object exported from `site.config.ts`, with the exact shape:
    `{ name: string; role: string; pitch: string; intro: string; available: boolean; email: string; linkedin: string; cv: string | null; url: string }`.
    Tasks 5 imports this. `cv` is nullable by design.
  - `BaseLayout.astro` — accepts optional props `{ title?: string; description?: string }`
    and renders a `<slot />` inside `<body>`.
  - Tailwind theme tokens usable as utility classes: `bg-paper`, `text-ink`,
    `text-ink-muted`, `text-ink-faint`, `text-tile-ink`, `bg-tile`, `border-rule`,
    `font-serif`.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "portfolio",
  "type": "module",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "astro check",
    "test": "vitest run"
  },
  "dependencies": {
    "astro": "^7.1.6"
  },
  "devDependencies": {
    "@astrojs/check": "^0.9.10",
    "@tailwindcss/vite": "^4.3.3",
    "tailwindcss": "^4.3.3",
    "typescript": "^5.9.3",
    "vitest": "^4.1.10"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: completes without `ERESOLVE` errors. If npm reports a peer conflict mentioning
`typescript`, you have the wrong TS major — confirm `npm ls typescript` shows a `5.x`.

- [ ] **Step 3: Create `astro.config.mjs`**

```js
// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://example.com',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
```

The `site` value is a placeholder the user replaces later; it only affects canonical and
Open Graph URLs.

- [ ] **Step 4: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

- [ ] **Step 5: Create `site.config.ts`**

Placeholder values. The user replaces them; the shape is what matters.

```ts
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
```

An explicit interface rather than `as const satisfies …`: `as const` would narrow
`available` to the literal `true`, and then the `{site.available && …}` guard in Task 5
becomes dead code that TypeScript can see through. The interface keeps it a real `boolean`.

- [ ] **Step 6: Create `src/styles/global.css`**

These hex values are fixed by the spec and were chosen for WCAG AA contrast. Do not adjust
them for taste.

```css
@import "tailwindcss";

@theme {
  --color-paper: #faf9f7;
  --color-ink: #17150f;
  --color-ink-muted: #6b6456;
  --color-ink-faint: #6f685a;
  --color-tile: #e8e3d8;
  --color-tile-ink: #a09883;
  --color-rule: #ddd8cd;

  --font-serif: Georgia, "Times New Roman", Times, serif;
}
```

- [ ] **Step 7: Create `src/layouts/BaseLayout.astro`**

```astro
---
import '../styles/global.css';
import { site } from '../../site.config';

interface Props {
  title?: string;
  description?: string;
}

const { title = `${site.name} — ${site.role}`, description = site.intro } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site ?? 'http://localhost:4321');
---

<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical.href} />
    <meta property="og:type" content="website" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical.href} />
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body class="bg-paper text-ink antialiased">
    <slot />
  </body>
</html>
```

- [ ] **Step 8: Create `public/favicon.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#17150f"/>
  <text x="16" y="22" font-family="Georgia, serif" font-size="18" fill="#faf9f7" text-anchor="middle">R</text>
</svg>
```

- [ ] **Step 9: Create `src/pages/index.astro` (temporary shell)**

Later tasks replace the body of this page. It exists now so the build has a route.

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout>
  <div class="mx-auto max-w-5xl px-6 py-14 sm:px-10 sm:py-20">
    <p class="font-serif text-4xl tracking-tight">Scaffold OK</p>
    <p class="mt-4 text-[15px] text-ink-muted">Theme tokens are wired.</p>
  </div>
</BaseLayout>
```

- [ ] **Step 10: Verify the build gate**

Run: `npm run build`
Expected: exits 0, writes `dist/index.html`.

Run: `npx astro check`
Expected: `0 errors`.

- [ ] **Step 11: Verify the theme visually**

Run: `npm run dev`, open `http://localhost:4321`.
Expected: warm off-white background (not pure white), near-black serif heading reading
"Scaffold OK", and a warm grey-brown second line. If the background is pure white, the
Tailwind `@theme` block is not being picked up — check that `global.css` is imported by
`BaseLayout.astro`.
Stop the dev server when done.

- [ ] **Step 12: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json site.config.ts src public
git commit -m "chore: scaffold astro site with editorial theme tokens"
```

---

### Task 2: Project content collection

Defines the validated content model and three realistic example projects. Ends with content
that fails the build when malformed.

**Files:**
- Create: `src/content.config.ts`
- Create: `src/content/projects/francetv-kepler.md`
- Create: `src/content/projects/milleis-portal.md`
- Create: `src/content/projects/aphp-ema.md`
- Create: `src/assets/covers/.gitkeep`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: a collection named `projects`, queryable as
  `await getCollection('projects')`. Each entry has `id: string` (the filename without
  extension) and `data` with this exact shape:
  `{ title: string; client?: string; year: string; role: string; summary: string; stack: string[]; url?: string; cover?: ImageMetadata; coverAlt?: string; featured: boolean; draft: boolean }`.
  `featured` and `draft` are always present because the schema defaults them.
  Tasks 3, 4 and 5 depend on these exact field names.

- [ ] **Step 1: Create `src/content.config.ts`**

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      client: z.string().min(1).optional(),
      year: z
        .string()
        .regex(/^\d{4}([–-]\d{2,4})?$/, 'year must look like "2024" or "2023–24"'),
      role: z.string().min(1),
      summary: z.string().min(1).max(160),
      stack: z.array(z.string().min(1)).min(1),
      url: z.string().url().optional(),
      cover: image().optional(),
      coverAlt: z.string().min(1).optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
```

The `year` regex accepts both an en dash (`–`, U+2013) and a plain hyphen, because both are
easy to type and neither should fail a build.

- [ ] **Step 2: Create the covers directory**

An empty tracked directory, so the path exists before any image does.

```bash
mkdir -p src/assets/covers && touch src/assets/covers/.gitkeep
```

- [ ] **Step 3: Create `src/content/projects/francetv-kepler.md`**

```markdown
---
title: France TV — Kepler
client: France Télévisions
year: "2023–24"
role: Lead engineer
summary: Rebuilt TV navigation for 4M monthly viewers across six living-room platforms.
stack: [React Native, TypeScript, tvOS]
url: https://www.france.tv
featured: true
---
```

- [ ] **Step 4: Create `src/content/projects/milleis-portal.md`**

```markdown
---
title: Milleis Banque — Client portal
client: Milleis
year: "2022"
role: Front-end lead
summary: Rebuilt the private-bank client portal and the design system behind it.
stack: [React, TypeScript, Design systems]
url: https://www.milleis.fr
---
```

- [ ] **Step 5: Create `src/content/projects/aphp-ema.md`**

```markdown
---
title: AP-HP — EMA
client: Assistance Publique – Hôpitaux de Paris
year: "2021"
role: Senior engineer
summary: Built a patient-monitoring app used across Paris public hospitals.
stack: [React Native, TypeScript]
---
```

Note this one deliberately has no `url` — it exercises the unlinked-card path in Task 4.

- [ ] **Step 6: Verify the schema accepts valid content**

Run: `npm run build`
Expected: exits 0. Astro logs that it synced 3 entries for the `projects` collection.

Run: `npx astro check`
Expected: `0 errors`.

- [ ] **Step 7: Verify the schema rejects invalid content**

This confirms the guardrail actually guards. Temporarily break one file:

```bash
sed -i '' 's/^year: "2022"$/year: "last year"/' src/content/projects/milleis-portal.md
npm run build
```

Expected: build FAILS, naming `milleis-portal` and the message
`year must look like "2024" or "2023–24"`.

Now restore it:

```bash
sed -i '' 's/^year: "last year"$/year: "2022"/' src/content/projects/milleis-portal.md
npm run build
```

Expected: exits 0 again. Do not commit until the build is green.

- [ ] **Step 8: Commit**

```bash
git add src/content.config.ts src/content src/assets
git commit -m "feat: add validated projects content collection with three examples"
```

---

### Task 3: Sort comparator (TDD)

The only genuine logic in the repository, and the only task with unit tests. Ordering rules
break silently and are invisible in a build, so this is tested directly.

**Files:**
- Create: `src/lib/sortProjects.test.ts`
- Create: `src/lib/sortProjects.ts`

**Interfaces:**
- Consumes: the `data` field names `year` and `featured` established in Task 2.
- Produces:
  - `export interface SortableProject { id: string; data: { year: string; featured?: boolean } }`
  - `export function sortProjects<T extends SortableProject>(projects: readonly T[]): T[]`
    — returns a new array, never mutates its input. Task 4's `ProjectGrid` calls this.

Ordering rules, in priority order:
1. `featured: true` before `featured: false`.
2. Then by the leading four digits of `year`, descending.
3. Then by `id`, ascending, as a stable tiebreak.

- [ ] **Step 1: Write the failing tests**

Create `src/lib/sortProjects.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Failed to resolve import "./sortProjects"`.

- [ ] **Step 3: Write the minimal implementation**

Create `src/lib/sortProjects.ts`:

```ts
export interface SortableProject {
  id: string;
  data: {
    year: string;
    featured?: boolean;
  };
}

function startYear(year: string): number {
  const parsed = Number.parseInt(year.slice(0, 4), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortProjects<T extends SortableProject>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => {
    const byFeatured = Number(b.data.featured ?? false) - Number(a.data.featured ?? false);
    if (byFeatured !== 0) return byFeatured;

    const byYear = startYear(b.data.year) - startYear(a.data.year);
    if (byYear !== 0) return byYear;

    return a.id.localeCompare(b.id);
  });
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS — 7 tests in 1 file.

- [ ] **Step 5: Commit**

```bash
git add src/lib
git commit -m "feat: add tested project sort comparator"
```

---

### Task 4: Project cards and grid

Renders the collection as the editorial card grid, including the no-cover fallback and the
no-URL case.

**Files:**
- Create: `src/components/CoverFallback.astro`
- Create: `src/components/ProjectCard.astro`
- Create: `src/components/ProjectGrid.astro`
- Modify: `src/pages/index.astro` (replace the temporary shell body)

**Interfaces:**
- Consumes: `sortProjects` from Task 3; the `projects` collection and its exact field names
  from Task 2.
- Produces:
  - `CoverFallback.astro` — props `{ title: string }`.
  - `ProjectCard.astro` — props `{ project: CollectionEntry<'projects'> }`.
  - `ProjectGrid.astro` — no props; self-contained. Task 5 composes it into the page.

- [ ] **Step 1: Create `src/components/CoverFallback.astro`**

`text-tile-ink` is decorative here and only here: the same title is rendered as a real
heading directly below the tile, so nothing is lost at 2.7:1 contrast.

```astro
---
interface Props {
  title: string;
}

const { title } = Astro.props;
---

<div
  class="grid aspect-[16/10] place-items-center rounded-sm border border-rule bg-tile px-6"
  aria-hidden="true"
>
  <span class="text-center font-serif text-2xl leading-tight text-tile-ink">{title}</span>
</div>
```

- [ ] **Step 2: Create `src/components/ProjectCard.astro`**

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import CoverFallback from './CoverFallback.astro';

interface Props {
  project: CollectionEntry<'projects'>;
}

const { project } = Astro.props;
const { title, client, year, role, summary, stack, url, cover, coverAlt } = project.data;
const meta = [role, ...stack, year].join(' · ');
---

<article>
  {
    cover ? (
      <Image
        src={cover}
        alt={coverAlt ?? `${title} — site cover`}
        widths={[400, 800, 1200]}
        sizes="(min-width: 768px) 45vw, 90vw"
        class="aspect-[16/10] w-full rounded-sm border border-rule object-cover"
      />
    ) : (
      <CoverFallback title={title} />
    )
  }

  <h3 class="mt-4 text-[17px] font-medium tracking-tight">
    {
      url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          class="underline-offset-4 hover:underline focus-visible:underline"
        >
          {title} <span aria-hidden="true">↗</span>
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      ) : (
        title
      )
    }
  </h3>

  {client && <p class="mt-1 text-[13px] text-ink-faint">{client}</p>}

  <p class="mt-2 text-[13px] leading-relaxed text-ink-muted">{summary}</p>

  <p class="mt-3 text-[11px] uppercase tracking-[0.1em] text-ink-faint">{meta}</p>
</article>
```

- [ ] **Step 3: Create `src/components/ProjectGrid.astro`**

```astro
---
import { getCollection } from 'astro:content';
import { sortProjects } from '../lib/sortProjects';
import ProjectCard from './ProjectCard.astro';

const entries = await getCollection('projects', ({ data }) => !data.draft);
const projects = sortProjects(entries);
---

<section aria-labelledby="work-heading" class="mt-16">
  <h2 id="work-heading" class="text-[11px] uppercase tracking-[0.16em] text-ink-faint">
    Selected work
  </h2>
  <div class="mt-6 grid gap-10 md:grid-cols-2 md:gap-x-8 md:gap-y-14">
    {projects.map((project) => <ProjectCard project={project} />)}
  </div>
</section>
```

- [ ] **Step 4: Replace the body of `src/pages/index.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import ProjectGrid from '../components/ProjectGrid.astro';
---

<BaseLayout>
  <div class="mx-auto max-w-5xl px-6 py-14 sm:px-10 sm:py-20">
    <main>
      <ProjectGrid />
    </main>
  </div>
</BaseLayout>
```

- [ ] **Step 5: Verify the build gate**

Run: `npm run build`
Expected: exits 0.

Run: `npx astro check`
Expected: `0 errors`.

- [ ] **Step 6: Verify rendering**

Run: `npm run dev`, open `http://localhost:4321`.

Expected, checked one by one:
1. Three cards, two per row at desktop width.
2. Order is France TV — Kepler, then Milleis Banque, then AP-HP — EMA. (Kepler is
   `featured`; the others fall in year order.)
3. Every card shows a warm tile with its title in serif — no images exist yet, so all three
   use the fallback.
4. France TV and Milleis titles are links with a `↗`; AP-HP's title is plain text with no
   arrow, because it has no `url`.
5. Tab through the page: both links show a visible focus underline.

Stop the dev server when done.

- [ ] **Step 7: Verify zero JavaScript shipped**

Run: `grep -rc '<script' dist/index.html`
Expected: `0`.

- [ ] **Step 8: Commit**

```bash
git add src/components src/pages
git commit -m "feat: render project grid with cover fallback"
```

---

### Task 5: Hero, contact, and full page composition

Adds the identity and contact blocks, producing the complete page.

**Files:**
- Create: `src/components/Hero.astro`
- Create: `src/components/ContactBlock.astro`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `site` from `site.config.ts` (Task 1); `ProjectGrid` (Task 4).
- Produces: `Hero.astro` and `ContactBlock.astro`, both propless.

- [ ] **Step 1: Create `src/components/Hero.astro`**

```astro
---
import { site } from '../../site.config';
---

<header>
  <div class="flex items-baseline justify-between gap-4 border-b border-rule pb-6">
    <p class="text-[15px] font-medium">{site.name}</p>
    {site.available && <p class="text-[13px] text-ink-faint">Available for work</p>}
  </div>

  <h1 class="mt-9 max-w-[20ch] font-serif text-[34px] leading-[1.18] tracking-tight sm:text-[42px]">
    {site.pitch}
  </h1>

  <p class="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-muted">{site.intro}</p>
</header>
```

- [ ] **Step 2: Create `src/components/ContactBlock.astro`**

The CV link renders only when `site.cv` is set. A missing CV produces no link rather than a
dead one.

```astro
---
import { site } from '../../site.config';
---

<footer class="mt-24 border-t border-rule pt-8">
  <h2 class="text-[11px] uppercase tracking-[0.16em] text-ink-faint">Contact</h2>

  <ul class="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[15px]">
    <li>
      <a class="underline-offset-4 hover:underline focus-visible:underline" href={`mailto:${site.email}`}>
        {site.email}
      </a>
    </li>
    <li>
      <a
        class="underline-offset-4 hover:underline focus-visible:underline"
        href={site.linkedin}
        target="_blank"
        rel="noopener noreferrer"
      >
        LinkedIn <span aria-hidden="true">↗</span>
        <span class="sr-only">(opens in a new tab)</span>
      </a>
    </li>
    {
      site.cv && (
        <li>
          <a class="underline-offset-4 hover:underline focus-visible:underline" href={site.cv}>
            Download CV (PDF)
          </a>
        </li>
      )
    }
  </ul>
</footer>
```

- [ ] **Step 3: Replace `src/pages/index.astro`**

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import Hero from '../components/Hero.astro';
import ProjectGrid from '../components/ProjectGrid.astro';
import ContactBlock from '../components/ContactBlock.astro';
---

<BaseLayout>
  <div class="mx-auto max-w-5xl px-6 py-14 sm:px-10 sm:py-20">
    <Hero />
    <main>
      <ProjectGrid />
    </main>
    <ContactBlock />
  </div>
</BaseLayout>
```

- [ ] **Step 4: Verify the build gate**

Run: `npm run build && npx astro check`
Expected: build exits 0, check reports `0 errors`.

- [ ] **Step 5: Verify rendering**

Run: `npm run dev`, open `http://localhost:4321`.

Expected:
1. Name top-left, "Available for work" top-right, hairline rule beneath.
2. Large serif headline, then a muted intro paragraph.
3. The three cards from Task 4.
4. A contact footer with an email link and a LinkedIn link — and **no** CV link, because
   `site.cv` is `null`.
5. No GitHub link anywhere on the page.

Then set `cv: '/cv.pdf'` in `site.config.ts`, reload, and confirm a third "Download CV"
list item appears. Revert it back to `null` before committing.

Stop the dev server when done.

- [ ] **Step 6: Commit**

```bash
git add src/components src/pages
git commit -m "feat: add hero and contact block, compose full page"
```

---

### Task 6: Accessibility pass, README, and deploy

Final verification and the documentation the user needs to run this themselves.

**Files:**
- Create: `README.md`
- Modify: any file needing an accessibility fix found in Step 1

**Interfaces:**
- Consumes: the complete page from Task 5.
- Produces: nothing consumed by later tasks — this is the last one.

- [ ] **Step 1: Verify heading order and landmarks**

Run: `npm run build`, then inspect `dist/index.html`.

Run: `grep -oE '<h[1-6][^>]*>' dist/index.html`
Expected, in this order: one `<h1>` (the hero pitch), then `<h2>` (Selected work), then
three `<h3>` (project titles), then `<h2>` (Contact). There must be exactly one `<h1>` and
no skipped levels.

Run: `grep -c 'rel="noopener noreferrer"' dist/index.html`
Expected: 3 — two project links plus LinkedIn. Every `target="_blank"` must be paired with
it; if the counts of `target="_blank"` and `rel="noopener noreferrer"` differ, fix the
mismatch.

- [ ] **Step 2: Verify no small text uses the decorative token**

Run: `grep -rn 'text-tile-ink' src/`
Expected: exactly one hit, in `src/components/CoverFallback.astro`. `tile-ink` is 2.7:1
against paper and fails WCAG AA for text; it is permitted only on the decorative tile
lettering, which is `aria-hidden` and duplicated by the real heading beneath it. If it
appears anywhere else, replace it with `text-ink-faint`.

- [ ] **Step 3: Verify responsive behaviour**

Run: `npm run dev`, open `http://localhost:4321`.

At 1280px wide: two-column grid.
At 375px wide (device toolbar): single column, no horizontal scrollbar, headline does not
overflow its container.

Stop the dev server when done.

- [ ] **Step 4: Create `README.md`**

````markdown
# Portfolio

Single-page static portfolio. Astro 7 + Tailwind 4, no client-side JavaScript.

## Commands

| Command         | Does                                     |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Dev server at http://localhost:4321      |
| `npm run build` | Static build to `dist/`                  |
| `npm run check` | TypeScript + content-schema validation   |
| `npm test`      | Unit tests for the sort comparator       |

Requires Node >= 22.12. TypeScript is pinned to 5.x — `astro check` breaks on TypeScript 7.

## Adding a project

Create one Markdown file in `src/content/projects/`. The filename becomes the id and is
used as the sort tiebreak.

```markdown
---
title: Project name
client: Client name          # optional
year: "2024"                 # or a range: "2023–24"
role: Your role
summary: One sentence, 160 characters maximum.
stack: [React Native, TypeScript]
url: https://example.com     # optional — omit and the card renders unlinked
featured: false              # optional — true pins it to the top
draft: false                 # optional — true hides it
---
```

Fields are validated at build time. A malformed file fails `npm run build` and names itself
in the error, so a broken card can never reach production.

Ordering: featured first, then year descending, then filename.

## Adding a cover image

1. Drop a JPEG in `src/assets/covers/`, ideally 1200px wide or more.
2. Reference it from the project's frontmatter:

```yaml
cover: ../../assets/covers/my-project.jpg
coverAlt: Optional. Defaults to "<title> — site cover".
```

Astro resizes and optimises it at build time. A project with no `cover` renders a
typographic tile instead, so the grid never shows a broken image.

## Editing identity and contact details

Everything personal lives in `site.config.ts`: name, role, pitch, intro, availability,
email, LinkedIn, CV path, canonical URL.

Set `cv` to `null` to hide the CV link entirely, or to `'/cv.pdf'` after placing the file in
`public/`.

Set `url` to the real domain before deploying — it drives the canonical and Open Graph tags.

## Deploying

Vercel auto-detects Astro; no configuration file is needed.

```bash
npx vercel --prod
```

Or connect the repository at vercel.com and let it build on push.
````

- [ ] **Step 5: Final full verification**

Run: `npm run check && npm test && npm run build`
Expected: check reports `0 errors`; 7 tests pass; build exits 0.

Do not proceed to commit unless all three succeed. If any fail, fix and re-run.

- [ ] **Step 6: Commit**

```bash
git add README.md src
git commit -m "docs: add README and complete accessibility pass"
```

---

## Handoff to the user

After Task 6, these placeholders remain for the user to replace. They are intentionally not
guessed:

- `site.config.ts` → `pitch`, `intro`, `linkedin`, `url`
- `astro.config.mjs` → `site`
- The three example projects in `src/content/projects/`
- Cover images in `src/assets/covers/`
- `public/cv.pdf`, plus setting `site.cv`
- `public/favicon.svg` if the initial should not be "R"
