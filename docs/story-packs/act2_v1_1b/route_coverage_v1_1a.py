#!/usr/bin/env python3
"""Confirm wcd_act2_route.v1_1a.json is acyclic and every edge lies on a start→end path."""
import json, sys
from functools import lru_cache
from collections import defaultdict
from pathlib import Path
HERE = Path(__file__).resolve().parent
f = HERE / "wcd_act2_route.v1_1a.json"
g = json.load(open(f))
out = defaultdict(list)
for e in g["edges"]:
    out[e["from"]].append(e["to"])
ends = set(g["ends"])
state = {}
def dfs(u):
    state[u] = 1
    for v in out.get(u, []):
        if state.get(v) == 1:
            raise SystemExit(f"cycle at {u}->{v}")
        if v not in state:
            dfs(v)
    state[u] = 2
sys.setrecursionlimit(10000)
dfs(g["start"])
@lru_cache(None)
def paths(u):
    return 1 if u in ends else sum(paths(v) for v in out.get(u, []))
seen = set(); st = [g["start"]]
while st:
    u = st.pop()
    if u in seen:
        continue
    seen.add(u); st += out.get(u, [])
dead = [e for e in g["edges"] if e["from"] not in seen or paths(e["to"]) == 0]
res = {str(f): dict(nodes=len(g["nodes"]), edges=len(g["edges"]), acyclic=True,
                    start_to_end_paths=paths(g["start"]),
                    edges_not_on_a_complete_path=len(dead))}
json.dump(res, open(HERE / "route_coverage_v1_1a.json", "w"), indent=1)
print(json.dumps(res, indent=1))
if dead:
    sys.exit(1)
