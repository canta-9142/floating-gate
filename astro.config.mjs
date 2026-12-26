// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { markdownAlerts } from './src/plugins/markdown-alerts.mjs';
import { markdownImageCaptions } from './src/plugins/markdown-image-captions.mjs';
import { markdownImageSizes } from './src/plugins/markdown-image-sizes.mjs';
import { markdownLinkTarget } from './src/plugins/markdown-link-target.mjs';

// https://docs.astro.build/en/reference/configuration-reference/#site
export default defineConfig({
	site: 'https://floating-gate.com',
	trailingSlash: 'always',
	markdown: {
		processor: satteri({
			mdastPlugins: [markdownLinkTarget],
			hastPlugins: [markdownAlerts, markdownImageSizes, markdownImageCaptions],
		}),
	},
	vite: {
		plugins: [tailwindcss()],
	},
});
