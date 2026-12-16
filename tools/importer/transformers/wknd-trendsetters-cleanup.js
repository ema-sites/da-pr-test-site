/* eslint-disable */
/* global WebImporter */

/**
 * Cleanup transformer for wknd-trendsetters.site.
 *
 * beforeTransform: only replays catalog cleanup captured with the site chrome
 *   still in place:
 *   1. payload.template.pageCleanup for the current page (matched by URL, like
 *      pageInstances) - each selector in order, removing it only when it
 *      matches exactly one element.
 *   2. catalog-template.json cleanup.rules[] (none for this template) applied
 *      outside main, only for pages not listed in the rule.
 * afterTransform: removes site header/nav, footer, scripts, widgets and
 *   tracking attributes.
 */

// catalog-template.json cleanup.rules[] - empty for the case-study template.
const CATALOG_CLEANUP_RULES = [];

function normalizeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`.replace(/\/+$/, '').toLowerCase();
  } catch (e) {
    return String(url).split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase();
  }
}

function currentPageUrl(payload, document) {
  return (payload && (payload.originalURL || payload.url || (payload.params && payload.params.originalURL)))
    || (document && document.location && document.location.href)
    || '';
}

function lookupByUrl(map, pageUrl) {
  if (!map) return null;
  if (Array.isArray(map)) return map;
  const target = normalizeUrl(pageUrl);
  const key = Object.keys(map).find((k) => normalizeUrl(k) === target);
  if (key) return map[key];
  // Fall back to a single-page map (representative page) when URL is unknown.
  const keys = Object.keys(map);
  if (!target && keys.length === 1) return map[keys[0]];
  return null;
}

function removeSingleMatch(root, selector) {
  let matches;
  try {
    matches = root.querySelectorAll(selector);
  } catch (e) {
    return;
  }
  if (matches.length === 1) matches[0].remove();
}

function replayPageCleanup(document, payload) {
  const template = payload && payload.template;
  if (!template || !template.pageCleanup) return;
  const selectors = lookupByUrl(template.pageCleanup, currentPageUrl(payload, document));
  if (!Array.isArray(selectors)) return;
  selectors.forEach((sel) => {
    if (typeof sel === 'string' && sel.trim()) removeSingleMatch(document, sel);
  });
}

function applyCatalogRules(document, payload) {
  if (!CATALOG_CLEANUP_RULES.length) return;
  const pageUrl = normalizeUrl(currentPageUrl(payload, document));
  const main = document.querySelector('main');
  CATALOG_CLEANUP_RULES.forEach((rule) => {
    const selector = typeof rule === 'string' ? rule : rule && rule.selector;
    if (!selector) return;
    const listed = (rule && Array.isArray(rule.pages) ? rule.pages : []).map(normalizeUrl);
    if (listed.includes(pageUrl)) return;
    let matches;
    try {
      matches = document.querySelectorAll(selector);
    } catch (e) {
      return;
    }
    matches.forEach((el) => {
      if (main && main.contains(el)) return;
      el.remove();
    });
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;

  if (hookName === 'beforeTransform') {
    replayPageCleanup(document, payload);
    applyCatalogRules(document, payload);
    // Mark source buttons; parsers keep the link element, so the mark survives to afterTransform.
    document.querySelectorAll('a.button').forEach((a) => a.setAttribute('data-excat-button', ''));
  }

  if (hookName === 'afterTransform') {
    // Links to pages on the source site become site-relative, so they stay on the migrated site.
    const SOURCE_HOSTS = ['www.wknd-trendsetters.site', 'wknd-trendsetters.site'];
    element.querySelectorAll('a[href]').forEach((a) => {
      try {
        const u = new URL(a.getAttribute('href'), 'https://www.wknd-trendsetters.site/');
        if (!SOURCE_HOSTS.includes(u.hostname)) return;
        if (/\.(pdf|zip|docx?|xlsx?|pptx?)$/i.test(u.pathname)) return;
        if (/^(#|\/)/.test(a.getAttribute('href'))) return;
        a.setAttribute('href', `${u.pathname}${u.search}${u.hash}`);
      } catch (e) { /* leave unparsable links */ }
    });

    // Source buttons become bold links, which the site decorates as buttons.
    element.querySelectorAll('a[data-excat-button]').forEach((a) => {
      a.removeAttribute('data-excat-button');
      if (a.closest('strong, em')) return;
      const strong = document.createElement('strong');
      a.replaceWith(strong);
      strong.append(a);
    });

    // Site chrome outside main (main > header is authorable intro content).
    const main = document.querySelector('main');
    const chrome = [
      'a.skip-link',
      '.navbar',
      'body > header',
      'body > nav',
      'footer.footer',
      'body > footer',
    ];
    chrome.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (main && main.contains(el)) return;
        el.remove();
      });
    });

    WebImporter.DOMUtils.remove(element, [
      'script',
      'style',
      'noscript',
      'link',
      'iframe',
      '[id*="cookie" i]',
      '[class*="cookie" i]',
    ]);

    // Tracking / framework attributes.
    document.querySelectorAll('*').forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        if (attr.name.startsWith('data-astro-cid') || attr.name === 'data-cf-beacon') {
          el.removeAttribute(attr.name);
        }
      });
    });
  }
}
