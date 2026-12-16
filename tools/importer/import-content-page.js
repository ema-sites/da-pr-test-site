/* eslint-disable */
/* global WebImporter */

import heroSplitParser from './parsers/hero-split.js';
import cardsGalleryParser from './parsers/cards-gallery.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import cardsArticleParser from './parsers/cards-article.js';
import cleanupTransformer from './transformers/wknd-trendsetters-cleanup.js';
import sectionsTransformer from './transformers/wknd-trendsetters-sections.js';

const PAGE_TEMPLATE = {
  "name": "content-page",
  "urls": [
    "https://www.wknd-trendsetters.site/blog",
    "https://www.wknd-trendsetters.site/faq",
    "https://www.wknd-trendsetters.site/fashion-insights",
    "https://www.wknd-trendsetters.site/fashion-trends-of-the-season",
    "https://www.wknd-trendsetters.site/fashion-trends-young-adults",
    "https://www.wknd-trendsetters.site/fashion-trends-young-adults-casual-sport"
  ],
  "description": "Landing page opening with a split hero (headline, text and buttons beside images), followed by stacked sections such as featured image-and-text columns, card rows, photo grids and a closing call to action",
  "blocks": [
    {
      "name": "hero-split",
      "instances": [
        "main > header.section.secondary-section"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/fashion-trends-young-adults": [
          "#main-content > header"
        ]
      }
    },
    {
      "name": "cards-feature",
      "instances": [
        "main > section.section:has(> .container > .grid-layout.desktop-3-column)"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/fashion-trends-young-adults": [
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
        "https://www.wknd-trendsetters.site/fashion-trends-young-adults": [
          "#main-content > section:nth-child(2)",
          "#main-content > section:nth-child(5) > div > div.grid-layout.desktop-4-column.tablet-2-column-1.mobile-portrait-1-column.grid-gap-sm"
        ]
      }
    },
    {
      "name": "cards-article",
      "instances": [
        "main > section.section:not(.secondary-section) .grid-layout.desktop-4-column"
      ],
      "pageInstances": {
        "https://www.wknd-trendsetters.site/fashion-trends-young-adults": [
          "#trends > div > div.grid-layout.desktop-4-column.tablet-2-column-1.mobile-portrait-1-column.grid-gap-md"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "main > header.section.secondary-section"
      ],
      "style": "light-grey",
      "blocks": [
        "hero-split"
      ],
      "defaultContent": []
    },
    {
      "id": "features",
      "name": "features",
      "selector": [
        "main > section.section:has(> .container > .grid-layout.desktop-3-column)"
      ],
      "style": null,
      "blocks": [
        "cards-feature"
      ],
      "defaultContent": []
    },
    {
      "id": "intro",
      "name": "intro",
      "selector": [
        "main > section.section.secondary-section:not(:has(.grid-layout))"
      ],
      "style": "light-grey, centered",
      "blocks": [],
      "defaultContent": [
        "main > section.section.secondary-section:not(:has(.grid-layout)) .utility-text-align-center"
      ]
    },
    {
      "id": "trends",
      "name": "trends",
      "selector": [
        "main > section.section:has(.article-card)"
      ],
      "style": "centered",
      "blocks": [
        "cards-article"
      ],
      "defaultContent": [
        "main > section.section:has(.article-card) .utility-text-align-center"
      ]
    },
    {
      "id": "gallery",
      "name": "gallery",
      "selector": [
        "main > section.section.secondary-section:has(.grid-layout)"
      ],
      "style": "light-grey, centered",
      "blocks": [
        "cards-gallery"
      ],
      "defaultContent": [
        "main > section.section.secondary-section:has(.grid-layout) .utility-text-align-center"
      ]
    },
    {
      "id": "cta",
      "name": "cta",
      "selector": [
        "main > section.section.accent-section"
      ],
      "style": "accent, centered",
      "blocks": [],
      "defaultContent": [
        "main > section.section.accent-section h2",
        "main > section.section.accent-section p",
        "main > section.section.accent-section .button-group"
      ]
    }
  ]
};

const parsers = {
  'hero-split': heroSplitParser,
  'cards-gallery': cardsGalleryParser,
  'cards-feature': cardsFeatureParser,
  'cards-article': cardsArticleParser,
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
