#!/usr/bin/env python3
"""Run tests/anya_pre52_bt.test.mjs against the STAGED tree (read-only, via symlinks in a temp dir) and record the result.

Every test title ends in [RED-NOW] or [GREEN-NOW]. This proves the tests are meaningful: the defects Game Master found
(P1, P2, P3, P10 and the N5 gap) make the RED-NOW tests fail on today's code, and the GREEN-NOW tests pass on it.
After Bug Triage makes the changes in BUG_TRIAGE_HANDOFF_anya_pre52_v3.md every test must pass.
Writes bt_tests_baseline.v3.json. Does not write into the stage tree."""
import hashlib, json, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
STAGE = '/workspace/act2_v11a_aff_sim'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
td = tempfile.mkdtemp(prefix='anya_probe_')
os.makedirs(td + '/tests')
os.symlink(STAGE + '/src', td + '/src'); NM = STAGE + '/node_modules'
if not os.path.isdir(NM):  # the staged tree's node_modules link is dangling: use the local jiti 2.7.0 copy instead (same version as package-lock)
    NM = os.path.join(os.path.dirname(HERE), '_tools_jiti', 'node_modules')
os.symlink(NM, td + '/node_modules')
open(td + '/package.json', 'w').write(open(STAGE + '/package.json').read())
src = open(HERE + '/tests/anya_pre52_bt.test.mjs', encoding='utf-8').read()
open(td + '/tests/anya_pre52_bt.test.mjs', 'w', encoding='utf-8').write(src)
r = subprocess.run(['node', '--test', '--test-reporter=tap', 'anya_pre52_bt.test.mjs'], cwd=td + '/tests', capture_output=True, text=True, timeout=240)
res = {}
dormant = []
for m in re.finditer(r'^(not ok|ok) \d+ - (.*)$', r.stdout, re.M):
    title = m.group(2)
    if re.search(r'# TODO', title):
        dormant.append(re.sub(r'\s*# TODO.*$', '', title)); continue
    res[title] = (m.group(1) == 'ok')
red = [k for k in res if k.endswith('[RED-NOW]')]; green = [k for k in res if k.endswith('[GREEN-NOW]')]
mislabeled = [k for k in red if res[k]] + [k for k in green if not res[k]]
unlabeled = [k for k in res if not (k.endswith('[RED-NOW]') or k.endswith('[GREEN-NOW]'))]
build_tag = re.search(r'BUILD_TAG\s*=\s*"([^"]+)"', open(STAGE + '/src/game/build.ts').read()).group(1)
out = dict(stage_tree=STAGE, build_tag=build_tag,
           stage_files_sha256={f: sha(STAGE + '/src/game/' + f) for f in ('content.ts', 'act2-v11a.ts', 'logic.ts', 'scenes.ts', 'store.ts', 'endings.data.ts', 'affinity.ts')},
           tests=len(res), red_now_expected=len(red), red_now_failing=sum(1 for k in red if not res[k]),
           green_now_expected=len(green), green_now_passing=sum(1 for k in green if res[k]),
           mislabeled=mislabeled, unlabeled=unlabeled, dormant_todo=dormant, results=res,
           note='RED-NOW = fails on the staged tree today (proves the defect or the missing item). GREEN-NOW = passes today and must keep passing.')
json.dump(out, open(HERE + '/bt_tests_baseline.v3.json', 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('build_tag', 'tests', 'red_now_expected', 'red_now_failing', 'green_now_expected', 'green_now_passing', 'mislabeled', 'unlabeled', 'dormant_todo')}))
sys.exit(1 if (mislabeled or unlabeled or not res) else 0)
