// The rooftop pigeons: a rock dove built from its real anatomy. One skin per bird (body, neck, head, legs and every
// visible feather), folded and open wings as two shapes of the same feathers, and bones for everything that moves.
import * as THREE from "three";

const { clamp, lerp } = THREE.MathUtils, sm = (a, b, x)=>{ const t = clamp((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t); };
const V = (x, y, z)=>new THREE.Vector3(x, y, z);
const B = { body:0, neck:1, head:2, wL:3, hL:4, tL:5, wR:6, hR:7, tR:8, tail:9, legL:10, footL:11, legR:12, footR:13 };
// where each joint sits, standing (metres, forward is +z)
const J = [[0,.105,0], [0,.192,.070], [0,.258,.101], [.044,.186,.046], [.150,.186,.082], [.215,.186,.070], [-.044,.186,.046], [-.150,.186,.082], [-.215,.186,.070], [0,.124,-.098], [.024,.092,-.004], [.026,.014,.004], [-.024,.092,-.004], [-.026,.014,.004]];
const PARENT = [-1, 0, 1, 0, 3, 4, 0, 6, 7, 0, -1, 10, -1, 12];

// a table of numbers read as a smooth curve
const curve = (T)=>(u)=>{ const n = T.length - 1, f = clamp(u, 0, 1)*n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = T[Math.max(0, i-1)], b = T[i], c = T[i+1], d = T[Math.min(n, i+2)];
  return b.map((_, k)=>.5*(2*b[k] + (c[k] - a[k])*t + (2*a[k] - 5*b[k] + 4*c[k] - d[k])*t*t + (3*b[k] - a[k] - 3*c[k] + d[k])*t*t*t)); };

// plumage: blue bar, checker, and a red one
const C = h=>new THREE.Color(h);
const COATS = [
  { mantle:C(0x9aa4af), body:C(0x87919d), belly:C(0x949da8), head:C(0x434b57), neck:C(0x4a5561), bar:C(0x23262c), prim:C(0x565b63), tail:C(0x79838f), band:C(0x2a2d33), rump:C(0xc9ced4), check:0, irid:1 },
  { mantle:C(0x868f9a), body:C(0x737c88), belly:C(0x808893), head:C(0x363c46), neck:C(0x3f4852), bar:C(0x1f2227), prim:C(0x43474e), tail:C(0x69727d), band:C(0x23262b), rump:C(0x9ba3ad), check:.85, irid:1 },
  { mantle:C(0xd6cfc8), body:C(0xb9a49b), belly:C(0xcfc6be), head:C(0x8a5446), neck:C(0x8d5b4d), bar:C(0x7d4636), prim:C(0xb3a59c), tail:C(0xc9c0b8), band:C(0xa8988e), rump:C(0xe6e2dc), check:0, irid:.55 },
];
const WHITE = C(0xe9e6e0), LEG = C(0xb0524b), CLAW = C(0x2b2523), BILL = C(0x2e2b2c), IRIS = C(0xd8611f), PUPIL = C(0x080707), RING = C(0xb9b3ae);

/* ---------- the shape ---------- */
class Skin {
  constructor(){ this.p = []; this.s = []; this.f = []; this.k = []; this.t = []; this.b = []; this.w = []; this.i = []; }
  // p: standing, s: wings open, f: tail fanned; k: what it is (for colour); t: detail (along, across, kind, sheen)
  v(p, s, f, key, t, bones){ const n = this.p.length/3; this.p.push(p.x, p.y, p.z); s = s || p; this.s.push(s.x - p.x, s.y - p.y, s.z - p.z); f = f || p; this.f.push(f.x - p.x, f.y - p.y, f.z - p.z); this.k.push(key); this.t.push(...t);
    let tot = 0; const q = bones.filter(b=>b[1] > .001).sort((a,b)=>b[1] - a[1]).slice(0, 4); q.forEach(b=>tot += b[1]); for(let j=0;j<4;j++){ this.b.push(q[j] ? q[j][0] : 0); this.w.push(q[j] ? q[j][1]/tot : 0); } return n; }
  grid(a, nu, nv, closed, flip){ for(let u=0;u<nu-1;u++) for(let v=0;v<(closed ? nv : nv-1);v++){ const v1 = closed ? (v+1)%nv : v+1, A = a + u*nv + v, D = a + u*nv + v1, E = a + (u+1)*nv + v, F = a + (u+1)*nv + v1; flip ? this.i.push(A, E, D, D, E, F) : this.i.push(A, D, E, D, F, E); } }
  fan(c, a, nv, flip){ for(let v=0;v<nv;v++){ const v1 = (v+1)%nv; flip ? this.i.push(c, a+v1, a+v) : this.i.push(c, a+v, a+v1); } }
}

// rump to forehead: z, y, half width, height above and below the spine
const BODY = curve([[-.128,.119,.006,.005,.005],[-.112,.121,.021,.013,.013],[-.082,.127,.037,.027,.028],[-.045,.136,.051,.041,.047],[-.005,.146,.0605,.050,.060],[.032,.160,.0625,.052,.064],[.060,.181,.054,.047,.057],[.079,.206,.041,.037,.041],[.090,.230,.0310,.030,.030],[.098,.250,.0258,.0262,.0245],[.108,.267,.0243,.0250,.0225],[.121,.2765,.0232,.0222,.0205],[.134,.2775,.0190,.0170,.0170],[.1445,.2755,.0120,.0105,.0115],[.150,.274,.0065,.0058,.0070]]);
function body(S){
  const NU = 58, NV = 30, a = S.p.length/3, e = 1e-3;
  for(let i=0;i<NU;i++){ const u = i/(NU-1), [z, y, w, ht, hb] = BODY(u), n0 = BODY(u - e), n1 = BODY(u + e), tz = n1[0] - n0[0], ty = n1[1] - n0[1], L = Math.hypot(tz, ty), nz = -ty/L, ny = tz/L;   // the ring leans with the spine
    const nk = sm(.40, .60, u), hd = sm(.60, .72, u);
    for(let j=0;j<NV;j++){ const an = j/NV*Math.PI*2, cx = Math.sin(an), cy = Math.cos(an), h = cy > 0 ? ht : hb, sq = 1 + .05*Math.sin(an*2)**2;
      const breast = cy < 0 ? sm(.2, .42, u)*(1 - sm(.46, .62, u))*.006*-cy : 0, p = V(cx*w*sq, y + ny*(cy*h*sq - breast), z + nz*(cy*h*sq - breast));
      // sheen sits on the neck, strongest at the sides and front
      const ir = sm(.47, .55, u)*(1 - sm(.66, .74, u));
      S.v(p, null, null, ["body", u, cy, Math.abs(cx)], [u*64, an/(Math.PI*2)*30*(1 - .45*nk), 2, ir], [[B.body, 1 - nk], [B.neck, nk*(1 - hd)], [B.head, nk*hd]]); } }
  S.grid(a, NU, NV, true, true);
  const c = S.v(V(0, .119, -.130), null, null, ["body", 0, 0, 0], [0,0,2,0], [[B.body, 1]]); S.fan(c, a, NV, true);
}
function tube(S, pts, rad, key, bones, nv=7, kind=0, cap=true){
  const a = S.p.length/3, N = pts.length, up = V(1, 0, 0), t = V(), n = V(), b = V();
  pts.forEach((p, i)=>{ t.copy(pts[Math.min(N-1, i+1)]).sub(pts[Math.max(0, i-1)]).normalize(); n.copy(up).addScaledVector(t, -up.dot(t)).normalize(); b.crossVectors(t, n);
    const R = Array.isArray(rad[i]) ? rad[i] : [rad[i], rad[i]]; for(let j=0;j<nv;j++){ const an = j/nv*Math.PI*2, q = p.clone().addScaledVector(n, Math.cos(an)*R[0]).addScaledVector(b, Math.sin(an)*R[1]); S.v(q, null, null, typeof key === "function" ? key(i/(N-1), Math.sin(an)) : key, [i*2, j, kind, 0], typeof bones === "function" ? bones(i/(N-1)) : bones); } });
  S.grid(a, N, nv, true, true);
  if(cap){ const c = S.v(pts[N-1].clone().addScaledVector(t, .0006), null, null, typeof key === "function" ? key(1, 0) : key, [0,0,kind,0], typeof bones === "function" ? bones(1) : bones); S.fan(c, a + (N-1)*nv, nv, false); }
}
function ball(S, c, r, axis, key, bones, kind, nu=9, nv=14, sq=1){   // pole along the axis, so rings of colour face outward
  const q = new THREE.Quaternion().setFromUnitVectors(V(0,1,0), axis), a = S.p.length/3;
  for(let i=0;i<nu;i++){ const th = .02 + i/(nu-1)*2.2; for(let j=0;j<nv;j++){ const an = j/nv*Math.PI*2, p = V(Math.sin(th)*Math.cos(an), Math.cos(th)*sq, Math.sin(th)*Math.sin(an)).multiplyScalar(r).applyQuaternion(q).add(c); S.v(p, null, null, key(th), [0,0,kind,0], bones); } }
  S.grid(a, nu, nv, true, false); const t = S.v(axis.clone().multiplyScalar(r*sq).add(c), null, null, key(0), [0,0,kind,0], bones); S.fan(t, a, nv, false);
}
function head(S){
  const H = [[B.head, 1]];
  for(const sx of [-1, 1]){
    const ax = V(sx, .10, .16).normalize(), at = V(sx*.0178, .2795, .1215);
    ball(S, at, .0066, ax, th=>["eye", th], H, 3, 10, 16);
    { const a = S.p.length/3, q = new THREE.Quaternion().setFromUnitVectors(V(0,1,0), ax);   // bare skin around the eye
      for(let i=0;i<4;i++) for(let j=0;j<16;j++){ const an = j/16*Math.PI*2, r = [.0052, .0061, .0072, .0082][i], y = [.0042, .0050, .0044, .0018][i]; S.v(V(Math.cos(an)*r, y, Math.sin(an)*r).applyQuaternion(q).add(at), null, null, ["ring", i], [0,0,0,0], H); }
      S.grid(a, 4, 16, true, false); }
    // the white cere over the bill
    ball(S, V(sx*.0036, .2790, .1525), .0052, V(sx*.35, .85, .25).normalize(), ()=>["cere"], H, 0, 6, 10, .82);
  }
  tube(S, [V(0,.2752,.1450), V(0,.2752,.1530), V(0,.2738,.1610), V(0,.2712,.1680), V(0,.2672,.1722)], [[.0060,.0050],[.0048,.0038],[.0038,.0031],[.0029,.0026],[.0012,.0013]], ["bill"], H, 9, 4);   // upper, hooked at the tip
  tube(S, [V(0,.2705,.1440), V(0,.2700,.1530), V(0,.2690,.1610), V(0,.2683,.1665)], [[.0048,.0034],[.0036,.0024],[.0027,.0018],[.0010,.0008]], ["bill"], H, 8, 4);
}
function legs(S){
  for(const [sx, L, F] of [[1, B.legL, B.footL], [-1, B.legR, B.footR]]){
    tube(S, [V(sx*.026,.112,.004), V(sx*.029,.096,.003), V(sx*.0285,.080,-.001), V(sx*.027,.067,-.006), V(sx*.026,.060,-.008)], [[.016,.024],[.0165,.022],[.012,.015],[.0068,.0080],[.0040,.0044]], ["thigh"], u=>[[B.body, 1 - sm(0, .5, u)], [L, sm(0, .5, u)]], 10, 2, false);
    tube(S, [V(sx*.026,.064,-.0075), V(sx*.026,.050,-.0045), V(sx*.026,.030,-.0005), V(sx*.026,.014,.0035), V(sx*.026,.0065,.0055)], [.0042,.0036,.0034,.0038,.0040], ["leg"], u=>[[L, 1 - sm(.6, .95, u)], [F, sm(.6, .95, u)]], 8, 5, false);
    [[-.42,.031],[0,.036],[.42,.031],[Math.PI - .12*sx,.018]].forEach(([an, len], i)=>{ const d = V(Math.sin(an), 0, Math.cos(an)), o = V(sx*.026, .0060, .0050), at = f=>o.clone().addScaledVector(d, len*f);
      const P = [at(0), at(.22), at(.45), at(.68), at(.86), at(1.04)]; P[1].y = .0062; P[2].y = .0040; P[3].y = .0046; P[4].y = .0036; P[5].y = .0010; tube(S, P, [.0036,.0034,.0030,.0027,.0017,.0004], u=>[u > .75 ? "claw" : "leg"], [[F, 1]], 7, 5); });
  }
}

// a feather's outline: half width along its length (0 quill, 1 tip)
const BLADE = (t, tip)=>Math.pow(clamp(t/.16, 0, 1), .7)*Math.sqrt(Math.max(0, 1 - Math.pow(clamp((t - tip)/(1 - tip), 0, 1), 2.4)));
// the shell a folded wing lies on: z, y centre, half width, half height
const SHELL = curve([[.080,.170,.043,.034],[.050,.160,.0610,.050],[.012,.152,.0660,.056],[-.030,.144,.0615,.050],[-.072,.137,.0490,.040],[-.108,.1315,.0350,.028],[-.140,.1280,.0225,.018],[-.168,.1255,.0135,.010],[-.192,.1235,.0080,.006]]);
function shell(u, v, lift, sx){ const [z, y, w, h] = SHELL(u), lo = lerp(-.42, .10, sm(.25, .9, u)), hi = lerp(.92, 1.50, sm(0, .42, u)), a = lerp(lo, hi, v); return V(sx*(Math.cos(a)*(w + lift)), y + Math.sin(a)*(h + lift), z); }
const LEAD = curve([[.036,.052],[.080,.078],[.122,.094],[.160,.092],[.200,.074],[.226,.052]]);   // the open wing's front edge: x, z
function wing(S, sx){
  const Bw = sx > 0 ? [B.wL, B.hL, B.tL] : [B.wR, B.hR, B.tR];
  const bones = x=>{ const a = sm(.118, .172, x), c = sm(.20, .30, x); return [[Bw[0], 1 - a], [Bw[1], a*(1 - c)], [Bw[2], a*c], [B.body, x < .05 ? sm(.05, .03, x)*.6 : 0]]; };
  // fo: folded quill and tip on the shell (u, v), half width and height off it; op: open root (x, z), heading, length, half width, height
  const feather = (fo, op, key, N=6, M=3)=>{ const a = S.p.length/3, W = M*2 + 1, d = [Math.sin(op.a), -Math.cos(op.a)], n = [d[1], -d[0]];
    for(let i=0;i<=N;i++){ const t = i/N, b = BLADE(t, fo.tip ?? .55);
      for(let j=0;j<W;j++){ const c = j/M - 1, u = lerp(fo.u0, fo.u1, t), v = lerp(fo.v0, fo.v1, t) + c*fo.w*b, p = shell(u - .010*c*c*b, v, fo.l + (1 - c*c)*.0011 + t*.0014, sx);
        const bow = op.sw*t*t, x = op.x + d[0]*op.L*t + n[0]*(c*op.w*b*(1 + op.vane*c) + bow), z = op.z + d[1]*op.L*t + n[1]*(c*op.w*b*(1 + op.vane*c) + bow);
        const chord = clamp((LEAD(clamp((x - .036)/.19, 0, 1))[1] - z)/.15, 0, 1.4), y = .186 + op.y + .011*Math.sin(Math.min(1, chord*1.5)*Math.PI*.62) - .012*chord*chord + (1 - c*c)*.0012 - c*.0012 + .010*sm(.24, .42, x)*t;
        S.v(p, V(sx*x, y, z), null, [...key, t, c], [t*op.L*1000, c, 1, 0], bones(x)); } }
    S.grid(a, N + 1, W, false, sx > 0); };
  // primaries: ten, from the hand
  for(let i=0;i<10;i++){ const q = i/9, r = LEAD(lerp(.62, .97, q)); feather({ u0:.42 + q*.10, u1:.80 + q*.20, v0:lerp(.42, .05, q), v1:lerp(.62, .34, q), w:lerp(.13, .10, q), l:.0008 + q*.00035, tip:.5 },
    { x:r[0], z:r[1] - .010, a:lerp(.20, 1.36, Math.pow(q, .92)), L:lerp(.128, .150, Math.sin(q*Math.PI*.72)), w:lerp(.0150, .0105, q), y:-.0012 - q*.0004, sw:.012*q, vane:.25 }, ["prim", q], 8, 2); }
  // secondaries: eleven, along the forearm
  for(let i=0;i<11;i++){ const q = i/10, r = LEAD(lerp(.03, .60, q)); feather({ u0:.36, u1:lerp(.74, .70, q), v0:lerp(.98, .10, q), v1:lerp(.96, .16, q), w:.085, l:.0030 - q*.0007, tip:.70 },
    { x:r[0], z:r[1] - .012, a:lerp(-.10, .18, q), L:lerp(.098, .118, Math.sin(q*Math.PI*.6)), w:.0125, y:.0004 - q*.0008, sw:0, vane:.1 }, ["sec", q], 6, 2); }
  // greater coverts: over the quills of both
  for(let i=0;i<15;i++){ const q = i/14, r = LEAD(lerp(.03, .92, q)); feather({ u0:.26, u1:.525 - .02*q, v0:lerp(1.0, .02, q), v1:lerp(1.0, .06, q), w:.066, l:.0048 - q*.0004, tip:.66 },
    { x:r[0], z:r[1] - .008, a:lerp(-.08, .95, sm(.45, 1, q)*q), L:.062 - .010*q, w:.0105, y:.0030, sw:0, vane:0 }, ["gcov", q], 5, 2); }
  // the small feathers over the shoulder, in shingled rows
  [[.180,.40,13,.046,.0060],[.115,.325,12,.040,.0068],[.055,.25,11,.032,.0074],[.0,.175,10,.024,.0079]].forEach(([u0, u1, n, L, l], r)=>{ for(let i=0;i<n;i++){ const q = (i + (r % 2)*.5)/(n - .5), e = LEAD(lerp(.0, .95, q));
    feather({ u0, u1, v0:1.03 - q*1.06, v1:1.03 - q*1.04, w:.062, l, tip:.5 }, { x:e[0], z:e[1] + .004 - r*.0005 - (3 - r)*-.0002, a:lerp(-.05, .9, sm(.5, 1, q)*q), L, w:.0100, y:.0042 + r*.0011, sw:0, vane:0 }, ["cov", q, r], 4, 2); } });
}
function tail(S){
  for(let i=0;i<12;i++){ const q = i/11*2 - 1, a = S.p.length/3, N = 8, M = 2, lay = .0024*(1 - Math.abs(q));
    const at = (t, c, ang, w, len, bow)=>{ const b = BLADE(t*.86 + .1, .74), dx = Math.sin(ang), dz = -Math.cos(ang), r = V(q*.013, .1235 + lay, -.095); return V(r.x + dx*len*t + -dz*c*w*b, r.y + lay*.4 - .010*t - .0035*(dx*dx)*t - c*c*.0008 + bow*t*t, r.z + dz*len*t + dx*c*w*b); };
    for(let j=0;j<=N;j++) for(let k=0;k<=M*2;k++){ const t = j/N, c = k/M - 1; S.v(at(t, c, q*.105, .0098, .118, 0), null, at(t, c, q*.80, .0150, .124 - .008*q*q, .004), ["tail", q, t, c], [t*118, c, 1, 0], [[B.tail, 1]]); }
    S.grid(a, N + 1, M*2 + 1, false, false); }
}
function paint(k, c, o, rnd){
  const [w, a, b, d] = k;
  if(w === "body"){ const u = a, up = b;   // rump, back, belly, then the neck and head
    o.copy(c.body).lerp(c.belly, sm(.1, -.9, up)*.6).lerp(c.mantle, sm(.2, .9, up)*sm(.12, .3, u)*(1 - sm(.42, .52, u))).lerp(c.rump, (1 - sm(.08, .26, u))*sm(-.3, .5, up));
    o.lerp(c.neck, sm(.44, .56, u)).lerp(c.head, sm(.60, .70, u)); return; }
  if(w === "thigh") return o.copy(c.body).lerp(c.belly, .4);
  if(w === "leg") return o.copy(LEG); if(w === "claw") return o.copy(CLAW); if(w === "bill") return o.copy(BILL); if(w === "cere") return o.copy(WHITE); if(w === "ring") return o.copy(RING);
  if(w === "eye"){ o.copy(a < .62 ? PUPIL : a < 1.35 ? IRIS : PUPIL); if(a > .62 && a < 1.0) o.multiplyScalar(1.15); return; }
  const t = k[k.length - 2], x = k[k.length - 1];
  if(w === "prim") return o.copy(c.prim).lerp(c.bar, .25 + .35*sm(.6, 1, t)).lerp(c.mantle, .35*sm(.5, .1, t));
  if(w === "sec") return o.copy(c.mantle).lerp(c.bar, sm(.60, .66, t)*(1 - sm(.93, .97, t))*(.94)).lerp(c.prim, sm(.95, 1, t)*.5);
  if(w === "gcov"){ o.copy(c.mantle).multiplyScalar(1.02).lerp(c.bar, sm(.60, .68, t)*(1 - sm(.93, .985, t))*(1 - .55*sm(.75, 1, a))); return; }
  if(w === "cov"){ o.copy(c.mantle).multiplyScalar(.97 + rnd*.07); if(c.check) o.lerp(c.bar, c.check*sm(.35, .6, t)*(rnd > .45 ? 1 : .15)*(1 - sm(.88, 1, Math.abs(x)))); return; }
  if(w === "tail"){ const s = b, y = d; o.copy(c.tail).lerp(c.band, sm(.70, .76, s)*(1 - sm(.95, .99, s)*.7)); if(Math.abs(a) > .95) o.lerp(WHITE, .6*sm(.3, .1, s)); return; }
  o.set(0xff00ff);
}

let GEO = null;
function geometry(coat){
  if(!GEO){ const S = new Skin(); body(S); head(S); legs(S); tail(S); wing(S, 1); wing(S, -1);
    const g = new THREE.BufferGeometry(), f32 = (a, n)=>new THREE.Float32BufferAttribute(a, n), normals = add=>{ const t = new THREE.BufferGeometry(), p = new Float32Array(S.p); if(add) for(let i=0;i<p.length;i++) p[i] += add[i]; t.setAttribute("position", new THREE.BufferAttribute(p, 3)); t.setIndex(S.i); t.computeVertexNormals(); return t.attributes.normal.array; };
    const n0 = normals(), dn = a=>{ const n = normals(a), o = new Float32Array(n.length); for(let i=0;i<n.length;i++) o[i] = n[i] - n0[i]; return new THREE.BufferAttribute(o, 3); };
    g.setAttribute("position", f32(S.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(n0, 3)); g.setAttribute("aT", f32(S.t, 4)); g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(S.b, 4)); g.setAttribute("skinWeight", f32(S.w, 4)); g.setIndex(S.i);
    g.morphTargetsRelative = true; g.morphAttributes.position = [f32(S.s, 3), f32(S.f, 3)]; g.morphAttributes.normal = [dn(S.s), dn(S.f)];
    GEO = { g, keys: S.k, n: S.p.length/3 }; }
  const g = new THREE.BufferGeometry(), src = GEO.g; for(const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); g.morphTargetsRelative = true; g.morphAttributes = src.morphAttributes;
  const col = new Float32Array(GEO.n*3), o = new THREE.Color(), c = COATS[coat % COATS.length]; let last = null, rnd = 0;
  GEO.keys.forEach((k, i)=>{ const id = k[0] + k[1] + (k[0] === "cov" ? k[2] : ""); if(id !== last){ last = id; rnd = Math.abs(Math.sin(i*12.9898)*43758.5453) % 1; } paint(k, c, o, rnd); col[i*3] = o.r; col[i*3+1] = o.g; col[i*3+2] = o.b; });
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.boundingSphere = new THREE.Sphere(V(0, .16, 0), .45); return g;
}
function plumage(irid){
  const m = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.82, side:THREE.DoubleSide });
  m.onBeforeCompile = sh=>{
    sh.vertexShader = "attribute vec4 aT; varying vec4 vT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vT = aT;");
    sh.fragmentShader = "varying vec4 vT; float gGloss, gH;\n" + sh.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
        float kd = floor(vT.z + .5); gGloss = 0.; gH = 0.;
        if(kd == 1.){   // one feather: fine barbs either side of the shaft, darker at the overlap
          float c = abs(vT.y), fr = (vT.x + c*9.)*.75, aa = 1. - smoothstep(.25, .8, fwidth(fr)); gH = sin(fr*6.2832)*.10*aa + (1. - c*c)*.5;
          diffuseColor.rgb *= 1. - .10*aa*(sin(fr*6.2832)*.5 + .5); diffuseColor.rgb *= mix(1., .74, smoothstep(.62, 1., c)); diffuseColor.rgb *= 1. + .16*(1. - smoothstep(.0, .09, c))*(1. - smoothstep(.02, .3, fwidth(vT.y)));
          if(!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74, .75, .77), .62); }   // pale underwing
        else if(kd == 2.){   // small body feathers, laid like tiles
          vec2 q = vec2(vT.y, -vT.x*.62); float row = floor(q.y); q.x += .5*mod(row, 2.); vec2 f = vec2(fract(q.x) - .5, fract(q.y)); float dd = length(vec2(f.x*1.15, f.y*.95)), aa = 1. - smoothstep(.3, .9, max(fwidth(vT.x)*.62, fwidth(vT.y)));
          float ed = smoothstep(.45, .62, dd); diffuseColor.rgb *= 1. + (.05*(1. - f.y) - .11*ed)*aa*(1. - vT.w*.4); }
        else if(kd == 3.) gGloss = 1.; else if(kd == 4.) gGloss = .45; else if(kd == 5.){ float r = abs(fract(vT.x*1.6) - .5)*2.; gH = r*.4; diffuseColor.rgb *= .84 + .16*r; gGloss = .2; }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .06, gGloss); roughnessFactor = mix(roughnessFactor, .42, vT.w*" + irid.toFixed(2) + ");")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1)*faceDirection; vec2 dh = vec2(dFdx(gH), dFdy(gH))*.0011; vec3 gr = sign(det)*(dh.x*r1 + dh.y*r2); normal = normalize(abs(det)*normal - gr); }
        { float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.), k = vT.w*${irid.toFixed(2)}; vec3 gn = vec3(.030, .150, .105), pu = vec3(.150, .055, .150); vec3 ir = mix(gn, pu, smoothstep(.35, .85, nv + .22*sin(vT.x*.55 + vT.y*.35)));   // green from the front, violet as it turns
          diffuseColor.rgb = mix(diffuseColor.rgb, ir + .10*pow(1. - nv, 2.), k*.66); diffuseColor.rgb *= 1. + .22*pow(1. - nv, 3.)*(1. - gGloss); }`); };
  m.customProgramCacheKey = ()=>"pigeon" + irid; return m;
}

/* ---------- one loose feather, for the puff at take-off ---------- */
export function looseFeather(){
  const N = 10, M = 3, p = [], c = [], ix = []; const base = C(0xf1eeea), grey = C(0x9099a4), o = new THREE.Color();
  for(let i=0;i<=N;i++){ const t = i/N, b = .017*Math.pow(Math.sin(Math.min(1, t*1.02 + .04)*Math.PI), .62)*(t < .12 ? .25 : 1); for(let j=0;j<=M*2;j++){ const x = j/M - 1; p.push(x*b + .004*Math.sin(t*3), .012*Math.sin(t*Math.PI)*.9 - x*x*.0045, (t - .5)*.105); o.copy(base).lerp(grey, sm(.35, .9, t)*.75 + (x === 0 ? .1 : 0)); c.push(o.r, o.g, o.b); } }
  const W = M*2 + 1; for(let i=0;i<N;i++) for(let j=0;j<W-1;j++){ const a = i*W + j; ix.push(a, a+W, a+1, a+1, a+W, a+W+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/* ---------- the bird ---------- */
const TAU = Math.PI*2, ang = a=>{ while(a > Math.PI) a -= TAU; while(a < -Math.PI) a += TAU; return a; };
const damp = (a, b, k, dt)=>a + (b - a)*(1 - Math.exp(-k*dt));
export class Pigeon {
  constructor(coat, scale=1){
    const geo = geometry(coat), bones = J.map(j=>{ const b = new THREE.Bone(); b.userData.j = V(...j); return b; });
    this.g = new THREE.Group(); this.tilt = new THREE.Group(); this.g.add(this.tilt); this.tilt.scale.setScalar(scale);
    const m = this.mesh = new THREE.SkinnedMesh(geo, plumage(COATS[coat % COATS.length].irid)); m.castShadow = true; m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(V(0, .16, 0), .5);
    PARENT.forEach((p, i)=>{ const b = bones[i], o = b.userData.j.clone(); if(p >= 0){ o.sub(J3(p)); bones[p].add(b); } else m.add(b); b.position.copy(o); b.userData.o = o; });
    this.tilt.add(m); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); this.b = bones; this.scale = scale;
    // pose, all eased: wings open, tail fan, body pitch, neck reach and turn, puffed neck, legs
    this.p = { open:0, fan:0, pitch:0, roll:0, nx:0, ny:0, nz:0, reach:0, up:0, hx:0, hy:0, hz:0, puff:0, tuck:0, tx:0, drop:0 }; this.q = { ...this.p };
    this.step = Math.random()*TAU; this.flap = 0; this.amp = 0; this.look = { y:0, x:0, z:0, t:0 }; this.blink = 2; this.walk = 0; this.time = Math.random()*50; }
  // everything the bird does is a target pose; this eases to it and moves the bones
  pose(dt, rate=9){
    const p = this.p, q = this.q, b = this.b; this.time += dt; for(const k in p) p[k] = damp(p[k], q[k], k === "open" ? 15 : k[0] === "h" ? 22 : rate, dt);
    const set = (i, x, y, z)=>b[i].rotation.set(x, y, z), off = (i, x, y, z)=>b[i].position.copy(b[i].userData.o).add(_o.set(x, y, z));
    const br = Math.sin(this.time*2.1)*.004;   // breathing
    // walking: the head stays put in the world while the body moves under it, then darts forward
    const w = this.walk, f = (this.step/Math.PI) % 1, bob = w*((f < .62 ? lerp(.0125, -.0125, f/.62) : lerp(-.0125, .0125, sm(.62, 1, f))));
    this.tilt.position.y = p.drop + w*Math.abs(Math.sin(this.step))*.003;
    set(B.body, p.pitch + br, 0, p.roll + w*Math.sin(this.step)*.035); off(B.body, 0, -Math.abs(p.pitch)*.012*(p.tuck < .5 ? 1 : 0), 0);
    set(B.neck, p.nx - p.pitch*.2*(1 - p.tuck), p.ny, p.nz); off(B.neck, 0, p.up*.4, p.reach*.5 + bob*.5); b[B.neck].scale.set(1 + p.puff*.22 + br, 1 + p.puff*.04, 1 + p.puff*.20 + br);
    set(B.head, p.hx, p.hy, p.hz); off(B.head, 0, p.up*.6, p.reach*.5 + bob*.7); b[B.head].scale.set(1/(1 + p.puff*.22), 1/(1 + p.puff*.04), 1/(1 + p.puff*.20));
    set(B.tail, p.tx - p.pitch*.15 + w*Math.sin(this.step*2)*.02, 0, 0);
    // wings: strong down, quick folded up; the hand trails the arm
    const F = this.flap, A = this.amp, c = Math.cos(F), arm = A*(.30 + .95*c), hand = A*(.10 + .62*Math.cos(F - .85)), tip = A*(.42*Math.cos(F - 1.45)), sw = A*.28*Math.sin(F), up = Math.max(0, -Math.sin(F))*0 + Math.max(0, Math.sin(F + .4))*.0;
    for(const [s, a, h, t] of [[1, B.wL, B.hL, B.tL], [-1, B.wR, B.hR, B.tR]]){ set(a, -A*.12*Math.sin(F), s*(sw*.5 + this.glide(p)*.0), s*(arm + (this.dihedral || 0)*p.open)); set(h, 0, s*-sw*.4, s*(hand - .06*p.open)); set(t, 0, 0, s*tip); }
    this.mesh.morphTargetInfluences[0] = clamp(p.open*(1 - .22*A*Math.max(0, Math.sin(F + Math.PI))), 0, 1); this.mesh.morphTargetInfluences[1] = p.fan;
    // legs: stepping, or drawn up under the tail in flight
    for(const [s, L, T] of [[0, B.legL, B.footL], [1, B.legR, B.footR]]){ const ph = this.step + s*Math.PI, sw = Math.sin(ph)*.55*w, lift = Math.max(0, Math.cos(ph))*w, tk = p.tuck;
      set(L, -sw + tk*1.45 + lift*.10, 0, 0); set(T, sw*.9 + lift*.75 + tk*.9, 0, 0); off(L, 0, lift*.010 + tk*.020, tk*-.010); }
  }
  glide(){ return 0; }
}
const _o = V(), J3 = i=>V(...J[i]);

/* ---------- how they behave ---------- */
const _a = V(), _b = V(), _c = V();
export class Flock {
  // spots: [home x, home z, parapet x]; world gives y, the parapet line and what stops them walking through things
  constructor(parent, spots, { y, perchY, perchZ, solid = ()=>false, on = {} }){
    this.y = y; this.on = on; this.solid = solid;
    this.birds = spots.map(([x, z, px, up], i)=>{ const P = new Pigeon([0, 1, 0, 2, 1][i % 5], 1.34 + (i % 3)*.05); parent.add(P.g); P.g.position.set(x, y, z); P.i = i;
      return Object.assign(P, { home:V(x, y, z), perch:V(px, perchY, perchZ), yaw:Math.random()*TAU, state:"ground", act:"look", t:0, dur:.5 + Math.random()*2, to:V(x, y, z), v:0, from:V(), v0:V(), v1:V(), at:V(x, y, z), wait:0, hov:false, seen:false }, up ? { state:"perch", stay:up, yaw:.25 + (i % 2)*.5 } : {}); });
    this.birds.forEach(P=>{ if(P.state === "perch") P.g.position.copy(P.perch); });
  }
  say(P, what, vol){ if(this.on[what]) this.on[what](P.g.position, vol, P); }
  choose(P, perched){ const r = Math.random(); P.t = 0; P.n = 0;
    P.act = perched ? (r < .5 ? "look" : r < .8 ? "preen" : "coo") : (r < .42 ? "walk" : r < .70 ? "peck" : r < .84 ? "look" : r < .94 ? "preen" : "coo");
    P.dur = { walk:6, peck:1.2 + Math.random()*2.6, look:1 + Math.random()*2, preen:2.6 + Math.random()*2, coo:2.7 }[P.act];
    if(P.act === "walk") for(let i=0;i<8;i++){ const a = Math.random()*TAU, d = .5 + Math.random()*1.1; P.to.set(P.home.x + Math.cos(a)*d, this.y, P.home.z + Math.sin(a)*d*.8); if(!this.solid(P.to) && P.to.distanceTo(P.g.position) > .3) break; }
    if(P.act === "coo") this.say(P, "coo", .5); P.side = Math.random() < .5 ? -1 : 1; }
  // up and away: a steep clatter of wings, then a curve to where it is going
  launch(P, to, away){ const g = P.g.position; P.state = "fly"; P.t = 0; P.from.copy(g); P.dest = to; _a.copy(to).sub(g); const L = Math.hypot(_a.x, _a.z); P.dur = clamp(.75 + L/7.2, 1.35, 3.2);
    P.v0.set(_a.x/L*2.4 + (away ? away.x*2.2 : 0), 6.2, _a.z/L*2.4 + (away ? away.z*2.2 : 0)).multiplyScalar(P.dur*.62); P.v1.set(_a.x/L*4.2, -2.6, _a.z/L*4.2).multiplyScalar(P.dur*.5); P.flap = 0; P.vel = V(0, 1, 0); P.bank = 0; this.say(P, "flap", 1); }
  startle(P, from){ if(P.state !== "ground" && P.state !== "perch") return false; _b.copy(P.g.position).sub(from); _b.y = 0; _b.normalize(); const perched = P.state === "perch"; this.say(P, "burst"); this.launch(P, perched ? P.home : P.perch, _b); return true; }
  update(dt, t, hero, cam, ready, cursor){
    for(const P of this.birds){ const g = P.g, q = P.q, pos = g.position; dt = Math.min(dt, .05);
      const dx = hero.x - pos.x, dz = hero.z - pos.z, near = Math.hypot(dx, dz), level = Math.abs(hero.y - this.y) < 1, far = Math.hypot(hero.x - P.home.x, hero.z - P.home.z);
      if(P.state === "fly"){ this.fly(P, dt); continue; }
      P.t += dt; P.amp = damp(P.amp, 0, 14, dt); Object.assign(q, { open:0, fan:0, pitch:0, roll:0, nx:0, ny:0, nz:0, reach:0, up:0, hx:0, hy:0, hz:0, puff:0, tuck:0, tx:0, drop:0 });
      const perched = P.state === "perch"; let want = 0, face = null;
      if(P.state === "perch" && P.stay > 0) P.stay -= dt;
      if(perched && ready && P.stay <= 0 && (far > 4.9 || !level)){ this.launch(P, P.home); continue; }
      const alert = !perched && level && ready && near < 4.6;
      if(!perched && level && ready && near < 2.7){ P.wait += dt; if(P.wait > P.i*.07){ P.wait = 0; this.startle(P, hero); continue; } } else P.wait = 0;
      // little quick looks, never smooth: a bird sees by holding its head still
      const L = P.look; L.t -= dt; if(L.t < 0){ L.t = .35 + Math.random()*1.3; L.y = (Math.random() - .5)*1.5; L.x = (Math.random() - .5)*.3; L.z = (Math.random() - .5)*.35; }
      if(P.hov){   // you point at it: it stops, stands tall and looks at you, then turns one eye to you
        _a.copy(cam).sub(pos); const y = ang(Math.atan2(_a.x, _a.z) - P.yaw); if(!P.seen){ P.seen = true; P.t = 0; P.act = "coo"; P.dur = 3; this.say(P, "coo", .9); } q.up = .014; q.ny = clamp(y*.4, -.8, .8); q.hy = clamp(y*.6, -1.1, 1.1); q.hz = Math.sin(t*1.3)*.25; q.puff = P.t < 2.4 ? .8 : .1; q.nx = P.t < 2.4 ? .12 + .10*Math.sin(P.t*7) : 0; if(Math.abs(y) > 1.6) face = Math.atan2(_a.x, _a.z); }
      else { P.seen = false;
        if(alert){ q.up = .022; q.pitch = -.12; q.hy = clamp(ang(Math.atan2(dx, dz) - P.yaw), -1.3, 1.3); q.hz = L.z*.4; if(near < 4 && P.act !== "off"){ P.act = "off"; P.t = 0; P.dur = 1.6; _b.set(-dx, 0, -dz).normalize(); P.to.copy(pos).addScaledVector(_b, 1.4); } }
        if(P.act === "walk" || P.act === "off"){ _a.copy(P.to).sub(pos); _a.y = 0; const d = _a.length(), fast = P.act === "off"; face = Math.atan2(_a.x, _a.z); if(!alert){ q.hy = L.y*.25; }
          want = Math.abs(ang(face - P.yaw)) < .9 ? (fast ? .85 : .34) : 0; if(this.solid(_c.copy(pos).addScaledVector(_a.normalize(), .25))) P.t = P.dur; if(d < .06) P.t = P.dur; }
        else if(P.act === "peck"){ const u = P.t % .62, k = u < .16 ? sm(0, .16, u) : 1 - sm(.24, .5, u), dn = .55 + .45*k; q.pitch = .52*dn; q.nx = 1.12*dn; q.hx = .35*dn; q.reach = .012*dn; q.tx = -.12; q.hy = L.y*.12; if(k > .9 && P.n !== Math.floor(P.t/.62)){ P.n = Math.floor(P.t/.62); this.say(P, "peck", .3); } }
        else if(P.act === "preen"){ const u = sm(0, .4, P.t)*(1 - sm(P.dur - .4, P.dur, P.t)), n = Math.sin(P.t*15)*.09; q.ny = P.side*1.25*u; q.nx = (.42 + n)*u; q.hy = P.side*1.05*u; q.hx = (.55 + n)*u; q.nz = P.side*-.28*u; q.up = .006*u; q.roll = P.side*.05*u; q.fan = .10*u; }
        else if(P.act === "coo"){ const u = sm(0, .3, P.t)*(1 - sm(P.dur - .5, P.dur, P.t)); q.puff = u*(.85 + .15*Math.sin(P.t*9)); q.nx = u*(.18 + .16*Math.sin(P.t*4.6)); q.pitch = u*.10; q.fan = u*.22; if(!perched) face = P.yaw + P.side*u*dt*30*.09; }
        else { q.hy = L.y; q.hx = L.x; q.hz = L.z; q.up = perched ? .004 : .002; }
        if(P.t > P.dur) this.choose(P, perched); }
      if(face != null){ const d = ang(face - P.yaw); P.yaw += clamp(d, -1, 1)*(1 - Math.exp(-dt*7)); if(!want && Math.abs(d) > .3) P.walk = damp(P.walk, .5, 10, dt); }
      P.v = damp(P.v, want, 9, dt); if(P.v > .01){ pos.x += Math.sin(P.yaw)*P.v*dt; pos.z += Math.cos(P.yaw)*P.v*dt; }
      P.walk = damp(P.walk, want ? 1 : 0, 9, dt); P.step += dt*(P.v > .05 ? 6.5 + P.v*11 : P.walk > .2 ? 8 : 0);
      g.rotation.set(0, P.yaw, 0); P.pose(dt);
    }
  }
  fly(P, dt){
    const g = P.g, pos = g.position, q = P.q; P.t += dt; const u = Math.min(1, P.t/P.dur), s = u*u*(1.55 - .55*u*u)*(1) , e = lerp(u, s, .55), e2 = e*e, e3 = e2*e;
    _a.copy(pos); pos.set(0,0,0).addScaledVector(P.from, 2*e3 - 3*e2 + 1).addScaledVector(P.v0, e3 - 2*e2 + e).addScaledVector(P.dest, -2*e3 + 3*e2).addScaledVector(P.v1, e3 - e2);
    _b.copy(pos).sub(_a).divideScalar(Math.max(dt, 1e-4)); P.vel.lerp(_b, 1 - Math.exp(-dt*12)); const v = P.vel, h = Math.hypot(v.x, v.z);
    const land = sm(.76, .95, u), off = 1 - sm(.0, .30, u); let yw = h > .4 ? Math.atan2(v.x, v.z) : P.yaw; if(land > .5 && P.dest === P.perch) yw = P.yaw;
    const d = ang(yw - P.yaw); P.yaw += d*(1 - Math.exp(-dt*8)); P.bank = damp(P.bank, clamp(-d*1.5, -.8, .8)*(1 - land), 6, dt);
    const climb = Math.atan2(v.y, Math.max(h, 1.2)); Object.assign(q, { open:1, fan:.30 + .55*off + .70*land, pitch:.30 - clamp(climb*.55, -.45, .75) - .72*land, roll:0, nx:.42*(1 - land), ny:0, nz:0, reach:.012, up:0, hx:.02 + clamp(climb*.35, -.3, .4) + .25*land, hy:0, hz:0, puff:0, tuck:1 - land*.95, tx:.05 + .35*land, drop:0 });
    // clatter up, settle into a beat, hold the wings for a moment, then brake
    const glide = sm(.48, .58, u)*(1 - sm(.70, .80, u)); P.amp = damp(P.amp, lerp(lerp(.72, 1.12, off), .10, glide) + land*.12, 10, dt); P.dihedral = damp(P.dihedral || 0, .16 + glide*.12, 8, dt);
    const f0 = P.flap; P.flap += dt*TAU*lerp(lerp(6.4, 9.2, off), 2.5, glide) + dt*TAU*land*2.2; if(Math.floor(P.flap/TAU) !== Math.floor(f0/TAU) && glide < .5) this.say(P, "beat", .35 + .65*Math.max(off, land*.7));
    g.rotation.set(0, P.yaw, P.bank, "YXZ"); P.walk = 0; P.pose(dt, 11);
    if(u >= 1){ P.state = P.dest === P.perch ? "perch" : "ground"; pos.copy(P.dest); P.stay = 4 + Math.random()*4; P.act = "look"; P.t = 0; P.dur = 1.2; P.amp *= .4; P.p.pitch *= .5; P.v = 0; this.say(P, "land", .5); }
  }
}
