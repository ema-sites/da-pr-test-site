import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * hero-split: page opener with headline, intro and CTAs beside an image collage.
 * Cells: content (heading, text, bold/italic links as buttons) | images
 * (one or more pictures). Cells/rows may come in any order; every picture
 * found outside the text becomes a collage tile.
 * @param {Element} block
 */
export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  const content = document.createElement('div');
  content.className = 'hero-split-content';
  const media = document.createElement('div');
  media.className = 'hero-split-media';

  cells.forEach((cell) => {
    if (cell.querySelector('picture') && !cell.textContent.trim()) {
      cell.querySelectorAll('picture').forEach((pic) => {
        const tile = document.createElement('div');
        tile.className = 'hero-split-media-item';
        tile.append(pic);
        media.append(tile);
      });
    } else {
      content.append(...cell.childNodes);
    }
  });

  // image-only paragraphs authored in the text cell also join the collage
  content.querySelectorAll('p').forEach((p) => {
    if (!p.querySelector('picture') || p.textContent.trim()) return;
    p.querySelectorAll('picture').forEach((pic) => {
      const tile = document.createElement('div');
      tile.className = 'hero-split-media-item';
      tile.append(pic);
      media.append(tile);
    });
    p.remove();
  });

  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) heading.classList.add('hero-split-title');

  // group consecutive button paragraphs into one action row
  let actions = null;
  [...content.children].forEach((el) => {
    if (el.matches('p.button-wrapper')) {
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'hero-split-actions';
        el.before(actions);
      }
      actions.append(el);
    } else {
      actions = null;
      if (el.matches('p') && el !== heading) el.classList.add('hero-split-text');
    }
  });

  if (media.children.length) {
    media.dataset.count = media.children.length;
    if (media.children.length === 1) media.classList.add('hero-split-media-single');
  }

  media.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '750' }, { width: '600' }]));
  });

  const inner = document.createElement('div');
  inner.className = 'hero-split-inner';
  inner.append(content);
  if (media.children.length) inner.append(media);
  block.replaceChildren(inner);
}
