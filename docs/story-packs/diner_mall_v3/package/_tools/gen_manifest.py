import json
m=json.load(open('/workspace/diner_mall_grok/_glb_map.json'))
def rename(i,n):
    num=int(i[4:])
    if 1967<=num<=1985: return n.replace('northcenter','southport')
    if num==2774: return n.replace('north_center','southport')
    return n
def grp(i):
    n=int(i[4:])
    if 1967<=n<=1985: return 'diner'
    if 2786<=n<=2795: return 'sign'
    if 2756<=n<=2785: return 'storefront'
    return 'park'
rows=[]
for o in m:
    i=o['id'];n=rename(i,o['name'])
    rows.append((i,n,grp(i),o['bbox_xyz'],o['lod0_tris'],o['lod1_tris'] or 0))
lines=[]
for i,n,g,b,t0,t1 in rows:
    lines.append('  ["%s", "%s", "%s", %s, %s, %s, %d, %d],'%(i,n,g,b[0],b[1],b[2],t0,t1))
open('/workspace/diner_mall_grok/_rows.ts.txt','w').write('\n'.join(lines)+'\n')
print(len(rows))
legacy=[(o['name'],rename(o['id'],o['name']),o['id']) for o in m if rename(o['id'],o['name'])!=o['name']]
print(len(legacy)); print(legacy[:2],legacy[-2:])
json.dump(legacy,open('/workspace/diner_mall_grok/_legacy.json','w'))
