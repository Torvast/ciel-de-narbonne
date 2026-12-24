# Fabrique images/iss.bin, hubble.bin et tiangong.bin. Les deux .glb viennent de github.com/nasa/NASA-3D-Resources ; les poser à la racine du dépôt.
# pip install trimesh DracoPy fast-simplification pillow
import trimesh,numpy as np,struct,json
from PIL import Image
def smooth(V,F,C,ang):
    # normales lissées seulement entre faces peu inclinées, puis sommets fusionnés
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b-a,c-a);ar=np.linalg.norm(n,axis=1);ok=ar>1e-9;F,C,n,ar=F[ok],C[ok],n[ok],ar[ok];u=n/ar[:,None]
    key=np.round(V/ (np.ptp(V,axis=0).max()) *2e4).astype(int);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();G=inv[F]
    from collections import defaultdict
    D=defaultdict(list)
    for i,f in enumerate(G):
        for v in f:D[v].append(i)
    P=np.zeros((len(F),3,3));N=np.zeros((len(F),3,3));co=np.cos(np.radians(ang))
    for i,f in enumerate(G):
        for k,v in enumerate(f):
            L=np.array(D[v]);m=(u[L]@u[i])>co;w=(n[L][m]).sum(0);N[i,k]=w/(np.linalg.norm(w)+1e-12)
        P[i]=V[F[i]]
    return P,N,np.repeat(C[:,None],3,1)
def ecrit(nom,P,N,C,metres):
    P=P.reshape(-1,3);N=N.reshape(-1,3);C=C.reshape(-1,3);mi,ma=P.min(0),P.max(0);ce=(mi+ma)/2;P=P-ce;e=np.abs(P).max();R=np.linalg.norm(P,axis=1).max()
    q=np.hstack([np.round(P/e*32767).astype(int),np.round(N*127).astype(int),C.astype(int)]);U,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.ravel();assert len(U)<65536,len(U)
    b=struct.pack('<4sIIf',b'OBJ1',len(U),len(inv),R/e)+U[:,:3].astype('<i2').tobytes()+U[:,3:6].astype('i1').tobytes()+U[:,6:].astype('u1').tobytes();b+=b'\0'*(-len(b)%2)+inv.astype('<u2').tobytes()
    open('images/'+nom+'.bin','wb').write(b);print(nom,len(U),'sommets',len(inv)//3,'triangles',len(b),'octets, taille',(ma-mi).round(2))
def charge(f,teinte):
    s=trimesh.load(f);V=[];F=[];C=[];o=0
    for n in s.graph.nodes_geometry:
        T,g=s.graph[n];m=s.geometry[g].copy();m.apply_transform(T);c=teinte(m);V.append(m.vertices);F.append(m.faces+o);C.append(c);o+=len(m.vertices)
    return np.vstack(V),np.vstack(F),np.vstack(C)
import fast_simplification as fs
# modèle détaillé de la NASA : disques étrangers à la station retirés, maillage allégé pièce par pièce, une teinte par matériau
g=trimesh.load('International-Space-Station-ISS-B.glb');V=[];F=[];C=[];o=0;H=lambda x:np.array(x)
TE={0:(176,178,182),1:(120,122,128),2:(206,206,204),3:(176,140,84),4:(52,58,112),5:(150,152,158),6:(120,122,128),7:(214,213,208),8:(110,112,118),9:(80,82,88),10:(58,60,118),11:(232,232,230),12:(80,82,88),13:(196,192,182),14:(150,152,158),15:(222,221,216),16:(158,160,166),17:(52,58,112),18:(120,122,128),23:(168,176,160),24:(196,198,202),25:(70,72,78),26:(90,92,98),27:(230,230,228),28:(120,122,128)}
for i,n in enumerate(list(g.graph.nodes_geometry)[:29]):
    if i in(19,20,21,22,26):continue
    T,k=g.graph[n];m=g.geometry[k].copy();m.apply_transform(T);m.merge_vertices(merge_tex=True,merge_norm=True)
    cible={0:1100,5:900,16:1500,10:448,15:3600,27:3200,7:1500,11:900,23:1000,2:800,3:900,14:900}.get(i,300);v,f=np.asarray(m.vertices,np.float32),np.asarray(m.faces)
    if len(f)>cible:v,f=fs.simplify(v,f,target_count=cible,agg=9 if i in(0,5,1,6) else 7)
    print(i,len(m.faces),'->',len(f),end=' | ')
    V.append(v);F.append(f+o);C.append(np.tile(TE.get(i,(150,152,156)),(len(f),1)));o+=len(v)
V=np.vstack(V).astype(float)
# axe des modules à l'horizontale, poutre en travers, Terre en dessous : y du fichier -> x, z -> z, x -> y
V=np.c_[V[:,1],V[:,0],-V[:,2]]
ecrit('iss',*smooth(V,np.vstack(F),np.vstack(C),48),109)
def hub(m):
    t=np.asarray(m.visual.material.baseColorTexture.convert('RGB')).astype(float);uv=m.visual.uv[m.faces];h,w=t.shape[:2];r=np.zeros((len(m.faces),3))
    for a,b,c in((1,1,1),(4,1,1),(1,4,1),(1,1,4)):
        p=(uv[:,0]*a+uv[:,1]*b+uv[:,2]*c)/(a+b+c);r+=t[((1-p[:,1])%1*(h-1)).astype(int),(p[:,0]%1*(w-1)).astype(int)]
    r=np.clip(r/4*1.25,0,255);g=r.mean(1,keepdims=True);j=(r[:,:1]>r[:,2:]+45);r=np.where(j,r*.92,g+(r-g)*.25)
    for f in m.facets:r[f]=np.average(r[f],axis=0,weights=m.area_faces[f]) # une seule teinte par surface plane
    r[j[:,0]&(m.area_faces>400)]=(204,152,92) # panneaux d'une seule teinte
    return np.round(r/24)*24
V,F,C=charge('Hubble-Space-Telescope-A.glb',hub);ecrit('hubble',*smooth(V,F,C,40),13.2)
# ---- Tiangong : maquette simplifiée, en mètres, d'après les dimensions publiées. x : axe de Tianhe (nœud en +x), z : vers Wentian et Mengtian, y : vers la Terre en négatif
T=[];X=lambda m,c:T.append((m,c))
BL,GR,PA,FO,BR=(228,229,226),(168,171,176),(52,58,120),(92,96,104),(176,140,84)
def cyl(r,l,c,p,ax,n=28,r2=None):
    if r2 is None:m=trimesh.creation.cylinder(radius=r,height=l,sections=n)
    else:
        a=np.linspace(0,2*np.pi,n,endpoint=False);b=np.c_[r*np.cos(a),r*np.sin(a),0*a-l/2];t=np.c_[r2*np.cos(a),r2*np.sin(a),0*a+l/2];v=np.vstack([b,t]);f=[];
        for i in range(n):j=(i+1)%n;f+=[[i,j,n+j],[i,n+j,n+i]]
        m=trimesh.Trimesh(v,f,process=False)
    d={'x':[1,0,0],'z':[0,0,1],'y':[0,1,0],'-x':[-1,0,0],'-z':[0,0,-1],'-y':[0,-1,0]}[ax];m.apply_transform(trimesh.geometry.align_vectors([0,0,1],d));m.apply_translation(p);X(m,c)
def boite(d,p,c):m=trimesh.creation.box(d);m.apply_translation(p);X(m,c)
def aile(centre,ax,L,l,sens,n=9): # panneaux souples : bandes sombres séparées, bras clair
    for s in sens:
        e=L/n
        for i in range(n):
            q=np.array(centre,float);q[ax]+=s*(1.2+e*(i+.5));d=[.06]*3;d[ax]=e*.94;o=[k for k in(0,1,2) if k!=ax and k!=(1 if ax!=1 else 0)][0]
            for w in(-1,1):
                z=q.copy();z[o]+=w*l*.26;dd=d.copy();dd[o]=l*.48;boite(dd,z,PA)
        q=np.array(centre,float);q[ax]+=s*(1.2+L)/2;d=[.16]*3;d[ax]=1.2+L;boite(d,q,BR)
# Tianhe, 16,6 m : service 4,2 m, vie 2,8 m, nœud
cyl(2.1,6.2,BL,(-9.6,0,0),'x');cyl(2.1,1.2,GR,(-5.9,0,0),'x',r2=1.4);cyl(1.4,5.6,BL,(-2.5,0,0),'x');cyl(1.42,.35,GR,(-2.6,0,0),'x')
m=trimesh.creation.icosphere(subdivisions=2,radius=1.5);m.apply_translation((1.6,0,0));X(m,BL)
for a,p in(('x',(3.2,0,0)),('z',(1.6,0,1.7)),('-z',(1.6,0,-1.7)),('-y',(1.6,-1.7,0)),('y',(1.6,1.6,0))):cyl(.62,.7,FO,p,a,18)
aile((-5.2,0,0),2,11.4,2.3,(1,-1),6)
# Wentian et Mengtian, 17,9 m
for s,g in((1,'z'),(-1,'-z')):
    cyl(1.4,5.0,BL,(1.6,0,s*4.6),g);cyl(1.4,1.0,GR,(1.6,0,s*7.6),g,r2=2.1);cyl(2.1,7.6,BL,(1.6,0,s*11.9),g);cyl(2.12,.3,GR,(1.6,0,s*11.2),g);cyl(2.1,.9,FO,(1.6,0,s*16.1),g,r2=1.2);cyl(.5,3.6,GR,(1.6,0,s*17.9),g,14)
    aile((1.6,0,s*18.9),0,25.5,4.2,(1,-1),12)
# vaisseaux amarrés : Tianzhou à l'arrière, deux Shenzhou
cyl(1.65,10.0,BL,(-17.9,0,0),'x');cyl(1.67,.4,FO,(-14.9,0,0),'x');aile((-20.2,0,0),2,5.4,2.0,(1,-1),3)
def shenzhou(p,ax,d):
    d=np.array(d,float);p=np.array(p,float);cyl(1.1,2.6,BL,p+d*1.6,ax);cyl(1.15,2.3,(120,122,128),p+d*4.1,ax,r2=1.35);cyl(1.35,2.7,BL,p+d*6.6,ax);aile(p+d*6.8,2,5.6,2.0,(1,-1),3)
shenzhou((3.4,0,0),'x',(1,0,0));shenzhou((1.6,-1.9,0),'-y',(0,-1,0))
# bras robotique
cyl(.17,5.2,(214,214,210),(-.6,1.75,1.0),'x',10);cyl(.17,4.6,(214,214,210),(2.0,3.0,1.0),'x',10)
V=[];F=[];C=[];o=0
for m,c in T:V.append(m.vertices);F.append(m.faces+o);C.append(np.tile(c,(len(m.faces),1)));o+=len(m.vertices)
ecrit('tiangong',*smooth(np.vstack(V),np.vstack(F),np.vstack(C),38),55)
