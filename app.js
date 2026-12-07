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

  // 内置离线易学术数大白话词典（按词长降序匹配）
  const GLOSSARY = {
    "十二长生": "用人从出生到死亡的 12 个阶段（长生、沐浴、冠带、临官、帝旺、衰、病、死、墓、绝、胎、养），来形容五行在不同月份或宫位里的强弱状态。",
    "寻龙点穴": "风水堪舆的核心步骤：先观察山脉走向和地势起伏（寻龙），再找到藏风聚气、最适合建宅或立墓的核心位置（点穴）。",
    "体克用": "梅花易数术语：代表自己的「体卦」五行克制代表事情的「用卦」，意思是这件事你占主导，花点力气可以做成。",
    "用克体": "梅花易数术语：代表外部事情的「用卦」五行克制代表自己的「体卦」，意思是阻力或压力较大，宜谨慎防守。",
    "用生体": "梅花易数术语：外部「用卦」来生助自己「体卦」，多主贵人相助、顺水推舟或有进益之喜。",
    "体生用": "梅花易数术语：自己「体卦」去生外部「用卦」，类似主动付出、耗费心力或钱财。",
    "回头生": "六爻术语：动爻变出来的「变爻」五行反过来生助原来的动爻，表示事情有后劲、越往后越有利。",
    "回头克": "六爻术语：动爻变出来的「变爻」五行反过来克制原来的动爻，表示事情半路生变、自己把自己绊住了。",
    "道法自然": "《道德经》核心思想：人效法自然万物的本来规律，不强行违背规律瞎折腾。",
    "青龙砂": "风水里站在房屋或墓地往外看时，左手边的山丘或建筑。通常希望它略高、环抱有情，象征护卫与贵人。",
    "白虎砂": "风水里站在房屋或墓地往外看时，右手边的山丘或建筑。传统讲究宁可青龙高万丈，不可白虎抬头望，宜低缓平顺。",
    "值符": "奇门遁甲八神之首，相当于统帅、核心贵人，落宫往往代表最关键的主导力量或吉祥庇护。",
    "值使": "奇门遁甲里执行命令的「八门」主事者，常用来看事情的执行进度、具体落地和应期。",
    "三奇": "奇门遁甲里的乙、丙、丁三个天干（乙为日奇、丙为月奇、丁为星奇），通常代表助力、转机与才智。",
    "六仪": "奇门遁甲里的戊、己、庚、辛、壬、癸六个天干，用来隐藏主帅「甲」，各自代表不同象意（如戊常看钱财、庚常看阻碍）。",
    "阴阳": "古人对世间万事万物对立统一两面的概括：明亮、向上、主动、刚强属阳；幽暗、向下、安静、柔顺属阴。",
    "五行": "木、火、土、金、水五种基本运行状态。相生：木生火、火生土、土生金、金生水、水生木；相克：木克土、土克水、水克火、火克金、金克木。",
    "八卦": "乾(天)、坤(地)、震(雷)、巽(风)、坎(水)、离(火)、艮(山)、兑(泽)八种基本符号，用来归类自然界和人事万物。",
    "天干": "甲、乙、丙、丁、戊、己、庚、辛、壬、癸十个符号，用来纪日纪年，也对应五行阴阳。",
    "地支": "子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥十二个符号，对应十二生肖、十二时辰和十二个月份。",
    "太极": "万物未分阴阳之前的混沌本源状态，也是阴阳互相转化、生生不息的整体规律。",
    "河图": "古代流传的数字点阵图（一六共宗水、二七同道火、三八为朋木、四九为友金、五十同途土），常用来讲五行生成。",
    "洛书": "戴九履一、左三右七、二四为肩、六八为足、五居中央的九宫数图，是后天八卦、奇门遁甲和玄空风水的核心底座。",
    "体用": "术数里区分「主体」和「客体」的思维：体是自己、是根本；用是外界、是所占之事或发挥的作用。",
    "比和": "两个五行属性相同（比如木见木、金见金），表示气场一致、互帮互助、关系融洽。",
    "世应": "六爻里的核心坐标：「世爻」代表求测者自己，「应爻」代表对方、合作对象或要办的那件事。",
    "用神": "六爻或八字里最核心的「主角」：问财运看妻财、问工作看官鬼、问考试/房屋看父母，先抓准用神才能断吉凶。",
    "原神": "生助「用神」的五行，相当于用神的靠山、资金来源或帮手。",
    "忌神": "克制「用神」的五行，相当于事情的阻力、竞争对手或麻烦来源。",
    "仇神": "既克制原神、又生助忌神的五行，相当于雪上加霜的因素。",
    "旬空": "又称「空亡」。十天干配十二地支，每十天（一旬）总有两个地支轮空。爻落旬空常表示眼下不实、拖延、落空或还没到时候。",
    "空亡": "同「旬空」，表示某个地支在当前十天内轮空，能量暂时发挥不出来，往往要等出空或冲空之时才应验。",
    "暗动": "六爻里原本安静没动的爻，但本身很旺相又被「日辰」相冲，就像被人推了一把暗中发挥作用。",
    "日破": "六爻里本身衰弱的静爻又被「日辰」相冲，表示根基受损、难以成事。",
    "月破": "某爻的地支与当月月建相冲（如寅月见申），表示当月气场不合、容易破损或受阻。",
    "动爻": "起卦时发生变化的老阳(○)或老阴(×)，它是整个卦里最活跃、最关键的变化点。",
    "变爻": "动爻阴阳反转后变成的新爻，主要用来看这件事最终的走向，以及是否对原爻产生回头生克。",
    "青龙": "六神之一，五行属木，多主喜庆、正直、贵人、名声或正当财源。",
    "朱雀": "六神之一，五行属火，多主口舌、文书、信息、沟通、争吵或好消息。",
    "勾陈": "六神之一，五行属土，多主田产、房产、稳重、牵扯不清或行动迟缓。",
    "腾蛇": "六神之一，五行属土，多主虚惊、多虑、怪异、反复纠缠或梦境。",
    "白虎": "六神之一，五行属金，多主刚猛、急迫、伤病、孝服、官司或雷厉风行。",
    "玄武": "六神之一，五行属水，多主暗昧、隐私、小人、盗失、投机或聪明心计。",
    "六合": "地支两两相合（子丑、寅亥、卯戌、辰酉、巳申、午未），主合作、牵绊、和好或羁留。",
    "六冲": "地支两两相对相冲（子午、丑未、寅申、卯酉、辰戌、巳亥），主变动、冲突、散伙、快进快出。",
    "三合": "三个地支抱团成局（申子辰水、亥卯未木、寅午戌火、巳酉丑金），力量非常强大，主结盟、成群或合力成事。",
    "三刑": "地支之间互相折磨、别扭的关系（如寅巳申、丑戌未），主内部摩擦、纠结、官非或健康隐患。",
    "八门": "奇门遁甲的休、生、伤、杜、景、死、惊、开八扇门，代表人事状态（通常开、休、生为三吉门）。",
    "九星": "奇门遁甲的天蓬、天任、天冲、天辅、天英、天芮、天柱、天心、天禽九颗星，代表天时大势与性格气场。",
    "八神": "奇门遁甲的值符、腾蛇、太阴、六合、白虎、玄武、九地、九天，代表看不见的辅助气场与潜意识倾向。",
    "明堂": "风水里房屋大门或墓穴正前方开阔平坦的区域，讲究宽阔整洁、聚气而不杂乱。",
    "砂水": "风水两大核心要素：高起的地势、山丘、楼宇统称「砂」；河流、池塘、道路车流统称「水」。",
    "峦头": "风水两大流派之一，专门看肉眼可见的实际地形地貌、山川河流和周边建筑形态。",
    "理气": "风水两大流派之一，结合罗盘方位、八卦、洛书九宫和时间周期来推算空间气场吉凶。",
    "玄空": "理气风水大派「玄空飞星」，按三元九运的时间变化，推算九宫飞星在房屋各方位上的旺衰轮转。",
    "八宅": "常见阳宅风水流派，把房屋按坐向分为东四宅、西四宅，配合人命看生气、天医、延年等吉凶方位。",
    "四柱": "八字的正式名称，由出生时的年柱、月柱、日柱、时柱组成，每柱一个天干加一个地支，共八个字。",
    "日主": "八字里「日柱的天干」（又称日元、日干），代表命主本人，整张八字都围绕它展开。",
    "十神": "以日主为中心，根据五行生克和阴阳同异推出来的十种人事关系（官杀、财才、食伤、印枭、比劫）。",
    "大运": "八字里每十年走一步的阶段性运势，相当于人生不同十年里的「外部大环境」。",
    "流年": "具体到某一年（如 2026 丙午年）的干支运势，用来看当年具体会发生什么事。",
    "神煞": "命理和择日里根据干支组合贴上的辅助标签（如天乙贵人、桃花、驿马、华盖等），用来丰富细节象意。",
    "四化": "紫微斗数里让星曜产生动态变化的四大力量：化禄(机会/顺心)、化权(掌控/冲劲)、化科(名声/贵人)、化忌(执念/卡点)。",
    "命宫": "紫微斗数十二宫的核心，代表一个人的先天性格底色、核心格局与一生大方向。",
    "丹田": "道家养生修身术语，通常指肚脐下方约三指处的「下丹田」，被视为蓄养元气的核心区域。"
  };

  const GLOSSARY_KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
  const GLOSSARY_REGEX = new RegExp(`(${GLOSSARY_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");

  const API_PRESETS = {
    zhipu: {
      baseUrl: "https://open.bigmodel.cn/api/paas/v4/chat/completions",
      model: "glm-4-flash"
    },
    siliconflow: {
      baseUrl: "https://api.siliconflow.cn/v1/chat/completions",
      model: "Qwen/Qwen2.5-7B-Instruct"
    },
    deepseek: {
      baseUrl: "https://api.deepseek.com/v1/chat/completions",
      model: "deepseek-chat"
    },
    custom: {
      baseUrl: "",
      model: ""
    }
  };

  function loadApiConfig() {
    try {
      return JSON.parse(localStorage.getItem("yixue_api_cfg") || "null") || {
        preset: "zhipu",
        baseUrl: API_PRESETS.zhipu.baseUrl,
        model: API_PRESETS.zhipu.model,
        apiKey: ""
      };
    } catch {
      return { preset: "zhipu", baseUrl: API_PRESETS.zhipu.baseUrl, model: API_PRESETS.zhipu.model, apiKey: "" };
    }
  }

  const state = {
    catalog: null,
    booksById: new Map(),
    filteredBooks: [],
    visibleCount: PAGE_SIZE,
    mode: "library",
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
    showGlossary: localStorage.getItem("yixue_glossary") !== "false",
    apiConfig: loadApiConfig(),
    transCache: JSON.parse(localStorage.getItem("yixue_trans_cache") || "{}"),

    currentBook: null,
    currentSections: [],
    currentChapterIdx: 0,
    inBookQuery: "",
    tocFilter: "",
    selectedText: ""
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
    glossaryToggleBtn: $("glossaryToggleBtn"),
    toggleTransBtn: $("toggleTransBtn"),
    readerFavBtn: $("readerFavBtn"),
    tocSidebar: $("tocSidebar"),
    tocFilterInput: $("tocFilterInput"),
    tocList: $("tocList"),
    readerContentPane: $("readerContentPane"),
    searchBanner: $("searchBanner"),
    searchBannerText: $("searchBannerText"),
    clearInBookSearchBtn: $("clearInBookSearchBtn"),
    articleContainer: $("articleContainer"),

    // Translator & Popovers
    transSidebar: $("transSidebar"),
    transStatus: $("transStatus"),
    transBody: $("transBody"),
    translateChapterBtn: $("translateChapterBtn"),
    copyPromptBtn: $("copyPromptBtn"),
    openApiConfigBtn: $("openApiConfigBtn"),
    closeTransBtn: $("closeTransBtn"),
    selectionPopover: $("selectionPopover"),
    selTranslateBtn: $("selTranslateBtn"),
    selCopyPromptBtn: $("selCopyPromptBtn"),
    termPopover: $("termPopover"),
    termPopTitle: $("termPopTitle"),
    termPopDesc: $("termPopDesc"),
    termPopClose: $("termPopClose"),
    apiConfigModal: $("apiConfigModal"),
    closeApiModalBtn: $("closeApiModalBtn"),
    apiPresetSelect: $("apiPresetSelect"),
    apiBaseUrl: $("apiBaseUrl"),
    apiModelName: $("apiModelName"),
    apiKeyInput: $("apiKeyInput"),
    clearApiConfigBtn: $("clearApiConfigBtn"),
    saveApiConfigBtn: $("saveApiConfigBtn"),
    toastNotice: $("toastNotice")
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toastNotice) return;
    els.toastNotice.textContent = msg;
    els.toastNotice.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toastNotice.classList.add("hidden"), 2600);
  }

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
    hidePopovers();

    if (updateHash) {
      if (mode === "divination") {
        history.replaceState(null, "", "#divination");
      } else if (mode === "library") {
        history.replaceState(null, "", location.pathname + location.search);
      }
    }
  }

  function hidePopovers() {
    els.selectionPopover?.classList.add("hidden");
    els.termPopover?.classList.add("hidden");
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

  function saveTransCache(key, text) {
    state.transCache[key] = text;
    // 最多保留最近 40 篇译文，防止 localStorage 爆满
    const keys = Object.keys(state.transCache);
    if (keys.length > 40) {
      delete state.transCache[keys[0]];
    }
    try {
      localStorage.setItem("yixue_trans_cache", JSON.stringify(state.transCache));
    } catch {
      // ignore quota error
    }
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
    els.glossaryToggleBtn?.classList.toggle("active", state.showGlossary);
    updateTransStatusText();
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
      els.bookGrid.innerHTML = `<div class="empty-state">无法加载典籍目录 data/catalog.json。<br>若您在本地双击打开 HTML，请使用本地 HTTP 服务或部署至 GitHub Pages 后访问。</div>`;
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

  // ===== Enhanced Book Parser =====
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

  // ===== Inline Markdown + Glossary Highlighting =====
  function renderInline(text, qRegex, enableGlossary = true) {
    let html = escapeHtml(text);
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\\[xX]([^\\]+?)\\[xX]/g, '<span class="inline-note">$1</span>');
    html = html.replace(/\\[rzes]/g, "");
    html = html.replace(/^(书名：|作者：|朝代：|时期：|来源：|分类：|注：)/, '<span class="field-label">$1</span>');

    if (enableGlossary && state.showGlossary) {
      html = html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, t) => {
        if (tag) return tag;
        return t.replace(GLOSSARY_REGEX, (term) => `<span class="term-tip" data-term="${term}">${term}</span>`);
      });
    }

    if (qRegex) {
      html = html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, t) => {
        if (tag) return tag;
        return t.replace(qRegex, (hit) => `<mark>${hit}</mark>`);
      });
    }
    return html;
  }

  function formatSectionHtml(content, query, enableGlossary = true) {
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

      if (trimmed.startsWith("```")) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        out.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        continue;
      }

      if (/^[-*_]{3,}$/.test(trimmed)) {
        out.push("<hr />");
        i++;
        continue;
      }

      const hm = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = Math.min(4, Math.max(2, hm[1].length));
        out.push(`<h${lvl}>${renderInline(hm[2], qRegex, enableGlossary)}</h${lvl}>`);
        i++;
        continue;
      }

      if (trimmed.startsWith(">")) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push(`<blockquote>${qLines.map((l) => renderInline(l, qRegex, enableGlossary)).join("<br />")}</blockquote>`);
        continue;
      }

      if (trimmed.includes("|") && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1].trim())) {
        const parseRow = (r) =>
          r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const headers = parseRow(trimmed);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().includes("|")) {
          bodyRows.push(parseRow(lines[i]));
          i++;
        }
        const thHtml = headers.map((h) => `<th>${renderInline(h, qRegex, enableGlossary)}</th>`).join("");
        const tbHtml = bodyRows
          .map((row) => `<tr>${row.map((c) => `<td>${renderInline(c, qRegex, enableGlossary)}</td>`).join("")}</tr>`)
          .join("");
        out.push(`<div class="md-table-wrap"><table><thead><tr>${thHtml}</tr></thead><tbody>${tbHtml}</tbody></table></div>`);
        continue;
      }

      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
          i++;
        }
        out.push(`<ul>${items.map((it) => `<li>${renderInline(it, qRegex, enableGlossary)}</li>`).join("")}</ul>`);
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        out.push(`<ol>${items.map((it) => `<li>${renderInline(it, qRegex, enableGlossary)}</li>`).join("")}</ol>`);
        continue;
      }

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
      out.push(`<p class="${noIndent}">${renderInline(para, qRegex, enableGlossary)}</p>`);
    }

    return out.join("");
  }

  // ===== Reader View (Auto-compatible with root or books/ path) =====
  async function fetchBookText(filename) {
    const encoded = encodeURIComponent(filename);
    let resp = await fetch(`${encoded}`);
    if (resp.ok) return await resp.text();
    resp = await fetch(`books/${encoded}`);
    if (resp.ok) return await resp.text();
    throw new Error(`HTTP ${resp.status}`);
  }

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
      const rawText = await fetchBookText(book.file);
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
    hidePopovers();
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
      <div class="chapter-text">${formatSectionHtml(sec.content, state.inBookQuery.trim(), true)}</div>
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

    // If translation panel is open, restore cached translation for this chapter if any
    if (!els.transSidebar.classList.contains("hidden")) {
      const cacheKey = `${state.currentBook.id}_${state.currentChapterIdx}`;
      if (state.transCache[cacheKey]) {
        renderTranslationResult(state.transCache[cacheKey], `已从本地缓存载入「${sec.title}」白话译注`, true);
      }
    }
  }

  // ===== Classical Chinese Translation Features =====
  function buildTranslationPrompt(sourceText, titleLabel) {
    const clipped = sourceText.length > 3600 ? sourceText.slice(0, 3600) + "\n（后文略）" : sourceText;
    return [
      `请担任精通中国传统易学、风水堪舆与术数古籍的白话讲解老师，将下面选自《${state.currentBook?.title || "古籍"}》·「${titleLabel}」的内容翻译成通俗易懂的现代大白话：`,
      `要求：`,
      `1. 【通俗白话直译】：逐段翻成现代人一看就懂的大白话，不要照搬文言文。`,
      `2. 【难点术语解释】：挑出文中的风水/易学/命理专有名词，用日常例子一句话讲清楚。`,
      `3. 【核心要点总结】：用 2-3 条总结这一段最核心的道理或用法。`,
      ``,
      `原文如下：`,
      clipped
    ].join("\n");
  }

  async function copyTextToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }
  }

  function updateTransStatusText() {
    if (!els.transStatus) return;
    if (state.apiConfig.apiKey) {
      els.transStatus.textContent = `已配置页内直译：${state.apiConfig.model}`;
    } else {
      els.transStatus.textContent = "未配 Key：可免费复制指令给 AI，或点设置配免费接口";
    }
  }

  function renderTranslationResult(mdText, metaLabel, showRetranslate = false) {
    const html = formatSectionHtml(mdText, "", false);
    els.transBody.innerHTML = `
      <div class="trans-result-meta">
        <span>${escapeHtml(metaLabel)}</span>
        ${showRetranslate ? '<button class="tool-btn" id="retranslateBtn" style="padding:3px 8px;font-size:12px;">重新翻译</button>' : ""}
      </div>
      <div class="trans-result-box">${html}</div>
    `;
    $("retranslateBtn")?.addEventListener("click", () => {
      const sec = state.currentSections[state.currentChapterIdx];
      if (sec) runApiTranslation(sec.content, sec.title, `${state.currentBook.id}_${state.currentChapterIdx}`, true);
    });
  }

  async function runApiTranslation(text, label, cacheKey = null, forceRefresh = false) {
    els.transSidebar.classList.remove("hidden");
    els.toggleTransBtn.classList.add("active");

    if (cacheKey && !forceRefresh && state.transCache[cacheKey]) {
      renderTranslationResult(state.transCache[cacheKey], `本地缓存 · ${label}`, true);
      return;
    }

    if (!state.apiConfig.apiKey || !state.apiConfig.baseUrl) {
      const prompt = buildTranslationPrompt(text, label);
      await copyTextToClipboard(prompt);
      showToast("未配置 API Key，已自动复制白话翻译指令！可点右侧免费 AI 粘贴");
      els.apiConfigModal.classList.remove("hidden");
      syncModalFromConfig();
      return;
    }

    els.translateChapterBtn.disabled = true;
    els.transBody.innerHTML = `<div class="loading-state">正在逐段译为现代白话，请稍候...</div>`;

    try {
      const prompt = buildTranslationPrompt(text, label);
      const resp = await fetch(state.apiConfig.baseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.apiConfig.apiKey}`
        },
        body: JSON.stringify({
          model: state.apiConfig.model,
          messages: [
            { role: "system", content: "你是精通中国古代易经、风水、术数与文言文的白话讲解专家，擅长把晦涩古文讲成通俗易懂的现代白话。" },
            { role: "user", content: prompt }
          ],
          temperature: 0.4
        })
      });

      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => "");
        throw new Error(`HTTP ${resp.status} ${errTxt.slice(0, 120)}`);
      }

      const data = await resp.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (!content) throw new Error("接口未返回译文内容");

      if (cacheKey) saveTransCache(cacheKey, content);
      renderTranslationResult(content, `白话译注 · ${label}`, Boolean(cacheKey));
    } catch (err) {
      els.transBody.innerHTML = `
        <div class="trans-guide">
          <p style="color:var(--accent);font-weight:700;">页内翻译请求失败：${escapeHtml(err.message)}</p>
          <p style="margin-top:8px;">可能原因：API Key 无效、额度不足，或该接口不支持浏览器跨域请求。</p>
          <p style="margin-top:8px;">你可以点上方「📋 复制译文指令」，直接粘贴到 DeepSeek / 豆包 / Kimi 免费翻译！</p>
        </div>
      `;
    } finally {
      els.translateChapterBtn.disabled = false;
    }
  }

  function syncModalFromConfig() {
    els.apiPresetSelect.value = state.apiConfig.preset || "custom";
    els.apiBaseUrl.value = state.apiConfig.baseUrl || "";
    els.apiModelName.value = state.apiConfig.model || "";
    els.apiKeyInput.value = state.apiConfig.apiKey || "";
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

  function jumpToTopic(keyword) {
    if (!state.catalog) return;
    const exact = state.catalog.books.find((b) => b.title.includes(keyword));
    if (exact && keyword.length >= 2 && ["梅花易数", "增删卜易", "火珠林", "周易"].includes(keyword)) {
      openBook(exact.id);
      return;
    }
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

    els.glossaryToggleBtn?.addEventListener("click", () => {
      state.showGlossary = !state.showGlossary;
      localStorage.setItem("yixue_glossary", String(state.showGlossary));
      els.glossaryToggleBtn.classList.toggle("active", state.showGlossary);
      renderChapter(state.currentChapterIdx, false);
    });

    els.toggleTransBtn?.addEventListener("click", () => {
      const willOpen = els.transSidebar.classList.contains("hidden");
      els.transSidebar.classList.toggle("hidden", !willOpen);
      els.toggleTransBtn.classList.toggle("active", willOpen);
      if (willOpen && state.currentBook) {
        const cacheKey = `${state.currentBook.id}_${state.currentChapterIdx}`;
        const sec = state.currentSections[state.currentChapterIdx];
        if (state.transCache[cacheKey] && sec) {
          renderTranslationResult(state.transCache[cacheKey], `本地缓存 · ${sec.title}`, true);
        }
      }
    });

    els.closeTransBtn?.addEventListener("click", () => {
      els.transSidebar.classList.add("hidden");
      els.toggleTransBtn.classList.remove("active");
    });

    els.translateChapterBtn?.addEventListener("click", () => {
      const sec = state.currentSections[state.currentChapterIdx];
      if (!sec) return;
      runApiTranslation(sec.content, sec.title, `${state.currentBook.id}_${state.currentChapterIdx}`, false);
    });

    els.copyPromptBtn?.addEventListener("click", async () => {
      const sec = state.currentSections[state.currentChapterIdx];
      if (!sec) return;
      const prompt = buildTranslationPrompt(sec.content, sec.title);
      await copyTextToClipboard(prompt);
      showToast("已复制本章白话翻译指令！可点下方 DeepSeek / 豆包 / Kimi 粘贴");
    });

    // API Modal Events
    els.openApiConfigBtn?.addEventListener("click", () => {
      syncModalFromConfig();
      els.apiConfigModal.classList.remove("hidden");
    });

    els.closeApiModalBtn?.addEventListener("click", () => els.apiConfigModal.classList.add("hidden"));
    els.apiConfigModal?.addEventListener("click", (e) => {
      if (e.target === els.apiConfigModal) els.apiConfigModal.classList.add("hidden");
    });

    els.apiPresetSelect?.addEventListener("change", () => {
      const p = API_PRESETS[els.apiPresetSelect.value];
      if (p && els.apiPresetSelect.value !== "custom") {
        els.apiBaseUrl.value = p.baseUrl;
        els.apiModelName.value = p.model;
      }
    });

    els.saveApiConfigBtn?.addEventListener("click", () => {
      state.apiConfig = {
        preset: els.apiPresetSelect.value,
        baseUrl: els.apiBaseUrl.value.trim(),
        model: els.apiModelName.value.trim(),
        apiKey: els.apiKeyInput.value.trim()
      };
      localStorage.setItem("yixue_api_cfg", JSON.stringify(state.apiConfig));
      updateTransStatusText();
      els.apiConfigModal.classList.add("hidden");
      showToast("翻译接口设置已保存到本地浏览器");
    });

    els.clearApiConfigBtn?.addEventListener("click", () => {
      state.apiConfig = { preset: "zhipu", baseUrl: API_PRESETS.zhipu.baseUrl, model: API_PRESETS.zhipu.model, apiKey: "" };
      localStorage.removeItem("yixue_api_cfg");
      syncModalFromConfig();
      updateTransStatusText();
      showToast("已清空本地 API 配置");
    });

    // Click glossary term -> show vernacular tooltip
    els.articleContainer.addEventListener("click", (e) => {
      const termEl = e.target.closest(".term-tip");
      if (!termEl) return;
      e.stopPropagation();
      const term = termEl.dataset.term;
      const desc = GLOSSARY[term];
      if (!desc) return;
      els.termPopTitle.textContent = `【${term}】白话释义`;
      els.termPopDesc.textContent = desc;
      const rect = termEl.getBoundingClientRect();
      els.termPopover.classList.remove("hidden");
      const top = Math.min(window.innerHeight - 150, rect.bottom + 8);
      const left = Math.max(12, Math.min(window.innerWidth - 325, rect.left));
      els.termPopover.style.top = `${Math.max(12, top)}px`;
      els.termPopover.style.left = `${left}px`;
    });

    els.termPopClose?.addEventListener("click", () => els.termPopover.classList.add("hidden"));

    // Text selection -> floating translate bar
    els.articleContainer.addEventListener("mouseup", () => {
      setTimeout(() => {
        const sel = window.getSelection();
        const txt = (sel ? sel.toString() : "").trim();
        if (txt.length >= 4 && txt.length <= 1200) {
          state.selectedText = txt;
          const range = sel.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          els.selectionPopover.classList.remove("hidden");
          const top = Math.max(70, rect.top - 44);
          const left = Math.max(12, Math.min(window.innerWidth - 220, rect.left + rect.width / 2 - 95));
          els.selectionPopover.style.top = `${top}px`;
          els.selectionPopover.style.left = `${left}px`;
        } else {
          els.selectionPopover.classList.add("hidden");
        }
      }, 20);
    });

    els.selTranslateBtn?.addEventListener("click", () => {
      els.selectionPopover.classList.add("hidden");
      if (!state.selectedText) return;
      runApiTranslation(state.selectedText, "选中段落", null, true);
    });

    els.selCopyPromptBtn?.addEventListener("click", async () => {
      els.selectionPopover.classList.add("hidden");
      if (!state.selectedText) return;
      const prompt = buildTranslationPrompt(state.selectedText, "选中段落");
      await copyTextToClipboard(prompt);
      els.transSidebar.classList.remove("hidden");
      els.toggleTransBtn.classList.add("active");
      showToast("已复制选中段落的翻译指令！点右侧 DeepSeek / 豆包 / Kimi 粘贴即可");
    });

    document.addEventListener("mousedown", (e) => {
      if (!e.target.closest("#termPopover") && !e.target.closest(".term-tip")) {
        els.termPopover?.classList.add("hidden");
      }
      if (!e.target.closest("#selectionPopover")) {
        els.selectionPopover?.classList.add("hidden");
      }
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
