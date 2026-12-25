import json,struct,sys,os,hashlib,glob
def parse(p):
    d=open(p,'rb').read()
    magic,ver,ln=struct.unpack('<4sII',d[:12])
    if magic!=b'glTF' or ver!=2 or ln!=len(d): raise ValueError('bad header %r %d %d/%d'%(magic,ver,ln,len(d)))
    off=12;js=None;bin_=None
    while off<len(d):
        cl,ct=struct.unpack('<I4s',d[off:off+8]);cd=d[off+8:off+8+cl];off+=8+cl
        if ct==b'JSON': js=json.loads(cd.decode().rstrip('\x00 '))
        elif ct==b'BIN\x00': bin_=cd
    return d,js,bin_
def info(p):
    d,j,b=parse(p)
    acc=j.get('accessors',[]);tris=0;verts=0;mn=[1e18]*3;mx=[-1e18]*3
    # world bbox via node transforms (translation/scale/rotation ignored except accumulate T/S, rotation handled via matrix)
    import itertools
    def mat_of(n):
        import math
        if 'matrix' in n:
            m=n['matrix']; return [[m[c*4+r] for c in range(4)] for r in range(4)]
        t=n.get('translation',[0,0,0]);q=n.get('rotation',[0,0,0,1]);s=n.get('scale',[1,1,1])
        x,y,z,w=q
        R=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
        M=[[R[r][c]*s[c] for c in range(3)]+[t[r]] for r in range(3)]+[[0,0,0,1]]
        return M
    def mul(A,B): return [[sum(A[i][k]*B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]
    nodes=j.get('nodes',[]);meshes=j.get('meshes',[])
    I=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]]
    sc=j['scenes'][j.get('scene',0)]['nodes']
    draw=0;mats=set()
    def walk(i,P):
        nonlocal tris,verts,draw
        n=nodes[i];M=mul(P,mat_of(n))
        if 'mesh' in n:
            for pr in meshes[n['mesh']]['primitives']:
                draw+=1
                if 'material' in pr: mats.add(pr['material'])
                pa=acc[pr['attributes']['POSITION']];verts+=pa['count']
                cnt=acc[pr['indices']]['count'] if 'indices' in pr else pa['count']
                if pr.get('mode',4)==4: tris+=cnt//3
                lo,hi=pa.get('min'),pa.get('max')
                if lo:
                    for cx in itertools.product(*[(lo[k],hi[k]) for k in range(3)]):
                        v=[sum(M[r][c]*cx[c] for c in range(3))+M[r][3] for r in range(3)]
                        for k in range(3): mn[k]=min(mn[k],v[k]);mx[k]=max(mx[k],v[k])
        for c in n.get('children',[]): walk(c,M)
    for r in sc: walk(r,I)
    nm=[n.get('name') for n in nodes]
    return dict(size=len(d),tris=tris,verts=verts,draw=draw,mats=len(j.get('materials',[])),imgs=len(j.get('images',[])),
      bbox=[round(mx[k]-mn[k],3) for k in range(3)],min=[round(v,3) for v in mn],max=[round(v,3) for v in mx],
      roots=[nodes[i].get('name') for i in sc],nodes=nm,extras=j.get('asset',{}).get('extras') or j.get('extras'),
      generator=j.get('asset',{}).get('generator'),ext=j.get('extensionsUsed',[]),
      meshnames=[m.get('name') for m in meshes],matnames=[m.get('name') for m in j.get('materials',[])],
      imgsz=[ (j['bufferViews'][i['bufferView']]['byteLength'] if 'bufferView' in i else None) for i in j.get('images',[])],
      sha=hashlib.sha256(open(p,'rb').read()).hexdigest())
if __name__=='__main__':
    out={}
    for p in sorted(sys.argv[1:]):
        try: out[os.path.basename(p)]=info(p)
        except Exception as e: out[os.path.basename(p)]={'error':repr(e)}
    json.dump(out,sys.stdout,indent=1)
