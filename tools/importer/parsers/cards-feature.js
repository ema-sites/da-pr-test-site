/* eslint-disable */
/* global WebImporter */
/**
 * cards-gallery: one row per tile. Cell 1: image; optional cell 2: caption
 * (heading + text). The instance root may be the grid itself or a section
 * wrapping it (section > .container > .grid-layout).
 */
export default function parse(element, { document, params }) {
  const grid = element.matches('.grid-layout')
    ? element
    : (element.querySelector('.grid-layout') || element);
  let tiles = [...grid.children].filter((tile) => tile.querySelector('img') || tile.matches('img'));
  // fallback: a lone wrapper child (e.g. .container) holding the real tiles
  while (tiles.length === 1 && tiles[0].children.length > 1 && tiles[0].querySelectorAll('img').length > 1) {
    tiles = [...tiles[0].children].filter((tile) => tile.querySelector('img') || tile.matches('img'));
  }

  const rows = tiles.map((tile) => {
    const img = tile.matches('img') ? tile : tile.querySelector('img');
    const image = document.createElement('img');
    image.src = img.src || img.getAttribute('src');
    image.alt = img.getAttribute('alt') || '';

    const caption = [];
    if (!tile.matches('img')) {
      tile.querySelectorAll('h1, h2, h3, h4, h5, h6, p, figcaption').forEach((el) => {
        if (!el.textContent.trim()) return;
        const tagName = el.matches('figcaption') ? 'p' : el.tagName.toLowerCase();
        const node = document.createElement(tagName);
        node.innerHTML = el.innerHTML;
        caption.push(node);
      });
    }

    // keep a tile link when the tile is wrapped in one
    const link = tile.closest('a') || tile.querySelector('a');
    let imageCell = image;
    if (link && link.getAttribute('href') && !caption.some((c) => c.querySelector && c.querySelector('a'))) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href') || link.href;
      a.append(image);
      imageCell = a;
    }
    return { imageCell, caption };
  });

  const hasCaption = rows.some((r) => r.caption.length);
  const cells = rows.map((r) => (hasCaption ? [r.imageCell, r.caption.length ? r.caption : ''] : [r.imageCell]));

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-feature', cells });
  element.replaceWith(block);
}
