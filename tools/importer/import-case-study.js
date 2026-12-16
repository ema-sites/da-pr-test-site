/* eslint-disable */
/* global WebImporter */

import heroArticleParser from './parsers/hero-article.js';
import cardsGalleryParser from './parsers/cards-gallery.js';
import tabsTestimonialsParser from './parsers/tabs-testimonials.js';
import heroBannerParser from './parsers/hero-banner.js';
import cleanupTransformer from './transformers/wknd-trendsetters-cleanup.js';
import sectionsTransformer from './transformers/wknd-trendsetters-sections.js';

const PAGE_TEMPLATE = {
  "name": "case-study",
  "urls": [
    "https://www.wknd-trendsetters.site/case-studies"
  ],
  "description": "Page opening with a text-only hero (headline, intro and one button), then an article header with image, photo grid, testimonials tabs and a closing image banner with call to action",
  "blocks": [
    {
      "name": "hero-article",
      "instances": [
        "main > section.section:not(.secondary-section):not(.inverse-section):not(:has(.tabs-wrapper))"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/case-studies": [
          "#main-content > section:nth-child(2)"
        ]
      }
    },
    {
      "name": "cards-gallery",
      "instances": [
        "main > section.section.secondary-section .grid-layout.desktop-4-column"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/case-studies": [
          "#main-content > section.section.secondary-section > div > div.grid-layout.desktop-4-column.tablet-2-column-1.mobile-portrait-1-column.grid-gap-sm"
        ]
      }
    },
    {
      "name": "tabs-testimonials",
      "instances": [
        "main > section.section:has(.tabs-wrapper)"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/case-studies": [
          "#cases"
        ]
      }
    },
    {
      "name": "hero-banner",
      "instances": [
        "main > section.section.inverse-section"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/case-studies": [
          "#main-content > section.section.inverse-section"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "intro",
      "name": "intro",
      "selector": [
        "main > header.section.secondary-section"
      ],
      "style": "light-grey, half-width",
      "blocks": [],
      "defaultContent": [
        "main > header.section h1",
        "main > header.section p",
        "main > header.section .button-group"
      ]
    },
    {
      "id": "article-header",
      "name": "article-header",
      "selector": [
        "main > section.section:not(.secondary-section):not(.inverse-section):not(:has(.tabs-wrapper))"
      ],
      "style": null,
      "blocks": [
        "hero-article"
      ],
      "defaultContent": []
    },
    {
      "id": "gallery",
      "name": "gallery",
      "selector": [
        "main > section.section.secondary-section"
      ],
      "style": "light-grey, centered",
      "blocks": [
        "cards-gallery"
      ],
      "defaultContent": [
        "main > section.section.secondary-section .utility-text-align-center"
      ]
    },
    {
      "id": "testimonials",
      "name": "testimonials",
      "selector": [
        "main > section.section:has(.tabs-wrapper)"
      ],
      "style": null,
      "blocks": [
        "tabs-testimonials"
      ],
      "defaultContent": []
    },
    {
      "id": "closing-banner",
      "name": "closing-banner",
      "selector": [
        "main > section.section.inverse-section"
      ],
      "style": "dark",
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    }
  ]
};

const parsers = {
  'hero-article': heroArticleParser,
  'cards-gallery': cardsGalleryParser,
  'tabs-testimonials': tabsTestimonialsParser,
  'hero-banner': heroBannerParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
