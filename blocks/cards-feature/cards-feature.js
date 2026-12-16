import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-feature: row of feature cards (3 across on desktop, stacked on mobile).
 * One row per card; cell 1: image; cell 2: heading + short description.
 * Cells are classified by content, so a missing image or text cell is tolerated.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-feature-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-feature-card';
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const hasPicture = !!cell.querySelector('picture, img');
      const hasText = !!cell.textContent.trim();
      if (hasPicture && !hasText) {
        cell.className = 'cards-feature-image';
      } else if (!hasPicture && !hasText) {
        cell.remove();
      } else {
        cell.className = 'cards-feature-body';
        const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
        if (heading) heading.classList.add('cards-feature-title');
        cell.querySelectorAll('p').forEach((p) => {
          if (!p.querySelector('picture')) p.classList.add('cards-feature-description');
        });
      }
    });

    if (li.children.length) ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  block.replaceChildren(ul);
}
