import { getEntries } from 'astro:content';
import config from 'virtual:astro-blog-theme/config';
import components from 'virtual:astro-blog-theme/markdown';
import { citeMarkdown } from './citations';
import { markdownUrl, postUrl, type Post } from './posts';

const day = (date: Date) => date.toISOString().slice(0, 10);

/** The site's MDX components in a post's source, replaced by the Markdown it gives for them. */
function componentsToMarkdown(body: string): string {
	const names = Object.keys(components);
	if (names.length === 0) return body;
	const props = (attributes: string) =>
		Object.fromEntries([...attributes.matchAll(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map(([, key, double, single]) => [key, double ?? single]));
	const tag = new RegExp(`<(${names.join('|')})\\b([^>]*?)(?:/>|>([\\s\\S]*?)</\\1>)`, 'g');
	return body.replace(tag, (_, name: string, attributes: string, children?: string) =>
		components[name](props(attributes), (children ?? '').trim()),
	);
}

/**
 * A post as Markdown for agents: its title, what it is, then its source.
 * MDX imports are dropped, since they mean nothing outside the site; citations are numbered
 * and the references they name are listed at the end, as on the page.
 */
export async function postMarkdown(post: Post, site: URL): Promise<string> {
	const { title, description, date, updated, kind, tags } = post.data;
	const authors = (await getEntries(post.data.authors)).map((author) => author.data.name);
	const t = config.strings;
	const facts = [
		t.publishedBy(config.kinds[kind].label, authors.join(', ')),
		`${t.published} ${day(date)}`,
		updated && `${t.updatedLower} ${day(updated)}`,
		tags.length > 0 && `tags: ${tags.join(', ')}`,
	].filter(Boolean);
	const source = componentsToMarkdown((post.body ?? '').replace(/^import\s.+$\n?/gm, '').trim());
	const body = citeMarkdown(source, post.filePath ?? post.id);
	return [
		`# ${title}`,
		`> ${description}`,
		`${facts.join(' · ')}\n${t.webPage} ${new URL(postUrl(post), site)}`,
		body,
	].join('\n\n') + '\n';
}

/** The line a list of posts gives each post for agents, in llms.txt form. */
export const postLink = (post: Post, site: URL) =>
	`- [${post.data.title}](${new URL(markdownUrl(post), site)}): ${post.data.description}`;
