#!/usr/bin/env python3
"""Merge a Letterboxd diary RSS feed into Letterboxd-export-style CSVs.

Updates two files that use the column layout of Letterboxd's own data export:
  ratings CSV: Date,Name,Year,Letterboxd URI,Rating
  reviews CSV: Date,Name,Year,Letterboxd URI,Rating,Rewatch,Review,Tags,Watched Date

Standard library only (Python 3.9+). Nothing is overwritten unless you point an
--out path at an input file.

Usage
  python3 update_from_rss.py --feed FEED --ratings RATINGS.csv --reviews REVIEWS.csv \
      [--out-ratings OUT.csv] [--out-reviews OUT.csv] [--tz America/New_York] [--dry-run]

FEED is a saved RSS file (feed.xml) or a URL such as
https://letterboxd.com/absolutedeanius/rss/ (a URL only works where the machine
running the script can reach letterboxd.com).

Default output names follow the project's convention, dated today:
  "ratings MM_DD_YYYY.csv" and "reviews MM_DD_YYYY.csv" next to the inputs.
"""
import argparse
import csv
import datetime as dt
import email.utils
import html
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET

RATINGS_COLS = ["Date", "Name", "Year", "Letterboxd URI", "Rating"]
REVIEWS_COLS = ["Date", "Name", "Year", "Letterboxd URI", "Rating", "Rewatch",
                "Review", "Tags", "Watched Date"]
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/140.0 Safari/537.36")


# ---------------------------------------------------------------- feed reading
def load_feed(src):
    if re.match(r"https?://", src):
        req = urllib.request.Request(src, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.read()
    with open(src, "rb") as f:
        return f.read()


def local(tag):
    return tag.rsplit("}", 1)[-1]


def to_tz(when, tzname):
    try:
        from zoneinfo import ZoneInfo
        return when.astimezone(ZoneInfo(tzname))
    except Exception:  # zoneinfo/tzdata missing: fall back to US Eastern rules
        utc = when.astimezone(dt.timezone.utc)
        y = utc.year
        mar = dt.datetime(y, 3, 8 + (6 - dt.date(y, 3, 8).weekday()) % 7, 7, tzinfo=dt.timezone.utc)
        nov = dt.datetime(y, 11, 1 + (6 - dt.date(y, 11, 1).weekday()) % 7, 6, tzinfo=dt.timezone.utc)
        off = -4 if mar <= utc < nov else -5
        return utc.astimezone(dt.timezone(dt.timedelta(hours=off)))


def fmt_rating(val):
    if val in (None, ""):
        return ""
    f = float(val)
    return str(int(f)) if f.is_integer() else str(f)


def html_to_review(raw):
    """Convert the feed's description HTML into the export's Review text.
    Returns None when the entry has no review text."""
    s = (raw or "").replace("\r", "")
    s = re.sub(r"<p>\s*<img[^>]*>\s*</p>", "", s, flags=re.I)  # poster
    s = re.sub(r"<img[^>]*>", "", s, flags=re.I)
    s = re.sub(r"<p>\s*<em>\s*This review may contain spoilers\.\s*</em>\s*</p>",
               "<p>This review may contain spoilers.</p>", s, flags=re.I)

    quotes = []

    def stash(m):
        inner = m.group(1)
        paras = re.findall(r"<p>(.*?)</p>", inner, flags=re.S | re.I) or [inner]
        quotes.append("<blockquote>" + "\n".join(p.strip() for p in paras) + "</blockquote>")
        return "\x00%d\x00" % (len(quotes) - 1)

    s = re.sub(r"<blockquote>(.*?)</blockquote>", stash, s, flags=re.S | re.I)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"</p>\s+", "</p>", s, flags=re.I)
    s = re.sub(r"\s+<p>", "<p>", s, flags=re.I)
    s = re.sub(r"\s+(\x00\d+\x00)", r"\1", s)
    s = re.sub(r"</p>", "\n\n", s, flags=re.I)
    s = re.sub(r"<p>", "", s, flags=re.I)
    s = re.sub(r"\x00(\d+)\x00", lambda m: quotes[int(m.group(1))], s)
    s = html.unescape(s).strip()
    s = re.sub(r"\n{3,}", "\n\n", s)
    if not s or re.fullmatch(r"Watched on [^\n]*\.", s):
        return None
    return s


def feed_items(data):
    """Yield one dict of feed fields per item, from RSS XML or from a JSON list of
    entries saved by the flavor profile page (its db collection "feed")."""
    text = data.decode("utf-8") if isinstance(data, bytes) else data
    if text.lstrip()[:1] in "[{":
        import json
        rows = json.loads(text)
        if isinstance(rows, dict):
            rows = rows.get("docs") or rows.get("entries") or list(rows.values())
        for r in rows:
            r = r.get("data", r)
            yield {"guid": r.get("guid", ""), "link": r.get("link", ""), "filmTitle": r.get("title", ""),
                   "filmYear": str(r.get("year", "")), "memberRating": "" if r.get("rating") is None else str(r["rating"]),
                   "rewatch": "Yes" if r.get("rewatch") == "Yes" else "No", "watchedDate": r.get("watched", ""),
                   "pubDate": r.get("pubRaw", ""), "description": r.get("desc", "")}
        return
    root = ET.fromstring(data)
    for item in root.iter():
        if local(item.tag) == "item":
            yield {local(c.tag): (c.text or "").strip() for c in item}


def parse_feed(data, tzname):
    entries = []
    for f in feed_items(data):
        guid, link = f.get("guid", ""), f.get("link", "")
        if guid.startswith("letterboxd-list-") or "/list/" in link or not f.get("filmTitle"):
            continue  # lists and anything that is not a diary entry
        pub = email.utils.parsedate_to_datetime(f["pubDate"])
        m = re.search(r"letterboxd\.com/[^/]+/film/([^/]+)/", link)
        review = None if guid.startswith("letterboxd-watch-") else html_to_review(f.get("description"))
        entries.append({
            "pub": pub,
            "date": to_tz(pub, tzname).date().isoformat(),
            "name": f["filmTitle"],
            "year": f.get("filmYear", ""),
            "entry_uri": norm(link),
            "film_uri": "https://letterboxd.com/film/%s/" % m.group(1) if m else "",
            "rating": fmt_rating(f.get("memberRating")),
            "rewatch": "Yes" if f.get("rewatch", "").lower() == "yes" else "",
            "watched": f.get("watchedDate", ""),
            "review": review,
        })
    entries.sort(key=lambda e: e["pub"])  # oldest first
    return entries


# ------------------------------------------------------------------ csv merge
def norm(uri):
    uri = (uri or "").strip()
    return uri if not uri or uri.endswith("/") else uri + "/"


def read_csv(path, cols):
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        for c in cols:
            r.setdefault(c, "")
    return rows


def write_csv(path, rows, cols):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols, lineterminator="\n", extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def merge_reviews(rows, entries, log):
    by_uri = {norm(r["Letterboxd URI"]): r for r in rows if "letterboxd.com/" in r["Letterboxd URI"]}
    claimed = set()
    for e in entries:
        if e["review"] is None:
            continue
        row = by_uri.get(e["entry_uri"])
        if row is None:  # older rows carry boxd.it short links: match on film + watched date
            for r in rows:
                if (id(r) not in claimed and "letterboxd.com/" not in r["Letterboxd URI"]
                        and r["Name"] == e["name"] and r["Year"] == e["year"]
                        and r["Watched Date"] == e["watched"]):
                    row = r
                    break
        if row is None:
            rows.append({"Date": e["date"], "Name": e["name"], "Year": e["year"],
                         "Letterboxd URI": e["entry_uri"], "Rating": e["rating"],
                         "Rewatch": e["rewatch"], "Review": e["review"], "Tags": "",
                         "Watched Date": e["watched"]})
            log["reviews_added"].append("%s (%s) watched %s" % (e["name"], e["year"], e["watched"]))
            continue
        claimed.add(id(row))
        changed = [k for k, v in (("Rating", e["rating"]), ("Rewatch", e["rewatch"]),
                                  ("Review", e["review"])) if row[k] != v]
        if changed:
            for k in changed:
                row[k] = {"Rating": e["rating"], "Rewatch": e["rewatch"], "Review": e["review"]}[k]
            log["reviews_updated"].append("%s (%s) watched %s: %s" % (
                e["name"], e["year"], e["watched"], ", ".join(changed)))
    rows.sort(key=lambda r: r["Date"])  # stable: keeps same-day order
    return rows


def merge_ratings(rows, entries, log):
    def find(e):
        for r in rows:
            if e["film_uri"] and norm(r["Letterboxd URI"]) == e["film_uri"]:
                return r
        for r in rows:
            if r["Name"] == e["name"] and r["Year"] == e["year"]:
                return r
        return None

    for e in entries:  # oldest first, so the latest entry for a film wins
        if not e["rating"]:
            continue
        row = find(e)
        if row is None:
            rows.append({"Date": e["date"], "Name": e["name"], "Year": e["year"],
                         "Letterboxd URI": e["film_uri"], "Rating": e["rating"]})
            log["ratings_added"].append("%s (%s): %s" % (e["name"], e["year"], e["rating"]))
        elif row["Rating"] != e["rating"] and e["date"] >= row["Date"]:
            log["ratings_changed"].append("%s (%s): %s -> %s" % (
                e["name"], e["year"], row["Rating"] or "none", e["rating"]))
            row["Rating"], row["Date"] = e["rating"], e["date"]
    rows.sort(key=lambda r: r["Date"])
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--feed", required=True)
    ap.add_argument("--ratings", required=True)
    ap.add_argument("--reviews", required=True)
    ap.add_argument("--out-ratings")
    ap.add_argument("--out-reviews")
    ap.add_argument("--tz", default="America/New_York",
                    help="time zone used to turn the feed's pubDate into the CSV Date column")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    entries = parse_feed(load_feed(a.feed), a.tz)
    ratings = read_csv(a.ratings, RATINGS_COLS)
    reviews = read_csv(a.reviews, REVIEWS_COLS)
    newest_before = max((r["Date"] for r in reviews), default="")

    log = {k: [] for k in ("reviews_added", "reviews_updated", "ratings_added", "ratings_changed")}
    reviews = merge_reviews(reviews, entries, log)
    ratings = merge_ratings(ratings, entries, log)

    stamp = dt.date.today().strftime("%m_%d_%Y")
    out_rt = a.out_ratings or os.path.join(os.path.dirname(a.ratings), "ratings %s.csv" % stamp)
    out_rv = a.out_reviews or os.path.join(os.path.dirname(a.reviews), "reviews %s.csv" % stamp)

    print("Feed: %d diary entries, %s to %s" % (
        len(entries), entries[0]["date"] if entries else "-", entries[-1]["date"] if entries else "-"))
    for k, v in log.items():
        print("%s: %d" % (k.replace("_", " "), len(v)))
        for line in v:
            print("  - " + line)
    if entries and newest_before and entries[0]["date"] > newest_before:
        print("WARNING: the oldest feed entry (%s) is newer than the newest CSV row (%s). "
              "The feed only holds the 50 most recent diary entries, so some entries may be "
              "missing. Do a full Letterboxd export to fill the gap." % (entries[0]["date"], newest_before))
    if a.dry_run:
        print("Dry run: nothing written.")
        return
    write_csv(out_rt, ratings, RATINGS_COLS)
    write_csv(out_rv, reviews, REVIEWS_COLS)
    print("Wrote %s (%d rows)\nWrote %s (%d rows)" % (out_rt, len(ratings), out_rv, len(reviews)))


if __name__ == "__main__":
    sys.exit(main())
