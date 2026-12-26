/* The case-study kit: how every project page moves.
   A scene is pinned and split into beats. Reaching a beat plays it through on its own; the next scroll moves on.
   A scene draws itself from one number, T: 0 before it starts, 1 when beat one has played, 2 after beat two, and so on. */
var CS = (function(){
  var D = document, RMS = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cl(x){ return x < 0 ? 0 : x > 1 ? 1 : x }
  function seg(p, a, b){ return cl((p - a)/(b - a)) }
  function oc(t){ return 1 - Math.pow(1 - t, 3) }
  function io(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2 }
  function iq(t){ return t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2 }
  function bk(t){ var c = 1.35; return t <= 0 ? 0 : 1 + (c + 1)*Math.pow(t - 1, 3) + c*Math.pow(t - 1, 2) }
  function L(a, b, t){ return a + (b - a)*t }
  function hx(c){ var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] }
  function mixA(A, B, t){ return [L(A[0], B[0], t), L(A[1], B[1], t), L(A[2], B[2], t)] }
  function rgb(A){ return 'rgb(' + A.map(Math.round).join(',') + ')' }
  function mix(a, b, t){ return rgb(mixA(hx(a), hx(b), t)) }
  function el(cls, html, parent, tag){ var e = D.createElement(tag || 'div'); if(cls) e.className = cls; if(html != null) e.innerHTML = html; if(parent) parent.appendChild(e); return e }
  function put(e, x, y, s, o, r){ e.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)' + (r ? ' rotate(' + r.toFixed(2) + 'deg)' : '') + (s == null || s === 1 ? '' : ' scale(' + s.toFixed(6) + ')'); if(o != null) fade(e, o) }
  function fade(e, o){ o = o < .004 ? 0 : o > .996 ? 1 : o; if(e._o === o) return; e._o = o; e.style.opacity = o; e.style.visibility = o ? '' : 'hidden' }

  var S = [], B = [], raf = 0, last = 0, navh = 52, nav = D.querySelector('.nav');
  // o: { n: beats, dur: [ms each], len: [how much scroll each one gets, 1 is normal], w/h: stage size, mw/mh: stage size on phones, draw(T, s), bg(T) }
  function scene(id, o){
    var e = D.getElementById(id); if(!e) return;
    var s = { id: id, el: e, inn: e.querySelector('.sc-in'), o: o, n: o.n, T: 0, to: 0, near: false, live: 0,
      heads: [].map.call(e.querySelectorAll('.h'), function(h){ var b = (h.dataset.b || '0').split('-'), f = (h.dataset.in || '').split(','); return { e: h, a: +b[0], z: +(b[1] || b[0]), i0: f[0] ? +f[0] : .1, i1: f[1] ? +f[1] : .32, first: !f[0] && +b[0] === 0 } }),
      fit: e.querySelector('.fit') };
    var q = 0, len = o.len || []; s.cut = []; for(var i = 0; i < o.n; i++){ q += len[i] || 1; s.cut.push(q) } s.cut = s.cut.map(function(c){ return c/q }); e.style.setProperty('--n', q.toFixed(2)); if(o.init) o.init(s); S.push(s); return s;
  }
  // where a scene's stage sits: under its headline, centred, as large as the space allows
  function measure(s){
    var W = s.inn.clientWidth, H = s.inn.clientHeight; s.W = W; s.H = H; s.mob = W < 700;
    var hs = s.el.querySelector('.hs'), top = 0; if(hs){ s.heads.forEach(function(h){ top = Math.max(top, h.e.offsetHeight) }); top += hs.offsetTop }
    s.top = top;
    if(s.fit && s.o.w){ var w = s.mob && s.o.mw ? s.o.mw : s.o.w, h = s.mob && s.o.mh ? s.o.mh : s.o.h, gap = s.o.gap != null ? s.o.gap : (s.mob ? 22 : Math.min(44, H*.045)), pad = s.o.pad != null ? s.o.pad : (s.mob ? 18 : Math.min(48, H*.05));
      var bw = W - (s.mob ? 28 : 80), bh = H - top - gap - pad, k = Math.min(bw/w, bh/h, s.o.max || 1.16);
      s.k = k; s.w = w; s.h = h; s.x = (W - w*k)/2; s.y = top + gap + Math.max(0, bh - h*k)*(s.o.vy != null ? s.o.vy : .42);
      s.fit.style.width = w + 'px'; s.fit.style.height = h + 'px'; s.fit.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')'; }
    if(s.o.size) s.o.size(s);
  }
  function heads(s){ var T = s.T; s.heads.forEach(function(h){
      var i = h.first ? 1 : seg(T, h.a + h.i0, h.a + h.i1), x = h.z >= s.n - 1 ? 0 : seg(T, h.z + 1, h.z + 1.2), o = iq(i)*(1 - x);
      fade(h.e, o); if(o > 0){ h.e.style.filter = i < 1 || x > 0 ? 'blur(' + ((1 - i)*8 + x*8).toFixed(1) + 'px)' : ''; h.e.style.transform = 'translateY(' + ((1 - oc(i))*20 - x*14).toFixed(1) + 'px)' } }) }
  function render(s){ heads(s); s.o.draw(s.T, s) }
  function goal(s, r){ var span = s.el.offsetHeight - innerHeight, raw = -(r.top - navh)/span, late = s.o.late;
    if(late != null ? r.top - navh > -late : r.top > innerHeight*.35) return 0;
    if(late != null) raw = (-(r.top - navh) - late)/(span - late);
    raw = cl(raw); for(var i = 0; i < s.n - 1; i++) if(raw < s.cut[i]) return i + 1; return s.n }
  // one clock for the whole page; it stops when nothing moves
  function tick(ts){ raf = 0; var dt = Math.min(48, ts - (last || ts)); last = ts; var busy = false;
    S.forEach(function(s){ if(!s.near) return; var d = s.to - s.T;
      if(Math.abs(d) > 1e-4){ var up = d > 0, k = up ? Math.floor(s.T + 1e-6) : Math.ceil(s.T - 1e-6) - 1, gap = Math.abs(d), sp = (up ? 1 : 1.8)*(gap > 1.02 ? 1 + (s.o.rush || 2)*(gap - 1) : 1)*(up && s.r && s.r.bottom < innerHeight*1.04 ? s.o.end || 2.2 : 1), st = RMS ? 99 : dt/(s.o.dur[Math.max(0, Math.min(s.n - 1, k))] || 1600)*sp;
        s.T = up ? Math.min(s.to, s.T + st) : Math.max(s.to, s.T - st); render(s); busy = true }
      else { s.T = s.to; var lv = s.o.live && s.o.live(s, ts, dt); if(lv || s.dirty){ s.dirty = false; s.o.draw(s.T, s); busy = true } } });
    if(busy){ shade(); go() } else last = 0 }
  function go(){ if(!raf) raf = requestAnimationFrame(tick) }
  function scroll(){ var vh = innerHeight;
    S.forEach(function(s){ var r = s.el.getBoundingClientRect(), near = r.bottom > -vh*.1 && r.top < vh*1.1; s.r = r;
      s.to = goal(s, r);
      if(near !== s.near){ s.near = near; s.el.classList.toggle('near', near);
        if(near && !s.met){ s.met = 1; measure(s) }
        if(near){ s.T = r.top > 0 ? 0 : s.to; render(s) } } });
    shade(); go() }
  // the page has one background; it turns from one section's colour to the next while the next one rises
  function shade(){ var vh = innerHeight, c = null, prev = null;
    B.forEach(function(b){ var s = b.s, r = s && s.r ? s.el.getBoundingClientRect() : b.el.getBoundingClientRect(), own = s && s.o.bg ? s.o.bg(s.T, s) : b.c; b.raw = cl((vh - r.top)/(vh - navh)); b.own = own; b.bot = r.bottom;
      c = c ? mixA(c, own, iq(b.raw)) : own;
      if(s && prev){ var diff = Math.abs(own[0] - prev.own[0]) > 60; var a = diff && b.raw < 1 ? iq(cl((b.raw - .25)/.75)) : 1; b.in = a }
      if(prev && prev.s){ var df = Math.abs(own[0] - prev.own[0]) > 60, out = df ? 1 - iq(cl(b.raw/.55)) : 1, v = Math.min(prev.in == null ? 1 : prev.in, out); if(prev.s._v !== v){ prev.s._v = v; prev.s.inn.style.opacity = v } }
      prev = b });
    var t = rgb(c); if(t !== shade.c){ shade.c = t; D.body.style.backgroundColor = t; if(nav) nav.classList.toggle('dk', c[0]*.3 + c[1]*.6 + c[2]*.1 < 115); if(panel.upd) panel.upd() } }
  function start(){
    B = [].map.call(D.querySelectorAll('[data-bg]'), function(e){ return { el: e, c: hx(e.dataset.bg), s: S.filter(function(s){ return s.el === e })[0] } });
    navh = D.documentElement.classList.contains('embedded') ? 0 : 52;
    var ro = function(){ S.forEach(function(s){ if(s.met){ measure(s); render(s) } }); scroll() }, w0 = innerWidth, h0 = innerHeight;
    addEventListener('resize', function(){ if(innerWidth === w0 && Math.abs(innerHeight - h0) < 90 && innerWidth < 700){ scroll(); return } w0 = innerWidth; h0 = innerHeight; ro() });   // a phone's address bar coming and going is not a resize
    addEventListener('scroll', scroll, { passive: true }); if(D.fonts && D.fonts.ready) D.fonts.ready.then(ro); scroll();
    // reveals
    var on = function(e, f, th){ if(!('IntersectionObserver' in window)) return f(e); var x = new IntersectionObserver(function(q){ q.forEach(function(i){ if(i.isIntersecting){ f(e); x.disconnect() } }) }, { threshold: th }); x.observe(e) };
    D.querySelectorAll('.rv').forEach(function(e){ on(e, function(){ e.classList.add('in') }, e.classList.contains('p-hero') ? .01 : .12) });
    D.querySelectorAll('.chor').forEach(function(e){ on(e, function(){ e.classList.add('go') }, .35) });
    // pictures of a scene load while the one before it is on screen
    D.querySelectorAll('section').forEach(function(s){ var x = new IntersectionObserver(function(q){ if(q.some(function(k){ return k.isIntersecting })){ s.classList.add('ld'); s.querySelectorAll('[data-src]').forEach(function(i){ i.src = i.dataset.src; i.removeAttribute('data-src') }); x.disconnect() } }, { rootMargin: '170% 0px' }); x.observe(s) });
    // links in the bar
    var as = [].slice.call(D.querySelectorAll('.nav ul a')), secs = as.map(function(a){ return D.querySelector(a.getAttribute('href')) });
    var act = function(){ var y = innerHeight*.35, c = -1; secs.forEach(function(s, i){ if(s && s.getBoundingClientRect().top < y) c = i }); as.forEach(function(a, i){ a.classList.toggle('on', i === c) }) }; addEventListener('scroll', act, { passive: true }); act();
  }
  // gets the scenes ahead ready while the visitor is still reading, so none of them costs a frame when it arrives
  function warm(){ var q = S.slice(), idle = window.requestIdleCallback || function(f){ setTimeout(f, 80) }; (function next(){ var s = q.shift(); if(s) idle(function(){ if(!s.met){ s.met = 1; measure(s); if(!s.near) render(s) } next() }, { timeout: 2000 }) })() }
  // inside the portfolio: the panel bar shows these links and takes this page's colour
  function panel(){
    var a = D.getElementById('nxa');
    addEventListener('message', function(e){ var d = e.data || {}; if(d.cs === 'next' && d.id && a){ a.dataset.id = d.id; a.href = '../#' + d.id; a.querySelector('b').textContent = d.label; a.querySelector('em').textContent = d.desc } });
    if(a) a.addEventListener('click', function(e){ if(window.top !== window){ e.preventDefault(); parent.postMessage({ cs: 'next', id: a.dataset.id }, '*') } });
    if(window.top === window) return;
    var links = [].map.call(D.querySelectorAll('.nav ul a'), function(a){ return { id: a.getAttribute('href').slice(1), label: a.textContent } }), secs = links.map(function(l){ return D.getElementById(l.id) }), cur, tone;
    parent.postMessage({ cs: 'nav', links: links }, '*'); parent.postMessage({ cs: 'ready' }, '*');
    function upd(){ var y = innerHeight*.35, on = null; secs.forEach(function(e, i){ if(e && e.getBoundingClientRect().top < y) on = links[i].id });
      if(on !== cur){ cur = on; parent.postMessage({ cs: 'active', id: on }, '*') }
      var m = (shade.c || 'rgb(255,255,255)').match(/\d+/g), dark = (.2126*m[0] + .7152*m[1] + .0722*m[2])/255 < .45;
      if(dark !== tone){ tone = dark; parent.postMessage({ cs: 'tone', bg: dark ? 'rgb(0,0,0)' : 'rgb(255,255,255)', dark: dark }, '*') } }
    addEventListener('scroll', upd, { passive: true }); panel.upd = upd; upd();
    addEventListener('message', function(e){ var d = e.data || {}; if(d.cs === 'play') D.documentElement.classList.remove('hold'); if(d.cs === 'go'){ var x = D.getElementById(d.id); if(x) x.scrollIntoView({ behavior: 'smooth' }) } });
  }
  return { cl: cl, seg: seg, oc: oc, io: io, iq: iq, bk: bk, L: L, hx: hx, mix: mix, mixA: mixA, rgb: rgb, el: el, put: put, fade: fade, scene: scene, start: start, panel: panel, go: go, warm: warm, poke: function(s){ if(s) s.dirty = true; go() }, all: S, RMS: RMS,
    set: function(id, T){ S.forEach(function(s){ if(s.id === id){ if(!s.met){ s.met = 1; measure(s) } s.near = true; s.el.classList.add('near'); s.r = s.el.getBoundingClientRect(); s.T = s.to = T; render(s); shade() } }) } };
})();
