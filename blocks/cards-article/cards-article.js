import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Removes the button decoration scripts.js adds to bold/italic links,
 * since card links are not CTAs.
 * @param {Element} el
 */
function unbutton(el) {
  el.querySelectorAll('.button-wrapper').forEach((p) => p.classList.remove('button-wrapper'));
  el.querySelectorAll('a.button').forEach((a) => a.classList.remove('button', 'primary', 'secondary', 'accent'));
}

/**
 * Decorates the text cell of one card: tag + date meta row, linked title,
 * optional description. The title link is stretched over the whole card.
 * @param {Element} body
 */
function decorateBody(body) {
  unbutton(body);
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  const firstLink = body.querySelector('a[href]');

  if (heading) {
    heading.classList.add('cards-article-title');
    let titleLink = heading.querySelector('a[href]');
    if (!titleLink && firstLink) {
      // link authored on its own line: move its href onto the title
      titleLink = document.createElement('a');
      titleLink.href = firstLink.href;
      titleLink.append(...heading.childNodes);
      heading.append(titleLink);
      const linkP = firstLink.closest('p');
      if (linkP && linkP.textContent.trim() === firstLink.textContent.trim()) linkP.remove();
      else firstLink.replaceWith(...firstLink.childNodes);
    }
    if (titleLink) titleLink.classList.add('cards-article-link');
  } else if (firstLink) {
    firstLink.classList.add('cards-article-link');
  }

  // paragraphs before the title are meta: first = tag, next = date
  const before = [];
  const after = [];
  let seenHeading = !heading;
  [...body.children].forEach((el) => {
    if (el === heading) {
      seenHeading = true;
      return;
    }
    if (!el.matches('p') || el.querySelector('.cards-article-link')) return;
    if (seenHeading && heading) after.push(el);
    else before.push(el);
  });

  if (before.length) {
    const meta = document.createElement('div');
    meta.className = 'cards-article-meta';
    before.forEach((p, i) => {
      p.classList.add(i === 0 && before.length > 1 ? 'cards-article-tag' : 'cards-article-date');
      meta.append(p);
    });
    // a single meta paragraph reads as the tag when it holds no digits (e.g. "Casual")
    if (before.length === 1 && !/\d/.test(before[0].textContent)) {
      before[0].classList.replace('cards-article-date', 'cards-article-tag');
    }
    body.prepend(meta);
  }
  after.forEach((p) => p.classList.add('cards-article-description'));
}

/**
 * cards-article: grid of linked article teasers.
 * One row per card; cell 1: image; cell 2: tag, date, title (linked) and
 * optional description. Option class: `bordered`.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-article-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-article-card';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      const hasPicture = !!div.querySelector('picture');
      const hasText = !!div.textContent.trim();
      if (hasPicture && !hasText) {
        div.className = 'cards-article-image';
      } else if (!hasPicture && !hasText) {
        div.remove();
      } else {
        div.className = 'cards-article-body';
        decorateBody(div);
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
