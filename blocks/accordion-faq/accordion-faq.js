/*
 * Accordion FAQ Block
 * Each authored row is one question/answer pair:
 *   cell 1 = question (label), cell 2 = answer (body).
 * Rendered as native <details>/<summary> so it is keyboard-operable
 * (Tab to focus, Enter/Space to toggle) and exposes expanded state
 * to assistive technology without extra ARIA.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const BLOCK_TAGS = ['P', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'DIV', 'TABLE', 'BLOCKQUOTE', 'PRE', 'PICTURE'];

function unwrapSingleParagraph(cell) {
  const elements = [...cell.children];
  if (elements.length === 1 && elements[0].tagName === 'P') {
    return [...elements[0].childNodes];
  }
  return [...cell.childNodes];
}

/* plus icon: two 14/24 lines, rotated 45deg (to an x) when the item is open */
function createIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'accordion-faq-item-icon');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  [[12, 5, 12, 19], [5, 12, 19, 12]].forEach(([x1, y1, x2, y2]) => {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    svg.append(line);
  });
  return svg;
}

/* answers authored as bare text/inline content get a paragraph wrapper */
function buildBody(cells) {
  const body = document.createElement('div');
  body.className = 'accordion-faq-item-body';
  cells.forEach((cell) => {
    const nodes = [...cell.childNodes];
    const hasBlock = nodes.some((n) => n.nodeType === Node.ELEMENT_NODE
      && BLOCK_TAGS.includes(n.tagName));
    const hasText = nodes.some((n) => n.textContent.trim() !== '');
    if (!hasBlock && hasText) {
      const p = document.createElement('p');
      p.append(...nodes);
      body.append(p);
    } else {
      body.append(...nodes);
    }
  });
  return body;
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) {
      row.remove();
      return;
    }

    const [labelCell, ...bodyCells] = cells;

    const summary = document.createElement('summary');
    summary.className = 'accordion-faq-item-label';
    const labelText = document.createElement('span');
    labelText.className = 'accordion-faq-item-label-text';
    labelText.append(...unwrapSingleParagraph(labelCell));
    summary.append(labelText, createIcon());

    const details = document.createElement('details');
    details.className = 'accordion-faq-item';
    details.append(summary, buildBody(bodyCells));
    row.replaceWith(details);
  });
}
