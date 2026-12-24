/* Armani/Casa: the palazzo in one WebGL canvas. The facade is real lines with real depth, the door opens, and the ballroom
   behind it is Michel's picture laid over a few 3D planes, so the camera can walk in and look around. */
var PAL = (function(){
  var A = '../img/armani/case/', Q = .021714, ZD = .6, DW = .95, DH = 2.569, F0 = 1800, U0 = 1394, V0 = 677;
  // ---- the facade, measured on the start screen. Units are that drawing's own; y runs down
  function facade(){
    var S = [], C = 902.75, z = 0, grp = 0;
    function ln(x1, y1, x2, y2, o){ S.push([x1, y1, x2, y2, z, grp, o == null ? 1 : o]) }
    function h(x1, x2, y, o){ ln(x1, y, x2, y, o) } function v(x, y1, y2, o){ ln(x, y1, x, y2, o) }
    function r(x1, y1, x2, y2, o){ h(x1, x2, y1, o); v(x2, y1, y2, o); h(x2, x1, y2, o); v(x1, y2, y1, o) }
    function po(p, open, o){ for(var i = 0; i < p.length - (open ? 1 : 0); i++){ var a = p[i], b = p[(i + 1) % p.length]; ln(a[0], a[1], b[0], b[1], o) } }
    function arc(cx, cy, R, a0, a1, n, o){ var p = []; for(var i = 0; i <= n; i++){ var t = (a0 + (a1 - a0)*i/n)*Math.PI/180; p.push([cx + R*Math.cos(t), cy + R*Math.sin(t)]) } po(p, 1, o) }
    function qd(x0, y0, x1, y1, x2, y2, n, o){ var p = []; for(var i = 0; i <= n; i++){ var t = i/n, k = 1 - t; p.push([k*k*x0 + 2*k*t*x1 + t*t*x2, k*k*y0 + 2*k*t*y1 + t*t*y2]) } po(p, 1, o) }
    function wide(y, a, b, o){ h(C, a, y, o); h(C, b, y, o) }                       // a long line starts at the door and runs both ways
    var X0 = 62, X1 = 1764, WG = [119, 217, 318, 414, 513, 1293, 1394, 1495, 1597, 1698], MD = [626, 757, 902.5, 1047, 1177], i, c, x;
    grp = 0; [579, 561].forEach(function(y){ h(818, X0, y); h(989, X1, y) });
    grp = 1; z = 9; [50.3, 67.4, 72, 75, 78.3, 90.3, 101.6, 102.8, 110.3].forEach(function(y){ wide(y, X0, X1) });
    grp = 4; for(x = X0, i = 0; x < X1; i++){ v(x, 50.3, 67.4, .5); x += [3.1, 4.6, 3.7, 5][i % 4] }
    for(i = 0; i < 18; i++) [70 + i*26.35, 1276 + i*26.35].forEach(function(b){ if(b < 566 || b > 1236 && b < 1762){ r(b, 78.3, b + 8.6, 83, .8); qd(b + 1, 83, b + 4.3, 91, b + 7.6, 83, 4, .8) } });
    for(i = 0; i < 26; i++){ x = 569 + i*26.35; if(x < 1228){ r(x, 79, x + 8.6, 90.3, .8); h(x, x + 8.6, 84.5, .8) } }
    grp = 1; z = 3; wide(339.4, X0, X1); wide(342.3, X0, X1); [360.6, 364.9, 370, 374.9, 378.9].forEach(function(y){ h(818, X0, y); h(989, X1, y) }); z = 1; v(568, 579, 79); v(1235, 579, 79);
    grp = 2; WG.concat(MD).forEach(function(c, i){ var m = i > 9, k = m || (i < 5 ? i : i - 5) % 2;
      z = 2; po([[c - 30, 126.6], [c + 30, 126.6], [c + 30, 138], [c + 28.5, 138], [c + 28.5, 206], [c - 28.5, 206], [c - 28.5, 138], [c - 30, 138]]); po([[c - 26, 130], [c + 26, 130], [c + 26, 140], [c + 23.5, 140], [c + 23.5, 203], [c - 23.5, 203], [c - 23.5, 140], [c - 26, 140]], 0, .7);
      z = -5; r(c - 19, 138.6, c + 18, 195.7); r(c - 16.5, 141, c + 15.5, 193); v(c - 1.5, 141, 193); v(c + .5, 141, 193);
      if(k){ z = 4; po([[c - 9, 123], [c + 8, 123], [c + 9, 127], [c + 3, 138.6], [c - 4, 138.6], [c - 10, 127]]); h(c - 28.5, c - 16, 208.5); h(c + 16, c + 28.5, 208.5) }
      // the noble floor: triangles, arches and flat lintels take turns
      var t = m ? 'ststs'[i - 10] : (i < 5 ? i : i - 5) % 2 ? 'f' : 't', eye = m && i > 10 && i < 14; z = 7;
      if(t === 't'){ po([[c - 37.5, 231], [c, 212.6], [c + 37.5, 231]], 1); po([[c - 28, 229], [c, 215.6], [c + 28, 229]]) }
      else if(t === 's'){ qd(c - 37.5, 231, c - 20, 212, c, 212, 7); qd(c, 212, c + 20, 212, c + 37.5, 231, 7); qd(c - 30, 229, c - 17, 215, c, 215, 7); qd(c, 215, c + 17, 215, c + 30, 229, 7) } else h(c - 37.5, c + 37.5, 229.7);
      po([[c - 37.5, 231], [c + 37.5, 231], [c + 33, 236], [c - 33, 236]]); z = 3; r(c - 30, 238, c + 30, 246.3); h(c - 32, c + 32, 249.4); h(c - 32, c + 32, 251); if(eye) arc(c, 223.6, 4, 0, 360, 12);
      [32, 29.5, 24.5].forEach(function(o){ v(c - o, 340, o > 30 ? 236 : 251); v(c + o, 340, o > 30 ? 236 : 251) }); z = -5; r(c - 19, 259, c + 19, 340); r(c - 16.5, 261.5, c + 16.5, 340); v(c - 1, 261.5, 340); v(c + 1, 261.5, 340) });
    function grill(x0, y0, x1, y1, n, hs){ r(x0, y0, x1, y1); for(var i = 1; i < n; i++) v(x0 + (x1 - x0)*i/n, y0, y1, .6); hs.forEach(function(y){ h(x0, x1, y); h(x0, x1, y + 2.4) }) }
    grp = 3; WG.forEach(function(c){ z = 3; po([[c - 31, 429], [c + 31, 429], [c + 31, 444], [c + 28, 444], [c + 28, 518], [c + 31, 518], [c + 31, 531], [c - 31, 531], [c - 31, 518], [c - 28, 518], [c - 28, 444], [c - 31, 444]]); r(c - 24, 434, c + 24, 524, .7); z = -4; grill(c - 22, 442, c + 22, 517, 15, [462, 478, 500]); z = 1; r(c - 27, 544, c + 27, 561); z = -2; grill(c - 18.5, 553, c + 18.5, 574.5, 11, [560, 567]) });
    [626, 757, 1047, 1177].forEach(function(c){ z = 6; po([[c - 34, 405.6], [c + 34, 405.6], [c + 31, 410], [c - 31, 410]]); z = 3; r(c - 18, 418, c + 18, 427); r(c - 26, 412, c + 26, 436); v(c - 28, 410, 518); v(c + 28, 410, 518); r(c - 21, 440, c + 21, 518); z = -4; grill(c - 19, 442.7, c + 19, 516, 15, [449, 476, 509]); z = 6; po([[c - 34, 518.5], [c + 34, 518.5], [c + 31, 522.5], [c - 31, 522.5]]); r(c - 30, 523, c - 17, 530); r(c + 17, 523, c + 30, 530); z = 1; r(c - 26.5, 544, c + 26.5, 561); z = 3; po([[c - 9, 541], [c + 9, 541], [c + 6, 553], [c - 6, 553]]); z = -2; grill(c - 19, 553, c + 19, 574.5, 11, [560, 567]) });
    function bal(c, w, a, b, d, e){ z = 14; h(c - w, c + w, 342.6); h(c - w, c + w, 360.6); [-1, 1].forEach(function(s){ [[a, b], [d, e]].forEach(function(p){ r(c + s*p[0], 342.6, c + s*p[1], 360.6); r(c + s*(p[0] - 2), 364.9, c + s*(p[1] + 2), 372); arc(c + s*(p[0] + p[1])/2, 375.5, 3.6, 0, 360, 10) }) });
      for(var n = Math.floor(2*a/5.2), i = 0; i < n; i++){ var x = c - a + (i + .5)*2*a/n; [-1, 1].forEach(function(s){ qd(x + s*1.5, 344, x + s*2.4, 351, x + s*.7, 355, 3, .8); v(x + s*.7, 355, 360, .8) }) } }
    grp = 3; bal(318, 66, 37, 45.5, 57, 66); bal(1495, 66, 37, 45.5, 57, 66); grp = 5; bal(902.5, 91, 56, 66, 74, 85);
    grp = 6; z = 9; v(817.5, 579, 379); v(846, 579, 399.3); v(960, 579, 399.3); v(989, 579, 379); r(823.5, 403, 839.5, 556); r(825.5, 405, 837.5, 554, .7); r(966, 403, 982, 556); r(968, 405, 980, 554, .7); [392.7, 396, 399.3].forEach(function(y){ wide(y, 816, 990.5) }); r(849, 378.6, 893, 390.6); r(912, 378.6, 956, 390.6);
    z = 6; [56.7, 54, 51.5, 46].forEach(function(R){ arc(902.7, 455, R, 180, 360, 28) }); z = 12; po([[890.5, 393], [915.5, 393], [909, 412], [896.5, 412]]);
    z = -4; [43.5, 33, 20.7, 17, 13, 9, 5].forEach(function(R){ arc(902.7, 455, R, 180, 360, R > 20 ? 24 : 14) }); for(i = 1; i < 18; i++){ var t = (180 + i*10)*Math.PI/180; ln(902.7 + 20.7*Math.cos(t), 455 + 20.7*Math.sin(t), 902.7 + 43.5*Math.cos(t), 455 + 43.5*Math.sin(t)) } z = 5; r(845.5, 455, 959.5, 460.7);
    z = 2; [849.5, 853, 952.5, 956].forEach(function(x){ v(x, 579, 460.7) }); z = 0; v(859, 579, 460.7); v(946.5, 579, 460.7);
    // the two leaves of the door
    var L = S; S = []; grp = 6; z = 0; [[859, 902.6, 864, 899.5], [902.9, 946.5, 906, 941.5]].forEach(function(d, k){ grp = 7 + k; z = 0; r(d[0], 460.7, d[1], 579); [[465, 499.3], [503.3, 536.7], [540.7, 575.3]].forEach(function(y){ var a = d[2], b = d[3]; r(a, y[0], b, y[1]); r(a + 4, y[0] + 4, b - 4, y[1] - 4); ln(a, y[0], a + 4, y[0] + 4); ln(b, y[0], b - 4, y[0] + 4); ln(a, y[1], a + 4, y[1] - 4); ln(b, y[1], b - 4, y[1] - 4) }) });
    // when each line is drawn: the ground, the portal, the long courses, then the windows from the door outwards, the roof last
    function when(s){ var d = Math.min(1, Math.abs((s[0] + s[2])/2 - C)/850), g = s[5]; return g === 0 ? [0, .30] : g === 1 ? [.16 + (579 - s[1])/579*.16, .42] : g === 6 ? [.05 + (579 - s[1])/200*.16, .16] : g > 6 ? [.10 + (579 - s[1])/120*.10, .14] : g === 5 ? [.26, .12] : g === 4 ? [.46 + d*.40, .12] : [.28 + d*.42 + (579 - s[1])/579*.10, .14] }
    return { wall: L, leaf: S, when: when } }

  // the same drawing as one flat path, for the places that only need a picture of it
  var flat0 = null; function path(){ if(flat0) return flat0; var f = facade(), n = function(v){ return Math.round(v*10)/10 }; return flat0 = f.wall.concat(f.leaf).map(function(s){ return 'M' + n(s[0]) + ' ' + n(s[1]) + 'L' + n(s[2]) + ' ' + n(s[3]) }).join('') }

  var CAM = 'uniform vec3 uE,uL;uniform vec2 uR;vec4 cam(vec3 q){float d=uE.z-q.z;return vec4((uL.y*d+(q.x-uE.x)*uL.x)/uR.x*2.-d,d-(uL.z*d-(q.y-uE.y)*uL.x)/uR.y*2.,0.,d);}\n', H = 'precision highp float;\n';
  var SRC = {
    line: [H + 'attribute vec3 a,b;attribute vec4 c;attribute float o;uniform vec3 uE,uL;uniform vec2 uR,uG;uniform float uT,uW;varying float vD,vA;' +
      'vec3 hinge(vec3 p){float r=p.x-uG.y;return uG.x==0.?p:vec3(uG.y+r*cos(uG.x),p.y,p.z-abs(r)*sin(uG.x));}vec3 pr(vec3 p){float d=uE.z-p.z;return vec3(uL.y+(p.x-uE.x)*uL.x/d,uL.z-(p.y-uE.y)*uL.x/d,d);}' +
      'void main(){float g=clamp((uT-c.z)*c.w,0.,1.);g=1.-(1.-g)*(1.-g)*(1.-g);vec3 A=hinge(a),B=hinge(mix(a,b,g));float n=.04,da=uE.z-A.z,db=uE.z-B.z;if(g<=0.||(da<n&&db<n)){gl_Position=vec4(3.,3.,0.,1.);vD=0.;vA=0.;return;}' +
      'if(da<n)A=mix(B,A,(db-n)/(db-da));if(db<n)B=mix(A,B,(da-n)/(da-db));vec3 p=pr(A),q=pr(B);vec2 e=q.xy-p.xy;float l=length(e);e=l>1e-3?e/l:vec2(1.,0.);float w=uW+1.;vec2 P=mix(p.xy,q.xy,c.y)+vec2(-e.y,e.x)*c.x*w+e*(c.y*2.-1.)*uW;vD=c.x*w;vA=o;gl_Position=vec4(P.x/uR.x*2.-1.,1.-P.y/uR.y*2.,0.,1.);}',
      H + 'uniform vec4 uC;uniform float uW;varying float vD,vA;void main(){float k=clamp(uW+.5-abs(vD),0.,1.)*vA*uC.a;gl_FragColor=vec4(uC.rgb*k,k);}'],
    flat: [H + 'attribute vec3 p;attribute vec4 k;uniform vec2 uG;uniform float uA;varying vec4 v;' + CAM + 'void main(){vec3 q=p;float r=q.x-uG.y;if(uG.x!=0.)q=vec3(uG.y+r*cos(uG.x),q.y,q.z-abs(r)*sin(uG.x));v=vec4(k.rgb*k.a,k.a)*uA;gl_Position=cam(q);}', H + 'varying vec4 v;void main(){gl_FragColor=v;}'],
    pic: [H + 'attribute vec3 p;uniform vec3 uO;varying vec3 v;' + CAM + 'void main(){v=p;gl_Position=cam(p+uO);}',
      H + 'varying vec3 v;uniform sampler2D t;uniform vec4 uS,uK;uniform float uF;void main(){vec2 h=vec2(' + U0 + '.,' + V0 + '.)+' + F0 + '.*vec2(v.x,-v.y)/-v.z;vec2 g=(h-uS.xy)/uS.zw;g=mix(clamp(g,0.,1.),abs(mod(g+1.,2.)-1.),uF);vec4 c=texture2D(t,g);gl_FragColor=vec4(c.rgb*uK.rgb,c.a)*uK.a;}'],
    // the mirror: the room turned over at the top of the stage, seen only through that top. uM = its left, right, back and front edge
    mir: [H + 'attribute vec3 p;uniform float uY,uT;varying vec3 v,w;' + CAM + 'void main(){v=p;w=vec3(p.x,uT>.5?2.*uY-p.y:p.y,p.z);gl_Position=cam(w);}',
      H + 'varying vec3 v,w;uniform vec3 uE,uL;uniform float uY,uT,uF,uA,uQ;uniform vec4 uM,uS;uniform sampler2D t;void main(){float k=(uY-uE.y)/(w.y-uE.y);vec2 h=uE.xz+(w.xz-uE.xz)*k;float d=uE.z-h.y,x=uL.x/d,y=(uE.y-uY)*uL.x/(d*d);float f=(uM.w-h.y)*y,a=min(min((h.x-uM.x)*x,(uM.y-h.x)*x),min((h.y-uM.z)*y,f));if(a<-.5||k<=0.||(uT>.5&&v.y<uY)){gl_FragColor=vec4(0.);return;}' +
      'vec2 q=vec2(' + U0 + '.,' + V0 + '.)+' + F0 + '.*vec2(v.x,-v.y)/-v.z;vec2 g=(q-uS.xy)/uS.zw;if(uF<.5&&(g.x<0.||g.x>1.||g.y<0.||g.y>1.)){gl_FragColor=vec4(0.);return;}g=mix(g,abs(mod(g+1.,2.)-1.),uF);vec4 c=texture2D(t,g,.4);if(uT>.5){c.rgb*=vec3(.905,.91,.918);c.rgb=mix(c.rgb,vec3(.86,.87,.90),.30*clamp(1.-abs(f/uQ-1.5),0.,1.));}gl_FragColor=c*(uA*clamp(a+.5,0.,1.));}'],
    // an arched doorway: uB = middle, floor, width, height; uV = where its picture sits; uN = casing size, line, corner radius
    arch: [H + 'attribute vec2 p;uniform vec4 uB;uniform vec2 uR;uniform float uX;varying vec2 v;void main(){vec2 c=uX>0.?vec2(uB.x+(p.x-.5)*(uB.z+uX*2.),uB.y-uB.w-uX+p.y*(uB.w+uX+2.)):p*uR;v=c;gl_Position=vec4(c.x/uR.x*2.-1.,1.-c.y/uR.y*2.,0.,1.);}',
      H + 'varying vec2 v;uniform vec4 uB,uV,uC,uS;uniform vec3 uN;uniform sampler2D t;uniform float uM,uZ;' +
      'float sd(vec2 q){float r=min(uN.z,uB.z*.5);vec2 k=vec2(abs(q.x)-(uB.z*.5-r),q.y-(uB.w-r));return length(max(k,0.))+min(max(k.x,k.y),0.)-r;}' +
      'void main(){vec2 q=vec2(v.x-uB.x,uB.y-v.y);float d=sd(q),e=max(d,-q.y);if(uM>.5){float k=clamp(.5+e,0.,1.);gl_FragColor=vec4(uC.rgb,1.)*k;return;}' +
      'float in_=clamp(.5-e,0.,1.);vec2 h=(v-uV.xy)*uV.z+vec2(uV.w,0.);vec2 g=(h-uS.xy)/uS.zw;vec4 c=uZ>0.?texture2D(t,clamp(g,0.,1.)):vec4(0.);vec4 o=vec4(c.rgb,1.)*in_*uZ;' +
      'if(uN.y>0.&&q.y>-.5){float s=uN.x,l=1e3;l=min(l,abs(d));l=min(l,abs(d-s*.36));l=min(l,abs(d-s*.64));l=min(l,abs(d-s));float m=clamp(uN.y+.5-l,0.,1.)*uC.a;o=o*(1.-m)+vec4(uC.rgb,1.)*m;}gl_FragColor=o;}'] };

  function make(cv, ready){
    var o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }, gl = cv.getContext('webgl2', o), two = !!gl; if(!gl) gl = cv.getContext('webgl', o); if(!gl) return null;
    var bad = false; function sh(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(x)); bad = true } return x }
    var P = {}; Object.keys(SRC).forEach(function(k){ var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, SRC[k][0])); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, SRC[k][1])); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)){ bad = true; return } var U = {}, At = {}, n, i; for(n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i = 0; i < n; i++){ var u = gl.getActiveUniform(p, i).name; U[u] = gl.getUniformLocation(p, u) } for(n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES), i = 0; i < n; i++){ var a = gl.getActiveAttrib(p, i).name; At[a] = gl.getAttribLocation(p, a) } P[k] = { p: p, u: U, a: At } }); if(bad) return null;
    function buf(d, t){ var b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b }
    var wx = function(x){ return (x - 902.75)*Q }, wy = function(y){ return -1 + (579 - y)*Q };
    // lines: four corners each, so the thickness is always counted in screen pixels
    function lines(list, when){ var n = list.length, d = new Float32Array(n*4*11), ix = new Uint16Array(n*6), k = 0; list.forEach(function(s, i){ var t = when(s), z = ZD + s[4]*Q; [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(function(c){ d.set([wx(s[0]), wy(s[1]), z, wx(s[2]), wy(s[3]), z, c[0], c[1], t[0], 1/t[1], s[6]], k); k += 11 }); ix.set([0, 1, 2, 2, 1, 3].map(function(j){ return i*4 + j }), i*6) }); return { v: buf(d), i: buf(ix, gl.ELEMENT_ARRAY_BUFFER), n: n*6 } }
    var FC = facade(), wall = lines(FC.wall, FC.when), leaf = [lines(FC.leaf.filter(function(s){ return s[5] === 7 }), FC.when), lines(FC.leaf.filter(function(s){ return s[5] === 8 }), FC.when)];
    // flat shapes: x y z and a color for every corner
    function quads(q){ var d = []; q.forEach(function(f){ [0, 1, 2, 0, 2, 3].forEach(function(i){ d.push.apply(d, f.p[i]); d.push.apply(d, f.c[i] || f.c[0]) }) }); return { v: buf(new Float32Array(d)), n: d.length/7 } }
    var T0 = [.80, .74, .62, 1], T1 = [.50, .43, .33, 1], T2 = [.90, .85, .74, 1], ZI = -.75, y0 = -1, y1 = -1 + DH;
    var tun = quads([{ p: [[-DW, y0, ZD], [-DW, y1, ZD], [-DW, y1, ZI], [-DW, y0, ZI]], c: [T0, T0, T1, T1] }, { p: [[DW, y0, ZD], [DW, y1, ZD], [DW, y1, ZI], [DW, y0, ZI]], c: [T0, T0, T1, T1] }, { p: [[-DW, y1, ZD], [DW, y1, ZD], [DW, y1, ZI], [-DW, y1, ZI]], c: [T0, T0, T1, T1] }, { p: [[-DW, y0, ZD], [DW, y0, ZD], [DW, y0, ZI], [-DW, y0, ZI]], c: [T2, T2, T0, T0] }]);
    var lf = [[.99608, .98039, .94902, 1], [.905, .872, .785, 1]].map(function(c){ return [-1, 1].map(function(s){ return quads([{ p: [[s*DW, y0, ZD], [0, y0, ZD], [0, y1, ZD], [s*DW, y1, ZD]], c: [c] }]) }) });
    var gw = function(a){ return [.96, .84, .58, a] }, glow = quads([{ p: [[-.74, y0, ZD], [.74, y0, ZD], [1.5, y0, 3.6], [-1.5, y0, 3.6]], c: [gw(.78), gw(.78), gw(0), gw(0)] }].concat([-1, 1].map(function(s){ return { p: [[s*.74, y0, ZD], [s*DW, y0, ZD], [s*2.6, y0, 3.6], [s*1.5, y0, 3.6]], c: [gw(.78), gw(0), gw(0), gw(0)] } })));
    // the ballroom: where each part of the picture stands
    var ZW = 7.258, ZF = F0/(1700 - V0), TOP = -.7696, ZP = 2.1214, ZB = 4.696, XL = -1.4967, XR = 1.8845;
    function board(u0, v0, u1, v1, z){ var x = function(u){ return (u - U0)/F0*z }, y = function(v){ return (V0 - v)/F0*z }; return [[x(u0), y(v0), -z], [x(u1), y(v0), -z], [x(u1), y(v1), -z], [x(u0), y(v1), -z]] }
    function pics(q){ var d = []; q.forEach(function(f){ [0, 1, 2, 0, 2, 3].forEach(function(i){ d.push.apply(d, f[i]) }) }); return { v: buf(new Float32Array(d)), n: d.length/3 } }
    var fl = function(z0, z1, y, a, b){ return [[a, y, -z0], [b, y, -z0], [b, y, -z1], [a, y, -z1]] };
    var PT = { room: pics([board(-1400, -900, 4600, 925, ZW), fl(ZW, ZF, -1, -11, 11), [[-1.965, -1, -4.555], [-1.965, 4, -4.555], [-1.965, 4, -.35], [-1.965, -1, -.35]]]), floor: pics([fl(ZF, .35, -1, -11, 11)]),
      stage: pics([fl(ZP, F0/(1738 - V0), -1, -4, 4), fl(ZB, ZP, -1, XR/-TOP, 4), fl(ZB, ZP, TOP, XL, XR), [[XL, TOP, -ZP], [XR, TOP, -ZP], [XR, -1.002, -ZP], [XL, -1.002, -ZP]]]), refl: pics([fl(ZB, ZP, TOP, XL, XR)]), chaise: pics([board(945, 780, 2200, 1268, 2.42)]), lamp: pics([board(830, 285, 1205, 1185, 2.77)]), under: pics([board(930, 955, 2215, 1340, 2.42), board(820, 955, 930, 1340, 2.77)]) };
    var RECT = { room: [0, 0, 3087, 1738], floor: [0, 1560, 3087, 960], stage: [0, 940, 3087, 798], refl: [820, 955, 1395, 385], chaise: [945, 780, 1255, 488], lamp: [830, 285, 375, 900] }, FILE = { room: 'l-room', floor: 'l-floor', stage: 'l-clean', refl: 'l-refl', chaise: 'l-chaise', lamp: 'l-lamp' };
    var side = quads([[XR, .40], [XL, .52]].map(function(s){ var c = [s[1], s[1]*.96, s[1]*.92, 1]; return { p: [[s[0], TOP, -ZP], [s[0], TOP, -ZB], [s[0], -1, -ZB], [s[0], -1, -ZP]], c: [c] } }));
    var one = buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), TX = {}, ask = {}, cur = null, W = 1, Hh = 1, E = [0, 0, 0], Ln = [1, 0, 0], lost = false, queue = [];
    var ani = gl.getExtension('EXT_texture_filter_anisotropic');
    function up(k, im){ var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(window.ImageBitmap && im instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if(two){ gl.generateMipmap(gl.TEXTURE_2D); if(ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4) } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); TX[k] = t; if(im.close) im.close(); if(ready) ready(k) }
    // pictures are decoded off the main thread and handed over one per frame
    function pump(){ if(!queue.length) return; var q = queue.shift(); if(!lost) up(q[0], q[1]); if(queue.length) requestAnimationFrame(pump) }
    function load(k, file){ if(ask[k]) return; ask[k] = 1; var src = A + file + '.webp', put = function(im){ queue.push([k, im]); if(queue.length === 1) requestAnimationFrame(pump) }, plain = function(){ var i = new Image(); i.onload = function(){ put(i) }; i.src = src };
      if(window.createImageBitmap && window.fetch) fetch(src).then(function(r){ if(!r.ok) throw 0; return r.blob() }).then(function(b){ return createImageBitmap(b, { premultiplyAlpha: 'premultiply' }) }).then(put).catch(plain); else plain() }
    function use(k){ var p = P[k]; if(cur !== p){ if(cur) for(var n in cur.a) gl.disableVertexAttribArray(cur.a[n]); gl.useProgram(p.p); for(var m in p.a) gl.enableVertexAttribArray(p.a[m]); cur = p } if(p.u.uE){ gl.uniform3fv(p.u.uE, E); gl.uniform3fv(p.u.uL, Ln) } if(p.u.uR) gl.uniform2f(p.u.uR, W, Hh); return p }
    function pt(p, n, s, st, of){ if(p.a[n] != null) gl.vertexAttribPointer(p.a[n], s, gl.FLOAT, false, st*4, of*4) }
    function strokes(m, t, w, c, g){ var p = use('line'); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); pt(p, 'a', 3, 11, 0); pt(p, 'b', 3, 11, 3); pt(p, 'c', 4, 11, 6); pt(p, 'o', 1, 11, 10); gl.uniform1f(p.u.uT, t); gl.uniform1f(p.u.uW, w); gl.uniform4fv(p.u.uC, c); gl.uniform2f(p.u.uG, g ? g[0] : 0, g ? g[1] : 0); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0) }
    function shape(m, al, g){ var p = use('flat'); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); pt(p, 'p', 3, 7, 0); pt(p, 'k', 4, 7, 3); gl.uniform1f(p.u.uA, al); gl.uniform2f(p.u.uG, g ? g[0] : 0, g ? g[1] : 0); gl.drawArrays(gl.TRIANGLES, 0, m.n) }
    function pic(k, al, off, ex){ if(!TX[k] || al <= 0) return; var p = use('pic'), m = PT[k], e = ex == null ? 1 : ex; gl.bindBuffer(gl.ARRAY_BUFFER, m.v); pt(p, 'p', 3, 3, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX[k]); gl.uniform1i(p.u.t, 0); gl.uniform4fv(p.u.uS, RECT[k]); gl.uniform1f(p.u.uF, k === 'room' || k === 'floor' ? 1 : 0); gl.uniform4f(p.u.uK, e, e, e, al); gl.uniform3f(p.u.uO, off ? off[0] : 0, off ? off[1] : 0, off ? off[2] : 0); gl.drawArrays(gl.TRIANGLES, 0, m.n) }
    function mir(k, tx, turn, al, e){ if(!TX[tx] || al <= 0) return; var p = use('mir'), m = PT[k]; gl.bindBuffer(gl.ARRAY_BUFFER, m.v); pt(p, 'p', 3, 3, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX[tx]); gl.uniform1i(p.u.t, 0); gl.uniform4fv(p.u.uS, RECT[tx]); gl.uniform4f(p.u.uM, XL, XR, -ZB, -ZP); gl.uniform1f(p.u.uY, TOP); gl.uniform1f(p.u.uT, turn); gl.uniform1f(p.u.uF, turn); gl.uniform1f(p.u.uA, al); gl.uniform1f(p.u.uQ, Math.max(1, W/1500)); gl.drawArrays(gl.TRIANGLES, 0, m.n) }
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); lost = true; if(ready) ready(null) });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    return {
      gl: gl, has: function(k){ return !!TX[k] }, lost: function(){ return lost }, load: load, room: function(){ Object.keys(FILE).forEach(function(k){ load(k, FILE[k]) }) }, ok: function(){ return TX.room && TX.stage && TX.chaise },
      begin: function(w, h){ if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h } W = w; Hh = h; gl.viewport(0, 0, w, h); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT) },
      // e: where the eye is, f: lens in pixels, x and y: where straight ahead lands on the screen
      cam: function(e, f, x, y){ E = e; Ln = [f, x, y] },
      // the doorway on the screen, for clipping: left, top, right, bottom
      door: function(){ var d = E[2] - ZD; if(d < .03) return null; var x = function(X){ return Ln[1] + (X - E[0])*Ln[0]/d }, y = function(Y){ return Ln[2] - (Y - E[1])*Ln[0]/d }; return [x(-DW), y(-1 + DH), x(DW), y(-1)] },
      clip: function(r){ if(!r){ gl.disable(gl.SCISSOR_TEST); return } var x0 = Math.max(0, Math.round(r[0])), x1 = Math.min(W, Math.round(r[2])), a = Math.max(0, Math.round(r[1])), b = Math.min(Hh, Math.round(r[3])); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, Hh - b, Math.max(0, x1 - x0), Math.max(0, b - a)) },
      facade: function(t, w, c){ strokes(wall, t, w, c) },
      leaves: function(t, w, c, a, fill){ [0, 1].forEach(function(i){ var g = [a, i ? DW : -DW]; if(fill >= 0){ shape(lf[0][i], 1, g); if(fill > 0) shape(lf[1][i], fill, g) } strokes(leaf[i], t, w, c, g) }) },
      tunnel: function(){ shape(tun, 1) }, glow: function(a){ if(a > 0) shape(glow, a) },
      // k: how much of each part is there and how far it is from its place
      ballroom: function(k){ k = k || {}; var g = function(n){ var v = k[n]; return v == null ? [1] : v }, e = k.ex; pic('floor', g('room')[0], g('room')[1], e); pic('room', g('room')[0], g('room')[1], e); var s = g('stage'); if(k.side && s[0] > 0 && s[1]) { } pic('stage', s[0], s[1], e); mir('room', 'room', 1, s[0], e); mir('under', 'refl', 0, g('refl')[0], e); pic('lamp', g('lamp')[0], g('lamp')[1], e); pic('chaise', g('chaise')[0], g('chaise')[1], e) },
      sides: function(a){ shape(side, a) },
      // everything but one doorway is cleared, so the page itself is the wall
      wall: function(b, r){ var p = use('arch'); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, one); pt(p, 'p', 2, 2, 0); gl.uniform4fv(p.u.uB, b); gl.uniform4f(p.u.uC, 0, 0, 0, 1); gl.uniform3f(p.u.uN, 0, 0, r); gl.uniform1f(p.u.uM, 1); gl.uniform1f(p.u.uX, 0); gl.uniform1f(p.u.uZ, 0); gl.uniform4f(p.u.uV, 0, 0, 1, 0); gl.uniform4f(p.u.uS, 0, 0, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA) },
      arch: function(b, r, cas, lw, c, tex, rect, map, al){ var p = use('arch'); gl.bindBuffer(gl.ARRAY_BUFFER, one); pt(p, 'p', 2, 2, 0); gl.uniform4fv(p.u.uB, b); gl.uniform4fv(p.u.uC, c); gl.uniform3f(p.u.uN, cas, lw, r); gl.uniform1f(p.u.uM, 0); gl.uniform1f(p.u.uX, cas + 3); var t = tex && TX[tex]; gl.uniform1f(p.u.uZ, t ? al : 0); if(t){ gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u.t, 0); gl.uniform4fv(p.u.uS, rect); gl.uniform4fv(p.u.uV, map) } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) } } }
  return { make: make, facade: facade, path: path, k: { Q: Q, ZD: ZD, DW: DW, DH: DH, F0: F0, U0: U0, V0: V0 } };
})();
