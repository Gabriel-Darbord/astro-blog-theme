# astro-blog-theme

The [Astro](https://astro.build) theme I use to make simple blogs: a site gives its settings and its posts, the theme does the rest.

What a site gets from it:

- Pages: home, one list per kind of post, all posts, tags, authors, series, search ([Pagefind](https://pagefind.app)), 404.
- Posts in Markdown or MDX: code blocks (Expressive Code), Mermaid diagrams, draw.io figures that follow the theme, citations from a BibTeX file in IEEE style.
- A table of contents built from the post, previous and next in a series, reading time.
- RSS, sitemap, and for agents: every post as Markdown at its path plus `.md`, `/llms.txt`, `/llms-full.txt`.
- Two palettes, each in light and dark: `default` (a light page, and VS Code's Dark Modern by night) and `catppuccin` (Latte and Mocha). The reader picks light, dark or auto.
- English or French, and any word of the interface replaced through `strings`.
- A base path, for a site served under a sub-path, as GitLab Pages does.

## Use

The theme is not on the npm registry: a site depends on a tag of this repository. npm 12 fetches a git dependency only when the site allows it, in its `.npmrc`:

```ini
allow-git=root
```

```sh
npm install astro git+https://github.com/Gabriel-Darbord/astro-blog-theme.git#v0.2.0
```

Over `https`, a CI runner without SSH keys installs it too.

To move to another tag, npm 12 needs it in three places: change the tag in `package.json` and in the root entry of `package-lock.json`, delete the lock's `node_modules/@gabriel-darbord/astro-blog-theme` entry, then `npm install`.

`blog.config.ts`:

```ts
import { defineBlogConfig } from '@gabriel-darbord/astro-blog-theme';

export default defineBlogConfig({
	title: 'My blog',
	description: 'What this blog is about, in one sentence.',
	lang: 'en',
	palette: 'catppuccin',
	colours: { light: { accent: '#4438b7' }, dark: { accent: '#a9a3e6' } }, // optional: over the palette's
	kinds: {
		guide: { label: 'Guide', plural: 'Guides', path: 'guides', intro: 'How to do something.', colour: 'green' },
		news: { label: 'News', plural: 'News', path: 'news', intro: 'Announcements.', colour: 'peach' },
	},
	logo: { src: '/logo.svg' },            // in public/; `dark`: a night variant; `replacesTitle`, `hidesTitleOnPhones`
	links: [{ label: 'GitHub', href: 'https://github.com/me', icon: 'github' }],
	repository: { url: 'https://github.com/me/blog', editPath: '/edit/main/', host: 'GitHub' },
});
```

`astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';
import blog from '@gabriel-darbord/astro-blog-theme';
import config from './blog.config.ts';

export default defineConfig({ site: 'https://example.org', integrations: [blog(config)] });
```

`src/content.config.ts`:

```ts
import { blogCollections } from '@gabriel-darbord/astro-blog-theme/content';
import config from '../blog.config.ts';

export const collections = blogCollections(config);
```

Then the content: `src/content/posts/*.md(x)`, `src/content/authors.yaml`, `src/content/series.yaml` (may be empty), and optionally `src/content/references.bib`. A favicon goes in `public/favicon.svg`.

`npm run build` (`astro build`) also builds the search index.

## A post

```yaml
---
title: One line
description: One or two sentences, shown in lists and by search engines.
date: 2026-12-09
kind: guide           # a key of `kinds`
tags: [astro, blog]   # lowercase words joined by hyphens
authors: [me]         # keys of authors.yaml
series: my-series     # optional, with `part`
part: 1
wide: true            # optional: no table of contents, the post takes its room
draft: true           # optional: shown by the dev server only
---
```

A post's own components (an MDX post importing them) can use the palette's named colours: `var(--c-blue)`, `--c-green`, `--c-mauve`, `--c-peach`, `--c-red`, `--c-yellow`, `--c-teal`, `--c-pink`, and `--bg`, `--surface`, `--text`, `--muted`, `--border`, `--accent`, `--on-colour` (text on a named colour). `colours` changes any of them for one site, by day and by night, and may add new ones.

The copy of a post that agents read (`.md`, `llms-full.txt`) is its source, so an MDX component shows there as its tag. `markdownComponents` names a module of the site whose default export gives each component's Markdown:

```ts
// blog.config.ts: markdownComponents: './src/markdown.ts'
import type { MarkdownComponents } from '@gabriel-darbord/astro-blog-theme/config';

export default {
	Term: ({ id }, text) => `[${text}](/glossary/#${id})`,
} satisfies MarkdownComponents;
```
