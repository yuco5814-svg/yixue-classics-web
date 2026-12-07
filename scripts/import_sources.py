#!/usr/bin/env python3
"""
从 _sources/ 下的精选 GitHub 开源术数/风水/修身仓库压缩包提取、清洗、去重，
按书目合并为结构化 Markdown 文件输出到 yixue-classics-web/books/。
"""
import os
import re
import zipfile
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKSPACE = os.path.dirname(ROOT)
SOURCES_DIR = os.path.join(WORKSPACE, "_sources")
BOOKS_DIR = os.path.join(ROOT, "books")

# 排除纯中医书与无关文件夹（用户已有《杏林典藏》中医古籍库）
EXCLUDE_YOUNGZS = {
    "assets", "其他", "卷上",
    "中医内科方剂索引", "伤寒杂病论", "傅青主女科", "医学三字经", "医学源流论",
    "医方集解", "千金翼方", "古方八阵", "奇经八脉考", "景岳全书", "本草纲目",
    "汤头歌诀", "洗冤集录", "温热论", "温病条辩", "濒湖脉学", "灵柩",
    "痧胀玉衡", "神农本草经", "类证治裁", "素问", "脉经", "脉象口诀歌",
    "药性赋", "血症论", "褚氏遗书", "金匮要略", "针灸甲乙经", "针邪密要",
    "铜人针灸经", "难经", "颅鹵经", "鬼门十三针", "黄帝内经", "天工开物",
    "如何看疾病"
}

COAIXY_MAP = {
    "buchuiniu-qimen": ("奇门遁甲实战精解（不吹牛体系）", "奇门六壬"),
    "baiyi-ziwei": ("白衣紫微斗数四化格局全解", "紫微星学"),
    "gaodechen-bazi": ("高德臣八字命理实战体系", "命理八字"),
    "suguosheng-mangpai-mingli": ("苏国圣盲派命理体系", "命理八字"),
    "bianchang-lumingfa": ("古法禄命法推演精要", "命理八字"),
    "gaodechen-mangpai": ("高德臣盲派断命口诀", "命理八字"),
    "lichunwen-liuyao": ("李纯文六爻预测实战体系", "卜筮六爻"),
    "yangqingjuan-mangpai": ("杨清娟盲派命理体系", "命理八字"),
    "rengui": ("壬归大六壬现代解析", "奇门六壬"),
    "xudaofu-daliuren-xinjing": ("徐道符大六壬心镜精解", "奇门六壬"),
    "lijizhong-yiguaduoduan": ("李计忠一卦多断实战体系", "卜筮六爻"),
}

BRUCE_MAP = {
    "全书终极版_上编.md": "中国古代玄学秘术全书（上编）",
    "全书终极版_中编.md": "中国古代玄学秘术全书（中编）",
    "全书终极版_下编.md": "中国古代玄学秘术全书（下编）",
    "全书终极版_续编.md": "中国古代玄学秘术全书（续编）",
}


def natural_key(s: str):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]


def strip_frontmatter(text: str) -> str:
    text = text.lstrip("\ufeff")
    if text.startswith("---"):
        m = re.match(r"^---\s*\n.*?\n---\s*\n", text, flags=re.S)
        if m:
            text = text[m.end():]
    return text.strip()


def clean_markdown(text: str) -> str:
    text = strip_frontmatter(text)
    # 移除指向本地无效图片资源的链接
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", text)
    # 压缩过多空行
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def safe_filename(name: str) -> str:
    name = re.sub(r"[\\/:*?\"<>|]", "_", name).strip()
    return name


def infer_category(title: str) -> str:
    if any(k in title for k in ["风水", "葬经", "葬法", "青囊", "撼龙", "水龙", "雪心", "玉尺", "阳宅", "宅经", "地理", "入地眼", "金锁玉关", "催官", "发微论", "博山篇", "下清宫", "堪舆"]):
        return "堪舆风水"
    if any(k in title for k in ["梅花易数", "梅花"]):
        return "梅花易数"
    if any(k in title for k in ["奇门", "六壬", "壬归", "壬学", "毕法赋", "太乙"]):
        return "奇门六壬"
    if any(k in title for k in ["六爻", "卜筮", "增删卜易", "火珠林", "断易", "黄金策", "洞林", "筮学", "一卦多断"]):
        return "卜筮六爻"
    if any(k in title for k in ["紫微", "斗数", "太微赋", "星学", "星平"]):
        return "紫微星学"
    if any(k in title for k in ["神相", "相法", "冰鉴", "太清神鉴", "观人于微"]):
        return "相术观人"
    if any(k in title for k in ["八字", "子平", "三命", "滴天髓", "穷通宝鉴", "五行精纪", "神锋通考", "神煞", "命理", "李虚中", "玉照", "千里名稿", "格局", "造化", "盲派", "禄命", "流年", "女命", "情色命理"]):
        return "命理八字"
    if any(k in title for k in ["道德经", "庄子", "列子", "清静经", "阴符经", "黄庭", "心经", "淮南子", "八段锦", "五禽戏", "易筋经", "太极拳", "六字诀", "观音"]):
        return "修身道典"
    if any(k in title for k in ["易经", "易传", "周易", "京氏易", "皇极", "皇级", "五行大义", "易林", "易隐", "易冒", "天官书", "天文志", "灵宪", "推背图", "烧饼歌", "鬼谷", "玄学秘术"]):
        return "易学本源"
    return "术数杂录"


def write_book(title: str, content: str, author="传统典籍 / 开源整理", dynasty="古代 / 现代整理", source="开源藏书", category=None):
    content = content.strip()
    if len(re.sub(r"\s+", "", content)) < 150:
        return False
    cat = category or infer_category(title)
    header = (
        f"书名：{title}\n"
        f"作者：{author}\n"
        f"时期：{dynasty}\n"
        f"分类：{cat}\n"
        f"来源：{source}\n\n"
    )
    fname = f"{safe_filename(title)}.md"
    out_path = os.path.join(BOOKS_DIR, fname)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(header + content + "\n")
    return True


def import_youngzs():
    zpath = os.path.join(SOURCES_DIR, "youngzs__xuanxue.zip")
    if not os.path.exists(zpath):
        return 0
    groups = defaultdict(list)
    with zipfile.ZipFile(zpath) as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            n = info.filename
            if not n.startswith("xuanxue-main/docs/") or not n.lower().endswith((".md", ".txt")):
                continue
            parts = n.split("/")
            if len(parts) < 4:
                continue
            book_dir = parts[2]
            if book_dir in EXCLUDE_YOUNGZS:
                continue
            groups[book_dir].append(n)

        # 去重别名（优先保留文件数更多的版本）
        alias_map = {
            "《渊海子平》": "渊海子平",
            "皇级经世书": "皇极经世",
            "滴天髓-原文": "滴天髓原文",
        }
        merged = defaultdict(list)
        for d, files in groups.items():
            clean_title = alias_map.get(d, d.strip("《》"))
            if clean_title in merged:
                if len(files) > len(merged[clean_title]):
                    merged[clean_title] = files
            else:
                merged[clean_title] = files

        count = 0
        for title, files in sorted(merged.items()):
            files.sort(key=natural_key)
            sections = []
            for fpath in files:
                base = os.path.splitext(os.path.basename(fpath))[0]
                if base.lower() in ("index", "readme") and len(files) > 1:
                    chap_title = "总序 / 提要"
                else:
                    chap_title = re.sub(r"^\d+[-_.\s]*", "", base).strip() or base
                try:
                    raw = zf.read(fpath).decode("utf-8", errors="replace")
                except Exception:
                    continue
                body = clean_markdown(raw)
                if not body:
                    continue
                # 将正文内部的 # / ## 降级一级，保证 ## 严格对应章节目录
                body = re.sub(r"^(#{1,3})\s+", lambda m: "#" * min(4, len(m.group(1)) + 2) + " ", body, flags=re.M)
                sections.append(f"## {chap_title}\n\n{body}")
            if sections:
                is_modern = any(k in title for k in ["2018", "2019", "2020", "基础知识", "专业知识", "入门基础", "案例分析", "理论进阶", "基本知识", "研究"])
                dyn = "现代整理" if is_modern else "传统古籍"
                if write_book(title, "\n\n".join(sections), author="古籍原典 / 开源校注", dynasty=dyn, source="xuanxue"):
                    count += 1
        return count


def import_coaixy():
    zpath = os.path.join(SOURCES_DIR, "Coaixy__xuanxue-skill.zip")
    if not os.path.exists(zpath):
        return 0
    groups = defaultdict(list)
    with zipfile.ZipFile(zpath) as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            n = info.filename
            if not n.lower().endswith(".md"):
                continue
            parts = n.split("/")
            if len(parts) < 3:
                continue
            top = parts[1]
            if top in COAIXY_MAP:
                groups[top].append(n)

        count = 0
        for key, files in groups.items():
            title, cat = COAIXY_MAP[key]
            # SKILL.md 放最前面作为总纲
            files.sort(key=lambda x: (0 if x.endswith("SKILL.md") else 1, natural_key(x)))
            sections = []
            for fpath in files:
                base = os.path.splitext(os.path.basename(fpath))[0]
                raw = zf.read(fpath).decode("utf-8", errors="replace")
                body = clean_markdown(raw)
                if not body:
                    continue
                # 优先取文内首个 # 标题作为篇名
                m = re.match(r"^#\s+(.+)$", body, flags=re.M)
                chap_title = m.group(1).strip() if m else ("体系总纲" if base == "SKILL" else base)
                body = re.sub(r"^(#{1,3})\s+", lambda mm: "#" * min(4, len(mm.group(1)) + 2) + " ", body, flags=re.M)
                sections.append(f"## {chap_title}\n\n{body}")
            if sections:
                if write_book(title, "\n\n".join(sections), author="现代术数流派整理", dynasty="现代实战体系", source="xuanxue-skill", category=cat):
                    count += 1
        return count


def import_meihua():
    zpath = os.path.join(SOURCES_DIR, "muyen__meihua-yishu.zip")
    if not os.path.exists(zpath):
        return 0
    wanted = [
        ("meihua-yishu-main/SKILL.md", "梅花易数推演总纲与步骤"),
        ("meihua-yishu-main/references/bagua-wanwu.md", "八卦万物类象总表"),
        ("meihua-yishu-main/references/64gua.md", "六十四卦象意与断法"),
        ("meihua-yishu-main/references/yaoci.md", "三百八十四爻辞精解"),
        ("meihua-yishu-main/references/zhouyi-zhuan.md", "周易经传参解"),
        ("meihua-yishu-main/references/hexagram-relationships.md", "卦象生克与体用关系"),
        ("meihua-yishu-main/references/18-divinations.md", "十八类占断专题指南"),
        ("meihua-yishu-main/references/ying-guides.md", "外应与象数取象指南"),
        ("meihua-yishu-main/references/yingqi-calc.md", "应期推算方法论"),
        ("meihua-yishu-main/references/case-studies-expanded.md", "经典卦例解析汇编"),
    ]
    sections = []
    with zipfile.ZipFile(zpath) as zf:
        names = set(zf.namelist())
        for fpath, chap_title in wanted:
            if fpath not in names:
                continue
            raw = zf.read(fpath).decode("utf-8", errors="replace")
            body = clean_markdown(raw)
            if not body:
                continue
            body = re.sub(r"^(#{1,3})\s+", lambda mm: "#" * min(4, len(mm.group(1)) + 2) + " ", body, flags=re.M)
            sections.append(f"## {chap_title}\n\n{body}")
    if sections:
        if write_book(
            "梅花易数象数推演现代手册",
            "\n\n".join(sections),
            author="muyen / 开源整理",
            dynasty="现代实战体系",
            source="meihua-yishu",
            category="梅花易数",
        ):
            return 1
    return 0


def import_bruce():
    zpath = os.path.join(SOURCES_DIR, "BruceLanLan__xuanxue-book.zip")
    if not os.path.exists(zpath):
        return 0
    count = 0
    with zipfile.ZipFile(zpath) as zf:
        for info in zf.infolist():
            base = os.path.basename(info.filename)
            if base not in BRUCE_MAP:
                continue
            title = BRUCE_MAP[base]
            raw = zf.read(info.filename).decode("utf-8", errors="replace")
            body = clean_markdown(raw)
            if write_book(title, body, author="BruceLanLan 考证整理", dynasty="现代考证专著", source="xuanxue-book", category="易学本源"):
                count += 1
    return count


def main():
    os.makedirs(BOOKS_DIR, exist_ok=True)
    # 清理旧书目录确保干净重建
    for f in os.listdir(BOOKS_DIR):
        p = os.path.join(BOOKS_DIR, f)
        if os.path.isfile(p):
            os.remove(p)

    c1 = import_youngzs()
    c2 = import_coaixy()
    c3 = import_meihua()
    c4 = import_bruce()
    print(f"Imported books -> youngzs: {c1}, coaixy: {c2}, meihua: {c3}, bruce: {c4}, TOTAL: {c1+c2+c3+c4}")


if __name__ == "__main__":
    main()
