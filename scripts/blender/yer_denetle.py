#!/usr/bin/env python3
"""Pişirmeden önce modeli denetler: yere ya da (zincirleme) başka bir parçaya değmeyen, yani havada duran kümeleri ve kapanmamış B.push çağrılarını yazar.
Çalıştırma (bpy ve scipy gerekir): python scripts/blender/yer_denetle.py YER…      Balon ve deniz dibindeki kayalar gibi bilerek boşta duranlar da listelenir."""
import importlib, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
def bak(ad):
    I=importlib.import_module('yerler.'+ad.replace('-','_'));A=getattr(I,'ARAZI',None);ag=None
    if A and hasattr(I,'zemin'):
        n=A.get('n',220);u=np.linspace(-1,1,n+1);dz=A.get('duz');w=(lambda t:A['yari']*t+(A['R']-A['yari'])*np.abs(t)**4*t) if not dz else (lambda t:A['yari']/dz*t+(A['R']-A['yari']/dz)*np.sign(t)*np.maximum(0,(np.abs(t)-dz)/(1-dz))**4);gx=A['cx']+w(u);gz=A['cz']+w(u);X,Z=np.meshgrid(gx,gz);H=np.asarray(I.zemin(X,Z),float)-.025
        def ag(x,z):
            i=np.clip(np.searchsorted(gx,x)-1,0,n-1);j=np.clip(np.searchsorted(gz,z)-1,0,n-1);a=(x-gx[i])/(gx[i+1]-gx[i]);b=(z-gz[j])/(gz[j+1]-gz[j]);return H[j,i]*(1-a)*(1-b)+H[j,i+1]*a*(1-b)+H[j+1,i]*(1-a)*b+H[j+1,i+1]*a*b
    Lo,Hi,D,Ad,Al=[],[],[],[],[]
    for m,B in I.model().items():
        if len(B.T) > 1: print('!!', ad, m, 'kapanmamış push:', len(B.T) - 1)
        if not B.f: continue
        V=np.array(B.v,float);k=np.unique(np.round(V/.02).astype(int),axis=0,return_inverse=True)[1].ravel();a=np.concatenate([[q[0]]*(len(q)-1) for q in B.f]);b=np.concatenate([q[1:] for q in B.f]);N,r=cc(coo_matrix((np.ones(len(a)),(k[a.astype(int)],k[b.astype(int)])),shape=(k.max()+1,)*2),False);r=r[k]
        lo=np.full((N,3),9e9);hi=-lo;np.minimum.at(lo,r,V);np.maximum.at(hi,r,V);d=np.full(N,9e9)
        if ag: np.minimum.at(d,r,V[:,1]-ag(V[:,0],V[:,2]))
        Lo.append(lo);Hi.append(hi);D.append(d);Ad+=[m]*N
    Lo,Hi,D=map(np.concatenate,(Lo,Hi,D));Ad=np.array(Ad);N=len(D);o=np.argsort(Lo[:,0]);Lo,Hi,D,Ad=Lo[o],Hi[o],D[o],Ad[o];P,Q=[],[];pay=.12
    son=np.searchsorted(Lo[:,0],Hi[:,0]+pay)
    for i in range(N):
        s=slice(i+1,son[i]);t=np.where((Lo[s,1]<=Hi[i,1]+pay)&(Hi[s,1]>=Lo[i,1]-pay)&(Lo[s,2]<=Hi[i,2]+pay)&(Hi[s,2]>=Lo[i,2]-pay))[0]+i+1;P.append(np.full(len(t),i));Q.append(t)
    P,Q=map(np.concatenate,(P,Q));K,g=cc(coo_matrix((np.ones(len(P)),(P,Q)),shape=(N,N)),False);yer=np.zeros(K,bool)
    if ag: np.logical_or.at(yer,g,D<.12)
    hac=np.zeros(K);np.add.at(hac,g,np.prod((Hi-Lo)[:,[0,2]],1));yer[hac.argmax()]=True
    X=[(int((g==c).sum()),Ad[g==c][0],((Lo[g==c].min(0)+Hi[g==c].max(0))/2).round(1).tolist(),(Hi[g==c].max(0)-Lo[g==c].min(0)).round(1).tolist(),round(float(D[g==c].min()),1)) for c in np.where(~yer)[0]]
    print('==',ad,'parça',N,'asılı küme',len(X),flush=True);[print('  ',*q,flush=True) for q in X[:25]]
for q in sys.argv[1:]:
    try: bak(q)
    except Exception as e: print('==',q,'HATA',repr(e)[:200],flush=True)
