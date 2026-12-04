#!/usr/bin/env python3
"""Build the site from the data files.

Reads data/ratings.csv, data/reviews.csv and data/genres.csv plus the page
sources in src/, and writes index.html and reviews.json at the repo root.
Standard library only. Run from anywhere: python3 tools/build_site.py
"""
import csv
import html
import json
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def p(*parts):
    return os.path.join(ROOT, *parts)


def norm(title):
    """Same key as the page's norm(): accents dropped, lower case, letters and digits only."""
    t = unicodedata.normalize("NFD", title)
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "", t.lower())


def key(title, year):
    return "%s|%s" % (norm(title), int(year))


def num(rating):
    f = float(rating)
    return int(f) if f.is_integer() else f


def clean_review(text):
    s = (text or "").replace("\r", "")
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"</?blockquote[^>]*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s)
    return re.sub(r"\n{3,}", "\n\n", s).strip()


def read(name):
    with open(p("data", name), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def main():
    ratings = [r for r in read("ratings.csv") if r["Rating"]]
    reviews = read("reviews.csv")
    genres = read("genres.csv")

    films = [[r["Name"], int(r["Year"]), num(r["Rating"]), r["Date"]] for r in ratings]
    review_keys, review_map = [], {}
    for r in reviews:
        text = clean_review(r["Review"])
        if not text:
            continue
        review_keys.append([r["Name"], int(r["Year"]), r["Watched Date"]])
        review_map.setdefault(key(r["Name"], r["Year"]), []).append(
            [r["Watched Date"], num(r["Rating"]) if r["Rating"] else None,
             1 if r["Rewatch"] == "Yes" else 0, text])
    for v in review_map.values():
        v.sort(key=lambda e: e[0], reverse=True)
    gmap = {key(g["Name"], g["Year"]): g["Genre"] for g in genres}

    base = {"films": films, "reviewKeys": review_keys, "reviewCount": len(review_keys)}
    as_js = lambda obj: json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")

    with open(p("src", "template.html"), encoding="utf-8") as f:
        page = f.read()
    with open(p("src", "logic.js"), encoding="utf-8") as f:
        logic = f.read()
    with open(p("src", "logogram.js"), encoding="utf-8") as f:
        logogram = f.read().replace("/*GENRES*/", as_js(gmap))
    for marker in ("/*DATA*/", "/*LOGIC*/", "/*LOGOGRAM*/"):
        if marker not in page:
            raise SystemExit("template is missing " + marker)
    page = page.replace("/*DATA*/", as_js(base)).replace("/*LOGIC*/", logic).replace("/*LOGOGRAM*/", logogram)

    with open(p("index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    with open(p("reviews.json"), "w", encoding="utf-8") as f:
        json.dump(review_map, f, ensure_ascii=False, separators=(",", ":"))

    missing = [f[0] for f in films if key(f[0], f[1]) not in gmap]
    print("Built index.html: %d films, %d reviews" % (len(films), len(review_keys)))
    if missing:
        print("Films without a genre (add them to data/genres.csv): " + "; ".join(missing))


if __name__ == "__main__":
    main()
