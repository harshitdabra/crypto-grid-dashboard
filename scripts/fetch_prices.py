import pandas as pd

from scripts.coins import COINS
from scripts.http import cached, session

GECKO_URL = "https://api.coingecko.com/api/v3/coins/markets"
BINANCE_URL = "https://data-api.binance.vision/api/v3/ticker/24hr"


def _from_coingecko():
    res = session.get(GECKO_URL, timeout=6, params={
        "vs_currency": "usd", "ids": ",".join(c[0] for c in COINS.values()),
    })
    res.raise_for_status()
    symbols = {c[0]: symbol for symbol, c in COINS.items()}
    return [{
        "coin": symbols[row["id"]],
        "price_usd": row["current_price"],
        "change_24h": row["price_change_percentage_24h"],
        "market_cap_usd": row["market_cap"],
    } for row in res.json()]


def _from_binance():
    pairs = ",".join(f'"{symbol}USDT"' for symbol in COINS)
    res = session.get(BINANCE_URL, timeout=6, params={"symbols": f"[{pairs}]"})
    res.raise_for_status()
    return [{
        "coin": row["symbol"].removesuffix("USDT"),
        "price_usd": float(row["lastPrice"]),
        "change_24h": float(row["priceChangePercent"]),
        "market_cap_usd": None,
    } for row in res.json()]


@cached(seconds=60)
def fetch_markets():
    """Price, 24h change and market cap per coin. No API key on either source."""
    try:
        rows = _from_coingecko()
    except Exception as err:
        print(f"[WARN] CoinGecko failed, using Binance: {err}")
        rows = _from_binance()  # has no market cap
    if not rows:
        raise ValueError("No price data returned")
    df = pd.DataFrame(rows)
    df["full_name"] = df["coin"].map(lambda s: COINS[s][1])
    return df.sort_values("price_usd", ascending=False).reset_index(drop=True)
