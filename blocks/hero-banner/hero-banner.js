import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * hero-banner: full-bleed background image with overlaid heading, text and CTA.
 * Content: image (own row or cell) + heading, paragraph(s), link(s).
 * @param {Element} block
 */
export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  const content = document.createElement('div');
  content.className = 'hero-banner-content';

  cells.forEach((cell) => {
    if (cell.querySelector('picture') && !cell.textContent.trim() && !media.children.length) {
      media.append(...cell.childNodes);
    } else {
      content.append(...cell.childNodes);
    }
  });

  // a picture authored inline with the text still becomes the background
  if (!media.children.length) {
    const pic = content.querySelector('picture');
    if (pic) {
      const parent = pic.parentElement;
      media.append(pic);
      const empty = !parent?.textContent.trim() && !parent?.children.length;
      if (parent && parent !== content && empty) parent.remove();
    }
  }

  media.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '750' }]));
  });

  const buttons = content.querySelectorAll('.button-container');
  if (buttons.length) {
    const actions = document.createElement('div');
    actions.className = 'hero-banner-actions';
    buttons[0].before(actions);
    actions.append(...buttons);
  }

  block.replaceChildren(...[media, content].filter((el) => el.children.length));
  if (!media.children.length) block.classList.add('no-image');
}
