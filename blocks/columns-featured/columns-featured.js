/**
 * Columns Featured: featured-article teaser with an image column and a text
 * column (tag + date eyebrow, heading, lead, button).
 * @param {Element} block the block element
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-featured-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-featured-row');
    [...row.children].forEach((col) => {
      const onlyPicture = col.querySelector('picture') && col.textContent.trim() === '';
      if (onlyPicture) {
        col.classList.add('columns-featured-img-col');
        return;
      }
      col.classList.add('columns-featured-text-col');

      // paragraphs before the first heading form the eyebrow (tag + date)
      const heading = col.querySelector('h1, h2, h3, h4, h5, h6');
      if (!heading) return;
      const metaParas = [];
      let el = heading.previousElementSibling;
      while (el) {
        if (el.tagName === 'P' && !el.querySelector('a, picture')) metaParas.unshift(el);
        el = el.previousElementSibling;
      }
      if (!metaParas.length) return;

      const meta = document.createElement('div');
      meta.className = 'columns-featured-meta';
      const parts = [];
      metaParas.forEach((p) => {
        // a single paragraph may hold "Tag<br>Date"
        const segments = p.innerHTML.split(/<br\s*\/?>/i).map((s) => s.trim()).filter(Boolean);
        segments.forEach((html) => parts.push(html));
      });
      parts.forEach((html, i) => {
        const span = document.createElement('span');
        span.className = i === 0 && parts.length > 1 ? 'columns-featured-tag' : 'columns-featured-date';
        span.innerHTML = html;
        meta.append(span);
      });
      metaParas[0].replaceWith(meta);
      metaParas.slice(1).forEach((p) => p.remove());
    });
  });
}
