/* eslint-disable */
/* global WebImporter */
/**
 * hero-article: one row, two cells.
 * Cell 1: image. Cell 2: breadcrumb paragraph, heading (source level), byline,
 * date/read-time paragraph, optional lone tag link paragraph.
 */
export default function parse(element, { document, params }) {
  const grid = element.querySelector('.grid-layout') || element;
  const columns = [...grid.children];
  const img = element.querySelector('img');
  const contentCol = columns.find((col) => col.querySelector('h1, h2, h3, h4, h5, h6'))
    || columns[columns.length - 1] || element;

  // image cell
  const imageCell = [];
  if (img) {
    const image = document.createElement('img');
    image.src = img.src || img.getAttribute('src');
    image.alt = img.getAttribute('alt') || '';
    imageCell.push(image);
  }

  const content = [];

  // breadcrumb: links and current-page text joined by separators
  const crumbs = contentCol.querySelector('.breadcrumbs');
  if (crumbs) {
    const p = document.createElement('p');
    const parts = [...crumbs.querySelectorAll('a, span')]
      .filter((el) => el.textContent.trim() && !(el.tagName === 'SPAN' && el.closest('a')));
    parts.forEach((part, i) => {
      if (i > 0) p.append(document.createTextNode(' / '));
      if (part.tagName === 'A') {
        const a = document.createElement('a');
        a.href = part.href || part.getAttribute('href');
        a.textContent = part.textContent.trim();
        p.append(a);
      } else {
        p.append(document.createTextNode(part.textContent.trim()));
      }
    });
    if (p.textContent.trim()) content.push(p);
  }

  // heading, keeping source level
  const heading = contentCol.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = heading.textContent.trim();
    content.push(h);
  }

  // meta lines: each flex row becomes one paragraph (byline, date • read time)
  const metaRows = [...contentCol.querySelectorAll('.flex-horizontal')]
    .filter((row) => !row.closest('.breadcrumbs') && !row.querySelector('a'));
  metaRows.forEach((row) => {
    const text = [...row.querySelectorAll('span')]
      .map((s) => s.textContent.trim())
      .filter(Boolean)
      .join(' ');
    if (text) {
      const p = document.createElement('p');
      p.textContent = text;
      content.push(p);
    }
  });

  // optional tag pill: any link outside breadcrumbs, on its own line
  const tagLinks = [...contentCol.querySelectorAll('a')]
    .filter((a) => !a.closest('.breadcrumbs') && a.textContent.trim());
  tagLinks.forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.href || link.getAttribute('href');
    a.textContent = link.textContent.trim();
    p.append(a);
    content.push(p);
  });

  const cells = [[imageCell, content]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-article', cells });
  element.replaceWith(block);
}
