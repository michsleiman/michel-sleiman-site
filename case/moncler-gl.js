/* Moncler: one jacket, relit live. Seven product photos share one shape, so a light can run over the quilting
   and the color can change channel by channel. Falls back to plain pictures without WebGL. */
var LAMP = (function(){
  var A = '../img/moncler/case/', KEYS = ['black', 'navy', 'blue', 'white', 'yellow', 'orange', 'red'], ASP = 1138/720;
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 v;',
    'uniform sampler2D t0,t1,t2,t3,t4,t5,t6,tn;uniform float uC,uW,uAmb,uLit,uGl;uniform vec3 uL;uniform vec2 uPx;',
    'vec4 pick(float i){if(i<.5)return texture2D(t0,v);if(i<1.5)return texture2D(t1,v);if(i<2.5)return texture2D(t2,v);if(i<3.5)return texture2D(t3,v);if(i<4.5)return texture2D(t4,v);if(i<5.5)return texture2D(t5,v);return texture2D(t6,v);}',
    'float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}',
    'void main(){',
    ' vec4 m=texture2D(tn,v);',
    // the color runs down the jacket, one channel after the other
    ' float q=clamp(uC*(1.+uW/6.)-m.b*uW,0.,6.),i=floor(min(q,5.999)),f=smoothstep(0.,.42,q-i);',
    ' vec4 a=pick(i);if(f>0.){vec4 b=pick(i+1.);a=mix(a,b,f);}',
    ' if(a.a<.004){gl_FragColor=vec4(0.);return;}',
    // shape: big quilting from the map, small folds from the photo itself
    ' vec2 e=uPx*1.4;float hx=lum(texture2D(t0,v+vec2(e.x,0.)).rgb)-lum(texture2D(t0,v-vec2(e.x,0.)).rgb),hy=lum(texture2D(t0,v+vec2(0.,e.y)).rgb)-lum(texture2D(t0,v-vec2(0.,e.y)).rgb);',
    ' vec3 n=vec3(m.rg*2.-1.,0.);n.xy-=clamp(vec2(hx,hy)*1.1,-.35,.35);n.z=sqrt(max(.04,1.-dot(n.xy,n.xy)));n=normalize(n);',
    ' vec3 P=vec3(v.x,v.y*' + ASP.toFixed(4) + ',0.),d=uL-P;float r2=dot(d,d);vec3 l=normalize(d);',
    ' vec3 ls=normalize(vec3(d.x*.34,d.y,d.z)),hs=normalize(ls+vec3(0.,0.,1.));float at=1./(1.+r2*6.5),df=max(dot(n,l),0.),nh=max(dot(n,hs),0.);',
    ' float sp=(pow(nh,14.)*.24+pow(nh,90.)*.95)*m.a;',
    ' float g=uGl*4.*f*(1.-f);',                                   // a glint where a channel is changing
    ' vec3 c=a.rgb*(uAmb+uLit*at*(.35+1.5*df)+g*.55)+vec3(1.,.985,.96)*sp*at*uLit*.36*(.5+1.9*lum(a.rgb))+a.rgb*g*pow(nh,8.)*.5;',
    ' c=c/(1.+max(0.,lum(c)-.75)*.5);',
    ' gl_FragColor=vec4(min(c,vec3(1.))*1.,a.a);}'].join('\n');
  var img = {}, wait = {};
  function load(k, cb){ if(img[k] && img[k].complete && img[k].naturalWidth){ cb(img[k]); return } (wait[k] = wait[k] || []).push(cb); if(!img[k]){ var i = img[k] = new Image(); i.decoding = 'async'; i.onload = function(){ wait[k].splice(0).forEach(function(f){ f(i) }) }; i.src = A + 'j-' + k + '.webp' } }
  // cv: a canvas. Returns draw(state), or null when the device has no WebGL
  function make(cv, ready){
    var o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }, gl = cv.getContext('webgl', o); if(!gl || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 8) return null;
    function sh(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(x)); return null } return x }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if(!vs || !fs) return null;
    var P = gl.createProgram(); gl.attachShader(P, vs); gl.attachShader(P, fs); gl.linkProgram(P); if(!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var loc = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uC', 'uW', 'uAmb', 'uLit', 'uGl', 'uL', 'uPx', 'tn'].forEach(function(n){ U[n] = gl.getUniformLocation(P, n) });
    var have = {}, last = null, lost = false;
    function tex(u, im, k){ var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k !== 'map'); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, k === 'map' ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if(k === 'map') gl.uniform1i(U.tn, 7); else gl.uniform1i(gl.getUniformLocation(P, 't' + u), u); have[k] = 1; if(have.black && have.map && last) draw(last); if(ready) ready(have) }
    // every slot starts with a clear pixel, so a color that has not arrived yet never breaks the picture
    for(var u = 0; u < 8; u++){ gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])) }
    gl.uniform2f(U.uPx, 1/720, 1/1138); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); lost = true; if(ready) ready(null) });
    function draw(s){ last = s; if(lost || !have.black || !have.map) return false; if(cv.width !== s.w || cv.height !== s.h){ cv.width = s.w; cv.height = s.h } gl.viewport(0, 0, s.w, s.h);
      gl.uniform1f(U.uC, s.c || 0); gl.uniform1f(U.uW, s.wv == null ? 2.4 : s.wv); gl.uniform1f(U.uAmb, s.amb); gl.uniform1f(U.uLit, s.lit); gl.uniform1f(U.uGl, s.gl || 0); gl.uniform3f(U.uL, s.x, s.y*ASP, s.z); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); return true }
    load('map', function(i){ load('run', function(j){ var w = i.naturalWidth, h = i.naturalHeight, c = document.createElement('canvas'), x, a, b; c.width = w; c.height = h; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(j, 0, 0); b = x.getImageData(0, 0, w, h).data; x.drawImage(i, 0, 0); a = x.getImageData(0, 0, w, h); for(var k = 0; k < b.length; k += 4) { a.data[k + 3] = a.data[k + 2]; a.data[k + 2] = b[k] } tex(7, a, 'map') }) }); load('black', function(i){ tex(0, i, 'black') });
    return { draw: draw, more: function(){ if(have.asked) return; have.asked = 1; KEYS.forEach(function(k, u){ if(u) load(k, function(i){ tex(u, i, k) }) }) }, ok: function(){ return !lost && have.black && have.map }, all: function(){ return KEYS.every(function(k){ return have[k] }) } } }
  return { make: make, load: load, keys: KEYS, asp: ASP, src: function(k){ return A + 'j-' + k + '.webp' } };
})();
