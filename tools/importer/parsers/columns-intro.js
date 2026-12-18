/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-intro (EDS Columns convention: one row, one cell per visual column).
 * Sources:
 *   blog: header.section.secondary-section > .container > .grid-layout
 *   faq:  #main-content > .secondary-section > .container > .grid-layout.tablet-1-column
 *         (intro band, and the "Let's connect" band whose second column holds contact items)
 * Output: one row, two cells -> [text column, second column].
 *   Text column: every element in source order (heading, subheading, paragraphs), with
 *   .button-group links as buttons following scripts.js decorateButtons:
 *   <strong><a> = primary, <em><a> = secondary, each link alone in its own paragraph.
 *   Second column: the image when the column is an image; otherwise its text content
 *   (e.g. contact items: label heading + link/paragraph), with bare links wrapped in <p>.
 * Hrefs are read raw (getAttribute) so in-page anchors such as "#articles" stay exact.
 */
function buttonParagraphs(group, document) {
  return [...group.querySelectorAll('a')].map((link) => {
    const a = document.createElement('a');
    a.setAttribute('href', link.getAttribute('href') || '');
    a.textContent = link.textContent.trim();
    const wrapper = document.createElement(link.classList.contains('secondary-button') ? 'em' : 'strong');
    wrapper.append(a);
    const p = document.createElement('p');
    p.append(wrapper);
    return p;
  });
}

function textContentOf(col, document) {
  const out = [];
  const walk = (node) => {
    [...node.children].forEach((child) => {
      if (child.classList.contains('button-group')) {
        out.push(...buttonParagraphs(child, document));
      } else if (/^(H[1-6]|P|UL|OL|BLOCKQUOTE|TABLE)$/.test(child.tagName)) {
        out.push(child);
      } else if (child.tagName === 'A') {
        const p = document.createElement('p');
        p.append(child);
        out.push(p);
      } else if (child.tagName === 'PICTURE' || child.tagName === 'IMG') {
        out.push(child);
      } else {
        walk(child);
      }
    });
  };
  walk(col);
  return out;
}

export default function parse(element, { document }) {
  // The element may be the grid itself or its whole section (catalog page selectors).
  const grid = element.matches('.grid-layout')
    ? element
    : element.querySelector('.grid-layout') || element;
  const columns = [...grid.children];
  const textSrc = columns.find((c) => c.querySelector('h1, h2, h3, h4, h5, h6')) || columns[0];
  const otherSrc = columns.find((c) => c !== textSrc);

  // Cell 1: text column
  const textCell = textSrc ? textContentOf(textSrc, document) : [];

  // Cell 2: image column, or a second text column
  const secondCell = [];
  if (otherSrc) {
    const hasText = otherSrc.textContent.trim() !== '';
    const img = otherSrc.querySelector('picture') || otherSrc.querySelector('img');
    if (!hasText && img) secondCell.push(img);
    else secondCell.push(...textContentOf(otherSrc, document));
  }

  const cells = [[textCell, secondCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-intro', cells });
  element.replaceWith(block);
}
