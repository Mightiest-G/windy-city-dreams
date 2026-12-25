#!/usr/bin/env python3
"""Confirm wcd_anya_pre52_route.v3.json is acyclic, every edge lies on a start-to-end path, and the bounded coverage tool runs."""
import json, os, subprocess, sys
from functools import lru_cache
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__))
f = os.path.join(HERE, 'wcd_anya_pre52_route.v3.json')
g = json.load(open(f))
out = defaultdict(list)
for e in g['edges']: out[e['from']].append(e['to'])
ends = set(g['ends']); state = {}
sys.setrecursionlimit(10000)
def dfs(u):
    state[u] = 1
    for v in out.get(u, []):
        if state.get(v) == 1: raise SystemExit('cycle at %s->%s' % (u, v))
        if v not in state: dfs(v)
    state[u] = 2
dfs(g['start'])
@lru_cache(None)
def paths(u): return 1 if u in ends else sum(paths(v) for v in out.get(u, []))
seen = set(); st = [g['start']]
while st:
    u = st.pop()
    if u in seen: continue
    seen.add(u); st += out.get(u, [])
dead = [e for e in g['edges'] if e['from'] not in seen or paths(e['to']) == 0]
res = {'route': 'wcd_anya_pre52_route.v3.json', 'nodes': len(g['nodes']), 'edges': len(g['edges']), 'acyclic': True,
       'start_to_end_paths': paths(g['start']), 'edges_not_on_a_complete_path': len(dead)}
cv = subprocess.run([sys.executable, '/home/box/agent-data/workflows/vn-route-coverage-qa/scripts/cover_routes.py', f], capture_output=True, text=True)
res['cover_routes_exit'] = cv.returncode
try:
    cj = json.loads(cv.stdout)
    res['cover_routes'] = {'errors': cj.get('errors'), 'ends_reached': cj.get('ends_reached'), 'playthrough_steps': len(cj.get('playthrough', []) or [])}
except Exception:
    res['cover_routes'] = {'raw_tail': (cv.stdout + cv.stderr).strip()[-300:]}
json.dump(res, open(os.path.join(HERE, 'route_coverage_v3.json'), 'w'), indent=1)
print(json.dumps(res, indent=1))
if dead: raise SystemExit('edges off a complete path: %r' % dead)
