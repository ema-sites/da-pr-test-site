import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Splits leading meta paragraphs (tag + date) into a meta row.
 * @param {Element} body the card body element
 */
function buildMeta(body) {
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  const children = [...body.children];
  const headingIndex = heading ? children.indexOf(heading) : children.length;
  const metaParas = children.slice(0, headingIndex < 0 ? children.length : headingIndex)
    .filter((el) => el.tagName === 'P' && !el.querySelector('a, picture'));
  if (!metaParas.length) return;

  const parts = [];
  metaParas.forEach((p) => {
    p.innerHTML.split(/<br\s*\/?>/i).map((s) => s.trim()).filter(Boolean)
      .forEach((html) => parts.push(html));
  });
  const meta = document.createElement('div');
  meta.className = 'cards-article-meta';
  parts.forEach((html, i) => {
    const span = document.createElement('span');
    span.className = i === 0 && parts.length > 1 ? 'cards-article-tag' : 'cards-article-date';
    span.innerHTML = html;
    // keep a word break between tag and date in the card link's accessible name
    if (i > 0) meta.append(' ');
    meta.append(span);
  });
  metaParas[0].replaceWith(meta, ' ');
  metaParas.slice(1).forEach((p) => p.remove());
}

/**
 * Cards Article: whole-card-link article tiles (image, tag + date, title).
 * @param {Element} block the block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    const cells = [...row.children];
    const content = document.createElement('div');
    content.className = 'cards-article-card';
    cells.forEach((cell) => {
      if (cell.children.length === 1 && cell.querySelector('picture') && !cell.textContent.trim()) {
        cell.className = 'cards-article-card-image';
      } else {
        cell.className = 'cards-article-card-body';
        buildMeta(cell);
      }
      content.append(cell);
    });

    // make the whole card a link using the first authored link
    const link = content.querySelector('a[href]');
    if (link) {
      const cardLink = document.createElement('a');
      cardLink.className = 'cards-article-link';
      cardLink.href = link.getAttribute('href');
      if (link.title) cardLink.title = link.title;
      // unwrap inner links to avoid nested anchors
      content.querySelectorAll('a').forEach((a) => {
        a.replaceWith(...a.childNodes);
      });
      // drop paragraph/button wrappers left empty by unwrapping
      content.querySelectorAll('p:empty').forEach((p) => p.remove());
      cardLink.append(...content.childNodes);
      li.append(cardLink);
    } else {
      li.append(...content.childNodes);
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
  block.replaceChildren(ul);
}
