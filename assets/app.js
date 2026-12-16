(function () {
  "use strict";

  var ROOT = window.SITE_ROOT || "./";
  var CURRENT = (window.PAGE_PATH || "").replace(/^\/|\/$/g, "");
  var NAV = window.WIKI_NAV || [];

  function norm(p) { return (p || "").replace(/^\/|\/$/g, ""); }
  function href(p) { return ROOT + p + "index.html"; }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }

  // ---- Sidebar ---------------------------------------------------------
  function buildNav() {
    var host = document.getElementById("site-nav");
    if (!host) return;
    var ul = el("ul");
    NAV.forEach(function (item) {
      var li = el("li");
      var a = el("a", { href: href(item.path) }, item.title);
      var isCurrent = norm(item.path) === CURRENT;
      var inSection = item.children && item.children.some(function (c) { return norm(c.path) === CURRENT; });
      if (isCurrent) { a.className = "current"; a.setAttribute("aria-current", "page"); }
      li.appendChild(a);
      if (item.children) {
        li.className = "has-children" + (isCurrent || inSection ? " open" : "");
        var btn = el("button", { "class": "expand", "aria-label": "Show " + item.title + " pages",
                                 "aria-expanded": String(isCurrent || inSection) }, "\u25BE");
        btn.addEventListener("click", function () {
          var open = li.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(open));
        });
        li.appendChild(btn);
        var sub = el("ul");
        item.children.forEach(function (c) {
          var sli = el("li");
          var sa = el("a", { href: href(c.path) }, c.title);
          if (norm(c.path) === CURRENT) { sa.className = "current"; sa.setAttribute("aria-current", "page"); }
          sli.appendChild(sa);
          sub.appendChild(sli);
        });
        li.appendChild(sub);
      }
      ul.appendChild(li);
    });
    host.appendChild(ul);

    var toggle = document.getElementById("menu-toggle");
    var sidebar = document.getElementById("sidebar");
    if (toggle && sidebar) {
      toggle.addEventListener("click", function () {
        var open = sidebar.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
      });
      // On small screens, tapping outside the open menu closes it.
      document.addEventListener("click", function (e) {
        if (sidebar.classList.contains("open") && !e.target.closest("#sidebar, #menu-toggle")) {
          sidebar.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  // ---- Breadcrumbs -----------------------------------------------------
  function buildBreadcrumbs() {
    var host = document.getElementById("breadcrumbs");
    if (!host) return;
    var trail = null;
    NAV.forEach(function (item) {
      (item.children || []).forEach(function (c) {
        if (norm(c.path) === CURRENT) trail = [item, c];
      });
    });
    if (!trail) { host.remove(); return; }
    host.appendChild(el("a", { href: href(trail[0].path) }, trail[0].title));
    host.appendChild(el("span", { "class": "sep", "aria-hidden": "true" }, "/"));
    host.appendChild(el("span", null, trail[1].title));
  }

  // ---- "On this page" table of contents --------------------------------
  function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  }
  function buildToc() {
    var content = document.getElementById("content");
    content.querySelectorAll("h2, h3").forEach(function (h) {
      if (!h.id) h.id = slug(h.textContent);
      var a = el("a", { "class": "anchor", href: "#" + h.id, "aria-label": "Link to this section" }, "#");
      h.appendChild(a);
    });
    var toc = content.querySelector("nav.toc");
    if (!toc) return;
    toc.appendChild(el("p", { "class": "toc-title" }, "On this page"));
    var ol = el("ol"), lastLi = null, subOl = null;
    content.querySelectorAll("h2, h3").forEach(function (h) {
      var text = h.firstChild ? h.firstChild.textContent : h.textContent;
      var li = el("li");
      li.appendChild(el("a", { href: "#" + h.id }, text));
      if (h.tagName === "H2" || !lastLi) {
        ol.appendChild(li); lastLi = li; subOl = null;
      } else {
        if (!subOl) { subOl = el("ol"); lastLi.appendChild(subOl); }
        subOl.appendChild(li);
      }
    });
    toc.appendChild(ol);
  }

  // ---- Search ----------------------------------------------------------
  // Fetches each page listed in nav.js the first time someone searches,
  // then matches against page titles and text. No build step needed.
  var index = null;
  function flatPages() {
    var out = [];
    NAV.forEach(function (item) {
      out.push({ title: item.title, path: item.path, section: null });
      (item.children || []).forEach(function (c) { out.push({ title: c.title, path: c.path, section: item.title }); });
    });
    return out;
  }
  function loadIndex() {
    if (index) return index;
    index = Promise.all(flatPages().map(function (p) {
      return fetch(href(p.path))
        .then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (htmlText) {
          var doc = new DOMParser().parseFromString(htmlText, "text/html");
          var main = doc.getElementById("content");
          if (main) main.querySelectorAll("nav, script").forEach(function (n) { n.remove(); });
          p.text = main ? main.textContent.replace(/\s+/g, " ").trim() : "";
          return p;
        })
        .catch(function () { p.text = ""; return p; });
    }));
    return index;
  }
  function snippet(text, q) {
    var i = text.toLowerCase().indexOf(q);
    if (i < 0) return text.slice(0, 110) + (text.length > 110 ? "\u2026" : "");
    var start = Math.max(0, i - 45);
    return (start > 0 ? "\u2026" : "") + text.slice(start, i + q.length + 65) + "\u2026";
  }
  function setupSearch() {
    var input = document.getElementById("search-input");
    var box = document.getElementById("search-results");
    if (!input || !box) return;
    var active = -1;

    function render(results, q) {
      box.innerHTML = "";
      active = -1;
      if (!q) { box.hidden = true; return; }
      if (!results.length) {
        box.appendChild(el("p", { "class": "empty" }, "No pages match \u201C" + q + "\u201D."));
      } else {
        results.slice(0, 8).forEach(function (r) {
          var a = el("a", { href: href(r.path), "class": "result" });
          a.appendChild(el("span", { "class": "r-title" }, (r.section ? r.section + " \u203A " : "") + r.title));
          a.appendChild(el("span", { "class": "r-snip" }, snippet(r.text, q)));
          box.appendChild(a);
        });
      }
      box.hidden = false;
    }

    function run() {
      var q = input.value.trim().toLowerCase();
      if (!q) { render([], ""); return; }
      loadIndex().then(function (pages) {
        if (input.value.trim().toLowerCase() !== q) return;
        var words = q.split(/\s+/);
        var scored = pages.map(function (p) {
          var t = p.title.toLowerCase(), body = p.text.toLowerCase(), score = 0;
          for (var i = 0; i < words.length; i++) {
            var w = words[i];
            if (t.indexOf(w) >= 0) score += 10;
            else if (body.indexOf(w) >= 0) score += 1;
            else return { p: p, score: 0 };
          }
          return { p: p, score: score };
        }).filter(function (s) { return s.score > 0; })
          .sort(function (a, b) { return b.score - a.score; })
          .map(function (s) { return s.p; });
        render(scored, q);
      });
    }

    input.addEventListener("input", run);
    input.addEventListener("focus", function () { loadIndex(); if (input.value) run(); });
    input.addEventListener("keydown", function (e) {
      var items = box.querySelectorAll("a.result");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!items.length) return;
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach(function (a, i) { a.classList.toggle("active", i === active); });
      } else if (e.key === "Enter" && items.length) {
        e.preventDefault();
        window.location.href = items[Math.max(active, 0)].href;
      } else if (e.key === "Escape") {
        input.value = ""; render([], "");
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".search")) box.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    });
  }

  // ---- Back to top -------------------------------------------------------
  function setupBackToTop() {
    var a = document.getElementById("back-to-top");
    if (a) a.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  // Open links to other sites in a new tab, including any added to pages later.
  function externalLinksNewTab() {
    document.querySelectorAll('a[href^="http://"], a[href^="https://"]').forEach(function (a) {
      if (a.host === window.location.host) return;
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  buildNav();
  buildBreadcrumbs();
  externalLinksNewTab();
  buildToc();
  setupSearch();
  setupBackToTop();
})();
