/* eslint-disable */
/* global WebImporter */

/**
 * Section transformer for wknd-trendsetters.site.
 * beforeTransform: inserts <hr> section breaks (and markers for styled sections)
 *   while the parser target elements still exist.
 * afterTransform: inserts Section Metadata blocks with the section style.
 */

const MARKER = 'data-excat-section-id';

function findSectionElement(document, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (let i = 0; i < selectors.length; i += 1) {
    const sel = selectors[i];
    if (!sel) continue;
    try {
      const el = document.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector, try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const sections = payload && payload.template && payload.template.sections;
  if (!Array.isArray(sections) || sections.length < 2) return;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(document, section);
      if (!el || !el.parentNode) continue;
      // A source section id (an in-page link target such as #cases) is kept as an anchor.
      const anchor = el.id && document.querySelector(`a[href="#${el.id}"]`) ? el.id : '';
      if (i === 0 && !section.style && !anchor) continue;
      const hr = document.createElement('hr');
      if (section.style || anchor) hr.setAttribute(MARKER, section.id);
      if (anchor) hr.setAttribute('data-excat-anchor', anchor);
      if (i === 0) hr.setAttribute('data-excat-first-section', 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const marker = document.querySelector(`hr[${MARKER}="${section.id}"]`);
      if (!marker || !marker.parentNode) continue;
      const cells = {};
      if (section.style) cells.style = section.style;
      if (marker.getAttribute('data-excat-anchor')) cells.anchor = marker.getAttribute('data-excat-anchor');
      const parent = marker.parentNode;
      // Section content runs from the marker to the next <hr> sibling (or end).
      let last = marker;
      let next = marker.nextElementSibling;
      while (next && next.tagName !== 'HR') {
        last = next;
        next = next.nextElementSibling;
      }
      const metadata = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells,
      });
      parent.insertBefore(metadata, last.nextSibling);
    }

    document.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => {
      if (hr.hasAttribute('data-excat-first-section')) {
        hr.remove();
      } else {
        hr.removeAttribute(MARKER);
        hr.removeAttribute('data-excat-anchor');
      }
    });
  }
}
