"""Facts that do not change, so they need no API call."""

# id on CoinGecko, name, launch date, consensus
COINS = {
    "BTC":  ("bitcoin",          "Bitcoin",       "2009-01-03", "Proof of Work (SHA-256)"),
    "ETH":  ("ethereum",         "Ethereum",      "2015-07-30", "Proof of Stake"),
    "BNB":  ("binancecoin",      "BNB",           "2017-07",    "Proof of Staked Authority"),
    "SOL":  ("solana",           "Solana",        "2020-03",    "Proof of Stake"),
    "XRP":  ("ripple",           "XRP",           "2012-06",    "XRPL consensus"),
    "DOGE": ("dogecoin",         "Dogecoin",      "2013-12-06", "Proof of Work (Scrypt)"),
    "ADA":  ("cardano",          "Cardano",       "2017-09",    "Proof of Stake"),
    "AVAX": ("avalanche-2",      "Avalanche",     "2020-09",    "Proof of Stake"),
    "DOT":  ("polkadot",         "Polkadot",      "2020-05",    "Nominated Proof of Stake"),
    "TRX":  ("tron",             "TRON",          "2018-06",    "Delegated Proof of Stake"),
    "SUI":  ("sui",              "Sui",           "2023-05-03", "Delegated Proof of Stake"),
    "APT":  ("aptos",            "Aptos",         "2022-10",    "Proof of Stake"),
    "NEAR": ("near",             "NEAR Protocol", "2020-04",    "Proof of Stake"),
    "HBAR": ("hedera-hashgraph", "Hedera",        "2019-09",    "Hashgraph"),
}
