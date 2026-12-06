const NEW_TAB = /^\{[ \t]*target[ \t]*=[ \t]*(?:"_blank"|'_blank'|_blank)[ \t]*\}/;

/**
 * @param {Readonly<import('mdast').Link | import('mdast').LinkReference>} node
 * @param {import('satteri').MdastVisitorContext} ctx
 */
function applyLinkTarget(node, ctx) {
	const parent = ctx.parent(node);
	const index = ctx.indexOf(node);
	if (!parent || index === undefined) return;

	const next = parent.children[index + 1];
	const start = node.position?.end.offset;
	if (next?.type !== 'text' || start === undefined || next.position?.start.offset !== start) return;

	// Match the raw source so smart quotes and escaped braces are handled correctly.
	const option = ctx.source.slice(start, next.position.end.offset).match(NEW_TAB);
	if (!option) return;

	ctx.setProperty(node, 'data', {
		...node.data,
		hProperties: { ...node.data?.hProperties, target: '_blank', rel: ['noopener', 'noreferrer'] },
	});
	ctx.setProperty(next, 'value', next.value.slice(option[0].length));
}

/** @type {import('satteri').MdastPluginDefinition} */
export const markdownLinkTarget = {
	name: 'markdown-link-target',
	options: { position: true },
	link: applyLinkTarget,
	linkReference: applyLinkTarget,
};
