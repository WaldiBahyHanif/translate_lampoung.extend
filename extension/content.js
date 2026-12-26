(function () {
  "use strict";

  const MAX_WORDS = 3;
  const MAX_CHARS = 30;
  const TOOLTIP_ID = "aksara-lampung-tooltip-root";
  const VIEWPORT_MARGIN = 8;
  const TOOLTIP_GAP = 8;
  const AKSARA_FONT_FAMILY = "AksaraLampungUnila";

  let dictionaryMap = null;
  let aksaraFontChecked = false;
  let aksaraFontAvailable = false;
  let aksaraFontPromise = null;
  let tooltipEl = null;
  let requestSeq = 0;

  function normalizeText(text) {
    return text.trim().replace(/\s+/g, " ");
  }

  function stripEdgePunctuation(text) {
    return text.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  }

  function getDictionary() {
    if (dictionaryMap !== null) {
      return dictionaryMap;
    }
    const map = new Map();
    const entries =
      typeof AKSARA_LAMPUNG_KAMUS !== "undefined" &&
      Array.isArray(AKSARA_LAMPUNG_KAMUS)
        ? AKSARA_LAMPUNG_KAMUS
        : [];

    for (const entry of entries) {
      if (
        entry &&
        typeof entry.id_word === "string" &&
        entry.id_word.trim() !== ""
      ) {
        const key = normalizeText(entry.id_word).toLowerCase();
        if (!map.has(key)) {
          map.set(key, entry);
        }
      }
    }
    dictionaryMap = map;
    return dictionaryMap;
  }

  function base64ToUint8Array(b64) {
    const binary = window.atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function checkAksaraFont() {
    if (aksaraFontChecked) {
      return Promise.resolve(aksaraFontAvailable);
    }
    if (aksaraFontPromise) {
      return aksaraFontPromise;
    }

    aksaraFontPromise = (async function () {
      try {
        if (
          typeof FontFace === "function" &&
          document.fonts &&
          typeof AKSARA_LAMPUNG_FONT_B64 === "string" &&
          AKSARA_LAMPUNG_FONT_B64.length > 0
        ) {
          const bytes = base64ToUint8Array(AKSARA_LAMPUNG_FONT_B64);
          const face = new FontFace(AKSARA_FONT_FAMILY, bytes);
          await face.load();
          document.fonts.add(face);
          aksaraFontAvailable = true;
        }
      } catch (_err) {
        // Jika gagal memuat font dari memori lokal, tampilkan huruf Latin saja.
        aksaraFontAvailable = false;
      }
      aksaraFontChecked = true;
      return aksaraFontAvailable;
    })();

    return aksaraFontPromise;
  }

  function lookupWord(dict, cleanedText) {
    const exactKey = cleanedText.toLowerCase();
    if (dict.has(exactKey)) {
      return dict.get(exactKey);
    }
    const stripped = stripEdgePunctuation(cleanedText).toLowerCase();
    if (stripped && dict.has(stripped)) {
      return dict.get(stripped);
    }
    return null;
  }

  function ensureTooltipElement() {
    const host = document.body || document.documentElement;
    if (tooltipEl && host.contains(tooltipEl)) {
      return tooltipEl;
    }
    tooltipEl = document.createElement("div");
    tooltipEl.id = TOOLTIP_ID;
    tooltipEl.className = "alt-tooltip";
    tooltipEl.setAttribute("role", "tooltip");
    tooltipEl.setAttribute("aria-live", "polite");
    tooltipEl.hidden = true;
    host.appendChild(tooltipEl);
    return tooltipEl;
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function hideTooltip() {
    requestSeq += 1;
    if (!tooltipEl) {
      return;
    }
    tooltipEl.hidden = true;
    tooltipEl.classList.remove("alt-tooltip--visible");
    clearChildren(tooltipEl);
  }

  function renderTooltipContent(el, originalText, entry) {
    clearChildren(el);

    const header = document.createElement("div");
    header.className = "alt-tooltip__header";

    const wordEl = document.createElement("span");
    wordEl.className = "alt-tooltip__source";
    wordEl.textContent = originalText;
    header.appendChild(wordEl);

    if (entry && entry.needs_review === true) {
      const badge = document.createElement("span");
      badge.className = "alt-tooltip__badge";
      badge.textContent = "perlu dicek";
      header.appendChild(badge);
    }

    el.appendChild(header);

    if (!entry) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "alt-tooltip__empty";
      emptyEl.textContent = "Belum ada padanan";
      el.appendChild(emptyEl);
      return;
    }

    const latinEl = document.createElement("div");
    latinEl.className = "alt-tooltip__latin";
    latinEl.textContent =
      typeof entry.lampung_latin === "string" && entry.lampung_latin.trim() !== ""
        ? entry.lampung_latin.trim()
        : "Belum ada padanan";
    el.appendChild(latinEl);

    if (
      aksaraFontAvailable &&
      typeof entry.aksara === "string" &&
      entry.aksara.trim() !== ""
    ) {
      const aksaraEl = document.createElement("div");
      aksaraEl.className = "alt-tooltip__aksara";
      aksaraEl.setAttribute("aria-hidden", "true");
      aksaraEl.textContent = entry.aksara.trim();
      el.appendChild(aksaraEl);
    }

    if (typeof entry.catatan === "string" && entry.catatan.trim() !== "") {
      const noteEl = document.createElement("div");
      noteEl.className = "alt-tooltip__note";
      noteEl.textContent = entry.catatan.trim();
      el.appendChild(noteEl);
    }
  }

  function positionTooltip(el, rect) {
    el.hidden = false;
    el.style.left = "0px";
    el.style.top = "0px";

    const tipRect = el.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.left + rect.width / 2 - tipRect.width / 2;
    if (left < VIEWPORT_MARGIN) {
      left = VIEWPORT_MARGIN;
    } else if (left + tipRect.width > viewportWidth - VIEWPORT_MARGIN) {
      left = Math.max(
        VIEWPORT_MARGIN,
        viewportWidth - tipRect.width - VIEWPORT_MARGIN
      );
    }

    let top = rect.top - tipRect.height - TOOLTIP_GAP;
    if (top < VIEWPORT_MARGIN) {
      top = rect.bottom + TOOLTIP_GAP;
    }
    if (top + tipRect.height > viewportHeight - VIEWPORT_MARGIN) {
      top = Math.max(
        VIEWPORT_MARGIN,
        viewportHeight - tipRect.height - VIEWPORT_MARGIN
      );
    }

    el.style.left = Math.round(left) + "px";
    el.style.top = Math.round(top) + "px";
    el.classList.add("alt-tooltip--visible");
  }

  function getValidSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      return null;
    }

    const cleaned = normalizeText(selection.toString());
    if (!cleaned || cleaned.length > MAX_CHARS) {
      return null;
    }

    const words = cleaned.split(" ");
    if (words.length < 1 || words.length > MAX_WORDS) {
      return null;
    }

    if (!stripEdgePunctuation(cleaned)) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      return null;
    }

    return { text: cleaned, rect: rect };
  }

  async function handleSelectionChange() {
    const selected = getValidSelection();
    if (!selected) {
      hideTooltip();
      return;
    }

    const seq = ++requestSeq;
    const dict = getDictionary();
    await checkAksaraFont();

    if (seq !== requestSeq) {
      return;
    }
    const latest = getValidSelection();
    if (!latest || latest.text !== selected.text) {
      hideTooltip();
      return;
    }

    const entry = lookupWord(dict, latest.text);
    const el = ensureTooltipElement();
    renderTooltipContent(el, latest.text, entry);
    positionTooltip(el, latest.rect);
  }

  document.addEventListener("mouseup", function () {
    window.setTimeout(handleSelectionChange, 0);
  });

  document.addEventListener("keyup", function (event) {
    if (event.key === "Escape") {
      hideTooltip();
      return;
    }
    if (event.shiftKey || event.key === "Shift") {
      window.setTimeout(handleSelectionChange, 0);
    }
  });

  document.addEventListener("mousedown", function () {
    hideTooltip();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      hideTooltip();
    }
  });

  let lastViewportWidth = window.innerWidth;
  let lastViewportHeight = window.innerHeight;

  window.addEventListener("scroll", hideTooltip, { passive: true });
  window.addEventListener(
    "resize",
    function () {
      if (
        window.innerWidth !== lastViewportWidth ||
        window.innerHeight !== lastViewportHeight
      ) {
        lastViewportWidth = window.innerWidth;
        lastViewportHeight = window.innerHeight;
        hideTooltip();
      }
    },
    { passive: true }
  );
})();
