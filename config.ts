import { type Strings, STRINGS } from './i18n.ts';

/** A named colour of the palette: every palette defines all of them, in light and dark. */
export type Colour = 'blue' | 'green' | 'mauve' | 'peach' | 'red' | 'yellow' | 'teal' | 'pink';

export interface KindConfig {
	/** One post of this kind, as its label shows: "Guide". */
	label: string;
	/** Its list page's title: "Guides". */
	plural: string;
	/** Its list page's path, without slashes: "guides". */
	path: string;
	/** One sentence under the title of its list page. */
	intro: string;
	colour: Colour;
}

export interface LinkConfig {
	label: string;
	href: string;
	/** Shown as an icon in the header; otherwise the link is only in the footer. */
	icon?: 'github' | 'gitlab';
}

export interface LogoConfig {
	/** The logo's path under the site's `public/` folder: "/logo.svg". */
	src: string;
	/** Another logo for the dark theme, if the first one does not read on a dark page. */
	dark?: string;
	/** Show the logo alone, without the title next to it. */
	replacesTitle?: boolean;
	/** On a phone, show the logo alone: for a wide logo, which leaves no room for the title. */
	hidesTitleOnPhones?: boolean;
}

export interface BlogConfig {
	title: string;
	/** One sentence: search engines, the feed and llms.txt show it. */
	description: string;
	/** The home page's line under the title, which may hold inline HTML such as a link. Defaults to the description. */
	tagline?: string;
	lang: 'en' | 'fr';
	/** What a post is. The key is what a post's `kind` names. Order is the menu's order. */
	kinds: Record<string, KindConfig>;
	/** Shown before the title in the header. */
	logo?: LogoConfig;
	/** Links in the header (with an icon) and the footer. */
	links?: LinkConfig[];
	/** Where the site's source is, to link "Edit this post". */
	repository?: {
		url: string;
		/** The path from the repository's URL to a file's editor, before the file's path. */
		editPath: string;
		/** "GitHub", "GitLab". */
		host: string;
	};
	/** The colours. `default` is a light page by day and VS Code's Dark Modern by night; `catppuccin` is Latte by day and Mocha by night. */
	palette?: 'default' | 'catppuccin';
	/**
	 * Colours over the palette's, by day and by night: a variable's name without its dashes and its
	 * value, such as `{ light: { accent: '#4438b7', 'c-blue': '#372e95' }, dark: { … } }`.
	 * A new name adds a variable that a post's own components can use.
	 */
	colours?: { light?: Record<string, string>; dark?: Record<string, string> };
	/**
	 * A module of the site, from its root (such as `./src/markdown.ts`), whose default export gives the Markdown
	 * of the site's MDX components, for the copy of a post that agents read: see `MarkdownComponents`.
	 * A component it does not name stays as written.
	 */
	markdownComponents?: string;
	/** Words of the interface to change, over those of `lang`. */
	strings?: Partial<Strings>;
}

export const defineBlogConfig = (config: BlogConfig) => config;

/**
 * For each MDX component by name, the Markdown that stands for it in the copy of a post agents read:
 * given its attributes (strings only) and the text between its tags.
 */
export type MarkdownComponents = Record<string, (props: Record<string, string>, children: string) => string>;

export type ResolvedConfig = Omit<BlogConfig, 'strings' | 'palette' | 'links' | 'tagline'> & {
	tagline: string;
	palette: NonNullable<BlogConfig['palette']>;
	links: LinkConfig[];
	strings: Strings;
	kindNames: string[];
};

export function resolve(config: BlogConfig): ResolvedConfig {
	const kindNames = Object.keys(config.kinds);
	if (kindNames.length === 0) throw new Error('astro-blog-theme: give at least one kind of post');
	return {
		...config,
		tagline: config.tagline ?? config.description,
		palette: config.palette ?? 'default',
		links: config.links ?? [],
		strings: { ...STRINGS[config.lang], ...config.strings },
		kindNames,
	};
}
