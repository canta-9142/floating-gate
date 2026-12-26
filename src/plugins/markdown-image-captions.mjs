// Size and alignment attributes leave an empty text node after the image.
function soleElement(parent) {
	const children = parent.children.filter((child) => child.type !== 'text' || child.value.trim());
	if (children.length === 1 && children[0].type === 'element') return children[0];
}

/** @type {import('satteri').HastPluginDefinition} */
export const markdownImageCaptions = {
	name: 'markdown-image-captions',
	element: {
		filter: ['p'],
		visit(node) {
			const content = soleElement(node);
			const image = content?.tagName === 'a' ? soleElement(content) : content;
			if (image?.tagName !== 'img') return;

			const { title, alt } = image.properties;
			const caption = title?.trim() || alt?.trim();
			if (!caption) return;

			return {
				...node,
				tagName: 'figure',
				children: [
					content,
					{
						type: 'element',
						tagName: 'figcaption',
						properties: {},
						children: [{ type: 'text', value: caption }],
					},
				],
			};
		},
	},
};
