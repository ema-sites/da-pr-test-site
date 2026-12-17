/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-content-page.js
  var import_content_page_exports = {};
  __export(import_content_page_exports, {
    default: () => import_content_page_default
  });

  // tools/importer/parsers/hero-split.js
  function parse(element, { document, params }) {
    const heading = element.querySelector("h1, h2, h3, h4, h5, h6");
    const textCol = heading && heading.parentElement || element;
    const content = [];
    if (heading) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.innerHTML = heading.innerHTML;
      content.push(h);
    }
    textCol.querySelectorAll("p").forEach((p) => {
      if (p.closest(".button-group") || !p.textContent.trim()) return;
      const para = document.createElement("p");
      para.innerHTML = p.innerHTML;
      content.push(para);
    });
    const links = [...textCol.querySelectorAll(".button-group a, a.button")].filter((a, i, all) => all.indexOf(a) === i && a.textContent.trim());
    links.forEach((link) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href") || link.href;
      a.textContent = link.textContent.trim();
      if (link.hasAttribute("data-excat-button")) a.setAttribute("data-excat-button", "");
      if (link.classList.contains("secondary-button")) {
        const em = document.createElement("em");
        em.append(a);
        p.append(em);
      } else {
        p.append(a);
      }
      content.push(p);
    });
    const images = [...element.querySelectorAll("img")].filter((img) => !textCol.contains(img) || textCol === element).map((img) => {
      const image = document.createElement("img");
      image.src = img.src || img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      return image;
    });
    const cells = [[content, images]];
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-split", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-gallery.js
  function parse2(element, { document, params }) {
    const grid = element.matches(".grid-layout") ? element : element.querySelector(".grid-layout") || element;
    let tiles = [...grid.children].filter((tile) => tile.querySelector("img") || tile.matches("img"));
    while (tiles.length === 1 && tiles[0].children.length > 1 && tiles[0].querySelectorAll("img").length > 1) {
      tiles = [...tiles[0].children].filter((tile) => tile.querySelector("img") || tile.matches("img"));
    }
    const rows = tiles.map((tile) => {
      const img = tile.matches("img") ? tile : tile.querySelector("img");
      const image = document.createElement("img");
      image.src = img.src || img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      const caption = [];
      if (!tile.matches("img")) {
        tile.querySelectorAll("h1, h2, h3, h4, h5, h6, p, figcaption").forEach((el) => {
          if (!el.textContent.trim()) return;
          const tagName = el.matches("figcaption") ? "p" : el.tagName.toLowerCase();
          const node = document.createElement(tagName);
          node.innerHTML = el.innerHTML;
          caption.push(node);
        });
      }
      const link = tile.closest("a") || tile.querySelector("a");
      let imageCell = image;
      if (link && link.getAttribute("href") && !caption.some((c) => c.querySelector && c.querySelector("a"))) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href") || link.href;
        a.append(image);
        imageCell = a;
      }
      return { imageCell, caption };
    });
    const hasCaption = rows.some((r) => r.caption.length);
    const cells = rows.map((r) => hasCaption ? [r.imageCell, r.caption.length ? r.caption : ""] : [r.imageCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-gallery", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-feature.js
  function parse3(element, { document, params }) {
    const grid = element.matches(".grid-layout") ? element : element.querySelector(".grid-layout") || element;
    let tiles = [...grid.children].filter((tile) => tile.querySelector("img") || tile.matches("img"));
    while (tiles.length === 1 && tiles[0].children.length > 1 && tiles[0].querySelectorAll("img").length > 1) {
      tiles = [...tiles[0].children].filter((tile) => tile.querySelector("img") || tile.matches("img"));
    }
    const rows = tiles.map((tile) => {
      const img = tile.matches("img") ? tile : tile.querySelector("img");
      const image = document.createElement("img");
      image.src = img.src || img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      const caption = [];
      if (!tile.matches("img")) {
        tile.querySelectorAll("h1, h2, h3, h4, h5, h6, p, figcaption").forEach((el) => {
          if (!el.textContent.trim()) return;
          const tagName = el.matches("figcaption") ? "p" : el.tagName.toLowerCase();
          const node = document.createElement(tagName);
          node.innerHTML = el.innerHTML;
          caption.push(node);
        });
      }
      const link = tile.closest("a") || tile.querySelector("a");
      let imageCell = image;
      if (link && link.getAttribute("href") && !caption.some((c) => c.querySelector && c.querySelector("a"))) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href") || link.href;
        a.append(image);
        imageCell = a;
      }
      return { imageCell, caption };
    });
    const hasCaption = rows.some((r) => r.caption.length);
    const cells = rows.map((r) => hasCaption ? [r.imageCell, r.caption.length ? r.caption : ""] : [r.imageCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  function parse4(element, { document, params }) {
    let cards = [...element.querySelectorAll("a.article-card")];
    if (!cards.length) cards = [...element.children].filter((c) => c.querySelector("img, h1, h2, h3, h4, h5, h6"));
    const cells = cards.map((card) => {
      var _a, _b;
      const imageCell = [];
      const img = card.querySelector("img");
      if (img) {
        const image = document.createElement("img");
        image.src = img.src || img.getAttribute("src");
        image.alt = img.getAttribute("alt") || "";
        imageCell.push(image);
      }
      const textCell = [];
      const tag = card.querySelector(".article-card-meta .tag, .tag");
      if (tag && tag.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = tag.textContent.trim();
        textCell.push(p);
      }
      const date = [...card.querySelectorAll(".article-card-meta span, .article-card-meta p")].find((s) => s !== tag && s.textContent.trim());
      if (date) {
        const p = document.createElement("p");
        p.textContent = date.textContent.trim();
        textCell.push(p);
      }
      const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
      const href = card.matches("a[href]") ? card.getAttribute("href") : (_b = (_a = card.querySelector("a[href]") || {}).getAttribute) == null ? void 0 : _b.call(_a, "href");
      if (heading) {
        const h = document.createElement("h3");
        if (href) {
          const a = document.createElement("a");
          a.href = href;
          a.textContent = heading.textContent.trim();
          h.append(a);
        } else {
          h.textContent = heading.textContent.trim();
        }
        textCell.push(h);
      }
      card.querySelectorAll(".article-card-body p").forEach((p) => {
        if (p.closest(".article-card-meta") || !p.textContent.trim()) return;
        const para = document.createElement("p");
        para.textContent = p.textContent.trim();
        textCell.push(para);
      });
      return [imageCell, textCell];
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-article (bordered)", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/wknd-trendsetters-cleanup.js
  var CATALOG_CLEANUP_RULES = [];
  function normalizeUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url);
      return `${u.origin}${u.pathname}`.replace(/\/+$/, "").toLowerCase();
    } catch (e) {
      return String(url).split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase();
    }
  }
  function currentPageUrl(payload, document) {
    return payload && (payload.originalURL || payload.url || payload.params && payload.params.originalURL) || document && document.location && document.location.href || "";
  }
  function lookupByUrl(map, pageUrl) {
    if (!map) return null;
    if (Array.isArray(map)) return map;
    const target = normalizeUrl(pageUrl);
    const key = Object.keys(map).find((k) => normalizeUrl(k) === target);
    if (key) return map[key];
    const keys = Object.keys(map);
    if (!target && keys.length === 1) return map[keys[0]];
    return null;
  }
  function removeSingleMatch(root, selector) {
    let matches;
    try {
      matches = root.querySelectorAll(selector);
    } catch (e) {
      return;
    }
    if (matches.length === 1) matches[0].remove();
  }
  function replayPageCleanup(document, payload) {
    const template = payload && payload.template;
    if (!template || !template.pageCleanup) return;
    const selectors = lookupByUrl(template.pageCleanup, currentPageUrl(payload, document));
    if (!Array.isArray(selectors)) return;
    selectors.forEach((sel) => {
      if (typeof sel === "string" && sel.trim()) removeSingleMatch(document, sel);
    });
  }
  function applyCatalogRules(document, payload) {
    if (!CATALOG_CLEANUP_RULES.length) return;
    const pageUrl = normalizeUrl(currentPageUrl(payload, document));
    const main = document.querySelector("main");
    CATALOG_CLEANUP_RULES.forEach((rule) => {
      const selector = typeof rule === "string" ? rule : rule && rule.selector;
      if (!selector) return;
      const listed = (rule && Array.isArray(rule.pages) ? rule.pages : []).map(normalizeUrl);
      if (listed.includes(pageUrl)) return;
      let matches;
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((el) => {
        if (main && main.contains(el)) return;
        el.remove();
      });
    });
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === "beforeTransform") {
      replayPageCleanup(document, payload);
      applyCatalogRules(document, payload);
      document.querySelectorAll("a.button").forEach((a) => a.setAttribute("data-excat-button", ""));
    }
    if (hookName === "afterTransform") {
      const SOURCE_HOSTS = ["www.wknd-trendsetters.site", "wknd-trendsetters.site"];
      element.querySelectorAll("a[href]").forEach((a) => {
        try {
          const u = new URL(a.getAttribute("href"), "https://www.wknd-trendsetters.site/");
          if (!SOURCE_HOSTS.includes(u.hostname)) return;
          if (/\.(pdf|zip|docx?|xlsx?|pptx?)$/i.test(u.pathname)) return;
          if (/^(#|\/)/.test(a.getAttribute("href"))) return;
          a.setAttribute("href", `${u.pathname}${u.search}${u.hash}`);
        } catch (e) {
        }
      });
      element.querySelectorAll("a[data-excat-button]").forEach((a) => {
        a.removeAttribute("data-excat-button");
        if (a.closest("strong, em")) return;
        const strong = document.createElement("strong");
        a.replaceWith(strong);
        strong.append(a);
      });
      const main = document.querySelector("main");
      const chrome = [
        "a.skip-link",
        ".navbar",
        "body > header",
        "body > nav",
        "footer.footer",
        "body > footer"
      ];
      chrome.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          if (main && main.contains(el)) return;
          el.remove();
        });
      });
      WebImporter.DOMUtils.remove(element, [
        "script",
        "style",
        "noscript",
        "link",
        "iframe",
        '[id*="cookie" i]',
        '[class*="cookie" i]'
      ]);
      document.querySelectorAll("*").forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          if (attr.name.startsWith("data-astro-cid") || attr.name === "data-cf-beacon") {
            el.removeAttribute(attr.name);
          }
        });
      });
    }
  }

  // tools/importer/transformers/wknd-trendsetters-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(document, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (let i = 0; i < selectors.length; i += 1) {
      const sel = selectors[i];
      if (!sel) continue;
      try {
        const el = document.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const sections = payload && payload.template && payload.template.sections;
    if (!Array.isArray(sections) || sections.length < 2) return;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(document, section);
        if (!el || !el.parentNode) continue;
        const anchor = el.id && document.querySelector(`a[href="#${el.id}"]`) ? el.id : "";
        if (i === 0 && !section.style && !anchor) continue;
        const hr = document.createElement("hr");
        if (section.style || anchor) hr.setAttribute(MARKER, section.id);
        if (anchor) hr.setAttribute("data-excat-anchor", anchor);
        if (i === 0) hr.setAttribute("data-excat-first-section", "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const marker = document.querySelector(`hr[${MARKER}="${section.id}"]`);
        if (!marker || !marker.parentNode) continue;
        const cells = {};
        if (section.style) cells.style = section.style;
        if (marker.getAttribute("data-excat-anchor")) cells.anchor = marker.getAttribute("data-excat-anchor");
        const parent = marker.parentNode;
        let last = marker;
        let next = marker.nextElementSibling;
        while (next && next.tagName !== "HR") {
          last = next;
          next = next.nextElementSibling;
        }
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells
        });
        parent.insertBefore(metadata, last.nextSibling);
      }
      document.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => {
        if (hr.hasAttribute("data-excat-first-section")) {
          hr.remove();
        } else {
          hr.removeAttribute(MARKER);
          hr.removeAttribute("data-excat-anchor");
        }
      });
    }
  }

  // tools/importer/import-content-page.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-split": parse,
    "cards-gallery": parse2,
    "cards-feature": parse3,
    "cards-article": parse4
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_content_page_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_content_page_exports);
})();
