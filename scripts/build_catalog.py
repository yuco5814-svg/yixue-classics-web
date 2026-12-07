#!/usr/bin/env python3
"""
Build data/catalog.json from all .md/.txt book files in books/.
Zero external dependencies; standard library only.
"""
import json
import os
import re

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOKS_DIR = os.path.join(ROOT_DIR, "books")
DATA_DIR = os.path.join(ROOT_DIR, "data")
OUTPUT_PATH = os.path.join(DATA_DIR, "catalog.json")


def parse_book(filepath: str, filename: str, idx: int) -> dict:
    with open(filepath, "r", encoding="utf-8", errors="replace") as f:
        text = f.read()

    head_lines = text[:1200].splitlines()
    title = ""
    author = "古籍原典 / 开源整理"
    dynasty = "传统古籍"
    category = "术数杂录"
    source = ""

    for line in head_lines[:15]:
        s = line.strip()
        if s.startswith("书名："):
            title = s.split("：", 1)[1].strip()
        elif s.startswith("作者："):
            author = s.split("：", 1)[1].strip()
        elif s.startswith("时期：") or s.startswith("朝代："):
            dynasty = s.split("：", 1)[1].strip()
        elif s.startswith("分类："):
            category = s.split("：", 1)[1].strip()
        elif s.startswith("来源："):
            source = s.split("：", 1)[1].strip()

    if not title:
        title = os.path.splitext(filename)[0]

    # Count chapters (## headings or <篇名> tags)
    h2_count = len(re.findall(r"^##\s+.+", text, flags=re.M))
    tag_count = len(re.findall(r"<篇名>", text))
    chapters = max(1, h2_count if h2_count > 0 else tag_count)

    chars = len(re.sub(r"\s+", "", text))
    size_kb = round(os.path.getsize(filepath) / 1024, 1)

    return {
        "id": idx,
        "title": title,
        "author": author,
        "dynasty": dynasty,
        "dynastyRaw": dynasty,
        "category": category,
        "source": source,
        "file": filename,
        "chapters": chapters,
        "chars": chars,
        "sizeKb": size_kb,
    }


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    files = sorted(
        f for f in os.listdir(BOOKS_DIR)
        if os.path.isfile(os.path.join(BOOKS_DIR, f)) and f.lower().endswith((".md", ".txt"))
    )
    books = []
    for idx, fname in enumerate(files, start=1):
        books.append(parse_book(os.path.join(BOOKS_DIR, fname), fname, idx))

    # 优先把经典核心大书排在前面（按字数与代表性微调默认顺序）
    cat_order = {
        "堪舆风水": 1,
        "易学本源": 2,
        "卜筮六爻": 3,
        "梅花易数": 4,
        "奇门六壬": 5,
        "命理八字": 6,
        "紫微星学": 7,
        "相术观人": 8,
        "修身道典": 9,
        "术数杂录": 10,
    }
    books.sort(key=lambda b: (cat_order.get(b["category"], 99), -b["chars"]))
    for idx, b in enumerate(books, start=1):
        b["id"] = idx

    cat_counts = {}
    dyn_counts = {}
    for b in books:
        cat_counts[b["category"]] = cat_counts.get(b["category"], 0) + 1
        dyn_counts[b["dynasty"]] = dyn_counts.get(b["dynasty"], 0) + 1

    payload = {
        "totalBooks": len(books),
        "totalChars": sum(b["chars"] for b in books),
        "categories": sorted(cat_counts.items(), key=lambda x: (cat_order.get(x[0], 99), -x[1])),
        "dynasties": sorted(dyn_counts.items(), key=lambda x: -x[1]),
        "books": books,
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))

    total_mb = sum(b["sizeKb"] for b in books) / 1024
    print(f"Generated {OUTPUT_PATH}")
    print(f"Total books: {payload['totalBooks']}, Total chars: {payload['totalChars']:,}, Total books size: {total_mb:.2f} MB")
    print("Categories:", payload["categories"])
    print("Dynasties:", payload["dynasties"])


if __name__ == "__main__":
    main()
