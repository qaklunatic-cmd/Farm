import json,struct,io,numpy as np
from PIL import Image
def qmat(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def trs(n):
    M=np.eye(4); R=qmat(n.get('rotation',[0,0,0,1])); S=np.diag(n.get('scale',[1,1,1])); M[:3,:3]=R@S; M[:3,3]=n.get('translation',[0,0,0]); return M
def load(fn):
    b=open(fn,'rb').read(); cl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+cl]); bin0=20+cl+8
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; off=bin0+bv.get('byteOffset',0)+a.get('byteOffset',0)
        assert 'byteStride' not in bv or bv['byteStride'] in (0,)
        dt={5126:'f4',5123:'u2',5121:'u1',5125:'u4'}[a['componentType']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        r=np.frombuffer(b,dtype=dt,count=a['count']*n,offset=off); return r.reshape(a['count'],n) if n>1 else r
    return b,j,acc,bin0
