/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-article.
 * Source: #articles > .container > .grid-layout (children: a.article-card.card-link)
 * Output: one row per card -> [image cell, text cell].
 * Text cell: "Tag<br>Date" paragraph, then H3 title linked to the article href.
 * The block JS turns the first link into a whole-card link.
 */
export default function parse(element, { document }) {
  const cells = [];
  let cards = [...element.querySelectorAll(':scope > a.article-card')];
  if (!cards.length) cards = [...element.querySelectorAll(':scope > .article-card')];

  cards.forEach((card) => {
    const href = card.getAttribute('href')
      || (card.querySelector('a[href]') && card.querySelector('a[href]').getAttribute('href'))
      || '';

    // Image cell
    const imageCell = [];
    const imgWrap = card.querySelector('.article-card-image') || card;
    const img = imgWrap.querySelector('picture') || imgWrap.querySelector('img');
    if (img) imageCell.push(img);

    // Text cell
    const textCell = [];
    const body = card.querySelector('.article-card-body') || card;
    const tag = body.querySelector('.article-card-meta .tag, .tag');
    const date = body.querySelector('.article-card-meta .paragraph-sm, .paragraph-sm');
    if (tag || date) {
      const meta = document.createElement('p');
      if (tag) meta.append(tag.textContent.trim());
      if (tag && date) meta.append(document.createElement('br'));
      if (date) meta.append(date.textContent.trim());
      textCell.push(meta);
    }

    const srcHeading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (srcHeading) {
      const h3 = document.createElement('h3');
      const title = srcHeading.textContent.trim();
      if (href) {
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = title;
        h3.append(a);
      } else {
        h3.textContent = title;
      }
      textCell.push(h3);
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article', cells });
  element.replaceWith(block);
}
