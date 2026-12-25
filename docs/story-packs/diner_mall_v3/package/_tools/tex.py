import json,struct,sys,glob,os,collections
sys.path.insert(0,os.path.dirname(__file__))
from glbinfo import parse
def dims(b):
    if b[:8]==b'\x89PNG\r\n\x1a\n': return 'png',struct.unpack('>II',b[16:24])
    if b[:2]==b'\xff\xd8':
        i=2
        while i<len(b):
            if b[i]!=0xFF: i+=1; continue
            m=b[i+1]
            if m in (0xC0,0xC1,0xC2): h,w=struct.unpack('>HH',b[i+5:i+9]); return 'jpeg',(w,h)
            l=struct.unpack('>H',b[i+2:i+4])[0]; i+=2+l
    return '?',(0,0)
res={}
for p in sorted(glob.glob(sys.argv[1]+'/*.glb')):
    d,j,b=parse(p)
    ts=[]
    for im in j.get('images',[]):
        bv=j['bufferViews'][im['bufferView']];blob=b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
        ts.append(dims(blob))
    res[os.path.basename(p)]=ts
c=collections.Counter((t[0],t[1]) for v in res.values() for t in v)
print(c)
gpu=lambda ts: sum(w*h*4*4//3 for _,(w,h) in ts)
tot=sum(gpu(v) for v in res.values())
print('total GPU MB if ALL loaded (RGBA8+mips):',round(tot/1048576,1))
mx=max(res.items(),key=lambda kv:gpu(kv[1])); print('max single',mx[0],round(gpu(mx[1])/1048576,1),'MB')
print('WCD-2776',res.get('WCD-2776.glb'),round(gpu(res['WCD-2776.glb'])/1048576,2),'MB') if 'WCD-2776.glb' in res else None
json.dump(res,open(sys.argv[2],'w'))
