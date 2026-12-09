import { fileURLToPath } from 'node:url';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';
import { fontProviders } from 'astro/config';
import expressiveCode from 'astro-expressive-code';
import * as pagefind from 'pagefind';
import { type BlogConfig, resolve } from './config.ts';
import citations from './lib/citation-plugin.ts';
import drawio from './lib/drawio-plugin.ts';
import mermaid from './lib/mermaid-plugin.ts';

export { defineBlogConfig } from './config.ts';
export type { BlogConfig, Colour, KindConfig, LinkConfig } from './config.ts';

const VIRTUAL = 'virtual:astro-blog-theme/config';
const VIRTUAL_MD = 'virtual:astro-blog-theme/markdown';
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Every page of the blog, as [route, file of this package]. */
const ROUTES: [string, string][] = [
	['/', './pages/index.astro'],
	['/404', './pages/404.astro'],
	['/search', './pages/search.astro'],
	['/[kind]', './pages/[kind].astro'],
	['/posts', './pages/posts/index.astro'],
	['/posts/[...slug]', './pages/posts/[...slug].astro'],
	['/posts/[...slug].md', './pages/posts/[...slug].md.ts'],
	['/tags', './pages/tags/index.astro'],
	['/tags/[tag]', './pages/tags/[tag].astro'],
	['/authors/[author]', './pages/authors/[author].astro'],
	['/series/[series]', './pages/series/[series].astro'],
	['/rss.xml', './pages/rss.xml.ts'],
	['/llms.txt', './pages/llms.txt.ts'],
	['/llms-full.txt', './pages/llms-full.txt.ts'],
	['/robots.txt', './pages/robots.txt.ts'],
];

const CODE_THEMES = {
	default: ['github-light', 'dark-plus'],
	catppuccin: ['catppuccin-latte', 'catppuccin-mocha'],
};

/**
 * The blog: its pages, its Markdown (diagrams, draw.io figures, citations), its code blocks,
 * its fonts and its search index. A site gives its name, language, kinds of post and links.
 */
export default function blogTheme(options: BlogConfig): AstroIntegration {
	const config = resolve(options);
	// Functions do not travel as JSON: the module rebuilds the strings from the theme's own.
	const { strings: _, ...data } = config;
	const module = [
		`import { STRINGS } from ${JSON.stringify(here('./i18n.ts'))};`,
		`const config = ${JSON.stringify(data)};`,
		`export default { ...config, strings: { ...STRINGS[config.lang], ...${JSON.stringify(options.strings ?? {})} } };`,
	].join('\n');

	return {
		name: 'astro-blog-theme',
		hooks: {
			'astro:config:setup': ({ config: astroConfig, updateConfig, injectRoute }) => {
				const components = options.markdownComponents
					? `export { default } from ${JSON.stringify(fileURLToPath(new URL(options.markdownComponents, astroConfig.root)))};`
					: 'export default {};';
				for (const [pattern, file] of ROUTES) injectRoute({ pattern, entrypoint: here(file) });
				updateConfig({
					trailingSlash: 'ignore',
					markdown: { processor: satteri({ mdastPlugins: [mermaid, drawio, citations] }) },
					vite: {
						plugins: [
							{
								name: 'astro-blog-theme-config',
								resolveId: (id) => (id === VIRTUAL || id === VIRTUAL_MD ? '\0' + id : undefined),
								load: (id) => (id === '\0' + VIRTUAL ? module : id === '\0' + VIRTUAL_MD ? components : undefined),
							},
						],
						// Mermaid is the one large chunk, and only pages with a diagram load it.
						build: { chunkSizeWarningLimit: 1500 },
					},
					integrations: [
						// Before mdx, so MDX posts get the same code blocks.
						expressiveCode({
							themes: CODE_THEMES[config.palette],
							themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
							useDarkModeMediaQuery: false,
							shiki: { langAlias: { st: 'smalltalk', ston: 'smalltalk' } },
							styleOverrides: { borderRadius: '8px', codeFontSize: '0.875rem' },
						}),
						mdx(),
						sitemap(),
					],
					fonts: [
						{
							provider: fontProviders.local(),
							name: 'Atkinson',
							cssVariable: '--font-atkinson',
							fallbacks: ['sans-serif'],
							options: {
								variants: [
									{ src: [here('./assets/fonts/atkinson-regular.woff')], weight: 400, style: 'normal', display: 'swap' },
									{ src: [here('./assets/fonts/atkinson-bold.woff')], weight: 700, style: 'normal', display: 'swap' },
								],
							},
						},
					],
				});
			},
			'astro:config:done': ({ injectTypes }) => {
				injectTypes({
					filename: 'config.d.ts',
					content: [
						`declare module '${VIRTUAL}' {\n\tconst config: import('@gabriel-darbord/astro-blog-theme/config').ResolvedConfig;\n\texport default config;\n}`,
						`declare module '${VIRTUAL_MD}' {\n\tconst components: import('@gabriel-darbord/astro-blog-theme/config').MarkdownComponents;\n\texport default components;\n}`,
					].join('\n') + '\n',
				});
			},
			'astro:build:done': async ({ dir, logger }) => {
				// The search index, from the built pages: Pagefind reads what data-pagefind-* marks.
				const { index } = await pagefind.createIndex({});
				if (!index) throw new Error('Pagefind could not start');
				const { page_count } = await index.addDirectory({ path: fileURLToPath(dir) });
				await index.writeFiles({ outputPath: fileURLToPath(new URL('pagefind/', dir)) });
				await pagefind.close();
				logger.info(`search index: ${page_count} pages`);
			},
		},
	};
}
