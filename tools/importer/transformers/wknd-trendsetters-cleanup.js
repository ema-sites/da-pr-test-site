/* eslint-disable */
/* global WebImporter */

/**
 * Cleanup transformer for www.wknd-trendsetters.site
 *
 * - Removes non-authorable chrome: header nav (div.navbar), footer (footer.footer),
 *   skip link, scripts/styles/noscript, iframes/link tags.
 * - Strips framework tracking attributes (data-astro-cid-*).
 * - Preserves ids/anchors (e.g. section#articles) and hash-only links such as
 *   the intro "Read now" link (href="#articles") exactly as authored.
 */

const HASH_ATTR = 'data-excat-hash-href';

function markHashLinks(root) {
  root.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.setAttribute(HASH_ATTR, a.getAttribute('href'));
  });
}

function restoreHashLinks(root) {
  // Restore marked links (if the element survived parsing).
  root.querySelectorAll(`a[${HASH_ATTR}]`).forEach((a) => {
    a.setAttribute('href', a.getAttribute(HASH_ATTR));
    a.removeAttribute(HASH_ATTR);
  });
  // Fallback: if a parser/rule absolutized a same-page hash link to the source
  // host, rewrite it back to the bare hash.
  root.querySelectorAll('a[href*="#"]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const m = href.match(/^(?:https?:)?\/\/(?:www\.)?wknd-trendsetters\.site\/blog\/?(#[^#\s]+)$/i)
      || href.match(/^\/blog\/?(#[^#\s]+)$/i);
    if (m) a.setAttribute('href', m[1]);
  });
}

function stripTrackingAttributes(root) {
  root.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((attr) => {
      if (attr.name.startsWith('data-astro-cid')) el.removeAttribute(attr.name);
    });
  });
}

const CHROME = [
  'div.navbar',
  'footer.footer',
  'a.skip-link',
  'nav#nav-menu',
  'button#nav-toggle',
  'script',
  'style',
  'noscript',
  'link',
  'iframe',
];

const pageKey = (u) => {
  try {
    const { origin, pathname } = new URL(u);
    return `${origin}${pathname.replace(/\/$/, '')}`;
  } catch (e) {
    return u;
  }
};

// Replays the site catalog's per-page removals (template.pageCleanup), in order: each selector
// removes the one element it matches; a selector matching none or several is skipped.
function replayPageCleanup(element, payload) {
  const cleanup = payload && payload.template && payload.template.pageCleanup;
  const url = payload && payload.params && payload.params.originalURL;
  if (!cleanup || !url) return;
  const key = pageKey(url);
  const entry = Object.entries(cleanup).find(([u]) => pageKey(u) === key);
  (entry ? entry[1] : []).forEach((selector) => {
    let matches = [];
    try { matches = element.querySelectorAll(selector); } catch (e) { return; }
    if (matches.length === 1) matches[0].remove();
  });
}

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    markHashLinks(element);
    // Catalog selectors were captured with the site chrome in place, so only the catalog's own
    // removals run before blocks are found; chrome is removed in afterTransform.
    replayPageCleanup(element, payload);
  }

  if (hookName === 'afterTransform') {
    // Site chrome: project keeps its own header and footer.
    WebImporter.DOMUtils.remove(element, CHROME);

    // Default-content buttons (blocks' parsers emit their own): source a.button links become
    // EDS buttons — <strong> = primary, <em> = secondary (a.secondary-button).
    element.querySelectorAll('a.button').forEach((a) => {
      if (a.closest('strong, em')) return;
      const doc = a.ownerDocument;
      const wrap = doc.createElement(a.classList.contains('secondary-button') ? 'em' : 'strong');
      a.replaceWith(wrap);
      wrap.append(a);
      const group = wrap.closest('.button-group');
      if (group && group.children.length > 1) {
        const p = doc.createElement('p');
        wrap.replaceWith(p);
        p.append(wrap);
      }
    });

    restoreHashLinks(element);
    stripTrackingAttributes(element);
  }
}
