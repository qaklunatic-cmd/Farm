import numpy as np
from glb import *
def axang(ax,a):
    ax=np.array(ax,float); ax/=np.linalg.norm(ax); c,s=np.cos(a),np.sin(a); x,y,z=ax
    return np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]])
class Rig:
    def __init__(s,j,acc):
        s.N=j['nodes']; s.J=j['skins'][0]['joints']; s.par={}
        for i,n in enumerate(s.N):
            for c in n.get('children',[]): s.par[c]=i
        s.IBM=acc(j['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
        s.name={n['name'].replace('mixamorig:',''):i for i,n in enumerate(s.N)}
        s.rest={i:trs(n) for i,n in enumerate(s.N)}
    def wrest(s,i):
        M=s.rest[i].copy()
        while i in s.par: i=s.par[i]; M=s.rest[i]@M
        return M
    def pose(s,deltas):  # deltas: name -> 3x3 world-axis rotation applied in parent's rest frame
        loc={}
        for i in s.rest:
            M=s.rest[i].copy(); nm=s.N[i]['name'].replace('mixamorig:','')
            if nm in deltas:
                Pw=s.wrest(s.par[i])[:3,:3] if i in s.par else np.eye(3)
                Pw=Pw/np.linalg.norm(Pw,axis=0)
                D=Pw.T@deltas[nm]@Pw; M[:3,:3]=D@M[:3,:3]
            loc[i]=M
        W={}
        def w(i):
            if i in W: return W[i]
            W[i]=(w(s.par[i])@loc[i]) if i in s.par else loc[i]; return W[i]
        return np.array([w(k)@s.IBM[n] for n,k in enumerate(s.J)])
def skin(P,J,Wt,mats):
    Ph=np.c_[P,np.ones(len(P))]; out=np.zeros((len(P),3))
    for k in range(4):
        M=mats[J[:,k]]; out+=Wt[:,k:k+1]*np.einsum('nij,nj->ni',M,Ph)[:,:3]
    return out
def idle(t=0,walk=0,act=None):
    d=75*np.pi/180; sw=np.sin(walk)*.5
    D={'LeftArm':axang([1,0,0],sw*.8)@axang([0,0,1],-d),'RightArm':axang([1,0,0],-sw*.8)@axang([0,0,1],d),
       'LeftForeArm':axang([1,0,0],-.25),'RightForeArm':axang([1,0,0],-.25),
       'LeftUpLeg':axang([1,0,0],-sw),'RightUpLeg':axang([1,0,0],sw),
       'LeftLeg':axang([1,0,0],max(0,np.sin(walk))*.6),'RightLeg':axang([1,0,0],max(0,-np.sin(walk))*.6)}
    if act is not None: D['RightArm']=axang([1,0,0],-act)@axang([0,0,1],d)
    return D
