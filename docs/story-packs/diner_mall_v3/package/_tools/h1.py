import sys,re
from pathlib import Path
pre,new=sys.argv[1],sys.argv[2]
b=Path("src/game/build.ts");t=b.read_text()
old='export const BUILD_TAG = "%s";'%pre
assert t.count(old)==1,t.count(old)
b.write_text(t.replace(old,'export const BUILD_TAG = "%s";'%new,1))
n=0
for p in Path("scripts").glob("*.mjs"):
    txt=p.read_text();needle='assert.equal(BUILD_TAG, "%s")'%pre;c=txt.count(needle)
    if c: p.write_text(txt.replace(needle,'assert.equal(BUILD_TAG, "%s")'%new));n+=c
print("H1 %s -> %s asserts_changed=%d"%(pre,new,n))
