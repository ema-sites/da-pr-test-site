/* eslint-disable */
/* global WebImporter */
/**
 * tabs-testimonials: one row per person.
 * Cell 1: tab label (avatar image, name, role). Cell 2: large photo.
 * Cell 3: name, role and quote.
 * Tabs and panes are paired by data-tab-target / data-tab-index, falling back to document order.
 */
function copyImage(document, img) {
  if (!img) return null;
  const image = document.createElement('img');
  image.src = img.src || img.getAttribute('src');
  image.alt = img.getAttribute('alt') || '';
  return image;
}

function para(document, text, strong) {
  const p = document.createElement('p');
  if (strong) {
    const s = document.createElement('strong');
    s.textContent = text;
    p.append(s);
  } else {
    p.textContent = text;
  }
  return p;
}

export default function parse(element, { document, params }) {
  const panes = [...element.querySelectorAll('.tabs-content > .tab-pane')];
  const tabs = [...element.querySelectorAll('.tab-menu > .tab-menu-link')];

  const cells = [];
  panes.forEach((pane, i) => {
    const index = pane.getAttribute('data-tab-index');
    const tab = tabs.find((t) => index !== null && t.getAttribute('data-tab-target') === index) || tabs[i];

    // tab label cell
    const tabCell = [];
    if (tab) {
      const avatar = copyImage(document, tab.querySelector('.avatar img'));
      if (avatar) tabCell.push(avatar);
      const textWrap = tab.querySelector('.avatar') ? tab.querySelector('.avatar').nextElementSibling : null;
      const lines = textWrap ? [...textWrap.children] : [];
      lines.forEach((line) => {
        const text = line.textContent.trim();
        if (text) tabCell.push(para(document, text, !!line.querySelector('strong')));
      });
    }

    // large photo cell
    const grid = pane.querySelector('.grid-layout') || pane;
    const photoCell = [];
    const photo = copyImage(document, grid.querySelector('img'));
    if (photo) photoCell.push(photo);

    // body cell: name, role, quote
    const bodyCell = [];
    const body = [...grid.children].find((col) => !col.querySelector('img') && col.textContent.trim());
    if (body) {
      const header = body.firstElementChild && body.firstElementChild.tagName !== 'P'
        ? body.firstElementChild : null;
      if (header) {
        [...header.children].forEach((line) => {
          const text = line.textContent.trim();
          if (text) bodyCell.push(para(document, text, !!line.querySelector('strong')));
        });
      }
      body.querySelectorAll(':scope > p').forEach((p) => {
        const text = p.textContent.trim();
        if (text) bodyCell.push(para(document, text, false));
      });
    }

    cells.push([tabCell, photoCell, bodyCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-testimonials', cells });
  element.replaceWith(block);
}
