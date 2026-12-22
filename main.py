import os
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from scripts.fetch_fear_greed import fetch_fear_greed
from scripts.fetch_general_info import fetch_general_info
from scripts.fetch_news import fetch_news
from scripts.fetch_prices import fetch_markets

PUBLIC_DIR = Path(__file__).resolve().parent / "public"

app = Flask(__name__, static_folder=None)
CORS(app)


def format_market_cap(value):
    if value is None or value != value:  # None or NaN
        return "N/A"
    if value >= 1e9:
        return f"${value / 1e9:.2f}B"
    return f"${value / 1e6:.2f}M"


def respond(build, seconds):
    try:
        response = jsonify(build())
    except Exception as err:
        print(f"[ERROR] {err}")
        return jsonify({"error": "Data source did not answer. Try again in a minute."}), 502
    # Vercel's CDN shares one answer between visitors, so sources see few requests
    response.headers["Cache-Control"] = f"public, s-maxage={seconds}, stale-while-revalidate=86400"
    return response


def general_info():
    df = fetch_general_info()
    df["market_cap_usd"] = df["market_cap_usd"].apply(format_market_cap)
    return df.to_dict(orient="records")


def prices():
    return fetch_markets()[["coin", "full_name", "price_usd", "change_24h"]].to_dict(orient="records")


@app.route("/health")
def health():
    return jsonify({"status": "ok"})


@app.route("/api/general_info")
def get_general_info():
    return respond(general_info, 60)


@app.route("/api/prices")
def get_prices():
    return respond(prices, 60)


@app.route("/api/news")
def get_news():
    return respond(lambda: fetch_news().to_dict(orient="records"), 600)


@app.route("/api/sentiment")
def get_sentiment():
    return respond(fetch_fear_greed, 1800)


@app.route("/")
def index():
    return send_from_directory(PUBLIC_DIR, "index.html")


@app.route("/<path:name>")
def public_file(name):
    return send_from_directory(PUBLIC_DIR, "favicon.png" if name == "favicon.ico" else name)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
