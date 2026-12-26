#!/usr/bin/env python3
"""Bounded coverage for the v4.3.3 later-gates route (DAG, path count, edges on a complete path).
Also runs route_graph.py check. cover_routes.py is tried; the graph is now 2^14 paths and should finish."""
import json, os, subprocess, sys
from functools import lru_cache
HERE = os.path.dirname(os.path.abspath(__file__))
ROUTE = os.path.join(HERE, 'wcd_later_gates_route.v4_3_3.json')
GRAPH_TOOL = '/home/box/agent-data/workflows/vn-script-and-route-graph/scripts/route_graph.py'
COVER_TOOL = '/home/box/agent-data/workflows/vn-route-coverage-qa/scripts/cover_routes.py'

g = json.load(open(ROUTE))
out = {}
for e in g['edges']:
    out.setdefault(e['from'], []).append(e['to'])
ends = set(g['ends']); state = {}
def dfs(u):
    state[u] = 1
    for v in out.get(u, []):
        if state.get(v) == 1:
            raise SystemExit(f'cycle at {u}->{v}')
        if v not in state:
            dfs(v)
    state[u] = 2
sys.setrecursionlimit(10000)
dfs(g['start'])

@lru_cache(None)
def paths(u):
    return 1 if u in ends else sum(paths(v) for v in out.get(u, []))

seen = set(); st = [g['start']]
while st:
    u = st.pop()
    if u in seen:
        continue
    seen.add(u)
    st += out.get(u, [])
dead_edges = [e for e in g['edges'] if e['from'] not in seen or paths(e['to']) == 0]

def reach(a, b):
    s, q = set(), [a]
    while q:
        u = q.pop()
        if u == b:
            return True
        if u in s:
            continue
        s.add(u)
        q += out.get(u, [])
    return False

ids = [n['id'][:-6] for n in g['nodes'] if n['id'].endswith('_scene')]
turn = {i: reach(f'{i}_turnaway', f'{i}_done') and reach(f'{i}_done', 'later_end') for i in ids}
r = dict(nodes=len(g['nodes']), edges=len(g['edges']), acyclic=True,
         start_to_end_paths=paths(g['start']), edges_not_on_a_complete_path=len(dead_edges),
         turnaway_reaches_done=turn, all_turnaways_reach_done=all(turn.values()))

# route_graph.py check
rg = subprocess.run([sys.executable, GRAPH_TOOL, 'check', ROUTE], capture_output=True, text=True)
r['route_graph_check'] = (rg.stdout or '').strip() or (rg.stderr or '').strip()
r['route_graph_ok'] = rg.returncode == 0

# cover_routes.py (should be fine at 16384 paths)
cr = subprocess.run([sys.executable, COVER_TOOL, ROUTE], capture_output=True, text=True, timeout=60)
r['cover_routes_exit'] = cr.returncode
try:
    report = json.loads(cr.stdout)
    r['cover_routes'] = dict(errors=report.get('errors'), ends_reached=report.get('ends_reached'),
                             playthrough_steps=len(next(iter(report.get('playthroughs', {}).values()), [])))
except Exception:
    r['cover_routes'] = dict(errors=['parse or timeout'], stdout=(cr.stdout or '')[:500], stderr=(cr.stderr or '')[:500])
r['cover_routes_ok'] = cr.returncode == 0 and not (r.get('cover_routes') or {}).get('errors')

res = {'wcd_later_gates_route.v4_3_3.json': r}
json.dump(res, open(os.path.join(HERE, 'route_coverage_v4_3_3.json'), 'w'), indent=1)
print(json.dumps(res, indent=1))
if not r['route_graph_ok'] or not r['all_turnaways_reach_done'] or r['edges_not_on_a_complete_path']:
    sys.exit(1)
