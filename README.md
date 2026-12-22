# Crypto Grid

Flask app that puts live crypto prices, news and market sentiment on one page. No API keys.

| Section | Source |
| --- | --- |
| Prices and market caps | CoinGecko public API, with Binance public market data as backup |
| News | Cointelegraph and Decrypt RSS feeds, headline tone scored with VADER |
| Fear & Greed Index | Alternative.me |

## Structure

`main.py` holds the routes. Each file in `scripts/` fetches one source. If a source goes down, the last good answer keeps being served. The front end is in `public/`.

## Run it

```
pip install -r requirements.txt
python main.py
```

Open http://localhost:5000

## Deploy

Push to GitHub and Vercel picks it up through `vercel.json`. No environment variables needed.
