import type { APIContext } from 'astro';
import config from 'virtual:astro-blog-theme/config';
import { url } from '../lib/posts';
import { postLink } from '../lib/markdown';
import { getPosts } from '../lib/posts';

/** The site's index for agents, after https://llmstxt.org. */
export async function GET({ site }: APIContext) {
	const posts = await getPosts();
	const t = config.strings;
	const sections = config.kindNames.map((kind) => {
		const ofKind = posts.filter((post) => post.data.kind === kind);
		return ofKind.length === 0
			? ''
			: `## ${config.kinds[kind].plural}\n\n${ofKind.map((post) => postLink(post, site!)).join('\n')}`;
	}).filter(Boolean);
	const text = [
		`# ${config.title}`,
		`> ${config.description}`,
		[
			t.markdownNote,
			`${t.allInOne} ${new URL(url('/llms-full.txt'), site)}`,
		].join('\n'),
		...sections,
	].join('\n\n');
	return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
