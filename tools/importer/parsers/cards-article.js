/* eslint-disable */
/* global WebImporter */
/**
 * cards-article (bordered): one row per article card.
 * Cell 1: image. Cell 2: tag paragraph, date paragraph, h3 title wrapping
 * the card's article link.
 */
export default function parse(element, { document, params }) {
  let cards = [...element.querySelectorAll('a.article-card')];
  if (!cards.length) cards = [...element.children].filter((c) => c.querySelector('img, h1, h2, h3, h4, h5, h6'));

  const cells = cards.map((card) => {
    const imageCell = [];
    const img = card.querySelector('img');
    if (img) {
      const image = document.createElement('img');
      image.src = img.src || img.getAttribute('src');
      image.alt = img.getAttribute('alt') || '';
      imageCell.push(image);
    }

    const textCell = [];
    const tag = card.querySelector('.article-card-meta .tag, .tag');
    if (tag && tag.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = tag.textContent.trim();
      textCell.push(p);
    }
    const date = [...card.querySelectorAll('.article-card-meta span, .article-card-meta p')]
      .find((s) => s !== tag && s.textContent.trim());
    if (date) {
      const p = document.createElement('p');
      p.textContent = date.textContent.trim();
      textCell.push(p);
    }

    const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
    const href = card.matches('a[href]') ? card.getAttribute('href') : (card.querySelector('a[href]') || {}).getAttribute?.('href');
    if (heading) {
      const h = document.createElement('h3');
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = heading.textContent.trim();
        h.append(a);
      } else {
        h.textContent = heading.textContent.trim();
      }
      textCell.push(h);
    }

    card.querySelectorAll('.article-card-body p').forEach((p) => {
      if (p.closest('.article-card-meta') || !p.textContent.trim()) return;
      const para = document.createElement('p');
      para.textContent = p.textContent.trim();
      textCell.push(para);
    });

    return [imageCell, textCell];
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article (bordered)', cells });
  element.replaceWith(block);
}
