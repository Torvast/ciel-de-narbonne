/* Vues en trois dimensions des vies d'étoiles, calculées dans le navigateur (WebGL, sans bibliothèque).
   vue3d(canevas, modèle, {ciel, quand}) -> {joue(oui), face(), tourne(dx, dy), enCours(), stop()} ou null si le navigateur ne sait pas faire.
   Modèles : nuage (points tirés d'une vraie photo), anneaux, etoile, couple (lobe de Roche), duo (éclipses), planete, paire (deux mondes et leur point commun), trou (lumière déviée), orbite.
   Les données et leurs sources sont dans modeles.js.
   SPDX-License-Identifier: MIT */
{
const R = Math.PI / 180, TAU = 2 * Math.PI;
// couleur d'un corps noir, de 1 000 à 40 000 K (approximation de T. Helland)
const noir = T => { const t = T / 100, b = x => Math.max(0, Math.min(255, x)) / 255;
  return [b(t <= 66 ? 255 : 329.7 * (t - 60) ** -.1332), b(t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * (t - 60) ** -.0755), b(t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305)] };
// anomalie excentrique
const kepler = (m, e) => { let E = m + e * Math.sin(m); for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); return E };
// à l'écran, la teinte est un peu renforcée pour rester lisible
const vif = c => c.map(v => v ** 1.55);
window.PHYSIQUE = { noir, vif, kepler };

const POINTS_V = 'attribute vec3 p;attribute vec3 c;attribute float s;uniform mat3 M;uniform vec4 u;uniform float z;varying vec3 k;void main(){vec3 q=M*p*z;float w=u.w-q.z;gl_Position=vec4(q.x*u.x,q.y*u.y,(w-4.2)*.3*w,w);gl_PointSize=max(1.,s*u.z*z/w);k=c;}';
const POINTS_F = 'precision mediump float;varying vec3 k;uniform float e;void main(){vec2 d=gl_PointCoord-.5;float a=exp(-dot(d,d)*13.);gl_FragColor=vec4(k*a*e,1.);}';
const TRI_V = 'attribute vec3 p;attribute vec3 c;attribute vec3 n;uniform mat3 M;uniform vec4 u;uniform float z;varying vec3 k;varying vec3 m;varying vec3 o;void main(){vec3 q=M*p*z;float w=u.w-q.z;gl_Position=vec4(q.x*u.x,q.y*u.y,(w-4.2)*.3*w,w);k=c;m=M*n;o=p;}';
const BRUIT = 'float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float b(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return .5*b(p)+.25*b(p*2.1)+.13*b(p*4.3)+.07*b(p*8.7);}';
// assombrissement vers le bord : I = 1 - u(1 - cos)
const TRI_F = 'precision highp float;varying vec3 k;varying vec3 m;varying vec3 o;uniform float lim;uniform float gr;' + BRUIT + 'void main(){float c=abs(normalize(m).z);float g=gr>0.?.82+.42*fb(o*gr):1.;gl_FragColor=vec4(k*(1.-lim*(1.-c))*g,1.);}';
const PLAN_V = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const ETOILE_F = 'precision highp float;varying vec2 v;uniform float asp,t,ang,lim,cel,tache,ap,gra;uniform vec3 col,som,equ;uniform mat3 M;' + BRUIT +
  'void main(){vec2 q=vec2(v.x*asp,v.y)*1.32;vec3 S=vec3(1.,1./ap,1.),d=M*vec3(0.,0.,1.),o=M*vec3(q,0.)*S,e=d*S;float A=dot(e,e),K=dot(o,e),D=K*K-A*(dot(o,o)-1.),r=sqrt(max(0.,dot(o,o)-K*K/A));vec3 f=col*exp(-max(0.,r-1.)*5.5)*.42*step(1.,r);if(D>0.){vec3 n=o+e*(sqrt(D)-K)/A;float z=clamp(dot(normalize(n*S),d),0.,1.);vec3 col=mix(equ,col,n.y*n.y);float s=sin(ang),c=cos(ang);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);' +
  'float g=fb(n*cel+vec3(3.,t*.12,9.));g=mix(.6,clamp((g-.27)*2.1,0.,1.),gra);float d=smoothstep(.62,.68,fb(n*2.3+17.)+.05*fb(n*14.))*smoothstep(.85,.7,abs(n.y))*tache;if(tache>1.5){float e=fb(n*7.+31.)+.06*fb(n*30.);d=smoothstep(.635,.68,e)*smoothstep(.55,.42,abs(n.y))*smoothstep(.05,.16,abs(n.y));}float L=(1.-lim*(1.-z));float w=.8+.45*g;vec3 k=mix(som,mix(col,vec3(1.,.93,.78),.28*g*g),clamp(.3+.8*g+.15*z,0.,1.));f=mix(k*L*w*1.12,som*L*.55,d);f=mix(f,col*.42,smoothstep(.985,1.,r));}gl_FragColor=vec4(f,1.);}';
// trajectoire de la lumière près d'un trou noir sans rotation (métrique de Schwarzschild, rayon de l'horizon = 1) :
// a = -1,5 h² x / r⁵ ; disque entre 3 (dernière orbite stable) et ext ; décalage de fréquence g : effet Doppler et gravité
const TROU_F = 'precision highp float;varying vec2 v;uniform float asp,t,ext,champ,dist,teinte;uniform mat3 M;uniform sampler2D ciel;' + BRUIT +
  'vec3 fond(vec3 d){return texture2D(ciel,vec2(atan(d.z,d.x)/6.28318+.5,acos(clamp(d.y,-1.,1.))/3.14159)).rgb;}' +
  'void main(){vec3 x=M*vec3(0.,0.,dist),u=normalize(M*vec3(v.x*asp*champ,v.y*champ,-1.));vec3 hh=cross(x,u);float h2=dot(hh,hh);vec3 f=vec3(0.);float tr=1.;bool cap=false;' +
  'for(int i=0;i<150;i++){float r2=dot(x,x),r=sqrt(r2);if(r<1.){cap=true;break;}if(r>dist*1.35&&dot(x,u)>0.)break;float ds=clamp((r-.92)*.17,.018,1.1);if(ext>0.)ds=min(ds,max(.06,abs(x.y)*.7+.05));vec3 a=-1.5*h2*x/(r2*r2*r);vec3 u2=u+a*ds;vec3 y=x+(u+u2)*.5*ds;' +
  'if(ext>0.&&x.y*y.y<0.){float k=x.y/(x.y-y.y);vec3 p=mix(x,y,k);float R=length(p);if(R>3.&&R<ext){float om=sqrt(.5/(R*R*R));float g=sqrt(1.-1.5/R)/(1.-om*hh.y);' +
  'float T=pow(3./R,.75)*pow(max(0.,1.-sqrt(3./(R+.02))),.25)*2.05;float ph=atan(p.z,p.x)-om*t;float tx=.55+.9*fb(vec3(cos(ph)*R*1.1,sin(ph)*R*1.1,R*1.7));float I=pow(T*g,4.)*tx*smoothstep(ext,ext*.72,R);' +
  'vec3 k=teinte<.5?mix(vec3(1.,.27,.04),vec3(1.,.86,.55),clamp(I*.85,0.,1.)):mix(vec3(.45,.6,1.),vec3(.95,.97,1.),clamp(I,0.,1.));f+=tr*k*I*1.25;tr*=.35;}}x=y;u=u2;}' +
  'if(!cap)f+=tr*fond(normalize(u));gl_FragColor=vec4(1.-exp(-f*1.35),1.);}';

// deux étoiles à leur vraie taille et à leur vraie distance, vues de loin ; la plus proche cache l'autre
const DUO_F = 'precision highp float;varying vec2 v;uniform float asp,ech,t;uniform vec4 sa,sb;uniform vec3 ca,cb;' + BRUIT +
  'vec4 astre(vec2 q,vec4 s,vec3 c,float g){vec2 d=(q-s.xy)/s.w;float r2=dot(d,d);if(r2>1.)return vec4(c*exp(-(sqrt(r2)-1.)*s.w*7.)*.4,-1e3);float z=sqrt(1.-r2);float n=fb(vec3(d,z)*g+t*.1);return vec4(c*(1.-.6*(1.-z))*(.85+.35*n)*1.08,s.z+z*s.w);}' +
  'void main(){vec2 q=vec2(v.x*asp,v.y)*ech;vec4 A=astre(q,sa,ca,7.),B=astre(q,sb,cb,5.);vec3 f=A.w>-9e2||B.w>-9e2?(A.w>B.w?A.rgb:B.rgb):A.rgb+B.rgb;gl_FragColor=vec4(f,1.);}';
// planète : ellipsoïde, carte réelle, lumière du Soleil, anneaux et ombres. B : repère de l'écran vers celui de la planète (x méridien 0, z pôle nord)
const PLANETE_F = 'precision highp float;varying vec2 v;uniform float asp,ech,rp,mode,loi,an,rouge,px;uniform vec2 centre;uniform vec3 sol,uni;uniform mat3 B;uniform sampler2D carte;' + BRUIT +
  'vec4 anneau(float r){float u=(r-1.2362)/1.0354;if(u<0.||u>1.)return vec4(0.);return vec4(texture2D(carte,vec2(u,.125)).rgb*vec3(.95,.88,.78),texture2D(carte,vec2(u,.375)).r);}' +
  'void main(){vec2 q=(vec2(v.x*asp,v.y)-centre)*ech;vec3 o=B*vec3(q,9.),d=B*vec3(0.,0.,-1.),s=B*sol,S=vec3(1.,1.,1./rp),O=o*S,D=d*S;float A=dot(D,D),K=dot(O,D),E=K*K-A*(dot(O,O)-1.);vec3 f=vec3(.012,.02,.045);float T=1e3;' +
  'if(E>0.){T=(-K-sqrt(E))/A;vec3 p=O+D*T,n=normalize(p*S);float m0=dot(n,s),mu=max(.02,-dot(n,d));vec2 g=vec2(atan(p.y,p.x)/6.283185+.5,acos(clamp(p.z,-1.,1.))/3.141593);' +
  'vec3 c=mode<.5?texture2D(carte,g).rgb:mode<1.5?uni*(.93+.12*fb(vec3(p.xy*1.2,p.z*7.))):texture2D(carte,vec2(g.y,.75)).rgb*(.97+.06*fb(vec3(p.xy,p.z*30.)));' +
  'float L=loi>.5?smoothstep(0.,.06,m0)*2.*max(0.,m0)/(max(0.,m0)+mu):pow(max(0.,m0),.8)*(.55+.45*mu);if(an>.5&&m0>0.&&abs(s.z)>1e-4){vec3 P=p*vec3(1.,1.,rp);float k=-P.z/s.z;if(k>0.)L*=1.-.85*anneau(length((P+s*k).xy)).a;}' +
  'f=c*(pow(L,.72)*1.06+.022);f=mix(f,f*vec3(.75,.22,.1),rouge);f=mix(vec3(.012,.02,.045),f,smoothstep(0.,.02,E));}' +
  'if(an>.5&&abs(d.z)>1e-4){vec3 o0=o,F=vec3(0.);for(int i=0;i<9;i++){float j=(float(i)-4.)/9.;o=o0+B*vec3(j*.35,j,0.)*px;vec3 g=f;float k=-o.z/d.z;vec3 p=o+d*k;vec4 a=anneau(length(p.xy));if(a.a>0.&&k<T){vec3 P=p*S,s2=s*S;float A2=dot(s2,s2),K2=dot(P,s2),E2=K2*K2-A2*(dot(P,P)-1.);float ombre=E2>0.&&K2<0.?.06:1.;float cote=s.z*-d.z>0.?1.:.3;g=mix(g,a.rgb*ombre*cote,a.a);}F+=g;}f=F/9.;}gl_FragColor=vec4(f,1.);}';
// deux mondes à leur vraie taille et à leur vraie distance ; chacun montre toujours la même face à l'autre. b : repère de l'écran vers celui de l'astre (x méridien 0, z pôle nord)
const PAIRE_F = 'precision highp float;varying vec2 v;uniform float asp,ech;uniform vec4 sa,sb;uniform mat3 ba,bb;uniform vec3 sol;uniform sampler2D ta,tb;' +
  'vec4 astre(vec2 q,vec4 s,mat3 b,sampler2D t){vec2 d=(q-s.xy)/s.w;float r2=dot(d,d);if(r2>1.)return vec4(0.,0.,0.,-1e3);vec3 n=vec3(d,sqrt(1.-r2)),p=b*n;vec2 g=vec2(atan(p.y,p.x)/6.283185+.5,acos(clamp(p.z,-1.,1.))/3.141593);float m=dot(n,sol),L=smoothstep(0.,.06,m)*2.*max(0.,m)/(max(0.,m)+max(.02,n.z));vec3 f=texture2D(t,g).rgb*(pow(L,.72)*1.06+.03);return vec4(mix(vec3(.012,.02,.045),f,smoothstep(1.,.94,r2)),s.z+n.z*s.w);}' +
  'void main(){vec2 q=vec2(v.x*asp,v.y)*ech;vec4 A=astre(q,sa,ba,ta),B=astre(q,sb,bb,tb);vec4 f=A.w>B.w?A:B;gl_FragColor=vec4(f.w>-9e2?f.rgb:vec3(.012,.02,.045),1.);}';
// part cachée d'un disque de rayon a par un disque de rayon b, à la distance d
const cache = (a, b, d) => { if (d >= a + b) return 0; if (d <= Math.abs(a - b)) return Math.min(1, (b / a) ** 2); const x = Math.acos((d * d + a * a - b * b) / (2 * d * a)), y = Math.acos((d * d + b * b - a * a) / (2 * d * b)); return (a * a * (x - Math.sin(2 * x) / 2) + b * b * (y - Math.sin(2 * y) / 2)) / (Math.PI * a * a) };
const eclatV = T => 1 / (Math.exp(26160 / T) - 1); // brillance d'un corps noir en lumière visible (550 nm), à un facteur près
const placeDuo = (m, phase) => { const e = m.e || 0, E = kepler(((phase % 1) + 1) % 1 * TAU, e), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), r = 1 - e * Math.cos(E), u = nu + (m.w || 0) * R; return [r * Math.cos(u), 0, r * Math.sin(u)] };
// magnitude du couple à une phase donnée : l'éclipse est calculée, pas dessinée
const eclipse = (m, phase) => { const [x, , z] = placeDuo(m, phase), i = m.i * R, y = z * Math.cos(i), Z = z * Math.sin(i), d = Math.hypot(x, y) * m.a, F = [m.r1 ** 2 * eclatV(m.T1), m.r2 ** 2 * eclatV(m.T2)], F3 = m.r3 ? m.r3 ** 2 * eclatV(m.T3) : 0, t = F[0] + F[1] + F3; Z > 0 ? F[0] *= 1 - cache(m.r1, m.r2, d) : F[1] *= 1 - cache(m.r2, m.r1, d); return m.mag - 2.5 * Math.log10((F[0] + F[1] + F3) / t) };
Object.assign(window.PHYSIQUE, { eclipse });

window.vue3d = (cv, m, opt) => {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: !!opt.garde }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o) } gl.linkProgram(p); const U = {}; return { p, u: n => U[n] ??= gl.getUniformLocation(p, n), a: n => gl.getAttribLocation(p, n) } };
  const tampon = (d, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b };
  const lie = (P, b, L) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); const pas = L.reduce((a, x) => a + x[1], 0) * 4; let o = 0; for (const [n, k] of L) { const a = P.a(n); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, pas, o) } o += k * 4 } };
  let lacet = 0, tang = (m.tang || 0) * R, W = 1, H = 1, t = 0, joue = false, id = 0, av = 0, vit = m.tour ? TAU / m.tour : 0, prise = 0, mort = false;
  const mat = (a, b) => { const c = Math.cos(a), s = Math.sin(a), d = Math.cos(b), e = Math.sin(b); return [c, s * e, -s * d, 0, d, e, s, -c * e, c * d] }; // colonnes : lacet puis tangage
  const vue = (P, D = 4.2, F = 3.4) => { gl.uniformMatrix3fv(P.u('M'), false, mat(m.max ? lacet = Math.max(-m.max * R, Math.min(m.max * R, lacet)) : lacet, tang)); gl.uniform4f(P.u('u'), F * H / W, F, H * F * .5, D); gl.uniform1f(P.u('z'), m.zoom || 1) };
  const dessinPoints = (P, b, n, e, add = true) => { gl.useProgram(P.p); vue(P); gl.uniform1f(P.u('e'), e); lie(P, b, [['p', 3], ['c', 3], ['s', 1]]); if (add) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false) } gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND); gl.depthMask(true) };
  let gr = 5; const al = () => (gr = gr * 16807 % 2147483647) / 2147483647, clo = () => (al() + al() + al()) / 1.5 - 1;
  let peindre = () => {}, pret = Promise.resolve();

  const SORTES = {
    // chaque pixel de la photo devient deux points, posés en profondeur selon la forme du modèle : de face, on retrouve la photo
    nuage() {
      const P = prog(POINTS_V, POINTS_F); let b = null, n = 0;
      pret = (async () => {
        const im = new Image(); im.src = 'images/' + m.photo + '.webp'; await im.decode(); if (mort) return;
        const [cx, cy, a, bb, ang = 0] = m.zone, IW = im.naturalWidth, IH = im.naturalHeight, c = Math.cos(ang * R), s = Math.sin(ang * R), ex = Math.hypot(a * c, bb * s) * 1.02, ey = Math.hypot(a * s, bb * c) * 1.02, G = m.grille || 210, GH = Math.round(G * ey / ex), k = document.createElement('canvas'); k.width = G; k.height = GH;
        const q = k.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(im, (cx - ex) * IW, cy * IH - ey * IW, 2 * ex * IW, 2 * ey * IW, 0, 0, G, GH);
        const D = q.getImageData(0, 0, G, GH).data, Lu = new Float32Array(G * GH); for (let i = 0; i < Lu.length; i++) Lu[i] = (D[i * 4] + D[i * 4 + 1] + D[i * 4 + 2]) / 765;
        let Ou = Lu; const filtre = (A, r, f) => { const B = new Float32Array(A.length), C = new Float32Array(A.length); for (let y = 0; y < GH; y++) for (let x = 0; x < G; x++) { let v = A[y * G + x]; for (let d = -r; d <= r; d++) { const X = x + d; if (X >= 0 && X < G) v = f(v, A[y * G + X]) } B[y * G + x] = v } for (let y = 0; y < GH; y++) for (let x = 0; x < G; x++) { let v = B[y * G + x]; for (let d = -r; d <= r; d++) { const Y = y + d; if (Y >= 0 && Y < GH) v = f(v, B[Y * G + x]) } C[y * G + x] = v } return C };
        if (m.etoiles) Ou = filtre(filtre(Lu, m.etoiles, Math.min), m.etoiles, Math.max); // retire les étoiles : seul le gaz garde une profondeur
        let Fl = Lu; if (m.forme === 'relief') { Fl = Lu.slice(); for (let i = 0; i < 3; i++) { const S = new Float32Array(Fl.length), r = 5; for (let y = 0; y < GH; y++) for (let x = 0; x < G; x++) { let v = 0, w = 0; for (let e = -r; e <= r; e += 2) for (let d = -r; d <= r; d += 2) { const X = x + d, Y = y + e; if (X >= 0 && Y >= 0 && X < G && Y < GH) { v += Fl[Y * G + X]; w++ } } S[y * G + x] = v / w } Fl = S } }
        const T = [], pas = 2 / G, E = Math.max(a, bb);
        for (let y = 0; y < GH; y++) for (let x = 0; x < G; x++) {
          const i = y * G + x, l = Lu[i]; if (l < (m.seuil || .05)) continue; const f = m.etoiles ? Math.min(1, Ou[i] / l * 1.08) : 1; if (l * f < (m.seuil || .05)) continue;
          const X = (x + .5) / G * 2 * ex - ex, Y = ey - (y + .5) / GH * 2 * ey, u = (X * c - Y * s) / a, v = (X * s + Y * c) / bb, ro = Math.hypot(u, v); if (ro > 1 && m.forme !== 'relief') continue;
          const col = [D[i * 4] / 255 * f, D[i * 4 + 1] / 255 * f, D[i * 4 + 2] / 255 * f], bleu = col[2] - Math.max(col[0], col[1] * .8);
          for (let j = 0; j < 2; j++) { let z = PROF[m.forme]({ u, v, ro, bleu, lum: Fl[i], X, Y, col }, j ? 1 : -1); z *= (m.prof || 1); const h = .098; T.push(X / E, Y / E, z, col[0] * h, col[1] * h, col[2] * h, pas * ex / E * 4.2 * (m.gros || 1)) }
        }
        b = tampon(T); n = T.length / 7; peindre();
      })();
      return () => { if (b) dessinPoints(P, b, n, m.expo || 1) };
    },
    anneaux() { // SN 1987A : trois cercles et des débris, d'après la géométrie mesurée
      const P = prog(POINTS_V, POINTS_F), T = [], inc = m.inc * R, met = (x, y, z, c, s) => T.push(x, y * Math.cos(inc) - z * Math.sin(inc), y * Math.sin(inc) + z * Math.cos(inc), ...c, s);
      const cercle = (r, h, n, c, ep, s) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, e = 1 + clo() * ep; met(Math.cos(a) * r * e, Math.sin(a) * r * e, h + clo() * ep * r, c, s) } };
      cercle(m.r[0], 0, 2600, [.13, .03, .055], .05, .045); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + clo() * .05; for (let j = 0; j < 16; j++)met(Math.cos(a) * m.r[0] * .97 + clo() * .012, Math.sin(a) * m.r[0] * .97 + clo() * .012, clo() * .012, [.11, .075, .075], .055) }
      for (const s of [1, -1]) cercle(m.r[1], s * m.r[2], 2400, [.09, .02, .035], .025, .04);
      for (let i = 0; i < 1500; i++) { const s = i % 2 ? 1 : -1, d = .05 + Math.abs(clo()) * .07; met(s * d * .7 + clo() * .035, clo() * .04, s * d + clo() * .035, [.02, .013, .026], .06) }
      const b = tampon(T), n = T.length / 7; return () => dessinPoints(P, b, n, 1);
    },
    etoile() {
      const P = prog(PLAN_V, ETOILE_F), b = tampon([-1, -1, 1, -1, -1, 1, 1, 1]), C = vif(noir(m.T)), S = vif(noir(m.T * .82)).map(x => x * .5);
      return () => { gl.useProgram(P.p); lie(P, b, [['p', 2]]); gl.uniform1f(P.u('asp'), W / H); gl.uniform1f(P.u('t'), t); gl.uniform1f(P.u('ang'), t * TAU / m.sec); gl.uniform1f(P.u('lim'), m.lim || .7); gl.uniform1f(P.u('cel'), m.cel || 9); gl.uniform1f(P.u('tache'), m.tache ?? 1); gl.uniform3fv(P.u('col'), C); gl.uniform3fv(P.u('som'), S); gl.uniform1f(P.u('ap'), m.aplati || 1); gl.uniform1f(P.u('gra'), m.grain ?? 1); gl.uniform3fv(P.u('equ'), m.Te ? vif(noir(m.Te)).map(v => v * (m.Te / m.T) ** 1.7) : C);
        const M = mat(lacet, tang), Tr = [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]; gl.uniformMatrix3fv(P.u('M'), false, Tr); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) };
    },
    couple() { // l'étoile qui donne son gaz remplit exactement son lobe de Roche : la surface est résolue numériquement
      const PT = prog(TRI_V, TRI_F), PP = prog(POINTS_V, POINTS_F), q = m.q, mu = q / (1 + q), x1 = -mu, x2 = 1 - mu; // naine blanche en x1, donneuse en x2, séparation 1
      const pot = (x, y, z) => -(1 - mu) / Math.hypot(x - x1, y, z) - mu / Math.hypot(x - x2, y, z) - .5 * (x * x + y * y), dpx = x => (1 - mu) * (x - x1) / Math.abs(x - x1) ** 3 + mu * (x - x2) / Math.abs(x - x2) ** 3 - x;
      let g = x1 + .05, d = x2 - .02; for (let i = 0; i < 60; i++) { const c = (g + d) / 2; dpx(c) > 0 ? g = c : d = c } const L1 = (g + d) / 2, V = pot(L1, 0, 0) - .006;
      const NU = 56, NV = 34, S = [], cg = m.cg = (x1 + x2) / 2, ech = 1.12;
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const th = j / NV * Math.PI, ph = i / NU * TAU, D = [-Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)]; let a = 0, b = .75; // du centre vers la surface
        for (let r = .01; r < .75; r += .01) if (pot(x2 + D[0] * r, D[1] * r, D[2] * r) > V) { b = r; a = r - .01; break } for (let k = 0; k < 26; k++) { const c = (a + b) / 2; pot(x2 + D[0] * c, D[1] * c, D[2] * c) > V ? b = c : a = c }
        const X = x2 + D[0] * a, Y = D[1] * a, Z = D[2] * a, e = 1e-4, N = [pot(X + e, Y, Z) - pot(X - e, Y, Z), pot(X, Y + e, Z) - pot(X, Y - e, Z), pot(X, Y, Z + e) - pot(X, Y, Z - e)], G = Math.hypot(...N) / 2 / e; S.push([X, Y, Z, N.map(v => v / (G * 2 * e || 1)), G]) }
      const Gm = Math.max(...S.map(s => s[4])), I = [], som = s => { const T = m.T * Math.max(.35, s[4] / Gm) ** .08, c = vif(noir(T)).map(v => v * (T / m.T) ** 4 * 1.05); return [(s[0] - cg) * ech, s[2] * ech, -s[1] * ech, ...c, s[3][0], s[3][2], -s[3][1]] };
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; for (const k of [a, b, a + 1, a + 1, b, b + 1]) I.push(...som(S[k])) }
      const bS = tampon(I), nS = I.length / 9;
      // chute libre du gaz depuis le point L1 (problème à trois corps restreint, dans le repère tournant)
      const F = []; { let x = L1 - .004, y = 0, vx = -.01, vy = 0; const dt = .0016; for (let i = 0; i < 2600; i++) { const f = (x, y, vx, vy) => { const r1 = Math.hypot(x - x1, y) ** 3, r2 = Math.hypot(x - x2, y) ** 3; return [2 * vy + x - (1 - mu) * (x - x1) / r1 - mu * (x - x2) / r2, -2 * vx + y - (1 - mu) * y / r1 - mu * y / r2] }, [ax, ay] = f(x, y, vx, vy), [bx, by] = f(x + vx * dt / 2, y + vy * dt / 2, vx + ax * dt / 2, vy + ay * dt / 2); x += (vx + ax * dt / 2) * dt; y += (vy + ay * dt / 2) * dt; vx += bx * dt; vy += by * dt; const r = Math.hypot(x - x1, y); if (i % 8 === 0) F.push([x, y, 0]); if (r < (m.disque ? m.disque * .92 : .17)) break }
        if (!m.disque) { const [a, b] = F[F.length - 1]; for (let k = 1; k <= 40; k++) { const u = k / 40; F.push([a + (x1 - a) * u, b + (0 - b) * u, Math.sin(u * Math.PI * .86) * .12]) } } } // les lignes du champ magnétique (stylisées) guident le gaz vers un pôle
      const T = [], pt = (x, y, z, c, s) => T.push((x - cg) * ech, z * ech, -y * ech, ...c, s); // le disque : température en r^-3/4
      if (m.disque) for (let i = 0; i < 5200; i++) { const r = .02 + (m.disque - .02) * Math.sqrt(al()), a = al() * TAU, Te = Math.min(24000, m.Td * (.05 / Math.max(.05, r)) ** .75), c = vif(noir(Te)).map(v => v * .085 * Math.min(1.6, (.1 / r) ** .9)); pt(x1 + Math.cos(a) * r, Math.sin(a) * r, clo() * .012 * r / .2, c, .04) }
      for (let i = 0; i < 60; i++) pt(x1 + clo() * .008, clo() * .008, clo() * .008, [.05, .06, .08], .08);
      const fixe = T.length / 7, bD = tampon(T), NF = 420, bF = gl.createBuffer(), Fd = new Float32Array(NF * 7), jx = Array.from({ length: NF }, () => [al(), clo(), clo()]);
      return () => { gl.enable(gl.DEPTH_TEST); gl.useProgram(PT.p); vue(PT); gl.uniform1f(PT.u('lim'), .68); gl.uniform1f(PT.u('gr'), 9); lie(PT, bS, [['p', 3], ['c', 3], ['n', 3]]); gl.drawArrays(gl.TRIANGLES, 0, nS);
        for (let i = 0; i < NF; i++) { const k = (jx[i][0] + t * .07) % 1, p = F[Math.min(F.length - 1, k * F.length | 0)], e = .013 * (1 - k * .6); Fd.set([(p[0] + jx[i][1] * e - cg) * ech, (p[2] + jx[i][2] * e) * ech, -(p[1] + jx[i][1] * e) * ech, .2, .11, .05, .035], i * 7) } gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.bufferData(gl.ARRAY_BUFFER, Fd, gl.DYNAMIC_DRAW);
        dessinPoints(PP, bD, fixe, 1); dessinPoints(PP, bF, NF, 1); gl.disable(gl.DEPTH_TEST) };
    },
    trou() {
      const P = prog(PLAN_V, TROU_F), b = tampon([-1, -1, 1, -1, -1, 1, 1, 1]), x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, opt.ciel()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return () => { gl.useProgram(P.p); lie(P, b, [['p', 2]]); gl.uniform1f(P.u('asp'), W / H); gl.uniform1f(P.u('t'), t * 5); gl.uniform1f(P.u('ext'), m.ext || 0); gl.uniform1f(P.u('champ'), m.champ || .42); gl.uniform1f(P.u('dist'), m.dist || 26); gl.uniform1f(P.u('teinte'), m.bleu ? 1 : 0); const M = mat(lacet, tang), Tr = [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]; gl.uniformMatrix3fv(P.u('M'), false, Tr); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) };
    },
    duo() {
      const P = prog(PLAN_V, DUO_F), b = tampon([-1, -1, 1, -1, -1, 1, 1, 1]), q = m.m2 / (m.m1 + m.m2), u = 1 / m.a, k = Math.max(eclatV(m.T1), eclatV(m.T2)), teinte = T => vif(noir(T)).map(v => v * Math.max(.42, (eclatV(T) / k) ** .25));
      const ech = m.cadre || (Math.max(1 + (m.e || 0), .75) * Math.max(q, 1 - q) + Math.max(m.r1, m.r2) * u) / 1.62;
      return () => { const p = placeDuo(m, t / m.sec), M = mat(lacet, tang), V = f => { const [x, y, z] = p.map(v => v * f); return [M[0] * x + M[3] * y + M[6] * z, M[1] * x + M[4] * y + M[7] * z, M[2] * x + M[5] * y + M[8] * z] };
        gl.useProgram(P.p); lie(P, b, [['p', 2]]); gl.uniform1f(P.u('asp'), W / H); gl.uniform1f(P.u('ech'), ech); gl.uniform1f(P.u('t'), t); gl.uniform4f(P.u('sa'), ...V(-q), m.r1 * u); gl.uniform4f(P.u('sb'), ...V(1 - q), m.r2 * u); gl.uniform3fv(P.u('ca'), teinte(m.T1)); gl.uniform3fv(P.u('cb'), teinte(m.T2)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); opt.phase?.((t / m.sec) % 1) };
    },
    paire() { // unité : la distance entre les deux centres ; l'origine est leur point commun
      const P = prog(PLAN_V, PAIRE_F), b = tampon([-1, -1, 1, -1, -1, 1, 1, 1]), F = prog(POINTS_V, POINTS_F), bF = gl.createBuffer(), q = m.m2 / (m.m1 + m.m2), RA = m.r1 / m.a, RB = m.r2 / m.a, ech = m.cadre, N = m.cartes.split(' '), X = N.map(() => gl.createTexture());
      for (const x of X) { gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 90])) }
      pret = Promise.all(N.map(async (n, i) => { const im = new Image(); im.src = 'images/' + n + '.webp'; await im.decode(); if (mort) return; const k = document.createElement('canvas'); k.width = m.fin; k.height = m.fin / 2; const c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, k.width, k.height); // carte réduite : à cette taille, la grande scintillerait
        gl.bindTexture(gl.TEXTURE_2D, X[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, k); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); peindre() }));
      return () => { const M = mat(lacet, tang), a = (m.phase || 0) * R + t / m.sec * TAU, V = p => [0, 1, 2].map(l => M[l] * p[0] + M[3 + l] * p[1] + M[6 + l] * p[2]), dir = (a, r = 1) => [Math.cos(a) * r, 0, -Math.sin(a) * r];
        const A = V(dir(a, -q)), B = V(dir(a, 1 - q)), rep = s => { const x = V(dir(a, s)), y = V(dir(a + Math.PI / 2, s)), z = V([0, 1, 0]); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]] }; // le méridien 0 de chacun regarde l'autre
        gl.useProgram(P.p); lie(P, b, [['p', 2]]); X.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x) }); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.u('ta'), 0); gl.uniform1i(P.u('tb'), 1); gl.uniform1f(P.u('asp'), W / H); gl.uniform1f(P.u('ech'), ech); gl.uniform4f(P.u('sa'), ...A, RA); gl.uniform4f(P.u('sb'), ...B, RB); gl.uniformMatrix3fv(P.u('ba'), false, rep(1)); gl.uniformMatrix3fv(P.u('bb'), false, rep(-1)); const s = V(m.sol), g = Math.hypot(...s); gl.uniform3f(P.u('sol'), ...s.map(v => v / g)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        const T = [], k = 4.2 / 3.4 / ech, cache = p => [[A, RA], [B, RB]].some(([o, r]) => Math.hypot(p[0] - o[0], p[1] - o[1]) < r && p[2] < o[2]), pt = (p, c, s) => { if (!cache(p)) T.push(p[0] * k, p[1] * k, 0, ...c, s) }; // les deux chemins, et le point autour duquel tout tourne
        for (const [r, n] of [[q, m.fin > 200 ? 90 : 36], [1 - q, 150]]) for (let i = 0; i < n; i++) pt(V(dir(i / n * TAU, r)), [.2, .27, .4], .03);
        for (let i = 0; i < 3; i++) pt([0, 0, 0], [1, .82, .45], .075);
        const l0 = lacet, t0 = tang; lacet = tang = 0; gl.bindBuffer(gl.ARRAY_BUFFER, bF); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(T), gl.DYNAMIC_DRAW); dessinPoints(F, bF, T.length / 7, 1); lacet = l0; tang = t0;
        opt.noms?.([[A, RA], [[0, 0, 0], 0], [B, RB]].map(([p, r], i) => { const y = p[1] + (i === 1 ? .022 : -.022) * ech - r; return [p[0] / ech / (W / H) / 2 + .5, .5 - y / ech / 2, Math.abs(y) < ech && (i === 1 || !cache(p))] })) };
    },
    objet() { // engin spatial : un maillage léger (images/*.bin), éclairé par le Soleil d'un côté et par la Terre en dessous ; « loin » : sans la Terre
      const P = prog('attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat3 M;uniform vec4 u;uniform float e;varying vec3 k;varying vec3 m;varying vec3 o;void main(){vec3 q=M*p*e;float w=u.w-q.z;gl_Position=vec4(q.x*u.x,q.y*u.y,(w-4.2)*.3*w,w);k=c;m=M*n;o=q;}',
        'precision mediump float;varying vec3 k;varying vec3 m;varying vec3 o;uniform float l;void main(){vec3 n=normalize(m),v=normalize(vec3(0.,0.,4.2)-o);if(dot(n,v)<0.)n=-n;vec3 s=normalize(vec3(.62,.62,.48));float d=max(0.,dot(n,s)),b=max(0.,-n.y*.8+.2)*(1.-l*.55),r=pow(max(0.,dot(reflect(-s,n),v)),24.);vec3 f=pow(k,vec3(2.2))*(vec3(1.18,1.13,1.02)*d+vec3(.10,.17,.30)*b+vec3(.035,.04,.055))+vec3(1.,.95,.85)*r*.28*d;gl_FragColor=vec4(pow(f,vec3(.4545)),1.);}');
      const FO = prog(PLAN_V, 'precision highp float;varying vec2 v;uniform float a;uniform float l;void main(){vec2 q=vec2(v.x*a,v.y);float d=length(q-vec2(.25,-7.35))-6.62+l*99.;vec3 f=vec3(.012,.02,.045);vec2 g=floor(q*46.);float h=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);f+=step(.986,h)*smoothstep(.35,.0,length(fract(q*46.)-.5))*vec3(.8,.85,1.)*(h-.98)*45.*step(.02,d);f+=vec3(.16,.42,.95)*exp(-max(d,0.)*16.)*.75;if(d<0.){float w=smoothstep(.0,-.5,d);f=mix(vec3(.30,.56,.95),vec3(.05,.17,.42),w);}gl_FragColor=vec4(f,1.);}'), fo = tampon([-1, -1, 1, -1, -1, 1, 1, 1]);
      let vb = null, ib = null, ni = 0, ech = 1;
      pret = (async () => { const r = await fetch('images/' + m.objet + '.bin'); if (!r.ok) throw Error(r.status); const D = await r.arrayBuffer(); if (mort) return; const h = new DataView(D), nv = h.getUint32(4, true); ni = h.getUint32(8, true); ech = 1.32 / h.getFloat32(12, true); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(D, 16, nv * 12), gl.STATIC_DRAW); ib = [gl.createBuffer(), nv]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[0]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(D, 16 + nv * 12, ni * 2), gl.STATIC_DRAW); peindre() })().catch(() => {});
      return () => { gl.disable(gl.DEPTH_TEST); gl.useProgram(FO.p); lie(FO, fo, [['p', 2]]); gl.uniform1f(FO.u('a'), W / H); gl.uniform1f(FO.u('l'), m.loin || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (!vb) return;
        gl.enable(gl.DEPTH_TEST); gl.useProgram(P.p); gl.uniformMatrix3fv(P.u('M'), false, mat(lacet + (m.face || 0), tang)); gl.uniform4f(P.u('u'), 3.4 * H / W, 3.4, H * 1.7, 4.2); gl.uniform1f(P.u('e'), ech * (m.zoom || 1)); gl.uniform1f(P.u('l'), m.loin || 0); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[0]); const nv = ib[1];
        for (const [n, k, t, z, o] of [['p', 3, gl.SHORT, 6, 0], ['n', 3, gl.BYTE, 3, nv * 6], ['c', 3, gl.UNSIGNED_BYTE, 3, nv * 9]]) { const a = P.a(n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, t, true, z, o) } gl.drawElements(gl.TRIANGLES, ni, gl.UNSIGNED_SHORT, 0) };
    },
    planete() {
      const P = prog(PLAN_V, PLANETE_F), b = tampon([-1, -1, 1, -1, -1, 1, 1, 1]), x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([90, 90, 90]));
      if (m.carte) pret = (async () => { const im = new Image(); im.src = 'images/' + m.carte + '.webp'; await im.decode(); if (mort) return; gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); const f = m.anneaux ? gl.CLAMP_TO_EDGE : gl.REPEAT; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, f], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); peindre() })();
      const F = m.lunes ? { P: prog(POINTS_V, POINTS_F), b: gl.createBuffer() } : 0;
      // produit de matrices rangées par colonnes ; U tourne la scène entière, Soleil compris, comme si l'on se déplaçait autour
      return () => { const G = opt.geo(t), U = mat(lacet, tang), B = G.B, N = []; for (let c = 0; c < 3; c++) for (let l = 0; l < 3; l++) N.push(B[l] * U[c] + B[3 + l] * U[3 + c] + B[6 + l] * U[6 + c]);
        const s = [0, 1, 2].map(l => U[l] * G.sol[0] + U[3 + l] * G.sol[1] + U[6 + l] * G.sol[2]), ech = (m.cadre || 1.16) / (G.taille || 1);
        gl.useProgram(P.p); gl.bindTexture(gl.TEXTURE_2D, x); lie(P, b, [['p', 2]]); gl.uniform1f(P.u('asp'), W / H); gl.uniform1f(P.u('ech'), ech); gl.uniform1f(P.u('rp'), m.rp || 1); gl.uniform1f(P.u('px'), 2 * ech / H); gl.uniform1f(P.u('mode'), m.anneaux ? 2 : m.carte ? 0 : 1); gl.uniform1f(P.u('loi'), m.roche ? 1 : 0); gl.uniform1f(P.u('an'), m.anneaux ? 1 : 0); gl.uniform1f(P.u('rouge'), G.rouge || 0); gl.uniform2f(P.u('centre'), 0, 0); gl.uniform3fv(P.u('sol'), s); gl.uniform3fv(P.u('uni'), m.uni || [1, 1, 1]); gl.uniformMatrix3fv(P.u('B'), false, N); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (F) { const V = [], L = G.lunes.map((p, i) => { const q = [0, 1, 2].map(l => (U[l] * p[0] + U[3 + l] * p[1] + U[6 + l] * p[2]) / ech), k = 4.2 / 3.4, vu = q[2] > 0 || Math.hypot(q[0], q[1]) * ech > 1; for (let j = 0; j < (vu ? 3 : 0); j++) V.push(q[0] * k, q[1] * k, 0, ...m.lunes[i].map(v => v * .8), .075); return [q[0] / (W / H) / 2 + .5, .5 - q[1] / 2, vu] });
          const l0 = lacet, t0 = tang; lacet = tang = 0; gl.bindBuffer(gl.ARRAY_BUFFER, F.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); dessinPoints(F.P, F.b, V.length / 7, 1); lacet = l0; tang = t0; opt.noms?.(L) } };
    },
    orbite() { // éléments mesurés ; plan du ciel : x vers l'est (à gauche), y vers le nord, z vers nous
      const P = prog(POINTS_V, POINTS_F), { e } = m, [i, O, w] = [m.i, m.O, m.w].map(v => v * R), A = Math.cos(w) * Math.cos(O) - Math.sin(w) * Math.sin(O) * Math.cos(i), B = Math.cos(w) * Math.sin(O) + Math.sin(w) * Math.cos(O) * Math.cos(i), F = -Math.sin(w) * Math.cos(O) - Math.cos(w) * Math.sin(O) * Math.cos(i), G = -Math.sin(w) * Math.sin(O) + Math.cos(w) * Math.cos(O) * Math.cos(i), C = Math.sin(w) * Math.sin(i), K = Math.cos(w) * Math.sin(i), ech = .74, my = [e * B * ech, -e * A * ech, e * C * ech]; // on tourne autour du centre de l'ellipse
      const pos = E => { const X = Math.cos(E) - e, Y = Math.sqrt(1 - e * e) * Math.sin(E); return [-(B * X + G * Y) * ech - my[0], (A * X + F * Y) * ech - my[1], -(C * X + K * Y) * ech - my[2]] };
      const T = []; for (let k = 0; k < 900; k++) T.push(...pos(k / 900 * TAU), .1, .15, .24, .018); const trou = my.map(v => -v); if (m.astre) for (let k = 0; k < 8; k++) T.push(...trou, ...vif(noir(m.astre)).map(v => v * .3), .16); else for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; T.push(trou[0] + Math.cos(a) * .035, trou[1] + Math.sin(a) * .035, trou[2], .5, .42, .75, .016) }
      const b = tampon(T), n = T.length / 7, bM = gl.createBuffer(), N = 90;
      return () => { dessinPoints(P, b, n, 1); const an = (m.t0 || opt.an) + (t / m.sec) * m.P, V = []; for (let k = 0; k < N; k++) { const ph = (((an - k * m.P / 600 - m.T0) / m.P) % 1 + 1) % 1; V.push(...pos(kepler(ph * TAU, e)), ...(k ? [.5, .38, .22].map(v => v * (1 - k / N)) : m.astre2 ? vif(noir(m.astre2)) : [1, .95, .8]), k ? .035 : .12) } gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); dessinPoints(P, bM, N, 1);
        const ph = (((an - m.T0) / m.P) % 1 + 1) % 1, r = m.a * (1 - e * Math.cos(kepler(ph * TAU, e))); opt.quand?.((m.t0 || opt.an) + (t / m.sec) % 1 * m.P, 29.785 * Math.sqrt(m.M * (2 / r - 1 / m.a)), r) };
    }
  };
  // profondeur d'un pixel (unités : demi-grand axe = 1), côté = devant ou derrière
  const coque = (ri, ro) => { if (al() < .42) return Math.sqrt(Math.max(0, 1 - ro * ro)) * al(); const r = Math.max(ri, ro) + (1 - Math.max(ri, ro)) * al() ** .7; return Math.sqrt(Math.max(0, r * r - ro * ro)) };
  const PROF = {
    coquille: (p, s) => s * coque(m.creux || .8, p.ro),
    crabe: (p, s) => s * (p.bleu > .02 ? Math.sqrt(Math.max(0, 1 - p.ro * p.ro)) * al() * .62 : coque(.55, p.ro)) * (.62 + .38 * Math.min(1, Math.abs(p.u) * 1.6 + .25)), // resserré vers le plan du pulsar
    lyre: (p, s) => { const k = p.ro / m.bague; return k < .72 ? s * Math.sqrt(1 - (k / .8) ** 2) * m.bague * 1.55 * al() ** .6 : k < 1.12 ? clo() * m.bague * .3 : s * coque(.75, p.ro) * .55 },
    helice: p => { const k = p.ro / m.bague; return k < 1.08 ? p.v * .42 + clo() * (.09 + (k < .62 ? .2 * Math.sqrt(1 - (k / .7) ** 2) : 0)) : -p.v * 1.1 + clo() * .13 }, // deux disques presque perpendiculaires
    revolution: (p, s) => s * Math.sqrt(Math.max(0, 1 - p.u * p.u - p.v * p.v)) * m.zone[3] / m.zone[2] * al() ** .6, // symétrie autour du grand axe
    relief: p => (m.bol ? .55 * p.ro * p.ro - .3 : 0) + (p.lum - .3) * (m.fort ?? .5) + clo() * .012
  };

  let dern = null;
  const taille = () => { const d = Math.min(m.sorte === 'trou' ? 1 : 1.75, window.devicePixelRatio || 1) * (m.sorte === 'trou' ? .8 : 1), w = Math.max(1, Math.round(cv.clientWidth * d)), h = Math.round(w * 9 / 16); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } W = w; H = h; gl.viewport(0, 0, w, h) };
  const scene = SORTES[m.sorte]();
  peindre = () => { if (mort || gl.isContextLost()) return; taille(); gl.clearColor(.012, .02, .045, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); scene() };
  const tour = x => { if (!joue) return; const d = Math.min(.1, (x - av) / 1000); av = x; t += d; if (!prise) { if (m.max) lacet = Math.sin(t * .45) * m.max * R * .9; else lacet += vit * d } peindre(); id = requestAnimationFrame(tour) };
  // le doigt ou la souris
  const bouge = (dx, dy) => { lacet += dx * .009; tang = Math.max(-1.45, Math.min(1.45, tang + dy * .009)); if (!joue) peindre() };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); dern = [e.clientX, e.clientY]; prise = 1 };
  cv.onpointermove = e => { if (!dern) return; bouge(e.clientX - dern[0], e.clientY - dern[1]); dern = [e.clientX, e.clientY] };
  cv.onpointerup = cv.onpointercancel = () => { dern = null; prise = 0; if (m.max) t = Math.asin(Math.max(-1, Math.min(1, lacet / (m.max * R * .9)))) / .45 };
  cv.onkeydown = e => { const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (k) { e.preventDefault(); bouge(...k) } };
  peindre();
  return { pret, peindre: x => { if (x !== undefined) t = x; peindre() }, face: () => { lacet = 0; tang = (m.tang || 0) * R; if (m.max || m.sorte === 'planete' || m.sorte === 'paire') t = 0; peindre() }, tourne: bouge, enCours: () => joue, temps: () => t,
    joue: oui => { if (oui === joue) return; joue = oui; cancelAnimationFrame(id); if (oui) { av = performance.now(); id = requestAnimationFrame(tour) } }, stop: () => { mort = true; joue = false; cancelAnimationFrame(id); gl.getExtension('WEBGL_lose_context')?.loseContext() } };
};
}
