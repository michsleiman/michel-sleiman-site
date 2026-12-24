/* Armani/Casa: the first seconds of the film. Two photos of Palazzo Orsini (the front door, the courtyard) stand in space as flat pieces,
   each where it belongs, and one camera walks through them. Everything is drawn live, in metres. */
var WALK = (function(){
  var A = '../img/armani/case/', LEN = 6.3, N = .04;
  // the two cameras the photos were taken with: place, tilt, lens and centre, in the pixels of the photo
  var th = 26.35*Math.PI/180, CAM = [[0, 1.55, -8.26, Math.sin(th), Math.cos(th), 2875, 1722, 2265], [0, 1.6, 9.77, 0, 1, 2450, 1773, 1991]];
  // file, camera, and which part of its photo it holds
  var TEX = { facx: ['w-facx'], fac: ['w-fac', 0, 0, 0, 3456, 4336], beam: ['w-beam', 0, 1180, 2440, 1090, 560], lamp: ['w-lamp', 0, 1670, 2975, 105, 240], stone: ['w-stone'], front: ['w-front', 1, 0, 250, 3543, 2220], back: ['w-back', 1, 1200, 1380, 1120, 836], pave: ['w-pave'] };
  var VS = 'precision highp float;attribute vec3 p;attribute vec2 t;attribute vec4 k;uniform vec3 uE,uR,uU,uF;uniform vec4 uL;varying vec3 w;varying vec2 v;varying vec4 c;void main(){vec3 q=p-uE;float z=dot(q,uF);w=p;v=t;c=k;gl_Position=vec4(dot(q,uR)*uL.x,dot(q,uU)*uL.y-uL.z*z,z-' + (2*N).toFixed(3) + ',z);}';
  // uM 0: a photo thrown on from where it was taken (what it doesn't show of the side walls is what it does show, turned over), .3: the same, faded out at its sides, 1: stone laid on by its corners, with some grain up close, 1.3: without, 2: only colour, 3: the paving, with its pebbles up close
  var FS = 'precision highp float;varying vec3 w;varying vec2 v;varying vec4 c;uniform sampler2D T;uniform vec3 uP,uG,uE,uF;uniform vec2 uA;uniform vec3 uK;uniform vec4 uS;uniform float uM,uO,uB;' +
    'vec2 h(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i).x,h(i+vec2(1.,0.)).x,f.x),mix(h(i+vec2(0.,1.)).x,h(i+1.).x,f.x),f.y);}' +
    'void main(){vec4 q=vec4(1.);if(uM<.5){vec3 d=w-uP;if(uA.x<.01&&abs(w.x)>8.&&w.y>.01)d.z=11.6+abs(d.z-11.6);float z=d.y*uA.x+d.z*uA.y;if(z<.02)discard;vec2 o=uK.yz+uK.x*vec2(d.x,d.z*uA.x-d.y*uA.y)/z;o=(o-uS.xy)/uS.zw;q=texture2D(T,o);if(uM>.2)q*=smoothstep(0.,.012,min(o.x,1.-o.x));}else if(uM<1.5){q=texture2D(T,v);float z=uM>1.1?9.:dot(w-uE,uF);vec2 g=vec2(w.x*.7+w.z,w.y+w.x*.6);q.rgb*=1.+((n(g*31.)-.5)*.15+(n(g*83.)-.5)*.15)*smoothstep(7.,2.,z)+(n(g*210.)-.5)*.20*smoothstep(3.,1.,z);}' +
    'else if(uM>2.5){q=texture2D(T,v);float z=dot(w-uE,uF),x=.078*uB/(z*z),k=smoothstep(1.8,4.2,x);if(k>0.){vec2 S=vec2(.058,.047),g=w.xz/S,i=floor(g),f=g-i,o,e,r;float a=9.,b=9.;for(int j=-1;j<2;j++)for(int l=-1;l<2;l++){vec2 m=vec2(float(l),float(j)),y=h(i+m);r=m+.5+(y-.5)*.74-f;float d=dot(r,r);if(d<a){b=a;a=d;o=r;e=y;}else b=min(b,d);}o*=S;vec3 s=texture2D(T,v+vec2(o.x/17.2,-o.y/4.88),1.).rgb;a=sqrt(a);float t=smoothstep(.02,.20+.4/x,sqrt(b)-a)*smoothstep(.74+.3/x,.42,a);s=mix(s*vec3(.52,.53,.43),s*(1.10-.42*a*a)*(.86+.30*e.x)+(o.y/S.y)*.09,t);q.rgb=mix(q.rgb,s,k);}}float a=c.a*uO;gl_FragColor=vec4(q.rgb*c.rgb*uG,q.a)*a;}';

  // shapes: every corner has a place, a place in its picture and a colour
  function quads(list){ var d = []; list.forEach(function(q){ var P = q[0], U = q[1], W = q[2], t = q[3] || [0, 1, 1, 0], c = q[4] || [1, 1, 1, 1], at = function(a, b){ var i = a + b*2, k = c[0].length ? c[i] : c; d.push(P[0] + U[0]*a + W[0]*b, P[1] + U[1]*a + W[1]*b, P[2] + U[2]*a + W[2]*b, t[0] + (t[2] - t[0])*a, t[1] + (t[3] - t[1])*b, k[0], k[1], k[2], k.length > 3 ? k[3] : 1) }; [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]].forEach(function(e){ at(e[0], e[1]) }) }); return new Float32Array(d) }
  var g = function(v, a){ return [v, v*.93, v*.84, a == null ? 1 : a] }, Z2 = 27.5, Z3 = 32.3, K2 = (Z2 - 9.77)/2450;
  function vault(){ var o = [], n = 12, r = 2.36, i; for(i = 0; i < n; i++){ var a = Math.PI*i/n, b = Math.PI*(i + 1)/n, l = .30 + .5*Math.sin(a), m = .30 + .5*Math.sin(b); o.push([[-r*Math.cos(a), 3.9 + r*Math.sin(a), .95], [0, 0, 9.4], [r*(Math.cos(a) - Math.cos(b)), r*(Math.sin(b) - Math.sin(a)), 0], [.02, .08 + i*.068, .98, .08 + (i + 1)*.068], [g(.09*l), g(1.0*l), g(.09*m), g(1.0*m)]]) } return o }
  function side(x){ return [[x, 0, .95], [0, 0, 5.2], [0, 3.9, 0], [.1, .9, .5, .1], [g(.15), g(.19), g(.11), g(.14)]] } function side2(x){ return [[x, 0, 6.15], [0, 0, 4.2], [0, 3.9, 0], [.1, .9, .5, .1], [g(.19), g(.52), g(.14), g(.40)]] }
  // the arcade on this side of the court, seen from its shadow: the far one again, dark, its columns rimmed with daylight
  function arcade(){ var o = [], p = function(u0, u1, v0, v1, a, b){ o.push([[(u0 - 1773)*K2 + .098, 1.6 + (1991 - v0)*K2, 10.38], [(u1 - u0)*K2, 0, 0], [0, (v0 - v1)*K2, 0], [u0/3543, (v0 - 250)/2220, u1/3543, (v1 - 250)/2220], [a, b, a, b]]) }, d = [.30, .275, .25], k = [[0, .62], [.10, .44], [.28, .29], [.5, .24], [.72, .29], [.90, .44], [1, .62]]; c = function(v){ return [v, v*.90, v*.79] }; p(1300, 2230, 1764, 1496, d, d); [1440, 1980].forEach(function(x){ for(var i = 0; i < 6; i++) p(x + k[i][0]*100, x + k[i + 1][0]*100, 2167, 1764, c(k[i][1]), c(k[i + 1][1])) });
    // the foot of each column, moulding by moulding
    [[2167, 2176, 1452, 1535], [2176, 2184, 1447, 1540], [2184, 2189, 1449, 1537], [2189, 2198, 1442, 1547], [2198, 2211, 1439, 1548], [2167, 2176, 1991, 2073], [2176, 2184, 1985, 2081], [2184, 2189, 1988, 2079], [2189, 2199, 1981, 2085], [2199, 2212, 1980, 2087]].forEach(function(b){ var m = (b[2] + b[3])/2; p(b[2], m, b[1], b[0], c(.52), c(.25)); p(m, b[3], b[1], b[0], c(.25), c(.52)) }); return o }
  var ME = {
    back: [[[-6, -.5, Z3], [12, 0, 0], [0, 8, 0]]],
    pave: [0, 1, 2, 3].map(function(i){ var z1 = 23.18 + 4.88 - i*4.88, z0 = z1 - 4.88, a = Math.max(z0, 10.4), b = Math.min(z1, Z2 - .1); return [[-8.6, 0, a], [17.2, 0, 0], [0, 0, b - a], [0, (z1 - a)/4.88, 1, (z1 - b)/4.88]] }),
    front: [[[-8.17, 0, 10.4], [0, 0, Z2 - 10.4], [0, 24, 0]], [[8.07, 0, 10.4], [0, 0, Z2 - 10.4], [0, 24, 0]], [[-8.17, 0, Z2], [16.24, 0, 0], [0, 24, 0]]],
    floor: [[[-8.25, .002, 17.8], [16.45, 0, 0], [0, 0, Z2 - 17.8]]],
    near: arcade(),
    nearw: [[[-5.8, 5.17, 10.37], [11.6, 0, 0], [0, 2, 0], null, [[.27, .205, .15], [.27, .205, .15], [.12, .092, .07], [.12, .092, .07]]], [[-15, 0, 10.352], [12.64, 0, 0], [0, 11, 0], null, g(.13)], [[2.36, 0, 10.352], [12.64, 0, 0], [0, 11, 0], null, g(.13)]],
    pfloor: [[[-2.45, 0, 0], [4.9, 0, 0], [0, 0, 10.6], [0, 1, 1, 0], [g(.95), g(.95), g(.95), g(.95)]]],
    pwall: [side(-2.36), side(2.36), side2(-2.36), side2(2.36)].concat(vault()),
    lamp: [[[-1, 2.6, 6], [2, 0, 0], [0, 5, 0]]],
    beam: [[[-3, 2, .9], [6, 0, 0], [0, 8, 0]]],
    facx: [[[-8.5, .6, .03], [4.6, 0, 0], [0, 10.9, 0], [1, 1, 0, 0]], [[3.9, .6, .03], [4.6, 0, 0], [0, 10.9, 0]]],
    fac: [[[-9, 0, 0], [18, 0, 0], [0, 17, 0]]],
    street: [0, 1, 2, 3, 4, 5].map(function(i){ var l = i % 2, c = [.60, .59, .55, 1]; return [[l ? 0 : -10.6, .19, -14.72 + (i >> 1)*4.9], [0, 0, 4.9], [10.6, 0, 0], [0, l ? .98 : .02, 1, l ? .02 : .98], [c, c, c, c]] }) };

  // the way: time, x, height, depth, tilt in degrees, and how far the frame is shifted up, so upright lines stay upright
  var KA = [[0, 0, 1.70, -10.3, 22, .005], [1.25, 0, 1.68, -7.4, 12.5, .035], [2.4, 0, 1.66, -2.6, 2.8, .06], [3.35, 0, 1.64, 3.6, 0, .05], [4.2, 0, 1.64, 8.9, 0, .045], [5.1, 0, 1.66, 11.6, 0, .055], [6.6, 0, 1.68, 13.4, 0, .07]];
  // through the points without corners and without overshooting
  function way(K, t, i){ var n = K.length, j = 0; if(t <= K[0][0]) return K[0][i]; if(t >= K[n - 1][0]) return K[n - 1][i]; while(t > K[j + 1][0]) j++; var d = function(a){ return (K[a + 1][i] - K[a][i])/(K[a + 1][0] - K[a][0]) }, m = function(a){ if(a === 0) return d(0)*(i === 3 ? .5 : 0); if(a === n - 1) return 0; var p = d(a - 1), q = d(a); return p*q <= 0 ? 0 : 2*p*q/(p + q) }, h = K[j + 1][0] - K[j][0], s = (t - K[j][0])/h, s2 = s*s, s3 = s2*s; return (2*s3 - 3*s2 + 1)*K[j][i] + (s3 - 2*s2 + s)*h*m(j) + (3*s2 - 2*s3)*K[j + 1][i] + (s3 - s2)*h*m(j + 1) }
  function sm(a, b, x){ x = (x - a)/(b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x*x*(3 - 2*x) }

  function make(cv, ready){
    var o = { alpha: false, antialias: (window.devicePixelRatio || 1) < 1.5, depth: false, stencil: false, powerPreference: 'high-performance' }, gl = cv.getContext('webgl2', o), two = !!gl; if(!gl) gl = cv.getContext('webgl', o); if(!gl) return null;
    function sh(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
    var U = {}, at = {}, B = {}, TX = {}, lost = false, asked = false, left = 0; ['uE', 'uR', 'uU', 'uF', 'uL', 'uP', 'uG', 'uA', 'uK', 'uS', 'uM', 'uO', 'uB', 'T'].forEach(function(n){ U[n] = gl.getUniformLocation(p, n) }); ['p', 't', 'k'].forEach(function(n){ at[n] = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(at[n]) });
    Object.keys(ME).forEach(function(k){ var d = quads(ME[k]), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); B[k] = { b: b, n: d.length/9 } });
    var ani = gl.getExtension('EXT_texture_filter_anisotropic'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(.02, .018, .015, 1); cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); lost = true });
    var queue = []; function up(k, im){ var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(window.ImageBitmap && im instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if(two){ gl.generateMipmap(gl.TEXTURE_2D); if(ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8) } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); TX[k] = t; if(im.close) im.close(); left--; if(ready) ready(left) }
    // decoded off the main thread, handed over one per frame
    function pump(){ if(!queue.length) return; var q = queue.shift(); if(!lost) up(q[0], q[1]); if(queue.length) requestAnimationFrame(pump) }
    function load(){ if(asked) return; asked = true; Object.keys(TEX).forEach(function(k){ left++; var src = A + TEX[k][0] + '.webp', put = function(im){ queue.push([k, im]); if(queue.length === 1) requestAnimationFrame(pump) }, plain = function(){ var i = new Image(); i.onload = function(){ put(i) }; i.src = src }; if(window.createImageBitmap && window.fetch) fetch(src).then(function(r){ if(!r.ok) throw 0; return r.blob() }).then(function(b){ return createImageBitmap(b, { premultiplyAlpha: 'premultiply' }) }).then(put).catch(plain); else plain() }) }

    var W = 1, H = 1, f = 1, gain = [1, 1, 1];
    function view(x, y, z, yaw, pitch, shift){ var cy = Math.cos(yaw), sy = Math.sin(yaw), c = Math.cos(pitch), s = Math.sin(pitch); gl.uniform3f(U.uE, x, y, z); gl.uniform3f(U.uR, cy, 0, -sy); gl.uniform3f(U.uU, -sy*s, c, -cy*s); gl.uniform3f(U.uF, sy*c, s, cy*c); gl.uniform4f(U.uL, 2*f/W, 2*f/H, 2*f/H*shift, 0) }
    // k: shape, tex: picture (null: only its colour), own: laid on by its own corners instead of thrown on by the photo's camera
    function draw(k, tex, own, o, tint){ var b = B[k], t = tex && TEX[tex]; if(tex && !TX[tex] || o === 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(at.p, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(at.t, 2, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(at.k, 4, gl.FLOAT, false, 36, 20); gl.uniform1f(U.uM, !tex ? 2 : own || 0); gl.uniform1f(U.uO, o == null ? 1 : o); var q = tint || [1, 1, 1]; gl.uniform3f(U.uG, gain[0]*q[0], gain[1]*q[1], gain[2]*q[2]);
      if(tex){ gl.bindTexture(gl.TEXTURE_2D, TX[tex]); if(!(own >= 1)){ var c = CAM[t[1]]; gl.uniform3f(U.uP, c[0], c[1], c[2]); gl.uniform2f(U.uA, c[3], c[4]); gl.uniform3f(U.uK, c[5], c[6], c[7]); gl.uniform4f(U.uS, t[2], t[3], t[4], t[5]) } } gl.drawArrays(gl.TRIANGLES, 0, b.n) }

    // t: seconds into the walk; mx and my: where the visitor's cursor is, -1 to 1
    function frame(t, w, h, mx, my){ if(lost) return; if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h } W = w; H = h; f = Math.max(.76*w, .86*h); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.uB, f); mx = mx || 0; my = my || 0; var br = Math.sin(t*1.9)*.014, bt = Math.sin(t*2.6 + 1)*.010;
      var z = way(KA, t, 3), x = way(KA, t, 1) + mx*(z > 9 ? .26 : .16) + br;
      // the eye gets used to the dark of the passage, and is dazzled for a moment by the courtyard
      var ad = sm(-1.5, 4.5, z)*(1 - sm(8.6, 13.5, z)), ex = 1 + .30*ad; gain = [ex, ex*.995, ex*.985]; view(x, way(KA, t, 2) + bt, z, mx*.022, way(KA, t, 4)*Math.PI/180, way(KA, t, 5) - my*.018);
      draw('back', 'back'); draw('pave', 'pave', 3); draw('floor', 'front', .3); draw('front', 'front');
      if(z < 10.4){ draw('nearw', null); draw('near', 'front', 1.3); draw('pfloor', 'stone', 1); draw('pwall', 'stone', 1, 1, [2.0, 1.92, 1.80]); if(z < 6) draw('lamp', 'lamp') }
      if(z < .9) draw('beam', 'beam'); if(z < .05){ draw('street', 'stone', 1); draw('facx', 'facx', 1.3); draw('fac', 'fac') } }
    return { frame: frame, load: load, ok: function(){ return asked && !lost && left === 0 }, lost: function(){ return lost }, gl: gl } }
  return { make: make, LEN: LEN };
})();
