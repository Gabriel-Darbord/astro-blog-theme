import type { APIContext } from 'astro';
import { url } from '../lib/posts';

export function GET({ site }: APIContext) {
	return new Response(
		`User-agent: *\nAllow: /\n\nSitemap: ${new URL(url('/sitemap-index.xml'), site)}\n`,
	);
}
