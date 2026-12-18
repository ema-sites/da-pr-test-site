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

  // tools/importer/import-blog.js
  var import_blog_exports = {};
  __export(import_blog_exports, {
    default: () => import_blog_default
  });

  // tools/importer/parsers/columns-intro.js
  function buttonParagraphs(group, document) {
    return [...group.querySelectorAll("a")].map((link) => {
      const a = document.createElement("a");
      a.setAttribute("href", link.getAttribute("href") || "");
      a.textContent = link.textContent.trim();
      const wrapper = document.createElement(link.classList.contains("secondary-button") ? "em" : "strong");
      wrapper.append(a);
      const p = document.createElement("p");
      p.append(wrapper);
      return p;
    });
  }
  function textContentOf(col, document) {
    const out = [];
    const walk = (node) => {
      [...node.children].forEach((child) => {
        if (child.classList.contains("button-group")) {
          out.push(...buttonParagraphs(child, document));
        } else if (/^(H[1-6]|P|UL|OL|BLOCKQUOTE|TABLE)$/.test(child.tagName)) {
          out.push(child);
        } else if (child.tagName === "A") {
          const p = document.createElement("p");
          p.append(child);
          out.push(p);
        } else if (child.tagName === "PICTURE" || child.tagName === "IMG") {
          out.push(child);
        } else {
          walk(child);
        }
      });
    };
    walk(col);
    return out;
  }
  function parse(element, { document }) {
    const grid = element.matches(".grid-layout") ? element : element.querySelector(".grid-layout") || element;
    const columns = [...grid.children];
    const textSrc = columns.find((c) => c.querySelector("h1, h2, h3, h4, h5, h6")) || columns[0];
    const otherSrc = columns.find((c) => c !== textSrc);
    const textCell = textSrc ? textContentOf(textSrc, document) : [];
    const secondCell = [];
    if (otherSrc) {
      const hasText = otherSrc.textContent.trim() !== "";
      const img = otherSrc.querySelector("picture") || otherSrc.querySelector("img");
      if (!hasText && img) secondCell.push(img);
      else secondCell.push(...textContentOf(otherSrc, document));
    }
    const cells = [[textCell, secondCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-intro", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-featured.js
  function parse2(element, { document }) {
    const columns = [...element.children];
    const textSrc = columns.find((c) => c.querySelector("h1, h2, h3, h4, h5, h6"));
    const imageSrc = columns.find((c) => c !== textSrc && c.querySelector("img, picture"));
    const imageCell = [];
    if (imageSrc) {
      const img = imageSrc.querySelector("picture") || imageSrc.querySelector("img");
      if (img) imageCell.push(img);
    }
    const textCell = [];
    if (textSrc) {
      const tag = textSrc.querySelector(".tag");
      const date = textSrc.querySelector(".paragraph-sm");
      if (tag || date) {
        const meta = document.createElement("p");
        if (tag) meta.append(tag.textContent.trim());
        if (tag && date) meta.append(document.createElement("br"));
        if (date) meta.append(date.textContent.trim());
        textCell.push(meta);
      }
      const heading = textSrc.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading) textCell.push(heading);
      textSrc.querySelectorAll(":scope > p").forEach((p) => textCell.push(p));
      textSrc.querySelectorAll(".button-group a").forEach((link) => {
        const a = document.createElement("a");
        a.setAttribute("href", link.getAttribute("href") || "");
        a.textContent = link.textContent.trim();
        const wrapper = document.createElement(link.classList.contains("secondary-button") ? "em" : "strong");
        wrapper.append(a);
        const p = document.createElement("p");
        p.append(wrapper);
        textCell.push(p);
      });
    }
    const cells = [[imageCell, textCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-featured", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  function parse3(element, { document }) {
    const cells = [];
    let cards = [...element.querySelectorAll(":scope > a.article-card")];
    if (!cards.length) cards = [...element.querySelectorAll(":scope > .article-card")];
    cards.forEach((card) => {
      const href = card.getAttribute("href") || card.querySelector("a[href]") && card.querySelector("a[href]").getAttribute("href") || "";
      const imageCell = [];
      const imgWrap = card.querySelector(".article-card-image") || card;
      const img = imgWrap.querySelector("picture") || imgWrap.querySelector("img");
      if (img) imageCell.push(img);
      const textCell = [];
      const body = card.querySelector(".article-card-body") || card;
      const tag = body.querySelector(".article-card-meta .tag, .tag");
      const date = body.querySelector(".article-card-meta .paragraph-sm, .paragraph-sm");
      if (tag || date) {
        const meta = document.createElement("p");
        if (tag) meta.append(tag.textContent.trim());
        if (tag && date) meta.append(document.createElement("br"));
        if (date) meta.append(date.textContent.trim());
        textCell.push(meta);
      }
      const srcHeading = body.querySelector("h1, h2, h3, h4, h5, h6");
      if (srcHeading) {
        const h3 = document.createElement("h3");
        const title = srcHeading.textContent.trim();
        if (href) {
          const a = document.createElement("a");
          a.setAttribute("href", href);
          a.textContent = title;
          h3.append(a);
        } else {
          h3.textContent = title;
        }
        textCell.push(h3);
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-article", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/wknd-trendsetters-cleanup.js
  var HASH_ATTR = "data-excat-hash-href";
  function markHashLinks(root) {
    root.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.setAttribute(HASH_ATTR, a.getAttribute("href"));
    });
  }
  function restoreHashLinks(root) {
    root.querySelectorAll(`a[${HASH_ATTR}]`).forEach((a) => {
      a.setAttribute("href", a.getAttribute(HASH_ATTR));
      a.removeAttribute(HASH_ATTR);
    });
    root.querySelectorAll('a[href*="#"]').forEach((a) => {
      const href = a.getAttribute("href") || "";
      const m = href.match(/^(?:https?:)?\/\/(?:www\.)?wknd-trendsetters\.site\/blog\/?(#[^#\s]+)$/i) || href.match(/^\/blog\/?(#[^#\s]+)$/i);
      if (m) a.setAttribute("href", m[1]);
    });
  }
  function stripTrackingAttributes(root) {
    root.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (attr.name.startsWith("data-astro-cid")) el.removeAttribute(attr.name);
      });
    });
  }
  var CHROME = [
    "div.navbar",
    "footer.footer",
    "a.skip-link",
    "nav#nav-menu",
    "button#nav-toggle",
    "script",
    "style",
    "noscript",
    "link",
    "iframe"
  ];
  var pageKey = (u) => {
    try {
      const { origin, pathname } = new URL(u);
      return `${origin}${pathname.replace(/\/$/, "")}`;
    } catch (e) {
      return u;
    }
  };
  function replayPageCleanup(element, payload) {
    const cleanup = payload && payload.template && payload.template.pageCleanup;
    const url = payload && payload.params && payload.params.originalURL;
    if (!cleanup || !url) return;
    const key = pageKey(url);
    const entry = Object.entries(cleanup).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => {
      let matches = [];
      try {
        matches = element.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      if (matches.length === 1) matches[0].remove();
    });
  }
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      markHashLinks(element);
      replayPageCleanup(element, payload);
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, CHROME);
      element.querySelectorAll("a.button").forEach((a) => {
        if (a.closest("strong, em")) return;
        const doc = a.ownerDocument;
        const wrap = doc.createElement(a.classList.contains("secondary-button") ? "em" : "strong");
        a.replaceWith(wrap);
        wrap.append(a);
        const group = wrap.closest(".button-group");
        if (group && group.children.length > 1) {
          const p = doc.createElement("p");
          wrap.replaceWith(p);
          p.append(wrap);
        }
      });
      restoreHashLinks(element);
      stripTrackingAttributes(element);
    }
  }

  // tools/importer/transformers/wknd-trendsetters-sections.js
  var MARK = "data-excat-section-id";
  var ANCHOR = "data-excat-section-anchor";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && template.sections;
    if (!sections || sections.length < 2) return;
    const document = element.ownerDocument || payload.document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const sectionEl = findSectionElement(element, section);
        if (!sectionEl) continue;
        const anchorId = sectionEl.getAttribute("id") || "";
        const needsMetadata = !!section.style || !!anchorId;
        if (i === 0 && !needsMetadata) continue;
        const hr = document.createElement("hr");
        hr.setAttribute(MARK, section.id);
        if (i === 0) hr.setAttribute("data-excat-first", "true");
        if (anchorId) hr.setAttribute(ANCHOR, anchorId);
        sectionEl.parentNode.insertBefore(hr, sectionEl);
      }
    }
    if (hookName === "afterTransform") {
      const markers = [...element.querySelectorAll(`hr[${MARK}]`)];
      for (let m = markers.length - 1; m >= 0; m -= 1) {
        const hr = markers[m];
        const section = sections.find((s) => s.id === hr.getAttribute(MARK));
        const anchorId = hr.getAttribute(ANCHOR);
        if (section && (section.style || anchorId)) {
          const cells = {};
          if (section.style) cells.style = section.style;
          if (anchorId) cells.id = anchorId;
          const meta = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells
          });
          let end = hr.nextElementSibling;
          while (end && end.tagName !== "HR") end = end.nextElementSibling;
          if (end) end.parentNode.insertBefore(meta, end);
          else hr.parentNode.appendChild(meta);
        }
        if (hr.getAttribute("data-excat-first") === "true") {
          hr.remove();
        } else {
          hr.removeAttribute(MARK);
          hr.removeAttribute(ANCHOR);
        }
      }
    }
  }

  // tools/importer/import-blog.js
  var PAGE_TEMPLATE = {
    "name": "blog",
    "urls": [
      "https://www.wknd-trendsetters.site/blog"
    ],
    "representativeUrl": "https://www.wknd-trendsetters.site/blog",
    "description": "Blog landing page: intro with CTAs, featured article teaser, latest articles card grid and subscribe call to action",
    "urlPattern": "/*",
    "blocks": [
      {
        "name": "columns-intro",
        "instances": [
          "header.section.secondary-section > .container > .grid-layout"
        ]
      },
      {
        "name": "columns-featured",
        "instances": [
          "section.section:not(.secondary-section):not(.accent-section) > .container > .grid-layout"
        ]
      },
      {
        "name": "cards-article",
        "instances": [
          "#articles > .container > .grid-layout",
          "section.secondary-section .grid-layout:has(> a.article-card)"
        ]
      }
    ],
    "sections": [
      {
        "id": "rc1",
        "name": "Blog intro",
        "selector": [
          "#main-content > header.section.secondary-section",
          "header.section.secondary-section"
        ],
        "style": "light-grey",
        "blocks": [
          "columns-intro"
        ],
        "defaultContent": []
      },
      {
        "id": "rc2",
        "name": "Featured article",
        "selector": [
          "#main-content > section.section:not(.secondary-section):not(.accent-section)",
          "section.section:not(.secondary-section):not(.accent-section)"
        ],
        "style": null,
        "blocks": [
          "columns-featured"
        ],
        "defaultContent": []
      },
      {
        "id": "rc3",
        "name": "Latest articles",
        "selector": [
          "#articles",
          "section.section.secondary-section:has(a.article-card)"
        ],
        "style": "light-grey, centered",
        "blocks": [
          "cards-article"
        ],
        "defaultContent": [
          "#articles > .container > .utility-text-align-center"
        ]
      },
      {
        "id": "rc4",
        "name": "Subscribe CTA",
        "selector": [
          "#main-content > section.section.accent-section",
          "section.section.accent-section"
        ],
        "style": "lime, centered",
        "blocks": [],
        "defaultContent": [
          "section.accent-section > .container > .utility-text-align-center"
        ]
      }
    ]
  };
  var parsers = {
    "columns-intro": parse,
    "columns-featured": parse2,
    "cards-article": parse3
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
    const pageKey2 = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey2(url);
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
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey2(u) === key);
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
  var import_blog_default = {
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
  return __toCommonJS(import_blog_exports);
})();
