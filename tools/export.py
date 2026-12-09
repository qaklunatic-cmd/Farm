"""Chuẩn bị model nhân vật cho game (chạy: python tools/export.py ở thư mục gốc repo).
- Nam: giữ khung xương Mixamo, giảm ảnh màu 4096 -> 1024.
- Nữ: chưa có xương nên mượn xương của Nam (chép trọng số từ đỉnh gần nhất), tóc + mũ gắn vào xương đầu.
- Ghi models/Main_boy.glb, models/Main_girl.glb và models/characters.js (bản game dùng)."""
import os,sys,base64
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,struct,io,numpy as np
from PIL import Image
from glb import *
b,j,acc,bin0=load(ROOT+'/models/goc/Main_boy.glb')
pr=j['meshes'][0]['primitives'][0]; at=pr['attributes']
skel_nodes=[n for n in j['nodes']]  # 0..64 joints, 65 mesh, 66 armature
IBM=acc(j['skins'][0]['inverseBindMatrices']).astype('<f4')
def write(fn,attrs,indices,image=None,mat_extra=None):
    bufs=[];views=[];accs=[]
    def add(arr,target=None,ctype=5126,typ='VEC3',norm=False,minmax=False):
        data=np.ascontiguousarray(arr).tobytes(); off=sum(len(x) for x in bufs)
        pad=(-len(data))%4; bufs.append(data+b'\0'*pad)
        v={'buffer':0,'byteOffset':off,'byteLength':len(data)}
        if target: v['target']=target
        views.append(v); a={'bufferView':len(views)-1,'componentType':ctype,'count':len(arr),'type':typ}
        if norm: a['normalized']=True
        if minmax: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
        accs.append(a); return len(accs)-1
    A={}
    A['POSITION']=add(attrs['POSITION'].astype('<f4'),34962,minmax=True)
    A['NORMAL']=add(attrs['NORMAL'].astype('<f4'),34962)
    if 'TEXCOORD_0' in attrs: A['TEXCOORD_0']=add(attrs['TEXCOORD_0'].astype('<f4'),34962,typ='VEC2')
    if 'COLOR_0' in attrs: A['COLOR_0']=add(attrs['COLOR_0'].astype('u1'),34962,ctype=5121,norm=True)
    A['JOINTS_0']=add(attrs['JOINTS_0'].astype('u1'),34962,ctype=5121,typ='VEC4')
    A['WEIGHTS_0']=add(attrs['WEIGHTS_0'].astype('<f4'),34962,typ='VEC4')
    big=indices.max()>65535
    ia=add(indices.astype('<u4' if big else '<u2').reshape(-1),34963,ctype=5125 if big else 5123,typ='SCALAR')
    ib=add(IBM,ctype=5126,typ='MAT4')
    g={'asset':{'version':'2.0','generator':'Little Island model prep'},'scene':0,'scenes':[{'name':'Scene','nodes':[66]}],
       'nodes':skel_nodes,'skins':[{'inverseBindMatrices':ib,'joints':j['skins'][0]['joints'],'name':'Armature'}],
       'meshes':[{'name':'body','primitives':[{'attributes':A,'indices':ia,'material':0}]}],
       'materials':[{'name':'body','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.9},'doubleSided':True}],
       'accessors':accs,'bufferViews':views}
    if image is not None:
        data=image; off=sum(len(x) for x in bufs); bufs.append(data+b'\0'*((-len(data))%4))
        views.append({'buffer':0,'byteOffset':off,'byteLength':len(data)})
        g['images']=[{'bufferView':len(views)-1,'mimeType':'image/jpeg','name':'skin'}]
        g['samplers']=[{'magFilter':9729,'minFilter':9987}]; g['textures']=[{'sampler':0,'source':0}]
        g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']={'index':0}
    binb=b''.join(bufs); g['buffers']=[{'byteLength':len(binb)}]
    js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*((-len(js))%4)
    out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(binb))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(binb),0x004E4942)+binb
    open(fn,'wb').write(out); print(fn,len(out))
# boy
bv=j['bufferViews'][j['images'][0]['bufferView']]; o=bin0+bv.get('byteOffset',0)
img=Image.open(io.BytesIO(b[o:o+bv['byteLength']])).convert('RGB').resize((1024,1024),Image.LANCZOS)
bio=io.BytesIO(); img.save(bio,'JPEG',quality=88,optimize=True)
write(ROOT+'/models/Main_boy.glb',{k:acc(at[k]) for k in ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']},acc(pr['indices']).reshape(-1,3),image=bio.getvalue())
# girl
V=[];C=[];T=[]
for ln in open(ROOT+'/models/goc/Main_girl.obj'):
    if ln.startswith('v '): p=ln.split(); V.append([float(x) for x in p[1:4]]); C.append([float(x) for x in p[4:7]])
    elif ln.startswith('f '):
        idx=[int(t.split('/')[0])-1 for t in ln.split()[1:]]
        for k in range(1,len(idx)-1): T.append([idx[0],idx[k],idx[k+1]])
V=np.array(V);C=np.array(C);T=np.array(T)

# ---- girl: borrow the boy's skin weights ----
def rig_girl(V):
    pr0=j['meshes'][0]['primitives'][0]['attributes']; BP=acc(pr0['POSITION']).astype(float); BJ=acc(pr0['JOINTS_0']); BW=acc(pr0['WEIGHTS_0'])
    nn=np.zeros(len(V),int)
    for s in range(0,len(V),500): nn[s:s+500]=((V[s:s+500,None,:]-BP[None])**2).sum(-1).argmin(1)
    GJ=BJ[nn].astype(int).copy(); GW=BW[nn].astype(float).copy()
    par=list(range(len(V)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for t in T:
        for k in t[1:]:
            a,b2=f(t[0]),f(k)
            if a!=b2: par[a]=b2
    comp=np.array([f(i) for i in range(len(V))]); u,c=np.unique(comp,return_counts=True); big=u[c.argmax()]
    names=[j['nodes'][k]['name'].replace('mixamorig:','') for k in j['skins'][0]['joints']]; head=names.index('Head')
    hs=np.zeros(len(V),bool)
    for uu in u:
        m=comp==uu
        if uu==big or V[m][:,1].min()>=0.75: hs|=m
    GJ[hs]=[head,0,0,0]; GW[hs]=[1,0,0,0]; return GJ,GW
GJ,GW=rig_girl(V)
fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V)
for k in range(3): np.add.at(N,T[:,k],fn)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
lin=np.where(C<=0.04045,C/12.92,((C+0.055)/1.055)**2.4)   # glTF vertex colours are linear
write(ROOT+'/models/Main_girl.glb',{'POSITION':V,'NORMAL':N,'COLOR_0':np.round(lin*255),'JOINTS_0':GJ,'WEIGHTS_0':GW},T)

js='/* Little Island: model nhân vật (tạo bởi tools/export.py). Đừng sửa tay. */\nwindow.LI_CHARS={'
js+=','.join(f'{k}:"{base64.b64encode(open(ROOT+f"/models/Main_{k}.glb","rb").read()).decode()}"' for k in ('boy','girl'))+'};\n'
open(ROOT+'/models/characters.js','w').write(js); print('models/characters.js',len(js))
