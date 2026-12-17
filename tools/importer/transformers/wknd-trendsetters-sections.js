/* eslint-disable */
/* global WebImporter */

/**
 * Section transformer for www.wknd-trendsetters.site
 *
 * beforeTransform: inserts <hr> section breaks (walking sections in reverse) while
 * the source section elements still exist, marking each break with its section id.
 * A styled first section gets a temporary marked <hr> that is removed later.
 * The source section element's id attribute (e.g. "articles" for rc3) is captured
 * on the marker so it can be emitted as a Section Metadata "id" row.
 *
 * afterTransform: inserts a Section Metadata block at the end of each styled
 * (or id-bearing) section, then removes temporary markers.
 */

const MARK = 'data-excat-section-id';
const ANCHOR = 'data-excat-section-anchor';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector in this environment, try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = template && template.sections;
  if (!sections || sections.length < 2) return;
  const document = element.ownerDocument || payload.document;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const sectionEl = findSectionElement(element, section);
      if (!sectionEl) continue;

      const anchorId = sectionEl.getAttribute('id') || '';
      const needsMetadata = !!section.style || !!anchorId;
      if (i === 0 && !needsMetadata) continue;

      const hr = document.createElement('hr');
      hr.setAttribute(MARK, section.id);
      if (i === 0) hr.setAttribute('data-excat-first', 'true');
      if (anchorId) hr.setAttribute(ANCHOR, anchorId);
      sectionEl.parentNode.insertBefore(hr, sectionEl);
    }
  }

  if (hookName === 'afterTransform') {
    const markers = [...element.querySelectorAll(`hr[${MARK}]`)];
    // Walk in reverse so insertions don't disturb earlier sections.
    for (let m = markers.length - 1; m >= 0; m -= 1) {
      const hr = markers[m];
      const section = sections.find((s) => s.id === hr.getAttribute(MARK));
      const anchorId = hr.getAttribute(ANCHOR);

      if (section && (section.style || anchorId)) {
        const cells = {};
        if (section.style) cells.style = section.style;
        if (anchorId) cells.id = anchorId;
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells,
        });
        // Place at the end of this section: before the next section break, or at
        // the end of the container for the last section.
        let end = hr.nextElementSibling;
        while (end && end.tagName !== 'HR') end = end.nextElementSibling;
        if (end) end.parentNode.insertBefore(meta, end);
        else hr.parentNode.appendChild(meta);
      }

      if (hr.getAttribute('data-excat-first') === 'true') {
        hr.remove();
      } else {
        hr.removeAttribute(MARK);
        hr.removeAttribute(ANCHOR);
      }
    }
  }
}
