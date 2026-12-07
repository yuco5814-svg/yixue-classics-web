/**
 * 易藏典籍 · 纯前端确定性术数推演引擎
 * 包含：梅花易数起卦（本/互/变+体用生克）、六爻纳甲排盘（八宫/世应/纳甲/六亲/六神/旬空）、风水九宫与干支奇门速查
 */
window.YiXueDivination = (() => {
  // 先天八卦：1乾 2兑 3离 4震 5巽 6坎 7艮 8坤
  // 爻位从下到上 [初, 二, 三]，1=阳，0=阴
  const TRIGRAMS = {
    1: { id: 1, name: "乾", nature: "天", wx: "金", lines: [1, 1, 1], dir: "西北", symbol: "☰" },
    2: { id: 2, name: "兑", nature: "泽", wx: "金", lines: [1, 1, 0], dir: "正西", symbol: "☱" },
    3: { id: 3, name: "离", nature: "火", wx: "火", lines: [1, 0, 1], dir: "正南", symbol: "☲" },
    4: { id: 4, name: "震", nature: "雷", wx: "木", lines: [1, 0, 0], dir: "正东", symbol: "☳" },
    5: { id: 5, name: "巽", nature: "风", wx: "木", lines: [0, 1, 1], dir: "东南", symbol: "☴" },
    6: { id: 6, name: "坎", nature: "水", wx: "水", lines: [0, 1, 0], dir: "正北", symbol: "☵" },
    7: { id: 7, name: "艮", nature: "山", wx: "土", lines: [0, 0, 1], dir: "东北", symbol: "☶" },
    8: { id: 8, name: "坤", nature: "地", wx: "土", lines: [0, 0, 0], dir: "西南", symbol: "☷" }
  };

  // 通过三爻 [y0,y1,y2] 找八卦 ID
  function linesToTrigramId(l3) {
    const key = l3.join("");
    for (const id of Object.keys(TRIGRAMS)) {
      if (TRIGRAMS[id].lines.join("") === key) return Number(id);
    }
    return 8;
  }

  // 六十四卦名称表：key = `${upper}_${lower}`
  const HEX_NAMES = {
    "1_1": ["乾为天", "元亨利贞，刚健中正，自强不息。"],
    "1_2": ["天泽履", "履虎尾，不咥人，亨。谨慎行止，以礼涉险。"],
    "1_3": ["天火同人", "同人于野，亨。志同道合，通达无私。"],
    "1_4": ["天雷无妄", "元亨利贞，其匪正有眚。守正无妄，顺应天道。"],
    "1_5": ["天风姤", "女壮，勿用取女。不期而遇，防微杜渐。"],
    "1_6": ["天水讼", "有孚窒惕，中吉终凶。慎争止讼，利见大人。"],
    "1_7": ["天山遁", "亨，小利贞。退避蓄势，审时度势。"],
    "1_8": ["天地否", "否之匪人，不利君子贞。闭塞不通，宜守待时。"],

    "2_1": ["泽天夬", "扬于王庭，孚号有厉。决断明快，刚柔并济。"],
    "2_2": ["兑为泽", "亨，利贞。喜悦和顺，以诚感人。"],
    "2_3": ["泽火革", "巳日乃孚，元亨利贞，悔亡。顺时变革，去故鼎新。"],
    "2_4": ["泽雷随", "元亨利贞，无咎。随时变通，择善而从。"],
    "2_5": ["泽风大过", "栋桡，利有攸往，亨。非常之时，独立不惧。"],
    "2_6": ["泽水困", "亨，贞大人吉，无咎。困而不失其所亨，守正待援。"],
    "2_7": ["泽山咸", "亨，利贞，取女吉。诚心感应，上下交融。"],
    "2_8": ["泽地萃", "亨，王假有庙，利见大人。聚集英才，顺势成事。"],

    "3_1": ["火天大有", "元亨。日中丽天，丰盛大有，遏恶扬善。"],
    "3_2": ["火泽睽", "小事吉。异中求同，求同存异。"],
    "3_3": ["离为火", "利贞，亨。光明附丽，柔顺中正。"],
    "3_4": ["火雷噬嗑", "亨，利用狱。明罚敕法，排除梗阻。"],
    "3_5": ["火风鼎", "元吉，亨。稳重革新，养贤成器。"],
    "3_6": ["火水未济", "亨，小狐汔济。事未终成，慎始敬终。"],
    "3_7": ["火山旅", "小亨，旅贞吉。羁旅在外，柔顺慎行。"],
    "3_8": ["火地晋", "康侯用锡马蕃庶。旭日东升，顺明而进。"],

    "4_1": ["雷天大壮", "利贞。刚强壮盛，非礼弗履。"],
    "4_2": ["雷泽归妹", "征凶，无攸利。察始虑终，慎防越位。"],
    "4_3": ["雷火丰", "亨，王假之，勿忧，宜日中。盛大丰盈，防盈戒满。"],
    "4_4": ["震为雷", "亨，震来虩虩，笑言哑哑。临危不乱，恐惧修省。"],
    "4_5": ["雷风恒", "亨，无咎，利贞。恒久守正，持之以恒。"],
    "4_6": ["雷水解", "利西南，无所往，其来复吉。险难消解，宽仁早行。"],
    "4_7": ["雷山小过", "亨，利贞，可小事，不可大事。行过乎恭，谨小慎微。"],
    "4_8": ["雷地豫", "利建侯行师。顺动和乐，居安思危。"],

    "5_1": ["风天小畜", "亨，密云不雨。积蓄未满，以柔养刚。"],
    "5_2": ["风泽中孚", "豚鱼吉，利涉大川。诚信中正，感通万物。"],
    "5_3": ["风火家人", "利女贞。齐家有道，言有物而行有恒。"],
    "5_4": ["风雷益", "利有攸往，利涉大川。损上益下，见善则迁。"],
    "5_5": ["巽为风", "小亨，利有攸往。谦逊顺入，申命行事。"],
    "5_6": ["风水涣", "亨，王假有庙，利涉大川。涣散忧患，凝聚人心。"],
    "5_7": ["风山渐", "女归吉，利贞。循序渐进，积跬步致千里。"],
    "5_8": ["风地观", "盥而不荐，有孚颙若。审时观察，以德化人。"],

    "6_1": ["水天需", "有孚，光亨，贞吉。静待时机，饮食宴乐以养蓄。"],
    "6_2": ["水泽节", "亨，苦节不可贞。适度节制，过犹不及。"],
    "6_3": ["水火既济", "亨小，利贞，初吉终乱。功成事济，思患预防。"],
    "6_4": ["水雷屯", "元亨利贞，勿用有攸往。草创维艰，积蓄经纶。"],
    "6_5": ["水风井", "改邑不改井，无丧无得。涵养本源，惠而不费。"],
    "6_6": ["坎为水", "习坎，有孚，维心亨。重险在前，行险而不失其信。"],
    "6_7": ["水山蹇", "利西南，不利东北。见险能止，反身修德。"],
    "6_8": ["水地比", "吉，原筮元永贞。亲附和合，择贤而比。"],

    "7_1": ["山天大畜", "利贞，不家食吉。厚积薄发，蓄德养贤。"],
    "7_2": ["山泽损", "有孚，元吉，无咎。损己益人，惩忿窒欲。"],
    "7_3": ["山火贲", "亨，小利有攸往。文质彬彬，返璞归真。"],
    "7_4": ["山雷颐", "贞吉，观颐，自求口实。慎言语，节饮食，养正之道。"],
    "7_5": ["山风蛊", "元亨，利涉大川。整饬积弊，振民育德。"],
    "7_6": ["山水蒙", "亨，匪我求童蒙，童蒙求我。启蒙养正，果行育德。"],
    "7_7": ["艮为山", "艮其背，不获其身。时止则止，时行则行。"],
    "7_8": ["山地剥", "不利有攸往。阴长阳消，顺势止守，厚下安宅。"],

    "8_1": ["地天泰", "小往大来，吉亨。天地交泰，上下通达。"],
    "8_2": ["地泽临", "元亨利贞，至于八月有凶。阳气渐长，宽容教思。"],
    "8_3": ["地火明夷", "利艰贞。明入地中，韬光养晦，晦而能明。"],
    "8_4": ["地雷复", "亨，出入无疾，朋来无咎。一阳来复，生机重现。"],
    "8_5": ["地风升", "元亨，用见大人，勿恤。积小成高，顺德而升。"],
    "8_6": ["地水师", "贞，丈人吉，无咎。容民畜众，师出有名。"],
    "8_7": ["地山谦", "亨，君子有终。谦受益，满招损，卑而不可逾。"],
    "8_8": ["坤为地", "元亨，利牝马之贞。厚德载物，柔顺利贞。"]
  };

  // 五行生克关系
  const WX_GEN = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" };
  const WX_KE  = { "木": "土", "土": "水", "水": "火", "火": "金", "金": "木" };

  function wxRelation(ti, yong) {
    if (ti === yong) return { type: "比和", tone: "吉", desc: "体用同气相助，事多顺遂，主和合谋事易成。" };
    if (WX_GEN[yong] === ti) return { type: "用生体", tone: "大吉", desc: "外象来生我体，主有进益、得助或意外之喜。" };
    if (WX_KE[ti] === yong) return { type: "体克用", tone: "吉", desc: "我体克制外用，诸事可成，唯须主动用力谋求。" };
    if (WX_GEN[ti] === yong) return { type: "体生用", tone: "小耗", desc: "我体泄气生用，防精力、财物耗散，事多费心。" };
    if (WX_KE[yong] === ti) return { type: "用克体", tone: "忌", desc: "外用克制我体，主阻滞压力，宜守静避锋、缓图后计。" };
    return { type: "平", tone: "平", desc: "" };
  }

  function sixRel(palaceWx, yaoWx) {
    if (palaceWx === yaoWx) return "兄弟";
    if (WX_GEN[yaoWx] === palaceWx) return "父母";
    if (WX_GEN[palaceWx] === yaoWx) return "子孙";
    if (WX_KE[palaceWx] === yaoWx) return "妻财";
    if (WX_KE[yaoWx] === palaceWx) return "官鬼";
    return "";
  }

  // 天干地支与五行
  const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const BRANCH_WX = {
    "子": "水", "丑": "土", "寅": "木", "卯": "木", "辰": "土", "巳": "火",
    "午": "火", "未": "土", "申": "金", "酉": "金", "戌": "土", "亥": "水"
  };

  // 八纯卦纳甲地支（内卦初二三，外卦四五上）
  const NAJIA = {
    1: { inner: ["子", "寅", "辰"], outer: ["午", "申", "戌"] }, // 乾
    4: { inner: ["子", "寅", "辰"], outer: ["午", "申", "戌"] }, // 震
    6: { inner: ["寅", "辰", "午"], outer: ["申", "戌", "子"] }, // 坎
    7: { inner: ["辰", "午", "申"], outer: ["戌", "子", "寅"] }, // 艮
    8: { inner: ["未", "巳", "卯"], outer: ["丑", "亥", "酉"] }, // 坤
    5: { inner: ["丑", "亥", "酉"], outer: ["未", "巳", "卯"] }, // 巽
    3: { inner: ["卯", "丑", "亥"], outer: ["酉", "未", "巳"] }, // 离
    2: { inner: ["巳", "卯", "丑"], outer: ["亥", "酉", "未"] }  // 兑
  };

  // 京房八宫归宫与世应算法
  // 每宫顺序：0本宫(6世), 1一世(1), 2二世(2), 3三世(3), 4四世(4), 5五世(5), 6游魂(4), 7归魂(3)
  const PALACE_MAP = {};
  (function buildPalaceMap() {
    for (let pid = 1; pid <= 8; pid++) {
      const base = [...TRIGRAMS[pid].lines, ...TRIGRAMS[pid].lines];
      const flip = (arr, idxs) => {
        const c = [...arr];
        idxs.forEach((i) => (c[i] = c[i] ? 0 : 1));
        return c;
      };
      const seq = [
        { lines: base, shi: 6, ying: 3, tag: "本宫" },
        { lines: flip(base, [0]), shi: 1, ying: 4, tag: "一世" },
        { lines: flip(base, [0, 1]), shi: 2, ying: 5, tag: "二世" },
        { lines: flip(base, [0, 1, 2]), shi: 3, ying: 6, tag: "三世" },
        { lines: flip(base, [0, 1, 2, 3]), shi: 4, ying: 1, tag: "四世" },
        { lines: flip(base, [0, 1, 2, 3, 4]), shi: 5, ying: 2, tag: "五世" },
        { lines: flip(base, [0, 1, 2, 4]), shi: 4, ying: 1, tag: "游魂" },
        { lines: flip(base, [3, 4]), shi: 3, ying: 6, tag: "归魂" }
      ];
      seq.forEach((item) => {
        PALACE_MAP[item.lines.join("")] = {
          palaceId: pid,
          palaceName: `${TRIGRAMS[pid].name}宫`,
          palaceWx: TRIGRAMS[pid].wx,
          shi: item.shi,
          ying: item.ying,
          tag: item.tag
        };
      });
    }
  })();

  // 六神起法（按日干）
  const SIX_BEASTS = ["青龙", "朱雀", "勾陈", "腾蛇", "白虎", "玄武"];
  function getSixBeasts(dayStem) {
    const startMap = { "甲": 0, "乙": 0, "丙": 1, "丁": 1, "戊": 2, "己": 3, "庚": 4, "辛": 4, "壬": 5, "癸": 5 };
    const start = startMap[dayStem] ?? 0;
    return Array.from({ length: 6 }, (_, i) => SIX_BEASTS[(start + i) % 6]);
  }

  // 旬空计算
  function getXunKong(dayStem, dayBranch) {
    const si = STEMS.indexOf(dayStem);
    const bi = BRANCHES.indexOf(dayBranch);
    if (si < 0 || bi < 0) return ["戌", "亥"];
    // 本旬甲日所配地支 = (bi - si + 12) % 12，旬空为前两位
    const jiaBranch = (bi - si + 12) % 12;
    return [BRANCHES[(jiaBranch + 10) % 12], BRANCHES[(jiaBranch + 11) % 12]];
  }

  // 简易公历日期转日干支（以 2000-01-01 为 戊午 日：stem=4, branch=6）
  function getTodayGanZhi(date = new Date()) {
    const base = Date.UTC(2000, 0, 1);
    const cur = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const diffDays = Math.floor((cur - base) / 86400000);
    const stemIdx = ((4 + diffDays) % 10 + 10) % 10;
    const branchIdx = ((6 + diffDays) % 12 + 12) % 12;
    return { stem: STEMS[stemIdx], branch: BRANCHES[branchIdx] };
  }

  // 渲染单个六爻卦象图
  function renderYaoStack(lines6, movingSet = new Set()) {
    // 从上爻(index 5)到初爻(index 0)渲染
    const rows = [];
    for (let i = 5; i >= 0; i--) {
      const isYang = lines6[i] === 1;
      const isMov = movingSet.has(i + 1);
      rows.push(`
        <div class="yao-row ${isMov ? "moving" : ""}">
          <div class="yao-bar-wrap">
            ${isYang ? '<span class="yao-solid"></span>' : '<span class="yao-broken"></span><span class="yao-broken"></span>'}
          </div>
          <span class="yao-mark">${isMov ? "○" : ""}</span>
        </div>
      `);
    }
    return `<div class="yao-stack">${rows.join("")}</div>`;
  }

  // ===== 1. 梅花易数 =====
  function castMeihua(upperNum, lowerNum, movingNum, label = "") {
    const up = ((upperNum - 1) % 8 + 8) % 8 + 1;
    const lo = ((lowerNum - 1) % 8 + 8) % 8 + 1;
    const mv = ((movingNum - 1) % 6 + 6) % 6 + 1;

    const mainLines = [...TRIGRAMS[lo].lines, ...TRIGRAMS[up].lines];
    const huLo = linesToTrigramId([mainLines[1], mainLines[2], mainLines[3]]);
    const huUp = linesToTrigramId([mainLines[2], mainLines[3], mainLines[4]]);
    const huLines = [...TRIGRAMS[huLo].lines, ...TRIGRAMS[huUp].lines];

    const bianLines = [...mainLines];
    bianLines[mv - 1] = bianLines[mv - 1] ? 0 : 1;
    const bianLo = linesToTrigramId(bianLines.slice(0, 3));
    const bianUp = linesToTrigramId(bianLines.slice(3, 6));

    const mainInfo = HEX_NAMES[`${up}_${lo}`] || ["未知卦", ""];
    const huInfo = HEX_NAMES[`${huUp}_${huLo}`] || ["未知卦", ""];
    const bianInfo = HEX_NAMES[`${bianUp}_${bianLo}`] || ["未知卦", ""];

    // 动爻在1-3(下卦)则上体下用；在4-6(上卦)则下体上用
    const tiId = mv <= 3 ? up : lo;
    const yongId = mv <= 3 ? lo : up;
    const tiTri = TRIGRAMS[tiId];
    const yongTri = TRIGRAMS[yongId];
    const relMain = wxRelation(tiTri.wx, yongTri.wx);
    const bianYongId = mv <= 3 ? bianLo : bianUp;
    const relBian = wxRelation(tiTri.wx, TRIGRAMS[bianYongId].wx);

    const question = (document.getElementById("mhQuestion")?.value || "").trim();
    const resEl = document.getElementById("mhResult");
    if (!resEl) return;

    const mainShort = mainInfo[0].replace(/^[天地水火山雷风泽]+/, "").replace(/^为/, "") || mainInfo[0];

    resEl.innerHTML = `
      <div class="div-result-card">
        <div style="margin-bottom:14px; font-size:13px; color:var(--text-muted);">
          ${question ? `<strong style="color:var(--text);">所占：</strong>${escapeHtml(question)} &nbsp;|&nbsp; ` : ""}
          起卦方式：${escapeHtml(label)} &nbsp;|&nbsp; 上卦数 ${upperNum}(${TRIGRAMS[up].name}) · 下卦数 ${lowerNum}(${TRIGRAMS[lo].name}) · 第 <strong>${mv}</strong> 爻动
        </div>

        <div class="hex-grid">
          <div class="hex-card">
            <div class="hex-role">本卦（起始之象）</div>
            <div class="hex-name">${mainInfo[0]}</div>
            <div class="hex-sub">上${TRIGRAMS[up].name}(${TRIGRAMS[up].wx}) 下${TRIGRAMS[lo].name}(${TRIGRAMS[lo].wx})</div>
            ${renderYaoStack(mainLines, new Set([mv]))}
            <div style="font-size:12px; color:var(--text-muted);">${mainInfo[1]}</div>
          </div>

          <div class="hex-card">
            <div class="hex-role">互卦（过程之象）</div>
            <div class="hex-name">${huInfo[0]}</div>
            <div class="hex-sub">上${TRIGRAMS[huUp].name}(${TRIGRAMS[huUp].wx}) 下${TRIGRAMS[huLo].name}(${TRIGRAMS[huLo].wx})</div>
            ${renderYaoStack(huLines)}
            <div style="font-size:12px; color:var(--text-muted);">${huInfo[1]}</div>
          </div>

          <div class="hex-card">
            <div class="hex-role">变卦（结局之象）</div>
            <div class="hex-name">${bianInfo[0]}</div>
            <div class="hex-sub">上${TRIGRAMS[bianUp].name}(${TRIGRAMS[bianUp].wx}) 下${TRIGRAMS[bianLo].name}(${TRIGRAMS[bianLo].wx})</div>
            ${renderYaoStack(bianLines)}
            <div style="font-size:12px; color:var(--text-muted);">${bianInfo[1]}</div>
          </div>
        </div>

        <div class="tiyong-box">
          <div class="tiyong-title">体用五行生克分析</div>
          <p><strong>体卦（己身/主体）：</strong>${tiTri.name}${tiTri.symbol}（五行属<strong>${tiTri.wx}</strong>，方位${tiTri.dir}） &nbsp;|&nbsp; <strong>用卦（所占之事）：</strong>${yongTri.name}${yongTri.symbol}（五行属<strong>${yongTri.wx}</strong>）</p>
          <p><strong>本卦体用：</strong><span style="color:var(--accent);font-weight:700;">${relMain.type}（${relMain.tone}）</span>—— ${relMain.desc}</p>
          <p><strong>变卦趋势：</strong>变用为 ${TRIGRAMS[bianYongId].name}（${TRIGRAMS[bianYongId].wx}），呈 <strong>${relBian.type}（${relBian.tone}）</strong> —— ${relBian.desc}</p>

          <div class="link-books-row">
            <span class="quick-label">典籍联动查证：</span>
            <button class="classic-chip" data-jump-topic="梅花易数">查阅《梅花易数》</button>
            <button class="classic-chip" data-jump-topic="周易">查阅《周易》</button>
            <button class="classic-chip" data-jump-topic="${escapeHtml(mainShort)}">检索「${escapeHtml(mainShort)}」相关典籍</button>
          </div>
        </div>
      </div>
    `;
  }

  // ===== 2. 六爻纳甲 =====
  // 爻值：6=老阴(动变阳), 7=少阳(静), 8=少阴(静), 9=老阳(动变阴)
  const YAO_TYPES = [
    { val: 7, label: "少阳（静 ━━━）", main: 1, bian: 1, moving: false, mark: "" },
    { val: 8, label: "少阴（静 ━ ━）", main: 0, bian: 0, moving: false, mark: "" },
    { val: 9, label: "老阳（动 ○→阴）", main: 1, bian: 0, moving: true, mark: "○" },
    { val: 6, label: "老阴（动 ×→阳）", main: 0, bian: 1, moving: true, mark: "×" }
  ];

  function renderLiuyao(vals6) {
    const dayStem = document.getElementById("lyDayStem")?.value || "甲";
    const dayBranch = document.getElementById("lyDayBranch")?.value || "子";
    const question = (document.getElementById("lyQuestion")?.value || "").trim();

    const mainLines = vals6.map((v) => (v === 7 || v === 9 ? 1 : 0));
    const bianLines = vals6.map((v) => (v === 7 || v === 6 ? 1 : 0));
    const movingIdxs = new Set();
    vals6.forEach((v, i) => { if (v === 6 || v === 9) movingIdxs.add(i + 1); });

    const lo = linesToTrigramId(mainLines.slice(0, 3));
    const up = linesToTrigramId(mainLines.slice(3, 6));
    const bLo = linesToTrigramId(bianLines.slice(0, 3));
    const bUp = linesToTrigramId(bianLines.slice(3, 6));

    const mainInfo = HEX_NAMES[`${up}_${lo}`] || ["未知卦", ""];
    const bianInfo = HEX_NAMES[`${bUp}_${bLo}`] || ["未知卦", ""];

    const pal = PALACE_MAP[mainLines.join("")] || { palaceName: "乾宫", palaceWx: "金", shi: 6, ying: 3, tag: "" };
    const beasts = getSixBeasts(dayStem);
    const xunkong = getXunKong(dayStem, dayBranch);

    const mainBranches = [...NAJIA[lo].inner, ...NAJIA[up].outer];
    const bianBranches = [...NAJIA[bLo].inner, ...NAJIA[bUp].outer];
    const yaoPosNames = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];

    let tableRows = "";
    for (let i = 5; i >= 0; i--) {
      const mBr = mainBranches[i];
      const mWx = BRANCH_WX[mBr];
      const mRel = sixRel(pal.palaceWx, mWx);
      const isMov = movingIdxs.has(i + 1);
      const bBr = bianBranches[i];
      const bWx = BRANCH_WX[bBr];
      const bRel = sixRel(pal.palaceWx, bWx);

      const shiYing = pal.shi === i + 1 ? "<strong>世</strong>" : pal.ying === i + 1 ? "应" : "";
      const kongTag = xunkong.includes(mBr) ? '<span style="color:var(--accent);font-size:11px;">(空)</span>' : "";
      const yaoBar = mainLines[i] ? "━━━━━" : "━━　━━";
      const movSymbol = vals6[i] === 9 ? "○" : vals6[i] === 6 ? "×" : "";
      const bianCell = isMov ? `${bRel} ${bBr}${bWx}` : "—";

      tableRows += `
        <tr class="${isMov ? "moving-row" : ""}">
          <td>${yaoPosNames[i]}</td>
          <td>${beasts[i]}</td>
          <td>${mRel} ${mBr}${mWx} ${kongTag}</td>
          <td style="font-family:var(--font-serif);letter-spacing:1px;">${yaoBar}</td>
          <td style="color:var(--accent);font-weight:700;">${movSymbol}</td>
          <td>${shiYing}</td>
          <td>${bianCell}</td>
        </tr>
      `;
    }

    const resEl = document.getElementById("lyResult");
    if (!resEl) return;

    resEl.innerHTML = `
      <div class="div-result-card">
        <div style="margin-bottom:12px; font-size:13px; color:var(--text-muted); display:flex; flex-wrap:wrap; gap:10px;">
          ${question ? `<strong style="color:var(--text);">事由：${escapeHtml(question)}</strong>` : ""}
          <span>日辰：<strong>${dayStem}${dayBranch}日</strong></span>
          <span>旬空：<strong style="color:var(--accent);">${xunkong.join("")}空</strong></span>
          <span>本卦：<strong>${mainInfo[0]}</strong>（${pal.palaceName}${pal.palaceWx} · ${pal.tag}）</span>
          ${movingIdxs.size > 0 ? `<span>变卦：<strong>${bianInfo[0]}</strong></span>` : "<span>静卦（无动爻）</span>"}
        </div>

        <div style="overflow-x:auto;">
          <table class="ly-table">
            <thead>
              <tr>
                <th>爻位</th>
                <th>六神</th>
                <th>本卦六亲纳甲</th>
                <th>爻象</th>
                <th>动静</th>
                <th>世应</th>
                <th>变爻（回头生克）</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>

        <div class="tiyong-box" style="margin-top:14px;">
          <div class="tiyong-title">卦辞提要与典籍查证</div>
          <p><strong>${mainInfo[0]}：</strong>${mainInfo[1]}</p>
          ${movingIdxs.size > 0 ? `<p><strong>之卦（${bianInfo[0]}）：</strong>${bianInfo[1]}</p>` : ""}
          <div class="link-books-row">
            <span class="quick-label">查阅断卦古籍：</span>
            <button class="classic-chip" data-jump-topic="增删卜易">查阅《增删卜易》</button>
            <button class="classic-chip" data-jump-topic="火珠林">查阅《火珠林》</button>
            <button class="classic-chip" data-jump-topic="卜筮">检索卜筮六爻典籍</button>
          </div>
        </div>
      </div>
    `;
  }

  // ===== 3. 风水九宫与干支速查 =====
  function renderReference() {
    const el = document.getElementById("refContent");
    if (!el) return;

    const luoshu = [
      { num: "四绿 · 巽宫", gua: "巽 ☴", meta: "东南 · 木 · 文昌", kw: "巽" },
      { num: "九紫 · 离宫", gua: "离 ☲", meta: "正南 · 火 · 喜庆", kw: "离" },
      { num: "二黑 · 坤宫", gua: "坤 ☷", meta: "西南 · 土 · 病符", kw: "坤" },
      { num: "三碧 · 震宫", gua: "震 ☳", meta: "正东 · 木 · 是非", kw: "震" },
      { num: "五黄 · 中宫", gua: "中 ☯", meta: "中央 · 土 · 皇极", kw: "洛书" },
      { num: "七赤 · 兑宫", gua: "兑 ☱", meta: "正西 · 金 · 破军", kw: "兑" },
      { num: "八白 · 艮宫", gua: "艮 ☶", meta: "东北 · 土 · 财星", kw: "艮" },
      { num: "一白 · 坎宫", gua: "坎 ☵", meta: "正北 · 水 · 贪狼", kw: "坎" },
      { num: "六白 · 乾宫", gua: "乾 ☰", meta: "西北 · 金 · 武曲", kw: "乾" }
    ];

    el.innerHTML = `
      <div class="ref-card">
        <h3>洛书九宫 · 后天八卦风水方位（点击检索）</h3>
        <p style="font-size:12px; color:var(--text-muted);">按古籍上南下北、左东右西排布，兼容玄空飞星与八宅堪舆。</p>
        <div class="luoshu-grid">
          ${luoshu.map((c) => `
            <div class="luoshu-cell" data-jump-topic="${c.kw}">
              <div class="luoshu-num">${c.num}</div>
              <div class="luoshu-gua">${c.gua}</div>
              <div class="luoshu-meta">${c.meta}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="ref-card">
        <h3>十天干与十二地支五行速查</h3>
        <table class="ref-table">
          <thead><tr><th>五行</th><th>阳干/阴干</th><th>地支</th><th>方位</th><th>四季</th></tr></thead>
          <tbody>
            <tr><td><strong>木</strong></td><td>甲 / 乙</td><td>寅、卯</td><td>东方</td><td>春</td></tr>
            <tr><td><strong>火</strong></td><td>丙 / 丁</td><td>巳、午</td><td>南方</td><td>夏</td></tr>
            <tr><td><strong>土</strong></td><td>戊 / 己</td><td>辰、戌、丑、未</td><td>中央</td><td>四季末</td></tr>
            <tr><td><strong>金</strong></td><td>庚 / 辛</td><td>申、酉</td><td>西方</td><td>秋</td></tr>
            <tr><td><strong>水</strong></td><td>壬 / 癸</td><td>亥、子</td><td>北方</td><td>冬</td></tr>
          </tbody>
        </table>
        <div style="margin-top:10px; font-size:12px; color:var(--text-muted); line-height:1.8;">
          <div><strong>地支六冲：</strong>子午冲 · 丑未冲 · 寅申冲 · 卯酉冲 · 辰戌冲 · 巳亥冲</div>
          <div><strong>地支六合：</strong>子丑合土 · 寅亥合木 · 卯戌合火 · 辰酉合金 · 巳申合水 · 午未合土</div>
          <div><strong>地支三合：</strong>申子辰合水 · 亥卯未合木 · 寅午戌合火 · 巳酉丑合金</div>
        </div>
      </div>

      <div class="ref-card">
        <h3>奇门遁甲 · 九星 / 八门 / 八神速查</h3>
        <table class="ref-table">
          <thead><tr><th>分类</th><th>核心要素</th></tr></thead>
          <tbody>
            <tr><td><strong>八门</strong></td><td>休门(吉) · 生门(吉) · 伤门 · 杜门 · 景门 · 死门 · 惊门 · 开门(吉)</td></tr>
            <tr><td><strong>九星</strong></td><td>天蓬 · 天任 · 天冲 · 天辅 · 天英 · 天芮 · 天柱 · 天心 · 天禽</td></tr>
            <tr><td><strong>八神</strong></td><td>值符 · 腾蛇 · 太阴 · 六合 · 白虎 · 玄武 · 九地 · 九天</td></tr>
          </tbody>
        </table>
        <div class="ref-chip-list">
          <button class="classic-chip" data-jump-topic="奇门">查阅奇门遁甲典籍</button>
          <button class="classic-chip" data-jump-topic="风水">查阅堪舆风水典籍</button>
          <button class="classic-chip" data-jump-topic="紫微">查阅紫微斗数典籍</button>
          <button class="classic-chip" data-jump-topic="八字">查阅八字命理典籍</button>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function init() {
    // Sub-tabs switching
    const subTabs = document.getElementById("divSubTabs");
    if (subTabs) {
      subTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-div-tab]");
        if (!btn) return;
        const tab = btn.dataset.divTab;
        subTabs.querySelectorAll(".pill-btn").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("tabMeihua")?.classList.toggle("hidden", tab !== "meihua");
        document.getElementById("tabLiuyao")?.classList.toggle("hidden", tab !== "liuyao");
        document.getElementById("tabReference")?.classList.toggle("hidden", tab !== "reference");
      });
    }

    // Meihua buttons
    document.getElementById("mhTimeCastBtn")?.addEventListener("click", () => {
      const now = new Date();
      // 地支年数(以1984甲子年=1估算年支)、农历/公历月日、时支(23-1点为子时=1)
      const yearBranch = ((now.getFullYear() - 4) % 12 + 12) % 12 + 1;
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const hourBranch = Math.floor(((now.getHours() + 1) % 24) / 2) + 1;
      const upNum = yearBranch + month + day;
      const loNum = upNum + hourBranch;
      castMeihua(upNum, loNum, loNum, `当前时间（${now.getFullYear()}-${month}-${day} ${BRANCHES[hourBranch - 1]}时）`);
    });

    document.getElementById("mhNumCastBtn")?.addEventListener("click", () => {
      const n1 = Math.max(1, parseInt(document.getElementById("mhNum1").value, 10) || Math.floor(Math.random() * 64) + 1);
      const n2 = Math.max(1, parseInt(document.getElementById("mhNum2").value, 10) || Math.floor(Math.random() * 64) + 1);
      const mv = parseInt(document.getElementById("mhMoving").value, 10) || (n1 + n2);
      document.getElementById("mhNum1").value = n1;
      document.getElementById("mhNum2").value = n2;
      castMeihua(n1, n2, mv, "数字起卦");
    });

    document.getElementById("mhRandomCastBtn")?.addEventListener("click", () => {
      const n1 = Math.floor(Math.random() * 8) + 1;
      const n2 = Math.floor(Math.random() * 8) + 1;
      const mv = Math.floor(Math.random() * 6) + 1;
      castMeihua(n1, n2, mv, "随机灵感起卦");
    });

    // Liuyao selects & manual grid
    const today = getTodayGanZhi();
    const stemSel = document.getElementById("lyDayStem");
    const branchSel = document.getElementById("lyDayBranch");
    if (stemSel) {
      stemSel.innerHTML = STEMS.map((s) => `<option value="${s}" ${s === today.stem ? "selected" : ""}>${s}</option>`).join("");
    }
    if (branchSel) {
      branchSel.innerHTML = BRANCHES.map((b) => `<option value="${b}" ${b === today.branch ? "selected" : ""}>${b}</option>`).join("");
    }

    const manualGrid = document.getElementById("lyManualGrid");
    const posNames = ["初爻（第1次）", "二爻（第2次）", "三爻（第3次）", "四爻（第4次）", "五爻（第5次）", "上爻（第6次）"];
    if (manualGrid) {
      manualGrid.innerHTML = posNames.map((label, idx) => `
        <div class="ly-manual-item">
          <label>${label}</label>
          <select id="lyYao_${idx}">
            ${YAO_TYPES.map((t) => `<option value="${t.val}">${t.label}</option>`).join("")}
          </select>
        </div>
      `).join("");
    }

    document.getElementById("lyCoinCastBtn")?.addEventListener("click", () => {
      // 模拟三枚铜钱：正面=3，反面=2，三枚相加为 6(老阴), 7(少阳), 8(少阴), 9(老阳)
      const vals = Array.from({ length: 6 }, () => {
        let sum = 0;
        for (let c = 0; c < 3; c++) sum += Math.random() < 0.5 ? 2 : 3;
        return sum;
      });
      vals.forEach((v, i) => {
        const sel = document.getElementById(`lyYao_${i}`);
        if (sel) sel.value = String(v);
      });
      renderLiuyao(vals);
    });

    document.getElementById("lyApplyManualBtn")?.addEventListener("click", () => {
      const vals = Array.from({ length: 6 }, (_, i) => Number(document.getElementById(`lyYao_${i}`)?.value || 7));
      renderLiuyao(vals);
    });

    // Click delegation for jumping to books from workbench
    document.getElementById("divinationView")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-topic]");
      if (!btn) return;
      const kw = btn.dataset.jumpTopic;
      if (window.YiXueApp && typeof window.YiXueApp.jumpToTopic === "function") {
        window.YiXueApp.jumpToTopic(kw);
      }
    });

    // Render defaults on startup
    renderReference();
    document.getElementById("mhTimeCastBtn")?.click();
    document.getElementById("lyCoinCastBtn")?.click();
  }

  return { init };
})();
