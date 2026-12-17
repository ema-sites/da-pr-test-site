/**
 * Fetches the footer fragment. Metadata-independent dual fetch:
 * /content (local preview / aem up) first, then the site root (DA/EDS).
 * @returns {Promise<HTMLElement|null>} body of the parsed fragment
 */
async function fetchFooterFragment() {
  let base = '/content/';
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) {
    base = '/';
    resp = await fetch('/footer.plain.html');
  }
  if (!resp.ok) return null;
  // DOMParser keeps images inert until relative paths are resolved
  const doc = new DOMParser().parseFromString(await resp.text(), 'text/html');
  const baseUrl = new URL(base, window.location.origin);
  doc.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    if (src && !/^([a-z]+:|\/)/i.test(src)) img.setAttribute('src', new URL(src, baseUrl).href);
  });
  return doc.body;
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.filter((c) => c !== null && c !== undefined).forEach((c) => node.append(c));
  return node;
}

/** True when every link in the list wraps only an image (icon list). */
function isIconList(list) {
  const links = [...list.querySelectorAll('a')];
  return links.length > 0 && links.every((a) => a.querySelector('img') && !a.textContent.trim());
}

/** Builds the brand column: logo link(s) and any icon (social) list. */
function buildBrandColumn(nodes) {
  const col = el('div', 'footer-brand');
  nodes.forEach((node) => {
    if (node.matches('ul, ol') && isIconList(node)) {
      node.classList.add('footer-icons');
      node.setAttribute('aria-label', 'Social media links');
      node.querySelectorAll('a').forEach((a) => {
        const img = a.querySelector('img');
        if (img && !a.getAttribute('aria-label')) a.setAttribute('aria-label', img.alt);
        a.classList.add('footer-icon-link');
      });
      col.append(node);
    } else {
      const link = node.querySelector('a');
      if (link && link.querySelector('img')) {
        link.classList.add('footer-logo');
        const img = link.querySelector('img');
        img.width = 32;
        img.height = 32;
        const text = [...link.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE);
        const label = text.map((n) => n.textContent).join('').trim();
        text.forEach((n) => n.remove());
        if (label) link.append(el('span', 'footer-logo-text', label));
      }
      node.classList.add('footer-brand-item');
      col.append(node);
    }
  });
  return col;
}

/** Builds a link column from a heading and the nodes that follow it. */
function buildLinkColumn(heading, nodes) {
  const col = el('nav', 'footer-links');
  col.setAttribute('aria-label', `${heading.textContent.trim()} links`);
  heading.classList.add('footer-links-heading');
  col.append(heading);
  nodes.forEach((node) => {
    if (node.matches('ul, ol')) node.classList.add('footer-links-list');
    col.append(node);
  });
  return col;
}

/** Splits one fragment section into columns: content before the first heading, then per heading. */
function buildSection(section) {
  const grid = el('div', 'footer-grid');
  const children = [...section.children];
  const lead = [];
  let i = 0;
  while (i < children.length && !/^H[1-6]$/.test(children[i].tagName)) {
    lead.push(children[i]);
    i += 1;
  }
  if (lead.length) grid.append(buildBrandColumn(lead));
  while (i < children.length) {
    const heading = children[i];
    const group = [];
    i += 1;
    while (i < children.length && !/^H[1-6]$/.test(children[i].tagName)) {
      group.push(children[i]);
      i += 1;
    }
    grid.append(buildLinkColumn(heading, group));
  }
  return grid;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooterFragment();
  block.textContent = '';
  if (!fragment) return;

  const container = el('div', 'footer-container');
  [...fragment.children].filter((n) => n.tagName === 'DIV').forEach((section) => {
    container.append(el('div', 'footer-section', buildSection(section)));
  });
  block.append(container);
}
