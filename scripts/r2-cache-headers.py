#!/usr/bin/env python3
"""Set Cache-Control on WCD game assets in R2 (playtest-12).

R2 objects carried NO Cache-Control, so browsers fell back to
heuristic freshness and Cloudflare's edge had nothing explicit to
hold. Assets are replaced in place at the same key (optimized
re-uploads), so immutable/year-long would serve stale models:
max-age=1 day + stale-while-revalidate=7 days is the safe explicit
policy. The service worker's runtime cache remains the repeat-visit
fast path; this header covers first load / no-SW / edge.

Scope: game prefixes only (models/, audio/, art/, fonts/).
Other prefixes in the bucket belong to other projects and are
never touched. Resumable: objects already carrying the header are
skipped. Bytes are round-tripped unchanged (download public URL,
PUT same key with same content-type + Cache-Control).

Auth: Muse custom.cloudflare surrogate when available, else
CF_API_TOKEN env. Account/bucket are the game's own.
"""
import concurrent.futures
import json
import os
import sys
import urllib.parse
import urllib.request

ACCOUNT = "83852d2c77b0fad4addf919fb580c34e"
BUCKET = "windy-city-dreams-assets"
PUBLIC = "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev"
PREFIXES = ("models/", "audio/", "art/", "fonts/")
CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800"

try:
    sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
    from dynamic_credentials import add_surrogate_to_request

    def auth(req):
        add_surrogate_to_request(req, "custom.cloudflare", allowed_hosts=["api.cloudflare.com"])
except Exception:
    def auth(req):
        req.add_header("Authorization", "Bearer " + os.environ["CF_API_TOKEN"])


def list_objects():
    cursor, objs = None, []
    while True:
        qs = "?per_page=1000" + (f"&cursor={urllib.parse.quote(cursor)}" if cursor else "")
        url = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/r2/buckets/{BUCKET}/objects{qs}"
        req = urllib.request.Request(url, method="GET")
        auth(req)
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.loads(r.read())
        objs += data["result"]
        info = data.get("result_info", {})
        if not info.get("is_truncated"):
            return objs
        cursor = info["cursor"]


def fix(obj):
    key = obj["key"]
    get = urllib.request.Request(
        f"{PUBLIC}/{urllib.parse.quote(key)}",
        headers={"User-Agent": "wcd-r2-cache-headers/1.0"},
    )
    with urllib.request.urlopen(get, timeout=300) as r:
        raw = r.read()
    if len(raw) != obj["size"]:
        return key, f"size mismatch {len(raw)} != {obj['size']}, skipped"
    url = (
        f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}"
        f"/r2/buckets/{BUCKET}/objects/{urllib.parse.quote(key, safe='/')}"
    )
    req = urllib.request.Request(url, data=raw, method="PUT")
    req.add_header("Content-Type", obj.get("http_metadata", {}).get("contentType", "application/octet-stream"))
    req.add_header("Cache-Control", CACHE_CONTROL)
    auth(req)
    with urllib.request.urlopen(req, timeout=300) as r:
        return key, str(r.status)


def main():
    objs = [o for o in list_objects() if o["key"].startswith(PREFIXES)]
    todo = [o for o in objs if o.get("http_metadata", {}).get("cacheControl") != CACHE_CONTROL]
    print(f"game objects {len(objs)}, need header {len(todo)}, bytes {sum(o['size'] for o in todo)}", flush=True)
    if "--dry-run" in sys.argv:
        return
    done = failed = 0
    def safe(obj):
        try:
            return fix(obj)
        except Exception as e:  # one bad object never kills the batch
            return obj["key"], f"error {e}"
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for key, status in ex.map(safe, todo):
            if status == "200":
                done += 1
            else:
                failed += 1
                print("FAIL", key, status, flush=True)
            if (done + failed) % 50 == 0:
                print(f"progress {done + failed}/{len(todo)} done={done} failed={failed}", flush=True)
    print(f"done={done} failed={failed}", flush=True)


if __name__ == "__main__":
    main()
