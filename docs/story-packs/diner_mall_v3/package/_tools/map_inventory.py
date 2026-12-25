import json,re,csv,sys
inv=json.load(open('/workspace/diner_mall_grok/_glb_inventory.json'))
rows={}
for r in csv.DictReader(open('/workspace/handoff/WCD_Rebuilt_Asset_Bundle_2026-11-22/REMAINING_ASSETS.tsv'),delimiter='\t'): rows[r['id']]=r
plan={}
for l in open('/workspace/repos/WindyCityDreams/art/STOREFRONT_BATCH_PLAN_NOV29.md'):
    m=re.match(r'\| (27\d\d) \| (\S+) \|',l)
    if m:
        c=[x.strip() for x in l.split('|')]
        plan[ 'WCD-'+m[1]]=c
# corrected classes (plan s1a)
corr={'WCD-2772':'facade','WCD-2773':'facade','WCD-2774':'facade','WCD-2776':'structure','WCD-2789':'decal','WCD-2792':'prop','WCD-2794':'prop'}
corr_piv={'WCD-2772':'corner','WCD-2773':'corner','WCD-2774':'facade','WCD-2776':'base(user: structure with base pivot)','WCD-2789':'decal','WCD-2792':'wallmount','WCD-2794':'wallmount','WCD-2793':'base','WCD-2777':'base'}
def plansz(s):
    n=[float(x) for x in re.findall(r'[\d.]+',s.replace(',',''))][:3]
    return dict(X=n[0],Z=n[1],Y=n[2])
out=[];flags=[]
ids=sorted({k.split('.')[0].split('_')[0] for k in inv})
for i in ids:
    r=rows.get(i)
    a=inv.get(i+'.glb');b=inv.get(i+'_LOD1.glb')
    ps=plansz(r['plan_size']) if r else None
    bb=a['bbox'];mn=a['min'];mx=a['max']
    cls=corr.get(i,r['class'] if r else '?')
    f=[]
    if not r: f.append('ID not in REMAINING_ASSETS.tsv')
    # size compare: bbox x,y,z vs plan X,Y,Z
    dev=None
    if ps:
        dev=[round(bb[0]/ps['X'],2) if ps['X'] else None, round(bb[1]/ps['Y'],2) if ps['Y'] else None, round(bb[2]/ps['Z'],2) if ps['Z'] else None]
        for ax,d in zip('XYZ',dev):
            if d is not None and (d<0.8 or d>1.25): f.append(f'size {ax} {d}x plan')
    # pivot
    cx=(mn[0]+mx[0])/2; cz=(mn[2]+mx[2])/2
    piv='base-centre' if abs(cx)<0.06*max(bb[0],1) and abs(cz)<0.1*max(bb[2],1) and abs(mn[1])<0.02 else ('facade' if abs(mx[2])<0.2 and abs(cx)<0.06*max(bb[0],1) and abs(mn[1])<0.02 else 'other')
    need=(r['pivot_required'] if r else '?')
    if i in corr_piv: need=corr_piv[i]
    if need in('base','room') and piv!='base-centre' and not (r and r['pivot_required']=='room'): f.append(f'pivot {piv} but {need} required')
    if need.startswith('base(') and piv!='base-centre': f.append(f'pivot {piv} but base required')
    if need=='facade' and piv!='facade': f.append(f'pivot {piv} but facade required')
    if i=='WCD-2774' and piv=='base-centre': pass
    # tris
    lod0cap=int(r['lod0_budget']) if r and r['lod0_budget'] else None
    lod1cap=int(r['lod1_budget']) if r and r['lod1_budget'] else None
    if lod0cap and a['tris']>lod0cap: f.append(f"LOD0 {a['tris']} tris > cap {lod0cap}")
    if b and lod1cap and b['tris']>lod1cap: f.append(f"LOD1 {b['tris']} tris > cap {lod1cap}")
    if b and b['tris']==a['tris']: f.append('LOD1 has same tris as LOD0')
    expect_lod1 = bool(lod1cap) or cls in('facade','structure')
    if expect_lod1 and not b and cls not in('decal',) : f.append('LOD1 expected (class %s) but missing'%cls)
    if b and not expect_lod1: f.append('extra LOD1 (class %s)'%cls)
    if not a['imgs']: f.append('no textures')
    out.append(dict(id=i,name=r['name'] if r else None,cls_tsv=r['class'] if r else None,cls_plan=cls,plan_size=r['plan_size'] if r else None,
      bbox_xyz=bb,lod0_tris=a['tris'],lod0_bytes=a['size'],lod1_tris=b['tris'] if b else None,lod1_bytes=b['size'] if b else None,
      pivot_found=piv,pivot_required=need,flags=f,draw=a['draw'],sha0=a['sha'],sha1=b['sha'] if b else None,node=a['roots'],mat=a['matnames']))
json.dump(out,open('/workspace/diner_mall_grok/_glb_map.json','w'),indent=1)
for o in out:
    print(o['id'],o['name'],o['cls_plan'],o['bbox_xyz'],o['plan_size'],'t0',o['lod0_tris'],'t1',o['lod1_tris'],o['pivot_found'],'|',o['flags'])
