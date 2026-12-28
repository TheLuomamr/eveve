#!/usr/bin/env python3
"""Rebuild collage-photos.js, the backup photo list for collage.html.

Online, the collage page reads the year pages itself. This list is only used
when the page is opened straight from a file on your computer, where the
browser blocks that. Run it after adding photos:

    python3 tools/build-collage-list.py
"""
import json
import os
import re
from html.parser import HTMLParser

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class YearPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.photos = []
        self.year = ""
        self._in_active = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag != "a":
            return
        if "data-lightbox" in a and a.get("href"):
            self.photos.append(re.sub(r"^\./", "", a["href"]))
        if "active-page" in (a.get("class") or ""):
            self._in_active = True

    def handle_data(self, data):
        if self._in_active and data.strip():
            self.year = data.strip()
            self._in_active = False


def main():
    with open(os.path.join(SITE, "index.html"), encoding="utf-8") as f:
        home = f.read()
    start = home.index('id="photos"')
    pages = []
    for href in re.findall(r'href="([^"]+\.html)"', home[start:home.index('id="profiles"')]):
        if href not in pages and href != "collage.html":
            pages.append(href)

    years = []
    for href in pages:
        path = os.path.join(SITE, href)
        if not os.path.exists(path):
            continue
        parser = YearPage()
        with open(path, encoding="utf-8") as f:
            parser.feed(f.read())
        if parser.photos:
            years.append({"year": parser.year, "page": href, "photos": parser.photos})

    out = os.path.join(SITE, "collage-photos.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("// Backup photo list for collage.html. Rebuild with: python3 tools/build-collage-list.py\n")
        f.write("window.COLLAGE_YEARS = " + json.dumps(years, indent=1) + ";\n")
    print("Wrote %s: %d years, %d photos" % (out, len(years), sum(len(y["photos"]) for y in years)))


if __name__ == "__main__":
    main()
