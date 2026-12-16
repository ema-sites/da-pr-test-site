// media query match that indicates desktop width (mobile-first)
const isDesktop = window.matchMedia('(width >= 900px)');

// UI chrome icons (not authored content)
const ICONS = {
  caret: '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  arrow: '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8H14.5M14.5 8L8.5 2M14.5 8L8.5 14" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path></svg>',
  hamburger: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><g stroke-linecap="square" stroke-linejoin="miter" stroke-width="1.5" fill="none" stroke="currentColor" stroke-miterlimit="10"><line x1="1" y1="12" x2="23" y2="12"></line><line x1="1" y1="5" x2="23" y2="5"></line><line x1="1" y1="19" x2="23" y2="19"></line></g></svg>',
};

/**
 * Fetches the nav fragment. Metadata-independent dual fetch:
 * /content (local preview / aem up) first, then the site root (DA/EDS).
 * @returns {Promise<{doc: HTMLElement, base: string}|null>}
 */
async function fetchNavFragment() {
  let base = '/content/';
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) {
    base = '/';
    resp = await fetch('/nav.plain.html');
  }
  if (!resp.ok) return null;
  const doc = document.createElement('div');
  doc.innerHTML = await resp.text();
  // resolve relative image paths against the fragment location
  const baseUrl = new URL(base, window.location.origin);
  doc.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (src && !/^([a-z]+:|\/)/i.test(src)) img.src = new URL(src, baseUrl).href;
  });
  return { doc, base };
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.filter((c) => c !== null && c !== undefined).forEach((c) => node.append(c));
  return node;
}

function iconSpan(className, name) {
  const span = el('span', className);
  span.innerHTML = ICONS[name];
  return span;
}

/** Text of an element's own label (first paragraph or direct text nodes). */
function labelOf(li) {
  const p = li.querySelector(':scope > p');
  if (p) return p.textContent.trim();
  return [...li.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent).join(' ').trim();
}

function closeAllPanels(nav, except) {
  nav.querySelectorAll('.nav-item > .nav-link[aria-expanded="true"]').forEach((btn) => {
    if (btn !== except) btn.setAttribute('aria-expanded', 'false');
  });
}

function setMenuOpen(nav, open) {
  const button = nav.querySelector('.nav-hamburger button');
  nav.setAttribute('aria-expanded', String(open));
  if (button) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  if (!open) closeAllPanels(nav);
}

/** Brand: logo image + wordmark text, linked to the homepage. */
function buildBrand(section) {
  const brand = el('div', 'nav-brand');
  const link = section.querySelector('a');
  if (!link) {
    brand.append(...section.childNodes);
    return brand;
  }
  const logo = el('a', 'nav-logo');
  logo.href = link.getAttribute('href') || '/';
  const img = link.querySelector('img');
  if (img) {
    img.loading = 'eager';
    img.width = 32;
    img.height = 32;
    logo.append(el('span', 'nav-logo-icon', img));
  }
  const text = link.textContent.trim();
  if (text) logo.append(el('span', 'nav-logo-text', text));
  logo.setAttribute('aria-label', text || 'Home');
  brand.append(logo);
  return brand;
}

/** One icon link inside a megamenu column: icon + title + description. */
function buildMegaLink(li) {
  const source = li.querySelector('a');
  const img = li.querySelector('img');
  const descs = [...li.querySelectorAll(':scope > p')]
    .filter((p) => !p.querySelector('a, img') && p.textContent.trim());
  const link = el('a', 'nav-mega-menu-link');
  link.href = source ? source.getAttribute('href') : '#';
  if (img) {
    img.loading = 'lazy';
    link.append(el('span', 'nav-mega-menu-icon', img));
  }
  const title = el('span', 'nav-mega-menu-title');
  if (source) title.append(...source.childNodes);
  const text = el('span', 'nav-mega-menu-text', title);
  descs.forEach((p) => {
    text.append(' ', el('span', 'nav-mega-menu-desc', p.textContent.trim()));
  });
  link.append(text);
  return el('li', 'nav-mega-menu-item', link);
}

/** Promo card: heading, copy and a CTA link — the whole card is clickable. */
function buildPromoCard(li) {
  const paragraphs = [...li.querySelectorAll(':scope > p, :scope > h2, :scope > h3, :scope > h4')];
  const cta = li.querySelector('a');
  const card = el('a', 'nav-promo-card');
  card.href = cta ? cta.getAttribute('href') : '#';
  const body = el('span', 'nav-promo-body');
  paragraphs.forEach((p, i) => {
    if (p.querySelector('a')) return;
    const cls = i === 0 ? 'nav-promo-heading' : 'nav-promo-text';
    body.append(el('span', cls, p.textContent.trim()), ' ');
  });
  if (cta) {
    const button = el('span', 'nav-promo-button', el('span', null, cta.textContent.trim()), iconSpan('nav-promo-arrow', 'arrow'));
    body.append(el('span', 'nav-promo-cta', button));
  }
  card.append(body);
  return el('li', 'nav-mega-menu-promo', card);
}

/** Megamenu: list items with a nested list are link columns, others are promo cards. */
function buildMegamenu(subList) {
  const grid = el('ul', 'nav-mega-menu-grid');
  [...subList.children].forEach((col) => {
    const links = col.querySelector(':scope > ul');
    if (links) {
      const column = el('li', 'nav-mega-menu-column');
      const heading = el('h3', 'nav-mega-menu-heading', labelOf(col));
      const list = el('ul', 'nav-mega-menu-links');
      [...links.children].forEach((item) => list.append(buildMegaLink(item)));
      column.append(heading, list);
      grid.append(column);
    } else {
      grid.append(buildPromoCard(col));
    }
  });
  return el('div', 'nav-mega-menu', grid);
}

/** Simple dropdown: flat list of links. */
function buildDropdown(subList) {
  const list = el('ul', 'nav-dropdown-list');
  subList.querySelectorAll(':scope > li').forEach((li) => {
    const source = li.querySelector('a');
    if (!source) return;
    const link = el('a', 'nav-dropdown-link', source.textContent.trim());
    link.href = source.getAttribute('href');
    list.append(el('li', null, link));
  });
  return el('div', 'nav-dropdown', list);
}

function buildSections(section, nav) {
  const sections = el('div', 'nav-sections');
  sections.id = 'nav-sections';
  const sourceList = section.querySelector('ul');
  if (!sourceList) return sections;
  const list = el('ul', 'nav-menu-list');
  [...sourceList.children].forEach((li) => {
    const item = el('li', 'nav-item');
    const subList = li.querySelector(':scope > ul');
    if (subList) {
      const isMega = !!subList.querySelector(':scope > li > ul');
      item.classList.add(isMega ? 'nav-has-mega-menu' : 'nav-has-dropdown');
      const trigger = el('button', 'nav-link', el('span', 'nav-link-label', labelOf(li)), iconSpan('nav-caret', 'caret'));
      trigger.type = 'button';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-haspopup', 'true');
      const panel = isMega ? buildMegamenu(subList) : buildDropdown(subList);
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        closeAllPanels(nav, trigger);
        trigger.setAttribute('aria-expanded', String(!expanded));
      });
      // desktop panels follow the pointer like the source (hover open / leave close)
      item.addEventListener('mouseleave', () => {
        if (isDesktop.matches) trigger.setAttribute('aria-expanded', 'false');
      });
      item.append(trigger, panel);
    } else {
      const source = li.querySelector('a');
      if (!source) return;
      const link = el('a', 'nav-link', el('span', 'nav-link-label', source.textContent.trim()));
      link.href = source.getAttribute('href');
      item.append(link);
    }
    list.append(item);
  });
  sections.append(list);
  return sections;
}

function buildTools(section) {
  const tools = el('div', 'nav-tools');
  section.querySelectorAll('a').forEach((source) => {
    const link = el('a', 'nav-cta', el('span', 'nav-cta-label', source.textContent.trim()));
    link.href = source.getAttribute('href');
    tools.append(link);
  });
  return tools;
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNavFragment();
  block.textContent = '';
  if (!fragment) return;

  const sectionsSrc = [...fragment.doc.children].filter((c) => c.tagName === 'DIV');
  const nav = el('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');

  const [brandSrc, menuSrc, toolsSrc] = sectionsSrc;
  // container (max-width + gutters) > inner flex row, mirroring the source layout
  const inner = el('div', 'nav-inner');
  nav.append(inner);
  if (brandSrc) inner.append(buildBrand(brandSrc));
  if (menuSrc) inner.append(buildSections(menuSrc, nav));
  if (toolsSrc) inner.append(buildTools(toolsSrc));

  // hamburger (mobile): toggles the full-screen menu; the icon does not morph (matches source)
  const hamburger = el('div', 'nav-hamburger');
  const hamburgerButton = el('button', null, iconSpan('nav-hamburger-icon', 'hamburger'));
  hamburgerButton.type = 'button';
  hamburgerButton.setAttribute('aria-controls', 'nav-sections');
  hamburger.append(hamburgerButton);
  hamburgerButton.addEventListener('click', () => {
    setMenuOpen(nav, nav.getAttribute('aria-expanded') !== 'true');
  });
  inner.append(hamburger);
  setMenuOpen(nav, false);

  // Escape closes open panels, then the mobile menu
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    const open = nav.querySelector('.nav-item > .nav-link[aria-expanded="true"]');
    if (open) {
      open.setAttribute('aria-expanded', 'false');
      open.focus();
    } else if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(nav, false);
      hamburgerButton.focus();
    }
  });

  // close panels when clicking outside the nav
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) closeAllPanels(nav);
  });

  // viewport resize across the breakpoint: reset mobile menu + any open panel
  isDesktop.addEventListener('change', () => {
    setMenuOpen(nav, false);
    const focused = document.activeElement;
    if (focused && nav.contains(focused)) focused.blur();
  });

  const navWrapper = el('div', 'nav-wrapper', nav);
  block.append(navWrapper);
}
