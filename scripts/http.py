import time

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

session = requests.Session()
session.headers["User-Agent"] = "Mozilla/5.0 (compatible; CryptoGrid/2.0)"
session.mount("https://", HTTPAdapter(max_retries=Retry(
    total=1, backoff_factor=0.5, status_forcelist=[500, 502, 503, 504],
)))


def cached(seconds):
    """Reuse a result for a while. If a refresh fails, keep serving the last good one."""
    def wrap(fn):
        state = {"time": 0, "value": None}

        def inner():
            if state["value"] is not None and time.time() - state["time"] < seconds:
                return state["value"]
            try:
                state["value"] = fn()
                state["time"] = time.time()
            except Exception as err:
                print(f"[WARN] {fn.__name__} refresh failed: {err}")
                if state["value"] is None:
                    raise
            return state["value"]
        return inner
    return wrap
