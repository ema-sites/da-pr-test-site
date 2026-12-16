/* eslint-disable */
/* global WebImporter */
/**
 * hero-split: one row, two cells.
 * Cell 1: heading (tag kept), intro paragraph(s), CTA links
 *   (primary = bold via data-excat-button, secondary-button = italic).
 * Cell 2: every collage image.
 */
export default function parse(element, { document, params }) {
  const heading = element.querySelector('h1, h2, h3, h4, h5, h6');
  const textCol = (heading && heading.parentElement) || element;

  const content = [];
  if (heading) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.innerHTML = heading.innerHTML;
    content.push(h);
  }

  textCol.querySelectorAll('p').forEach((p) => {
    if (p.closest('.button-group') || !p.textContent.trim()) return;
    const para = document.createElement('p');
    para.innerHTML = p.innerHTML;
    content.push(para);
  });

  const links = [...textCol.querySelectorAll('.button-group a, a.button')]
    .filter((a, i, all) => all.indexOf(a) === i && a.textContent.trim());
  links.forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href') || link.href;
    a.textContent = link.textContent.trim();
    if (link.hasAttribute('data-excat-button')) a.setAttribute('data-excat-button', '');
    if (link.classList.contains('secondary-button')) {
      const em = document.createElement('em');
      em.append(a);
      p.append(em);
    } else {
      p.append(a);
    }
    content.push(p);
  });

  const images = [...element.querySelectorAll('img')]
    .filter((img) => !textCol.contains(img) || textCol === element)
    .map((img) => {
      const image = document.createElement('img');
      image.src = img.src || img.getAttribute('src');
      image.alt = img.getAttribute('alt') || '';
      return image;
    });

  const cells = [[content, images]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-split', cells });
  element.replaceWith(block);
}
