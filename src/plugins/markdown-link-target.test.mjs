import assert from 'node:assert/strict';
import test from 'node:test';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { markdownLinkTarget } from './markdown-link-target.mjs';

const processor = await createSatteriMarkdownProcessor({ mdastPlugins: [markdownLinkTarget] });
const render = async (source) => (await processor.render(source)).code;

test('options open inline and reference links in a new tab', async () => {
	const html = await render(
		`前 [外部](https://example.com){target="_blank"} 後 [参照][ref]{ target = '_blank' } [内部](/posts/){target=_blank}\n\n[ref]: /projects/`,
	);
	const attributes = 'target="_blank" rel="noopener noreferrer"';
	assert.ok(html.includes(`前 <a href="https://example.com" ${attributes}>外部</a> 後`), html);
	assert.ok(html.includes(`<a href="/projects/" ${attributes}>参照</a>`), html);
	assert.ok(html.includes(`<a href="/posts/" ${attributes}>内部</a>`), html);
	assert.ok(!html.includes('{target=') && !html.includes('{ target'), html);
});

test('ordinary links, escaped braces, invalid options and code keep rendering normally', async () => {
	const link = '[link](/posts/)';
	const html = await render(
		`${link} ${link} {target=_blank} ${link}\\{target=_blank} ${link}{target=_self} \`${link}{target=_blank}\``,
	);
	assert.ok(html.includes('<a href="/posts/">link</a> {target=_blank}'), html);
	assert.ok(html.includes('<a href="/posts/">link</a>{target=_blank}'), html);
	assert.ok(html.includes('<a href="/posts/">link</a>{target=_self}'), html);
	assert.ok(html.includes(`<code>${link}{target=_blank}</code>`), html);
	assert.ok(!html.includes(' target='), html);
});
