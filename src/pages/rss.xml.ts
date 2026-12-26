import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import { defaultTreeAdapter, parseFragment, serialize, type DefaultTreeAdapterTypes } from 'parse5';
import { SITE } from '../config';
import { titleToPlainText } from '../utils/title';
import { getPublishedPosts } from '../utils/content';

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function resolveContentUrls(parent: DefaultTreeAdapterTypes.ParentNode, postUrl: URL) {
	for (const child of parent.childNodes) {
		if (!defaultTreeAdapter.isElementNode(child)) continue;

		const url = child.attrs.find(({ name }) =>
			(child.tagName === 'a' && name === 'href') || (child.tagName === 'img' && name === 'src'),
		);
		if (url) {
			url.value = URL.parse(url.value, postUrl)?.href ?? url.value;
			if (child.tagName === 'img') {
				// Use the resolved src as the feed image's single source.
				child.attrs = child.attrs.filter(({ name }) => name !== 'srcset' && name !== 'sizes');
			}
		}
		resolveContentUrls(child, postUrl);
	}
}

export const GET: APIRoute = async ({ site }) => {
	const base = site ?? new URL('https://floating-gate.com');
	const posts = await getPublishedPosts();
	const container = await AstroContainer.create({ astroConfig: { site: base.href } });
	const items = await Promise.all(
		posts.map(async (post) => {
			const url = new URL(`/posts/${post.id}/`, base);
			const { description } = post.data;
			const { Content } = await render(post);
			const html = await container.renderToString(Content, { request: new Request(url) });
			const body = parseFragment(html);
			resolveContentUrls(body, url);

			return `<item>
        <title>${escapeXml(titleToPlainText(post.data.title))}</title>
        <link>${escapeXml(url.href)}</link>
        <guid isPermaLink="true">${escapeXml(url.href)}</guid>
        <pubDate>${post.data.publishedAt.toUTCString()}</pubDate>
        ${description ? `<description>${escapeXml(description)}</description>` : ''}
        <content:encoded>${escapeXml(serialize(body))}</content:encoded>
      </item>`;
		}),
	);

	const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(SITE.title)}</title>
    <link>${escapeXml(base.href)}</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>ja</language>
    ${items.join('\n')}
  </channel>
</rss>`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
};
