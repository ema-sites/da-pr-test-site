/* eslint-disable */
/* global WebImporter */
/**
 * hero-banner: row 1 background image; row 2 heading, text and CTA links.
 */
export default function parse(element, { document, params }) {
  const cells = [];

  // background image row
  const img = element.querySelector('img.cover-image, img');
  if (img) {
    const image = document.createElement('img');
    image.src = img.src || img.getAttribute('src');
    image.alt = img.getAttribute('alt') || '';
    cells.push([image]);
  }

  // content row
  const body = element.querySelector('.card-body') || element;
  const content = [];

  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = heading.textContent.trim();
    content.push(h);
  }

  body.querySelectorAll('p').forEach((p) => {
    if (p.closest('.button-group') || !p.textContent.trim()) return;
    const para = document.createElement('p');
    para.innerHTML = p.innerHTML;
    content.push(para);
  });

  const links = [...body.querySelectorAll('.button-group a, a.button')]
    .filter((a, i, all) => all.indexOf(a) === i && a.textContent.trim());
  links.forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href') || link.href;
    a.textContent = link.textContent.trim();
    if (link.hasAttribute('data-excat-button')) a.setAttribute('data-excat-button', '');
    p.append(a);
    content.push(p);
  });

  cells.push([content]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-banner', cells });
  element.replaceWith(block);
}
