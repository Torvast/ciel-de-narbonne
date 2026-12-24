/* Vues en trois dimensions des vies d'étoiles, calculées dans le navigateur (WebGL, sans bibliothèque).
   vue3d(canevas, modèle, {ciel, quand}) -> {joue(oui), face(), tourne(dx, dy), enCours(), stop()} ou null si le navigateur ne sait pas faire.
   Modèles : nuage (points tirés d'une vraie photo), anneaux, etoile, couple (lobe de Roche), trou (lumière déviée), orbite.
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
const ETOILE_F = 'precision highp float;varying vec2 v;uniform float asp,t,ang,inc,lim,cel,tache;uniform vec3 col,som;uniform mat3 M;' + BRUIT +
  'void main(){vec2 q=vec2(v.x*asp,v.y)*1.32;float r=length(q);vec3 f=col*exp(-max(0.,r-1.)*5.5)*.42*step(1.,r);if(r<1.){float z=sqrt(1.-r*r);vec3 n=M*vec3(q,z);float s=sin(ang),c=cos(ang);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);' +
  'float g=fb(n*cel+vec3(3.,t*.12,9.));g=clamp((g-.27)*2.1,0.,1.);float d=smoothstep(.62,.68,fb(n*2.3+17.)+.05*fb(n*14.))*smoothstep(.85,.7,abs(n.y))*tache;float L=(1.-lim*(1.-z));float w=.8+.45*g;vec3 k=mix(som,mix(col,vec3(1.,.93,.78),.28*g*g),clamp(.3+.8*g+.15*z,0.,1.));f=mix(k*L*w*1.12,som*L*.55,d);f=mix(f,col*.42,smoothstep(.985,1.,r));}gl_FragColor=vec4(f,1.);}';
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
      return () => { gl.useProgram(P.p); lie(P, b, [['p', 2]]); gl.uniform1f(P.u('asp'), W / H); gl.uniform1f(P.u('t'), t); gl.uniform1f(P.u('ang'), t * TAU / m.sec); gl.uniform1f(P.u('lim'), m.lim || .7); gl.uniform1f(P.u('cel'), m.cel || 9); gl.uniform1f(P.u('tache'), m.tache ?? 1); gl.uniform3fv(P.u('col'), C); gl.uniform3fv(P.u('som'), S);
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
    orbite() { // éléments mesurés ; plan du ciel : x vers l'est (à gauche), y vers le nord, z vers nous
      const P = prog(POINTS_V, POINTS_F), { e } = m, [i, O, w] = [m.i, m.O, m.w].map(v => v * R), A = Math.cos(w) * Math.cos(O) - Math.sin(w) * Math.sin(O) * Math.cos(i), B = Math.cos(w) * Math.sin(O) + Math.sin(w) * Math.cos(O) * Math.cos(i), F = -Math.sin(w) * Math.cos(O) - Math.cos(w) * Math.sin(O) * Math.cos(i), G = -Math.sin(w) * Math.sin(O) + Math.cos(w) * Math.cos(O) * Math.cos(i), C = Math.sin(w) * Math.sin(i), K = Math.cos(w) * Math.sin(i), ech = .74, my = [e * B * ech, -e * A * ech, e * C * ech]; // on tourne autour du centre de l'ellipse
      const pos = E => { const X = Math.cos(E) - e, Y = Math.sqrt(1 - e * e) * Math.sin(E); return [-(B * X + G * Y) * ech - my[0], (A * X + F * Y) * ech - my[1], -(C * X + K * Y) * ech - my[2]] };
      const T = []; for (let k = 0; k < 900; k++) T.push(...pos(k / 900 * TAU), .1, .15, .24, .018); const trou = my.map(v => -v); for (let k = 0; k < 26; k++) { const a = k / 26 * TAU; T.push(trou[0] + Math.cos(a) * .035, trou[1] + Math.sin(a) * .035, trou[2], .5, .42, .75, .016) }
      const b = tampon(T), n = T.length / 7, bM = gl.createBuffer(), N = 90;
      return () => { dessinPoints(P, b, n, 1); const an = m.t0 + (t / m.sec) * m.P, V = []; for (let k = 0; k < N; k++) { const ph = (((an - k * m.P / 600 - m.T0) / m.P) % 1 + 1) % 1; V.push(...pos(kepler(ph * TAU, e)), ...(k ? [.5, .38, .22].map(v => v * (1 - k / N)) : [1, .95, .8]), k ? .035 : .12) } gl.bindBuffer(gl.ARRAY_BUFFER, bM); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); dessinPoints(P, bM, N, 1);
        const ph = (((an - m.T0) / m.P) % 1 + 1) % 1, r = m.a * (1 - e * Math.cos(kepler(ph * TAU, e))); opt.quand?.(m.t0 + (t / m.sec) % 1 * m.P, 29.785 * Math.sqrt(m.M * (2 / r - 1 / m.a)), r) };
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
  return { pret, peindre: x => { if (x !== undefined) t = x; peindre() }, face: () => { lacet = 0; tang = (m.tang || 0) * R; if (m.max) t = 0; peindre() }, tourne: bouge, enCours: () => joue, temps: () => t,
    joue: oui => { if (oui === joue) return; joue = oui; cancelAnimationFrame(id); if (oui) { av = performance.now(); id = requestAnimationFrame(tour) } }, stop: () => { mort = true; joue = false; cancelAnimationFrame(id); gl.getExtension('WEBGL_lose_context')?.loseContext() } };
};
}
