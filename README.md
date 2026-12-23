# Crypto Grid

Flask app that puts live crypto prices, news and market sentiment on one page. No API keys.

* Prices and market caps for 14 coins, with a backup feed if the first one fails
* Headlines, with tone scored by VADER
* Fear & Greed Index: today, yesterday, last week and last month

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
