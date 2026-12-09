import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import config from 'virtual:astro-blog-theme/config';
import { getPosts, postUrl } from '../lib/posts';

export async function GET(context: APIContext) {
	const posts = await getPosts();
	return rss({
		title: config.title,
		description: config.description,
		site: context.site!,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.date,
			link: postUrl(post),
			categories: [config.kinds[post.data.kind].label, ...post.data.tags],
		})),
	});
}
