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

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    markHashLinks(element);

    // Site chrome: project keeps its own header and footer.
    WebImporter.DOMUtils.remove(element, [
      'div.navbar',
      'footer.footer',
      'a.skip-link',
      'script',
      'style',
      'noscript',
      'link',
      'iframe',
    ]);
  }

  if (hookName === 'afterTransform') {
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

    // Leftover chrome safety net (e.g. if markup differs on other pages).
    WebImporter.DOMUtils.remove(element, [
      'div.navbar',
      'footer.footer',
      'a.skip-link',
      'nav#nav-menu',
      'button#nav-toggle',
    ]);
  }
}
