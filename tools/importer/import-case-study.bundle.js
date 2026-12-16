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

  // tools/importer/import-case-study.js
  var import_case_study_exports = {};
  __export(import_case_study_exports, {
    default: () => import_case_study_default
  });

  // tools/importer/parsers/hero-article.js
  function parse(element, { document, params }) {
    const grid = element.querySelector(".grid-layout") || element;
    const columns = [...grid.children];
    const img = element.querySelector("img");
    const contentCol = columns.find((col) => col.querySelector("h1, h2, h3, h4, h5, h6")) || columns[columns.length - 1] || element;
    const imageCell = [];
    if (img) {
      const image = document.createElement("img");
      image.src = img.src || img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      imageCell.push(image);
    }
    const content = [];
    const crumbs = contentCol.querySelector(".breadcrumbs");
    if (crumbs) {
      const p = document.createElement("p");
      const parts = [...crumbs.querySelectorAll("a, span")].filter((el) => el.textContent.trim() && !(el.tagName === "SPAN" && el.closest("a")));
      parts.forEach((part, i) => {
        if (i > 0) p.append(document.createTextNode(" / "));
        if (part.tagName === "A") {
          const a = document.createElement("a");
          a.href = part.href || part.getAttribute("href");
          a.textContent = part.textContent.trim();
          p.append(a);
        } else {
          p.append(document.createTextNode(part.textContent.trim()));
        }
      });
      if (p.textContent.trim()) content.push(p);
    }
    const heading = contentCol.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = heading.textContent.trim();
      content.push(h);
    }
    const metaRows = [...contentCol.querySelectorAll(".flex-horizontal")].filter((row) => !row.closest(".breadcrumbs") && !row.querySelector("a"));
    metaRows.forEach((row) => {
      const text = [...row.querySelectorAll("span")].map((s) => s.textContent.trim()).filter(Boolean).join(" ");
      if (text) {
        const p = document.createElement("p");
        p.textContent = text;
        content.push(p);
      }
    });
    const tagLinks = [...contentCol.querySelectorAll("a")].filter((a) => !a.closest(".breadcrumbs") && a.textContent.trim());
    tagLinks.forEach((link) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.href || link.getAttribute("href");
      a.textContent = link.textContent.trim();
      p.append(a);
      content.push(p);
    });
    const cells = [[imageCell, content]];
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-article", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-gallery.js
  function parse2(element, { document, params }) {
    const tiles = [...element.children].filter((tile) => tile.querySelector("img"));
    const rows = tiles.map((tile) => {
      const img = tile.querySelector("img");
      const image = document.createElement("img");
      image.src = img.src || img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      const captionSrc = tile.querySelector("figcaption, p, h1, h2, h3, h4, h5, h6, .caption");
      const captionText = (captionSrc ? captionSrc.textContent : tile.textContent).trim();
      let caption = "";
      if (captionText) {
        caption = document.createElement("p");
        caption.textContent = captionText;
      }
      const link = tile.closest("a") || tile.querySelector("a");
      let imageCell = image;
      if (link && link.getAttribute("href")) {
        const a = document.createElement("a");
        a.href = link.href || link.getAttribute("href");
        a.append(image);
        imageCell = a;
      }
      return { imageCell, caption };
    });
    const hasCaption = rows.some((r) => r.caption);
    const cells = rows.map((r) => hasCaption ? [r.imageCell, r.caption || ""] : [r.imageCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-gallery", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-testimonials.js
  function copyImage(document, img) {
    if (!img) return null;
    const image = document.createElement("img");
    image.src = img.src || img.getAttribute("src");
    image.alt = img.getAttribute("alt") || "";
    return image;
  }
  function para(document, text, strong) {
    const p = document.createElement("p");
    if (strong) {
      const s = document.createElement("strong");
      s.textContent = text;
      p.append(s);
    } else {
      p.textContent = text;
    }
    return p;
  }
  function parse3(element, { document, params }) {
    const panes = [...element.querySelectorAll(".tabs-content > .tab-pane")];
    const tabs = [...element.querySelectorAll(".tab-menu > .tab-menu-link")];
    const cells = [];
    panes.forEach((pane, i) => {
      const index = pane.getAttribute("data-tab-index");
      const tab = tabs.find((t) => index !== null && t.getAttribute("data-tab-target") === index) || tabs[i];
      const tabCell = [];
      if (tab) {
        const avatar = copyImage(document, tab.querySelector(".avatar img"));
        if (avatar) tabCell.push(avatar);
        const textWrap = tab.querySelector(".avatar") ? tab.querySelector(".avatar").nextElementSibling : null;
        const lines = textWrap ? [...textWrap.children] : [];
        lines.forEach((line) => {
          const text = line.textContent.trim();
          if (text) tabCell.push(para(document, text, !!line.querySelector("strong")));
        });
      }
      const grid = pane.querySelector(".grid-layout") || pane;
      const photoCell = [];
      const photo = copyImage(document, grid.querySelector("img"));
      if (photo) photoCell.push(photo);
      const bodyCell = [];
      const body = [...grid.children].find((col) => !col.querySelector("img") && col.textContent.trim());
      if (body) {
        const header = body.firstElementChild && body.firstElementChild.tagName !== "P" ? body.firstElementChild : null;
        if (header) {
          [...header.children].forEach((line) => {
            const text = line.textContent.trim();
            if (text) bodyCell.push(para(document, text, !!line.querySelector("strong")));
          });
        }
        body.querySelectorAll(":scope > p").forEach((p) => {
          const text = p.textContent.trim();
          if (text) bodyCell.push(para(document, text, false));
        });
      }
      cells.push([tabCell, photoCell, bodyCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-testimonials", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-banner.js
  function parse4(element, { document, params }) {
    const cells = [];
    const img = element.querySelector("img.cover-image, img");
    if (img) {
      const image = document.createElement("img");
      image.src = img.src || img.getAttribute("src");
      image.alt = img.getAttribute("alt") || "";
      cells.push([image]);
    }
    const body = element.querySelector(".card-body") || element;
    const content = [];
    const heading = body.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = heading.textContent.trim();
      content.push(h);
    }
    body.querySelectorAll("p").forEach((p) => {
      if (p.closest(".button-group") || !p.textContent.trim()) return;
      const para2 = document.createElement("p");
      para2.innerHTML = p.innerHTML;
      content.push(para2);
    });
    const links = [...body.querySelectorAll(".button-group a, a.button")].filter((a, i, all) => all.indexOf(a) === i && a.textContent.trim());
    links.forEach((link) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href") || link.href;
      a.textContent = link.textContent.trim();
      if (link.hasAttribute("data-excat-button")) a.setAttribute("data-excat-button", "");
      p.append(a);
      content.push(p);
    });
    cells.push([content]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-banner", cells });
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

  // tools/importer/import-case-study.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-article": parse,
    "cards-gallery": parse2,
    "tabs-testimonials": parse3,
    "hero-banner": parse4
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
  var import_case_study_default = {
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
  return __toCommonJS(import_case_study_exports);
})();
