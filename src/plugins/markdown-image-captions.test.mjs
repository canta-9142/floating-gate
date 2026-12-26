import assert from 'node:assert/strict';
import test from 'node:test';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { markdownImageCaptions } from './markdown-image-captions.mjs';
import { markdownImageSizes } from './markdown-image-sizes.mjs';

const processor = await createSatteriMarkdownProcessor({
	hastPlugins: [markdownImageSizes, markdownImageCaptions],
});
const render = async (source) => (await processor.render(source)).code;

test('standalone images retain Astro optimization, dimensions and alignment', async () => {
	const html = await render('![展示の様子](./photo.png){width=300px align=center}');
	assert.match(html, /<figure><img __ASTRO_IMAGE_/);
	assert.ok(html.includes('width:300px;height:auto;display:block;margin-left:auto;margin-right:auto;'));
	assert.ok(html.includes('<figcaption>展示の様子</figcaption></figure>'));
});

test('title takes precedence as plain text and leaves the alt intact', async () => {
	const html = await render('![説明](https://example.com/photo.png "<b>展示</b>")');
	assert.ok(html.includes('alt="説明"'));
	assert.ok(html.includes('<figcaption>&lt;b&gt;展示&lt;/b&gt;</figcaption>'));
});

test('the caption sits outside an image link', async () => {
	const html = await render('[![展示](./photo.png){align=center}](https://example.com)');
	assert.ok(html.includes('</a><figcaption>展示</figcaption></figure>'));
});

test('decorative images and paragraphs with other content remain paragraphs', async () => {
	for (const source of [
		'![](./photo.png)',
		'本文 ![説明](./photo.png)',
		'![説明](./photo.png){align=invalid}',
		'![左](./left.png) ![右](./right.png)',
	]) {
		const html = await render(source);
		assert.ok(html.startsWith('<p>'), html);
		assert.ok(!html.includes('<figure>'), html);
	}
});
