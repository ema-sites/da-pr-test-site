/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-intro.
 * Source: header.section.secondary-section > .container > .grid-layout
 * Output: one row, two columns -> [text column (H1, subheading, buttons), image column].
 * Buttons follow scripts.js decorateButtons: <strong><a> = primary, <em><a> = secondary,
 * each link alone in its own paragraph. Hrefs are read raw (getAttribute) so the
 * in-page anchor "#articles" is preserved exactly.
 */
export default function parse(element, { document }) {
  const columns = [...element.children];
  const textSrc = columns.find((c) => c.querySelector('h1, h2, h3, h4, h5, h6')) || columns[0];
  const imageSrc = columns.find((c) => c !== textSrc && c.querySelector('img, picture'));

  // Text column
  const textCell = [];
  const heading = textSrc ? textSrc.querySelector('h1, h2, h3, h4, h5, h6') : null;
  if (heading) textCell.push(heading);

  const subheading = textSrc ? textSrc.querySelector(':scope > p') : null;
  if (subheading) textCell.push(subheading);

  const links = textSrc ? [...textSrc.querySelectorAll('.button-group a')] : [];
  links.forEach((link) => {
    const href = link.getAttribute('href') || '';
    const a = document.createElement('a');
    a.setAttribute('href', href);
    a.textContent = link.textContent.trim();
    const isSecondary = link.classList.contains('secondary-button');
    const wrapper = document.createElement(isSecondary ? 'em' : 'strong');
    wrapper.append(a);
    const p = document.createElement('p');
    p.append(wrapper);
    textCell.push(p);
  });

  // Image column
  const imageCell = [];
  if (imageSrc) {
    const img = imageSrc.querySelector('picture') || imageSrc.querySelector('img');
    if (img) imageCell.push(img);
  }

  const cells = [[textCell, imageCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-intro', cells });
  element.replaceWith(block);
}
