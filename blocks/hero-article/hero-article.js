import { createOptimizedPicture } from '../../scripts/aem.js';

const SEPARATOR = /\s*(?:\/|›|»|>|\|)\s*/;

/** chevron used between breadcrumb items (same shape as the source trail) */
function chevron() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'hero-article-breadcrumb-sep');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M6 4L10 8L6 12');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  svg.append(path);
  return svg;
}

function textSpan(text, className) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}

/**
 * Turns "Home / Case studies" (paragraph) or a link list into
 * link, chevron, current-page items.
 * @param {Element} el
 */
function decorateBreadcrumb(el) {
  if (el.matches('ul, ol')) {
    [...el.children].forEach((li, i) => {
      if (!li.querySelector('a')) li.classList.add('hero-article-breadcrumb-current');
      if (i) li.prepend(chevron());
    });
    return;
  }
  const items = [];
  let pendingSep = false;
  [...el.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(SEPARATOR).forEach((part, i) => {
        if (i) pendingSep = true;
        if (part.trim()) {
          items.push({ node: textSpan(part.trim(), 'hero-article-breadcrumb-current'), sep: pendingSep });
          pendingSep = false;
        }
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      items.push({ node, sep: pendingSep || items.length > 0 });
      pendingSep = false;
    }
  });
  const nodes = [];
  items.forEach(({ node, sep }, i) => {
    if (i && sep) nodes.push(chevron());
    nodes.push(node);
  });
  // a linked last crumb (e.g. "Blog") is the secondary-coloured current section
  const last = items[items.length - 1]?.node;
  if (items.length > 1 && last?.tagName === 'A') last.classList.add('hero-article-breadcrumb-current');
  el.replaceChildren(...nodes);
}

/**
 * Splits "By Name" and "date • read time" lines into spans like the source.
 * @param {Element} el
 */
function decorateMeta(el) {
  if (el.children.length) return;
  const text = el.textContent.trim();
  const by = text.match(/^(by)\s+(.+)$/i);
  if (by) {
    el.classList.add('hero-article-byline');
    el.replaceChildren(textSpan(by[1], 'hero-article-meta-label'), textSpan(by[2], 'hero-article-meta-value'));
    return;
  }
  const parts = text.split(/\s*•\s*/).filter(Boolean);
  if (parts.length < 2) return;
  const nodes = [];
  parts.forEach((part, i) => {
    if (i) nodes.push(textSpan('•', 'hero-article-meta-sep'));
    nodes.push(textSpan(part, 'hero-article-meta-item'));
  });
  el.replaceChildren(...nodes);
}

/**
 * hero-article: two-column article/case-study opener.
 * Cells: image | content (breadcrumb links, heading, byline, date/read time, optional tag).
 * Rows/cells may be authored in any order; the picture-only cell becomes media.
 * @param {Element} block
 */
export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  const media = document.createElement('div');
  media.className = 'hero-article-media';
  const content = document.createElement('div');
  content.className = 'hero-article-content';

  cells.forEach((cell) => {
    if (cell.querySelector('picture') && !cell.textContent.trim() && !media.children.length) {
      media.append(...cell.childNodes);
    } else {
      content.append(...cell.childNodes);
    }
  });

  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  let afterHeading = false;
  let metaCount = 0;
  [...content.children].forEach((el) => {
    if (el === heading) {
      el.classList.add('hero-article-title');
      afterHeading = true;
      return;
    }
    if (!afterHeading) {
      // anything before the title holding links is the breadcrumb trail
      if (el.querySelector('a') || el.matches('ul, ol')) {
        el.classList.add('hero-article-breadcrumb');
        el.classList.remove('button-container');
        el.querySelectorAll('a').forEach((a) => a.classList.remove('button', 'primary', 'secondary'));
        decorateBreadcrumb(el);
      }
      return;
    }
    const onlyLink = el.children.length === 1 && el.firstElementChild.tagName === 'A'
      && el.textContent.trim() === el.firstElementChild.textContent.trim();
    const a = el.querySelector('a');
    if (onlyLink && el.classList.contains('button-container')) {
      // lone link after the meta lines is a tag pill, not a CTA
      el.classList.remove('button-container');
      a.classList.remove('button', 'primary', 'secondary');
      el.classList.add('hero-article-tag');
    } else if (onlyLink && el.nextElementSibling === null && metaCount) {
      el.classList.add('hero-article-tag');
    } else {
      el.classList.add('hero-article-meta');
      if (!metaCount) el.classList.add('hero-article-meta-first');
      metaCount += 1;
      decorateMeta(el);
    }
  });

  media.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '1200' }, { width: '750' }]));
  });

  const inner = document.createElement('div');
  inner.className = 'hero-article-inner';
  if (media.children.length) inner.append(media);
  inner.append(content);
  block.replaceChildren(inner);
}
