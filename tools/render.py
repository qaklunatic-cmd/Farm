import json,struct,io,numpy as np,sys
from PIL import Image, ImageDraw
def load_obj(fn):
    V=[];C=[];T=[]
    for ln in open(fn):
        if ln.startswith('v '):
            p=ln.split(); V.append([float(x) for x in p[1:4]]); C.append([float(x) for x in p[4:7]])
        elif ln.startswith('f '):
            idx=[int(t.split('/')[0])-1 for t in ln.split()[1:]]
            for k in range(1,len(idx)-1): T.append([idx[0],idx[k],idx[k+1]])
    V=np.array(V);C=np.array(C);T=np.array(T)
    return V,T,C[T].mean(1)
def load_glb(fn,texsize=None):
    b=open(fn,'rb').read(); cl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+cl]); bin0=20+cl+8
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; off=bin0+bv.get('byteOffset',0)+a.get('byteOffset',0)
        dt={5126:'f4',5123:'u2',5121:'u1',5125:'u4'}[a['componentType']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        r=np.frombuffer(b,dtype=dt,count=a['count']*n,offset=off); return r.reshape(a['count'],n) if n>1 else r
    pr=j['meshes'][0]['primitives'][0]; at=pr['attributes']
    P=acc(at['POSITION']);UV=acc(at['TEXCOORD_0']);T=acc(pr['indices']).reshape(-1,3).astype(int)
    bv=j['bufferViews'][j['images'][0]['bufferView']]; o=bin0+bv.get('byteOffset',0)
    img=np.asarray(Image.open(io.BytesIO(b[o:o+bv['byteLength']])).convert('RGB')).astype(float)/255
    uv=UV[T].mean(1); h,w=img.shape[:2]
    col=img[np.clip((uv[:,1]*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)]
    return P.astype(float),T,col
def render(V,T,col,yaw,size=420,out='o.png'):
    c,s=np.cos(yaw),np.sin(yaw); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); P=V@R.T
    tri=P[T]; n=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    L=np.array([.4,.7,.6]);L/=np.linalg.norm(L); sh=.45+.55*np.abs(n@L)
    z=tri[:,:,2].mean(1); order=np.argsort(z)
    im=Image.new('RGB',(size,size),(235,240,245)); d=ImageDraw.Draw(im)
    sc=size*.9; ox=size/2; oy=size*.95
    for i in order:
        pts=[(ox+p[0]*sc, oy-p[1]*sc) for p in tri[i]]
        cc=tuple(int(min(1,x)*255) for x in col[i]*sh[i]); d.polygon(pts,fill=cc)
    return im
which=sys.argv[1]
V,T,col=load_obj('Main_girl.obj') if which=='girl' else load_glb('Main_boy.glb')
ims=[render(V,T,col,y) for y in (0,np.pi/2,np.pi)]
W=Image.new('RGB',(420*3,420)); [W.paste(im,(420*k,0)) for k,im in enumerate(ims)]; W.save(which+'_prev.png')
