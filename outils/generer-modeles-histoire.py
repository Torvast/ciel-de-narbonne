# Suite : navette, Mir, Skylab, Apollo-Soyouz (modèles de la NASA) ; Spoutnik 1, Saliout 1 et étage de Falcon 9 (maquettes simplifiées)
src=open('outils/generer-modeles.py').read();exec(src.split("# modèle détaillé de la NASA")[0].replace("import fast_simplification as fs",""))
T=[];X=lambda m,c:T.append((m,c));BL,GR,PA,FO,BR=(228,229,226),(168,171,176),(52,58,120),(92,96,104),(176,140,84)
exec("def cyl"+src.split("def cyl",1)[1].split("# Tianhe, 16,6 m")[0]);
import fast_simplification as fs
def teinte(m,facteur=1.12):
    mt=m.visual.material;n=len(m.faces);bt=getattr(mt,'baseColorTexture',None);bf=getattr(mt,'baseColorFactor',None)
    base=np.array([232,232,230.]) if bf is None else np.array(bf[:3],float)
    if bf is not None and bf[3:].size and max(bf[:3])<=1:base=base*255
    if bt is None or getattr(m.visual,'uv',None) is None:return np.tile(np.maximum(base,26),(n,1))
    t=np.asarray(bt.convert('RGB')).astype(float);uv=m.visual.uv[m.faces];h,w=t.shape[:2];r=np.zeros((n,3))
    for a,b,c in((1,1,1),(4,1,1),(1,4,1),(1,1,4),(2,2,1),(1,2,2),(2,1,2)):
        p=(uv[:,0]*a+uv[:,1]*b+uv[:,2]*c)/(a+b+c);r+=t[((1-p[:,1])%1*(h-1)).astype(int),(p[:,0]%1*(w-1)).astype(int)]
    return np.round(np.clip(r/7*facteur,18,250)/18)*18
def fait(nom,f,fn,metres,ang,rot,cible=None,saute=lambda n,m:False):
    s=trimesh.load(f);V=[];F=[];C=[];o=0
    for n in s.graph.nodes_geometry:
        T,g=s.graph[n];m=s.geometry[g].copy();m.apply_transform(T)
        if saute(n,m):continue
        c=fn(m);v,fa=np.asarray(m.vertices),np.asarray(m.faces)
        V.append(v);F.append(fa+o);C.append(c);o+=len(v)
    V=np.vstack(V)@np.array(rot,float).T;ecrit(nom,*smooth(V,np.vstack(F),np.vstack(C),ang),metres)
def mir(m):
    m.merge_vertices(merge_tex=True,merge_norm=True);c=np.tile([214,214,208.],(len(m.faces),1));G=trimesh.graph.connected_components(m.face_adjacency,nodes=np.arange(len(m.faces)))
    for g in G:
        p=m.vertices[m.faces[g].ravel()];e=np.sort(np.linalg.svd(p-p.mean(0),compute_uv=False)/np.sqrt(len(p)))
        if e[0]<e[1]*.12 and e[2]>8:c[g]=(56,62,120)
    print('mir',len(G),'pièces');return c
if __name__=='__main__':
    fait('navette','Space Shuttle (D).glb',teinte,37.2,38,[[1,0,0],[0,1,0],[0,0,1]])
    fait('mir','Mir.glb',mir,31,35,[[0,1,0],[1,0,0],[0,0,-1]])
    fait('skylab','Skylab.glb',teinte,36,35,[[1,0,0],[0,1,0],[0,0,1]])
    fait('apollosoyouz','Apollo Soyuz.glb',teinte,20,40,[[1,0,0],[0,1,0],[0,0,1]])
    def sort(nom,metres,ang=38):
        V=[];F=[];C=[];o=0
        for m,c in T:V.append(m.vertices);F.append(m.faces+o);C.append(np.tile(c,(len(m.faces),1)));o+=len(m.vertices)
        ecrit(nom,*smooth(np.vstack(V),np.vstack(F),np.vstack(C),ang),metres);T.clear()
    # Spoutnik 1 : sphère de 58 cm, deux paires d'antennes de 2,4 et 2,9 m, couchées vers l'arrière
    T.clear();s=trimesh.creation.icosphere(subdivisions=4,radius=.29);X(s,(214,218,224));cyl(.296,.018,(120,124,132),(0,0,0),'x',48)
    for i,l in enumerate((2.4,2.9,2.4,2.9)):
        a=np.pi/4+i*np.pi/2;d=np.array([-np.cos(np.radians(35)),np.sin(np.radians(35))*np.cos(a),np.sin(np.radians(35))*np.sin(a)]);p=np.array([.12,.24*np.cos(a),.24*np.sin(a)])
        for r,b,e in((.028,0,.32),(.009,.3,l)):
            m=trimesh.creation.cylinder(radius=r,height=e-b,sections=10);m.apply_transform(trimesh.geometry.align_vectors([0,0,1],d));m.apply_translation(p+d*(b+e)/2);X(m,(196,200,206))
    sort('spoutnik',3)
    # Saliout 1 avec un Soyouz amarré
    VE=(150,166,150);cyl(1.0,2.6,BL,(6.6,0,0),'x');cyl(1.45,3.8,VE,(3.4,0,0),'x');cyl(2.07,1.2,VE,(.9,0,0),'x',r2=1.45);cyl(2.07,4.1,VE,(-1.75,0,0),'x');cyl(2.07,1.0,GR,(-4.3,0,0),'-x',r2=1.1);cyl(1.08,2.1,BL,(-5.8,0,0),'x')
    aile((6.4,0,0),2,3.6,2.0,(1,-1),3);aile((-5.9,0,0),2,3.6,2.0,(1,-1),3)
    m=trimesh.creation.icosphere(subdivisions=2,radius=1.1);m.apply_translation((9.2,0,0));X(m,VE);cyl(.5,.6,FO,(8.1,0,0),'x',16);cyl(1.05,2.0,VE,(11.0,0,0),'x',r2=.75);cyl(1.1,2.4,BL,(13.2,0,0),'x');aile((13.3,0,0),2,3.2,1.8,(1,-1),3)
    sort('saliout',20)
    # premier étage de Falcon 9 : 3,66 m de diamètre, grilles déployées, pieds repliés, neuf moteurs
    NO=(44,46,52);cyl(1.83,36,(236,236,233),(0,1.5,0),'y',36);cyl(1.83,5,NO,(0,22,0),'y',36);cyl(1.86,1.6,NO,(0,-17.2,0),'y',36);cyl(1.84,.25,(170,172,176),(0,4,0),'y',36)
    for i in range(4):
        a=i*np.pi/2+np.pi/4;c=np.array([np.cos(a),0,np.sin(a)]);b=trimesh.creation.box((1.7,.22,1.3));b.apply_transform(trimesh.transformations.rotation_matrix(-a,[0,1,0]));b.apply_translation(c*2.8+[0,21.4,0]);X(b,(150,152,156))
        b=trimesh.creation.box((.35,9.5,1.9));b.apply_transform(trimesh.transformations.rotation_matrix(-a,[0,1,0]));b.apply_translation(c*1.92+[0,-12.2,0]);X(b,(58,60,66))
    for i in range(9):
        a=i*np.pi/4;p=(0,0) if i==8 else(1.25*np.cos(a),1.25*np.sin(a));cyl(.5,1.1,(96,98,104),(p[0],-18.5,p[1]),'y',16,r2=.25)
    sort('falcon',41)
