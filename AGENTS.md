# Agent guidance

Read `README.md` first.

- The theme is an Astro integration (`index.ts`): it injects every page of `pages/` and adds Markdown, code, fonts and search. A site's options reach components through the virtual module `virtual:astro-blog-theme/config` (see `config.ts`).
- Every word of the interface comes from `i18n.ts`; a new word goes into every language there.
- Every link inside the site goes through `url()` of `lib/posts.ts`, so a site served under a base path works.
- Colours come from `styles/palettes.css`: a new palette defines every variable the others define.
- Astro's compiler drops the space between text and an element on the next line: keep `text <a>link</a>` on one line, or write `{' '}`.
- Check a change on a site that uses the theme: `npm install` there picks it up (`install-links`), then `npm run check` and `npm run build`.
