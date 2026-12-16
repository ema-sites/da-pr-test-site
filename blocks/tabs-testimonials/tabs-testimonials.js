import { createOptimizedPicture, toClassName } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

let instanceCount = 0;

function isFragmentCell(cell) {
  const links = cell.querySelectorAll('a');
  if (links.length !== 1 || cell.querySelector('picture')) return false;
  const href = links[0].getAttribute('href') || '';
  let path;
  try {
    path = new URL(href, window.location.href).pathname;
  } catch (e) {
    return false;
  }
  return cell.textContent.trim() === links[0].textContent.trim() && path.includes('/fragments/');
}

/**
 * tabs-testimonials: one row per testimonial.
 * Cell 1: tab label (avatar image, name, role).
 * Remaining cells: panel content (large photo | name, role, quote).
 * A panel cell holding only a link to a /fragments/ path is loaded as a fragment.
 * @param {Element} block
 */
export default async function decorate(block) {
  const tablist = document.createElement('div');
  tablist.className = 'tabs-testimonials-list';
  tablist.setAttribute('role', 'tablist');

  const panels = document.createElement('div');
  panels.className = 'tabs-testimonials-panels';

  instanceCount += 1;
  const instance = instanceCount;
  const rows = [...block.children];
  const used = new Set();
  const fragmentLoads = [];

  rows.forEach((row, i) => {
    const [tabCell, ...panelCells] = [...row.children];
    if (!tabCell) return;

    let id = toClassName(tabCell.textContent) || `item-${i + 1}`;
    if (used.has(id)) id = `${id}-${i + 1}`;
    used.add(id);
    const blockId = `tabs-testimonials-${instance}-${id}`;

    const panel = document.createElement('div');
    panel.className = 'tabs-testimonials-panel';
    panel.id = `tabpanel-${blockId}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${blockId}`);
    panel.setAttribute('aria-hidden', i !== 0);
    panel.tabIndex = 0;

    panelCells.forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture')) return;
      if (isFragmentCell(cell)) {
        const path = new URL(cell.querySelector('a').getAttribute('href'), window.location.href).pathname;
        const holder = document.createElement('div');
        holder.className = 'tabs-testimonials-fragment';
        panel.append(holder);
        fragmentLoads.push(loadFragment(path).then((frag) => {
          if (frag) holder.append(...frag.childNodes);
        }));
        return;
      }
      const onlyPicture = cell.querySelector('picture') && !cell.textContent.trim();
      cell.className = onlyPicture ? 'tabs-testimonials-panel-image' : 'tabs-testimonials-panel-body';
      panel.append(cell);
    });
    panels.append(panel);

    const button = document.createElement('button');
    button.className = 'tabs-testimonials-tab';
    button.id = `tab-${blockId}`;
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-selected', i === 0);
    button.setAttribute('tabindex', i === 0 ? '0' : '-1');
    // flatten tab content: avatar + text lines
    const avatar = tabCell.querySelector('picture');
    if (avatar) {
      const wrap = document.createElement('span');
      wrap.className = 'tabs-testimonials-tab-avatar';
      wrap.append(avatar);
      button.append(wrap);
    }
    const text = document.createElement('span');
    text.className = 'tabs-testimonials-tab-text';
    [...tabCell.children].forEach((child) => {
      if (!child.textContent.trim()) return;
      const line = document.createElement('span');
      line.className = 'tabs-testimonials-tab-line';
      line.innerHTML = child.innerHTML;
      // keep a word break between lines so the tab's accessible name reads naturally
      if (text.children.length) text.append(' ');
      text.append(line);
    });
    const label = tabCell.textContent.trim();
    if (!text.children.length && label) text.textContent = label;
    button.append(text);

    tablist.append(button);
  });

  const buttons = () => [...tablist.querySelectorAll('[role=tab]')];
  const activate = (button) => {
    buttons().forEach((btn) => {
      const selected = btn === button;
      btn.setAttribute('aria-selected', selected);
      btn.setAttribute('tabindex', selected ? '0' : '-1');
    });
    panels.querySelectorAll('[role=tabpanel]').forEach((p) => {
      p.setAttribute('aria-hidden', p.id !== button.getAttribute('aria-controls'));
    });
  };

  tablist.addEventListener('click', (e) => {
    const button = e.target.closest('[role=tab]');
    if (button) activate(button);
  });
  tablist.addEventListener('keydown', (e) => {
    const list = buttons();
    const idx = list.indexOf(document.activeElement);
    if (idx < 0) return;
    let next;
    if (e.key === 'ArrowRight') next = list[(idx + 1) % list.length];
    else if (e.key === 'ArrowLeft') next = list[(idx - 1 + list.length) % list.length];
    else if (e.key === 'Home') [next] = list;
    else if (e.key === 'End') next = list[list.length - 1];
    if (next) {
      e.preventDefault();
      next.focus();
      activate(next);
    }
  });

  const imgs = [...panels.querySelectorAll('picture > img'), ...tablist.querySelectorAll('picture > img')];
  imgs.forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const inTab = !!img.closest('.tabs-testimonials-tab');
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: inTab ? '120' : '750' }]));
  });

  block.replaceChildren(panels, tablist);
  await Promise.all(fragmentLoads);
}
