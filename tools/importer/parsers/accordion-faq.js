/* eslint-disable */
/* global WebImporter */

/**
 * Parser for accordion-faq (EDS Accordion convention: 2 columns, one row per item).
 * Source: #main-content > .section > .container > .faq-list
 *   (details.faq-item > summary.faq-question > span + svg icon, div.faq-answer > p...)
 * Output: one row per item -> [title cell: question text, content cell: answer content].
 * The decorative plus/minus SVG is dropped; blocks/accordion-faq draws its own icon.
 */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll('details')];
  const cells = [];

  items.forEach((item) => {
    const summary = item.querySelector('summary');
    const questionSrc = summary ? (summary.querySelector('span') || summary) : null;
    const questionText = questionSrc ? questionSrc.textContent.replace(/\s+/g, ' ').trim() : '';
    if (!questionText) return;

    // Title cell (mandatory)
    const question = document.createElement('p');
    question.textContent = questionText;

    // Content cell (mandatory)
    const answerSrc = item.querySelector('.faq-answer') || [...item.children].find((c) => c !== summary);
    const answer = [];
    if (answerSrc) {
      answerSrc.querySelectorAll('svg').forEach((svg) => svg.remove());
      const blocks = [...answerSrc.children];
      if (blocks.length) {
        answer.push(...blocks);
      } else if (answerSrc.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = answerSrc.textContent.trim();
        answer.push(p);
      }
    }

    cells.push([question, answer]);
  });

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq', cells });
  element.replaceWith(block);
}
