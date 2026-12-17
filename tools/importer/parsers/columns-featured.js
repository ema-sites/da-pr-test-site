/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-featured.
 * Source: section.section (white) > .container > .grid-layout
 * Output: one row, two columns -> [image column, text column].
 * Text column: "Tag<br>Date" paragraph above the H2, H2, lead paragraph,
 * and a primary button (<p><strong><a></a></strong></p>) per scripts.js decorateButtons.
 */
export default function parse(element, { document }) {
  const columns = [...element.children];
  const textSrc = columns.find((c) => c.querySelector('h1, h2, h3, h4, h5, h6'));
  const imageSrc = columns.find((c) => c !== textSrc && c.querySelector('img, picture'));

  // Image column
  const imageCell = [];
  if (imageSrc) {
    const img = imageSrc.querySelector('picture') || imageSrc.querySelector('img');
    if (img) imageCell.push(img);
  }

  // Text column
  const textCell = [];
  if (textSrc) {
    const tag = textSrc.querySelector('.tag');
    const date = textSrc.querySelector('.paragraph-sm');
    if (tag || date) {
      const meta = document.createElement('p');
      if (tag) meta.append(tag.textContent.trim());
      if (tag && date) meta.append(document.createElement('br'));
      if (date) meta.append(date.textContent.trim());
      textCell.push(meta);
    }

    const heading = textSrc.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) textCell.push(heading);

    textSrc.querySelectorAll(':scope > p').forEach((p) => textCell.push(p));

    textSrc.querySelectorAll('.button-group a').forEach((link) => {
      const a = document.createElement('a');
      a.setAttribute('href', link.getAttribute('href') || '');
      a.textContent = link.textContent.trim();
      const wrapper = document.createElement(link.classList.contains('secondary-button') ? 'em' : 'strong');
      wrapper.append(a);
      const p = document.createElement('p');
      p.append(wrapper);
      textCell.push(p);
    });
  }

  const cells = [[imageCell, textCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-featured', cells });
  element.replaceWith(block);
}
