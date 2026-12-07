(() => {
  const PAGE_SIZE = 60;
  const CLASSIC_TITLES = [
    "周易",
    "易经",
    "梅花易数",
    "增删卜易",
    "火珠林",
    "卜筮全书",
    "奇门遁甲",
    "大六壬",
    "三命通会",
    "穷通宝鉴",
    "紫微斗数",
    "风水"
  ];

  const state = {
    catalog: null,
    booksById: new Map(),
    filteredBooks: [],
    visibleCount: PAGE_SIZE,
    mode: "library", // library | reader | divination
    category: "ALL",
    dynasty: "ALL",
    sort: "default",
    query: "",
    onlyFav: false,
    onlyRecent: false,
    favorites: new Set(JSON.parse(localStorage.getItem("yixue_favs") || "[]")),
    progress: JSON.parse(localStorage.getItem("yixue_progress") || "{}"),
    recent: JSON.parse(localStorage.getItem("yixue_recent") || "[]"),
    theme: localStorage.getItem("yixue_theme") || "paper",
    fontSize: Number(localStorage.getItem("yixue_fontSize") || 19),
    smartReflow: localStorage.getItem("yixue_reflow") !== "false",

    // Reader state
    currentBook: null,
    currentSections: [],
    currentChapterIdx: 0,
    inBookQuery: "",
    tocFilter: ""
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    siteStats: $("siteStats"),
    brandHome: $("brandHome"),
    navLibraryBtn: $("navLibraryBtn"),
    navDivinationBtn: $("navDivinationBtn"),
    libraryView: $("libraryView"),
    readerView: $("readerView"),
    divinationView: $("divinationView"),
    searchInput: $("searchInput"),
    clearSearchBtn: $("clearSearchBtn"),
    dynastySelect: $("dynastySelect"),
    sortSelect: $("sortSelect"),
    favFilterBtn: $("favFilterBtn"),
    recentFilterBtn: $("recentFilterBtn"),
    categoryTabs: $("categoryTabs"),
    classicsStrip: $("classicsStrip"),
    resultsSummary: $("resultsSummary"),
    activeFilterHint: $("activeFilterHint"),
    bookGrid: $("bookGrid"),
    loadMoreWrap: $("loadMoreWrap"),
    loadMoreBtn: $("loadMoreBtn"),

    backToLibraryBtn: $("backToLibraryBtn"),
    toggleTocBtn: $("toggleTocBtn"),
    readerTitle: $("readerTitle"),
    readerMeta: $("readerMeta"),
    inBookSearchInput: $("inBookSearchInput"),
    fontMinusBtn: $("fontMinusBtn"),
    fontPlusBtn: $("fontPlusBtn"),
    reflowToggleBtn: $("reflowToggleBtn"),
    readerFavBtn: $("readerFavBtn"),
    tocSidebar: $("tocSidebar"),
    tocFilterInput: $("tocFilterInput"),
    tocList: $("tocList"),
    readerContentPane: $("readerContentPane"),
    searchBanner: $("searchBanner"),
    searchBannerText: $("searchBannerText"),
    clearInBookSearchBtn: $("clearInBookSearchBtn"),
    articleContainer: $("articleContainer")
  };

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("yixue_theme", theme);
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === theme);
    });
  }

  function applyFontSize(size) {
    state.fontSize = Math.max(14, Math.min(28, size));
    document.documentElement.style.setProperty("--reader-size", `${state.fontSize}px`);
    localStorage.setItem("yixue_fontSize", String(state.fontSize));
  }

  function switchMode(mode, updateHash = true) {
    state.mode = mode;
    els.libraryView.classList.toggle("hidden", mode !== "library");
    els.readerView.classList.toggle("hidden", mode !== "reader");
    els.divinationView.classList.toggle("hidden", mode !== "divination");

    els.navLibraryBtn.classList.toggle("active", mode === "library" || mode === "reader");
    els.navDivinationBtn.classList.toggle("active", mode === "divination");

    if (updateHash) {
      if (mode === "divination") {
        history.replaceState(null, "", "#divination");
      } else if (mode === "library") {
        history.replaceState(null, "", location.pathname + location.search);
      }
    }
  }

  function saveFavorites() {
    localStorage.setItem("yixue_favs", JSON.stringify([...state.favorites]));
  }

  function saveProgress(bookId, chapterIdx) {
    state.progress[bookId] = chapterIdx;
    localStorage.setItem("yixue_progress", JSON.stringify(state.progress));
    state.recent = [bookId, ...state.recent.filter((id) => id !== bookId)].slice(0, 40);
    localStorage.setItem("yixue_recent", JSON.stringify(state.recent));
  }

  function formatChars(chars) {
    if (chars >= 10000) return `${(chars / 10000).toFixed(1)} 万字`;
    return `${chars} 字`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // ===== Catalog Loading =====
  async function init() {
    applyTheme(state.theme);
    applyFontSize(state.fontSize);
    els.reflowToggleBtn.classList.toggle("active", state.smartReflow);
    bindEvents();

    if (window.YiXueDivination) {
      window.YiXueDivination.init();
    }

    try {
      const resp = await fetch("data/catalog.json");
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.catalog = await resp.json();
      state.catalog.books.forEach((b) => state.booksById.set(b.id, b));

      const totalWan = Math.round(state.catalog.totalChars / 10000).toLocaleString();
      els.siteStats.textContent = `收录 ${state.catalog.totalBooks} 部易学术数典籍 · 约 ${totalWan} 万字`;

      renderFilters();
      renderClassicsStrip();
      applyFiltersAndRender();
      handleHashRoute();
    } catch (err) {
      els.siteStats.textContent = "目录加载失败";
      els.bookGrid.innerHTML = `<div class="empty-state">无法加载典籍目录 data/catalog.json。<br>若您在本地双击打开 HTML，请使用本地 HTTP 服务（如 python -m http.server）或部署至 GitHub Pages 后访问。</div>`;
      console.error(err);
    }
  }

  function renderFilters() {
    const cats = [["ALL", state.catalog.totalBooks], ...state.catalog.categories];
    els.categoryTabs.innerHTML = `<span class="quick-label">分类：</span>` + cats
      .map(([cat, count]) => {
        const label = cat === "ALL" ? "全部" : cat;
        const active = state.category === cat ? "active" : "";
        return `<button class="pill-btn ${active}" data-cat="${escapeHtml(cat)}">${escapeHtml(label)}<span class="count">${count}</span></button>`;
      })
      .join("");

    els.dynastySelect.innerHTML = `<option value="ALL">全部时期 (${state.catalog.totalBooks})</option>` +
      state.catalog.dynasties
        .map(([dyn, count]) => `<option value="${escapeHtml(dyn)}">${escapeHtml(dyn)} (${count})</option>`)
        .join("");
  }

  function renderClassicsStrip() {
    const found = [];
    for (const kw of CLASSIC_TITLES) {
      const match =
        state.catalog.books.find((b) => b.title === kw) ||
        state.catalog.books.find((b) => b.title.includes(kw));
      if (match && !found.some((f) => f.id === match.id)) {
        found.push(match);
      }
    }
    els.classicsStrip.innerHTML =
      `<span class="quick-label">经典直达：</span>` +
      found
        .map((b) => `<button class="classic-chip" data-book-id="${b.id}">《${escapeHtml(b.title)}》</button>`)
        .join("");
  }

  function applyFiltersAndRender() {
    if (!state.catalog) return;
    const q = state.query.trim().toLowerCase();
    let list = state.catalog.books.filter((b) => {
      if (state.category !== "ALL" && b.category !== state.category) return false;
      if (state.dynasty !== "ALL" && b.dynasty !== state.dynasty) return false;
      if (state.onlyFav && !state.favorites.has(b.id)) return false;
      if (state.onlyRecent && !state.recent.includes(b.id)) return false;
      if (q) {
        const hay = `${b.title} ${b.author} ${b.dynasty} ${b.dynastyRaw} ${b.category} ${b.source || ""} ${b.summary || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.onlyRecent) {
      const order = new Map(state.recent.map((id, i) => [id, i]));
      list.sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
    } else if (state.sort === "chars_desc") {
      list.sort((a, b) => b.chars - a.chars);
    } else if (state.sort === "chapters_desc") {
      list.sort((a, b) => b.chapters - a.chapters);
    } else if (state.sort === "title_asc") {
      list.sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
    }

    state.filteredBooks = list;
    state.visibleCount = PAGE_SIZE;
    renderBookGrid();
  }

  function renderBookGrid() {
    const total = state.filteredBooks.length;
    const slice = state.filteredBooks.slice(0, state.visibleCount);

    els.resultsSummary.textContent = `共找到 ${total} 部典籍（当前显示 ${slice.length} 部）`;

    if (total === 0) {
      els.bookGrid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">未找到匹配的典籍，试试换个关键词或切换分类。</div>`;
      els.loadMoreWrap.classList.add("hidden");
      return;
    }

    els.bookGrid.innerHTML = slice
      .map((b) => {
        const isFav = state.favorites.has(b.id);
        const prog = state.progress[b.id];
        const progHtml =
          typeof prog === "number"
            ? `<span class="progress-badge">已读第 ${prog + 1} 篇</span>`
            : `<span>${b.chapters || 1} 篇</span>`;
        const srcHtml = b.source ? `<span class="book-src-tag">${escapeHtml(b.source)}</span>` : "";
        return `
          <article class="book-card" data-book-id="${b.id}">
            <div>
              <div class="book-card-top">
                <div class="book-tags">
                  <span class="book-cat-tag">${escapeHtml(b.category)}</span>
                  ${srcHtml}
                </div>
                <button class="fav-icon-btn ${isFav ? "active" : ""}" data-fav-id="${b.id}" title="${isFav ? "取消收藏" : "加入收藏"}">${isFav ? "★" : "☆"}</button>
              </div>
              <h3 class="book-title" style="margin-top:10px;">《${escapeHtml(b.title)}》</h3>
              <div class="book-meta" style="margin-top:6px;">
                <span>著/整：${escapeHtml(b.author)}</span>
                <span>时期：${escapeHtml(b.dynastyRaw || b.dynasty)}</span>
              </div>
            </div>
            <div class="book-footer">
              <span>${formatChars(b.chars)}</span>
              ${progHtml}
            </div>
          </article>
        `;
      })
      .join("");

    els.loadMoreWrap.classList.toggle("hidden", state.visibleCount >= total);
  }

  // ===== Enhanced Book Parser (Supports Markdown # / ## Headings + <篇名> tags) =====
  function parseBookSections(rawText, book) {
    const cleanRaw = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const lines = cleanRaw.split("\n");
    const sections = [];
    let currentGroup = "";
    let currentTitle = book.title;
    let buffer = [];
    let inFence = false;

    const flush = () => {
      const content = buffer.join("\n").trim();
      if (content) {
        sections.push({
          group: currentGroup,
          title: currentTitle || `第 ${sections.length + 1} 节`,
          content
        });
      }
      buffer = [];
    };

    // Detect whether file uses <篇名> or Markdown headings (# / ##)
    const hasLegacyTag = cleanRaw.includes("<篇名>");
    const h2Count = (cleanRaw.match(/^##\s+.+/gm) || []).length;
    const h1Count = (cleanRaw.match(/^#\s+.+/gm) || []).length;

    if (hasLegacyTag) {
      let seenFirst = false;
      for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();
        if (trimmed.startsWith("<目录>")) {
          const grp = trimmed.slice(4).trim();
          if (grp) currentGroup = grp;
          continue;
        }
        if (trimmed.startsWith("<篇名>")) {
          const heading = trimmed.slice(4).trim();
          if (!seenFirst && i < 10 && heading === book.title) {
            seenFirst = true;
            currentTitle = "题录与简介";
            continue;
          }
          flush();
          seenFirst = true;
          currentTitle = heading || `第 ${sections.length + 1} 篇`;
          continue;
        }
        buffer.push(lines[i]);
      }
      flush();
    } else if (h2Count >= 2 || h1Count >= 2) {
      // Split by Markdown # (group) and ## (section) or # (section if few ##)
      const splitOnH2 = h2Count >= 2;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim().startsWith("```")) {
          inFence = !inFence;
          buffer.push(line);
          continue;
        }
        if (!inFence) {
          const m1 = line.match(/^#\s+(.+)$/);
          const m2 = line.match(/^##\s+(.+)$/);
          if (splitOnH2 && m1) {
            flush();
            currentGroup = m1[1].trim();
            currentTitle = `${currentGroup} · 导言`;
            continue;
          }
          if ((splitOnH2 && m2) || (!splitOnH2 && m1)) {
            flush();
            currentTitle = (m2 ? m2[1] : m1[1]).trim();
            continue;
          }
        }
        buffer.push(line);
      }
      flush();
    } else {
      buffer = lines;
      flush();
    }

    // Fallback chunking for very long single-section texts
    if (sections.length <= 1 && cleanRaw.length > 15000) {
      const full = sections[0] ? sections[0].content : cleanRaw;
      const chunkLines = full.split("\n");
      const chunked = [];
      let buf = [];
      let len = 0;
      for (const l of chunkLines) {
        buf.push(l);
        len += l.length;
        if (len >= 6000 && l.trim() === "") {
          chunked.push({
            group: "正文分页",
            title: `第 ${chunked.length + 1} 节`,
            content: buf.join("\n").trim()
          });
          buf = [];
          len = 0;
        }
      }
      if (buf.length) {
        chunked.push({
          group: "正文分页",
          title: `第 ${chunked.length + 1} 节`,
          content: buf.join("\n").trim()
        });
      }
      if (chunked.length > 1) return chunked;
    }

    return sections.length ? sections : [{ group: "", title: book.title, content: cleanRaw }];
  }

  // ===== Lightweight Markdown + Classical Text Renderer =====
  function renderInline(text, qRegex) {
    let html = escapeHtml(text);
    // Bold **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Inline code `code`
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    // Classical inline notes \x...\x
    html = html.replace(/\\[xX]([^\\]+?)\\[xX]/g, '<span class="inline-note">$1</span>');
    html = html.replace(/\\[rzes]/g, "");
    // Field labels
    html = html.replace(/^(书名：|作者：|朝代：|时期：|来源：|分类：|注：)/, '<span class="field-label">$1</span>');

    if (qRegex) {
      html = html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, t) => {
        if (tag) return tag;
        return t.replace(qRegex, (hit) => `<mark>${hit}</mark>`);
      });
    }
    return html;
  }

  function formatSectionHtml(content, query) {
    const qRegex = query ? new RegExp(escapeRegex(query), "gi") : null;
    const lines = content.split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Code fence
      if (trimmed.startsWith("```")) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing fence
        out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        continue;
      }

      // Horizontal rule
      if (/^[-*_]{3,}$/.test(trimmed)) {
        out.push("<hr />");
        i++;
        continue;
      }

      // Headings
      const hm = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = Math.min(4, Math.max(2, hm[1].length));
        out.push(`<h${lvl}>${renderInline(hm[2], qRegex)}</h${lvl}>`);
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push(`<blockquote>${qLines.map((l) => renderInline(l, qRegex)).join("<br />")}</blockquote>`);
        continue;
      }

      // Markdown Table
      if (trimmed.includes("|") && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1].trim())) {
        const parseRow = (r) =>
          r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const headers = parseRow(trimmed);
        i += 2; // skip header and divider
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().includes("|")) {
          bodyRows.push(parseRow(lines[i]));
          i++;
        }
        const thHtml = headers.map((h) => `<th>${renderInline(h, qRegex)}</th>`).join("");
        const tbHtml = bodyRows
          .map((row) => `<tr>${row.map((c) => `<td>${renderInline(c, qRegex)}</td>`).join("")}</tr>`)
          .join("");
        out.push(`<div class="md-table-wrap"><table><thead><tr>${thHtml}</tr></thead><tbody>${tbHtml}</tbody></table></div>`);
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
          i++;
        }
        out.push(`<ul>${items.map((it) => `<li>${renderInline(it, qRegex)}</li>`).join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        out.push(`<ol>${items.map((it) => `<li>${renderInline(it, qRegex)}</li>`).join("")}</ol>`);
        continue;
      }

      // Regular paragraph (with smart reflow for classical text)
      let para = trimmed;
      i++;
      if (state.smartReflow) {
        while (i < lines.length) {
          const next = lines[i].trim();
          if (
            !next ||
            /^(#{1,4}\s|```|>|[-*+]\s|\d+\.\s|[-*_]{3,}$)/.test(next) ||
            (next.includes("|") && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) ||
            /^(书名|作者|朝代|时期|来源|分类|按|又|注|歌曰|【)/.test(next) ||
            /^[一二三四五六七八九十百千]+[、．.]/.test(next) ||
            (/[。！？；：”」』]$/.test(para) && para.length < 40)
          ) {
            break;
          }
          para += next;
          i++;
        }
      }

      const noIndent = /^(书名|作者|朝代|时期|来源|分类|【|\*\*)/.test(para) ? "no-indent" : "";
      out.push(`<p class="${noIndent}">${renderInline(para, qRegex)}</p>`);
    }

    return out.join("");
  }

  // ===== Reader View =====
  async function openBook(bookId, chapterIdx = null, updateHash = true) {
    const book = state.booksById.get(Number(bookId));
    if (!book) return;

    state.currentBook = book;
    state.inBookQuery = "";
    state.tocFilter = "";
    els.inBookSearchInput.value = "";
    els.tocFilterInput.value = "";
    els.searchBanner.classList.add("hidden");

    switchMode("reader", false);
    els.readerTitle.textContent = `《${book.title}》`;
    els.readerMeta.textContent = `${book.author} · ${book.dynastyRaw || book.dynasty} · ${formatChars(book.chars)}`;
    updateReaderFavBtn();

    els.articleContainer.innerHTML = `<div class="loading-state">正在展开《${escapeHtml(book.title)}》...</div>`;
    els.tocList.innerHTML = `<div class="loading-state">解析目录中...</div>`;

    if (window.innerWidth <= 860) {
      els.tocSidebar.classList.add("collapsed");
    } else {
      els.tocSidebar.classList.remove("collapsed");
    }

    try {
      const resp = await fetch(`books/${encodeURIComponent(book.file)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const rawText = await resp.text();
      state.currentSections = parseBookSections(rawText, book);

      const saved = state.progress[book.id];
      const targetIdx =
        chapterIdx !== null
          ? Math.max(0, Math.min(state.currentSections.length - 1, Number(chapterIdx)))
          : typeof saved === "number"
          ? Math.max(0, Math.min(state.currentSections.length - 1, saved))
          : 0;

      renderToc();
      renderChapter(targetIdx, updateHash);
    } catch (err) {
      els.articleContainer.innerHTML = `<div class="empty-state">加载典籍失败：${escapeHtml(err.message)}</div>`;
      console.error(err);
    }
  }

  function renderToc() {
    const filter = state.tocFilter.trim().toLowerCase();
    const q = state.inBookQuery.trim();
    const qLower = q.toLowerCase();
    let lastGroup = "";
    const parts = [];
    let totalMatches = 0;

    state.currentSections.forEach((sec, idx) => {
      let matchCount = 0;
      if (q) {
        const hay = `${sec.title}\n${sec.content}`.toLowerCase();
        let pos = 0;
        while ((pos = hay.indexOf(qLower, pos)) !== -1) {
          matchCount++;
          pos += qLower.length;
        }
        totalMatches += matchCount;
        if (matchCount === 0) return;
      }

      if (filter && !sec.title.toLowerCase().includes(filter) && !sec.group.toLowerCase().includes(filter)) {
        return;
      }

      if (sec.group && sec.group !== lastGroup) {
        parts.push(`<div class="toc-group">${escapeHtml(sec.group)}</div>`);
        lastGroup = sec.group;
      }

      const active = idx === state.currentChapterIdx ? "active" : "";
      const badge = matchCount > 0 ? `<span class="toc-match-badge">${matchCount}</span>` : "";
      parts.push(
        `<button class="toc-item ${active}" data-ch-idx="${idx}"><span>${escapeHtml(sec.title)}</span>${badge}</button>`
      );
    });

    if (q) {
      els.searchBanner.classList.remove("hidden");
      els.searchBannerText.textContent = `书内检索「${q}」：共命中 ${totalMatches} 处，已筛选出左侧包含该词的篇目。`;
    } else {
      els.searchBanner.classList.add("hidden");
    }

    els.tocList.innerHTML = parts.length
      ? parts.join("")
      : `<div class="loading-state">未找到匹配篇目</div>`;
  }

  function renderChapter(idx, updateHash = true) {
    if (!state.currentSections.length) return;
    state.currentChapterIdx = Math.max(0, Math.min(state.currentSections.length - 1, idx));
    const sec = state.currentSections[state.currentChapterIdx];
    saveProgress(state.currentBook.id, state.currentChapterIdx);

    if (updateHash) {
      const targetHash = `#book=${state.currentBook.id}&ch=${state.currentChapterIdx}`;
      if (location.hash !== targetHash) {
        history.replaceState(null, "", targetHash);
      }
    }

    const prevSec = state.currentSections[state.currentChapterIdx - 1];
    const nextSec = state.currentSections[state.currentChapterIdx + 1];

    els.articleContainer.innerHTML = `
      ${sec.group ? `<div class="chapter-group-label">${escapeHtml(sec.group)}</div>` : ""}
      <h1 class="chapter-title">${escapeHtml(sec.title)}</h1>
      <div class="chapter-text">${formatSectionHtml(sec.content, state.inBookQuery.trim())}</div>
      <nav class="chapter-nav">
        <button class="nav-btn" id="prevChapterBtn" ${!prevSec ? "disabled" : ""}>
          ← 上一篇${prevSec ? `：${escapeHtml(prevSec.title)}` : ""}
        </button>
        <button class="nav-btn" id="nextChapterBtn" ${!nextSec ? "disabled" : ""}>
          下一篇${nextSec ? `：${escapeHtml(nextSec.title)}` : ""} →
        </button>
      </nav>
    `;

    els.readerContentPane.scrollTop = 0;

    els.tocList.querySelectorAll(".toc-item").forEach((btn) => {
      const isAct = Number(btn.dataset.chIdx) === state.currentChapterIdx;
      btn.classList.toggle("active", isAct);
      if (isAct) btn.scrollIntoView({ block: "nearest" });
    });

    const prevBtn = $("prevChapterBtn");
    const nextBtn = $("nextChapterBtn");
    if (prevBtn && prevSec) prevBtn.addEventListener("click", () => renderChapter(state.currentChapterIdx - 1));
    if (nextBtn && nextSec) nextBtn.addEventListener("click", () => renderChapter(state.currentChapterIdx + 1));
  }

  function closeReader(updateHash = true) {
    state.currentBook = null;
    switchMode("library", updateHash);
    renderBookGrid();
  }

  function updateReaderFavBtn() {
    if (!state.currentBook) return;
    const isFav = state.favorites.has(state.currentBook.id);
    els.readerFavBtn.textContent = isFav ? "★ 已收藏" : "☆ 收藏";
    els.readerFavBtn.classList.toggle("active", isFav);
  }

  function toggleFav(bookId) {
    const id = Number(bookId);
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavorites();
    updateReaderFavBtn();
    if (state.mode === "library") {
      applyFiltersAndRender();
    }
  }

  // Workbench -> Library linkage
  function jumpToTopic(keyword) {
    if (!state.catalog) return;
    // Try opening exact/best matching book directly if keyword is a known book title
    const exact = state.catalog.books.find((b) => b.title.includes(keyword));
    if (exact && keyword.length >= 2 && ["梅花易数", "增删卜易", "火珠林", "周易"].includes(keyword)) {
      openBook(exact.id);
      return;
    }
    // Otherwise jump to library with search query filled
    state.category = "ALL";
    state.dynasty = "ALL";
    state.onlyFav = false;
    state.onlyRecent = false;
    state.query = keyword;
    els.searchInput.value = keyword;
    els.clearSearchBtn.classList.toggle("hidden", !keyword);
    els.dynastySelect.value = "ALL";
    els.favFilterBtn.classList.remove("active");
    els.recentFilterBtn.classList.remove("active");
    els.categoryTabs.querySelectorAll(".pill-btn").forEach((el) => {
      el.classList.toggle("active", el.dataset.cat === "ALL");
    });
    switchMode("library", true);
    applyFiltersAndRender();
  }

  window.YiXueApp = { jumpToTopic, openBook };

  function handleHashRoute() {
    const h = location.hash;
    if (h === "#divination") {
      switchMode("divination", false);
      return;
    }
    const m = h.match(/^#book=(\d+)(?:&ch=(\d+))?/);
    if (m) {
      openBook(Number(m[1]), m[2] !== undefined ? Number(m[2]) : null, false);
    } else if (state.mode !== "library") {
      closeReader(false);
    }
  }

  function bindEvents() {
    document.querySelectorAll(".theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.theme));
    });

    els.brandHome.addEventListener("click", () => closeReader(true));
    els.navLibraryBtn.addEventListener("click", () => closeReader(true));
    els.navDivinationBtn.addEventListener("click", () => switchMode("divination", true));

    let searchTimer = null;
    els.searchInput.addEventListener("input", () => {
      state.query = els.searchInput.value;
      els.clearSearchBtn.classList.toggle("hidden", !state.query);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(applyFiltersAndRender, 150);
    });

    els.clearSearchBtn.addEventListener("click", () => {
      els.searchInput.value = "";
      state.query = "";
      els.clearSearchBtn.classList.add("hidden");
      applyFiltersAndRender();
    });

    els.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.dataset.cat;
      els.categoryTabs.querySelectorAll(".pill-btn").forEach((el) => {
        el.classList.toggle("active", el.dataset.cat === state.category);
      });
      applyFiltersAndRender();
    });

    els.dynastySelect.addEventListener("change", () => {
      state.dynasty = els.dynastySelect.value;
      applyFiltersAndRender();
    });

    els.sortSelect.addEventListener("change", () => {
      state.sort = els.sortSelect.value;
      applyFiltersAndRender();
    });

    els.favFilterBtn.addEventListener("click", () => {
      state.onlyFav = !state.onlyFav;
      if (state.onlyFav) state.onlyRecent = false;
      els.favFilterBtn.classList.toggle("active", state.onlyFav);
      els.recentFilterBtn.classList.toggle("active", state.onlyRecent);
      applyFiltersAndRender();
    });

    els.recentFilterBtn.addEventListener("click", () => {
      state.onlyRecent = !state.onlyRecent;
      if (state.onlyRecent) state.onlyFav = false;
      els.recentFilterBtn.classList.toggle("active", state.onlyRecent);
      els.favFilterBtn.classList.toggle("active", state.onlyFav);
      applyFiltersAndRender();
    });

    els.classicsStrip.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-book-id]");
      if (btn) openBook(Number(btn.dataset.bookId));
    });

    els.bookGrid.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav-id]");
      if (favBtn) {
        e.stopPropagation();
        toggleFav(favBtn.dataset.favId);
        return;
      }
      const card = e.target.closest("[data-book-id]");
      if (card) openBook(Number(card.dataset.bookId));
    });

    els.loadMoreBtn.addEventListener("click", () => {
      state.visibleCount += PAGE_SIZE;
      renderBookGrid();
    });

    els.backToLibraryBtn.addEventListener("click", () => closeReader(true));
    els.toggleTocBtn.addEventListener("click", () => els.tocSidebar.classList.toggle("collapsed"));
    els.fontMinusBtn.addEventListener("click", () => applyFontSize(state.fontSize - 2));
    els.fontPlusBtn.addEventListener("click", () => applyFontSize(state.fontSize + 2));

    els.reflowToggleBtn.addEventListener("click", () => {
      state.smartReflow = !state.smartReflow;
      localStorage.setItem("yixue_reflow", String(state.smartReflow));
      els.reflowToggleBtn.classList.toggle("active", state.smartReflow);
      renderChapter(state.currentChapterIdx, false);
    });

    els.readerFavBtn.addEventListener("click", () => {
      if (state.currentBook) toggleFav(state.currentBook.id);
    });

    els.tocList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ch-idx]");
      if (!btn) return;
      renderChapter(Number(btn.dataset.chIdx));
      if (window.innerWidth <= 860) els.tocSidebar.classList.add("collapsed");
    });

    els.tocFilterInput.addEventListener("input", () => {
      state.tocFilter = els.tocFilterInput.value;
      renderToc();
    });

    els.inBookSearchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        state.inBookQuery = els.inBookSearchInput.value.trim();
        renderToc();
        const firstHit = els.tocList.querySelector(".toc-item");
        if (firstHit) renderChapter(Number(firstHit.dataset.chIdx));
        else renderChapter(state.currentChapterIdx, false);
      }
    });

    els.clearInBookSearchBtn.addEventListener("click", () => {
      state.inBookQuery = "";
      els.inBookSearchInput.value = "";
      renderToc();
      renderChapter(state.currentChapterIdx, false);
    });

    window.addEventListener("keydown", (e) => {
      if (state.mode !== "reader" || !state.currentBook) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.key === "ArrowLeft" && state.currentChapterIdx > 0) {
        renderChapter(state.currentChapterIdx - 1);
      } else if (e.key === "ArrowRight" && state.currentChapterIdx < state.currentSections.length - 1) {
        renderChapter(state.currentChapterIdx + 1);
      }
    });

    window.addEventListener("hashchange", handleHashRoute);
  }

  init();
})();
