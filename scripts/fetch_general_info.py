from scripts.coins import COINS
from scripts.fetch_prices import fetch_markets


def fetch_general_info():
    df = fetch_markets().copy()
    df["launch_date"] = df["coin"].map(lambda s: COINS[s][2])
    df["consensus"] = df["coin"].map(lambda s: COINS[s][3])
    return df.sort_values("market_cap_usd", ascending=False)
