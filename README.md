# Portfolio

Single-page static portfolio. Astro 7 + Tailwind 4, no client-side JavaScript.

## Commands

| Command         | Does                                     |
| --------------- | ----------------------------------------- |
| `npm run dev`   | Dev server at http://localhost:4321      |
| `npm run build` | Static build to `dist/`                  |
| `npm run check` | TypeScript + content-schema validation   |
| `npm test`      | Unit tests for the sort comparator       |

Requires Node >= 22.12. TypeScript is pinned to 5.x — `astro check` breaks on TypeScript 7.

## Adding a project

Create one Markdown file in `src/content/projects/`. The filename becomes the id and is
used as the sort tiebreak.

````markdown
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
````

Fields are validated at build time. A malformed file fails `npm run build` and names itself
in the error, so a broken card can never reach production.

Ordering: featured first, then year descending, then filename ascending.

## Adding a cover image

1. Drop a JPEG in `src/assets/covers/`, ideally 1200px wide or more.
2. Reference it from the project's frontmatter:

```yaml
cover: ../../assets/covers/my-project.jpg
coverAlt: A short description of the image   # optional; defaults to "<title> — site cover"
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
