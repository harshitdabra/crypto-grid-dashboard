import re
import xml.etree.ElementTree as ET
from datetime import timezone
from email.utils import parsedate_to_datetime

import pandas as pd
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

from scripts.coins import COINS
from scripts.http import cached, session

FEEDS = {
    "Cointelegraph": "https://cointelegraph.com/rss",
    "Decrypt": "https://decrypt.co/feed",
}
analyzer = SentimentIntensityAnalyzer()


def _tone(text):
    score = analyzer.polarity_scores(text)["compound"]
    return "Positive" if score >= 0.05 else "Negative" if score <= -0.05 else "Neutral"


def parse_feed(xml, source):
    items = []
    for item in ET.fromstring(xml).iter("item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip().split("?")[0]
        published = item.findtext("pubDate")
        if not title or not published or not link.startswith("https://"):
            continue
        items.append({
            "title": title,
            "source": source,
            "link": link,
            "time_utc": parsedate_to_datetime(published).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "tone": _tone(title),
            "coins": [s for s, c in COINS.items() if re.search(rf"\b({re.escape(c[1])}|{s})\b", title)],
        })
    return items


@cached(seconds=600)
def fetch_news():
    items = []
    for source, url in FEEDS.items():
        try:
            res = session.get(url, timeout=6)
            res.raise_for_status()
            items += parse_feed(res.content, source)
        except Exception as err:
            print(f"[WARN] {source} feed failed: {err}")
    if not items:
        raise ValueError("No news feed answered")
    return pd.DataFrame(items).sort_values("time_utc", ascending=False).head(12)
