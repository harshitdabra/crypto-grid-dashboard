from scripts.http import cached, session

URL = "https://api.alternative.me/fng/?limit=31"


@cached(seconds=1800)
def fetch_fear_greed():
    """Crypto Fear & Greed Index: today against yesterday, last week and last month."""
    res = session.get(URL, timeout=6)
    res.raise_for_status()
    days = res.json()["data"]
    return [
        {"label": label, "score": int(days[i]["value"]), "mood": days[i]["value_classification"]}
        for label, i in (("Today", 0), ("Yesterday", 1), ("Last week", 7), ("Last month", 30))
        if i < len(days)
    ]
