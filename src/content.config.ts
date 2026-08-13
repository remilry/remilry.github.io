import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      client: z.string().min(1).optional(),
      year: z
        .string()
        .regex(
          /^\d{4}([–-]\d{2,4})?$/,
          'year must look like "2024" or "2023–24"',
        ),
      role: z.string().min(1),
      /** Internal sort key only — never rendered. Month precision is enough. */
      startDate: z.coerce.date(),
      summary: z.string().min(1).max(160),
      /** What I did on the project, as opposed to what the product is. */
      contribution: z.string().min(1).max(180).optional(),
      stack: z.array(z.string().min(1)).min(1),
      url: z.url({ protocol: /^https?$/ }).optional(),
      /** Secondary link, for a project that has both a store listing and a site. */
      website: z.url({ protocol: /^https?$/ }).optional(),
      cover: image().optional(),
      coverAlt: z.string().min(1).optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      /** French translations. Any field left out falls back to English. */
      fr: z
        .object({
          role: z.string().min(1).optional(),
          summary: z.string().min(1).max(160).optional(),
          contribution: z.string().min(1).max(180).optional(),
          coverAlt: z.string().min(1).optional(),
        })
        .optional(),
    }),
});

export const collections = { projects };
