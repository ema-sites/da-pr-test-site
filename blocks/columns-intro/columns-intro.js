/**
 * Columns Intro: page intro band with a text column (heading, subheading,
 * buttons) and an image column. Links are left untouched so in-page anchors
 * such as "#articles" keep their authored href.
 * @param {Element} block the block element
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-intro-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-intro-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      const onlyPicture = pic && col.textContent.trim() === ''
        && col.querySelectorAll('picture').length === 1;
      col.classList.add(onlyPicture ? 'columns-intro-img-col' : 'columns-intro-text-col');
      if (!onlyPicture) {
        // group paragraphs that contain only links as a button group
        col.querySelectorAll(':scope > p').forEach((p) => {
          const links = [...p.querySelectorAll('a')];
          const linkText = links.map((a) => a.textContent).join('').replace(/\s/g, '');
          if (links.length && linkText === p.textContent.replace(/\s/g, '')) {
            p.classList.add('columns-intro-buttons');
          }
        });
        // keep consecutive button paragraphs side by side in one group
        // (the link elements themselves are moved, never rebuilt)
        let group = null;
        [...col.children].forEach((child) => {
          if (!child.classList.contains('columns-intro-buttons')) {
            group = null;
            return;
          }
          if (!group) {
            group = document.createElement('div');
            group.className = 'columns-intro-button-group';
            child.before(group);
          }
          group.append(child);
        });
      }
    });
  });
}
