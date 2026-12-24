/* Moncler: the scenes. Each one draws itself from T, the number of beats played so far (see kit.js). */
(function(){
  var cl = CS.cl, seg = CS.seg, oc = CS.oc, io = CS.io, iq = CS.iq, bk = CS.bk, L = CS.L, el = CS.el, put = CS.put, fade = CS.fade, $ = function(i){ return document.getElementById(i) }, A = '../img/moncler/case/', M = '../img/moncler/';
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, at, p){ var e = document.createElementNS(NS, tag); for(var k in at) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e }
  function cls(e, c, on){ on = !!on; if(e['_' + c] !== on){ e['_' + c] = on; e.classList.toggle(c, on) } }
  function css(e, o){ for(var k in o) e.style[k] = typeof o[k] === 'number' ? o[k] + 'px' : o[k]; return e }
  var TOUCH = matchMedia('(hover: none)').matches;

  function snap(s, w){ var k = Math.round(w*s.k)/w; s.k = k; s.x = Math.round((s.W - s.w*k)/2); s.y = Math.round(s.y); s.fit.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) scale(' + k.toFixed(6) + ')' }

  /* ---- the original buy box: real pixels, cut into pieces. Positions are the page's own, at 1440 wide ---- */
  var SWATCH = [['Pink', '#dd3e87', 118], ['Black', '#353537', 150], ['Orange', '#f2522e', 182], ['Blue', '#3f7dbd', 214], ['Night Blue', '#3b3b43', 246], ['Yellow', '#fdb803', 278], ['Red', '#c22339', 310], ['White', '#f0f0ea', 342]];
  var PIECES = { crumb: [112, 10, 176, 24], title: [112, 60, 222, 30], price: [490, 60, 88, 30], desc: [112, 108, 456, 54], colour: [112, 196, 118, 22], size: [112, 272, 36, 20], find: [464, 270, 114, 22], label: [260, 348, 170, 22], reserve: [112, 386, 140, 24], contact: [486, 386, 90, 24] };
  function buybox(parent){ var b = el('bbx', '', parent), o = { e: b, p: {}, sw: [], ln: [] };
    [38, 187, 262].forEach(function(y){ o.ln.push(css(el('ln', '', b), { left: 117, top: y, width: 456 })) });
    o.btn = css(el('btn', '', b), { left: 117, top: 341, width: 456, height: 36 });
    for(var k in PIECES){ var r = PIECES[k], e = css(el('pc', '', b), { left: r[0], top: r[1], width: r[2], height: r[3], backgroundPosition: -r[0] + 'px ' + -r[1] + 'px' }); o.p[k] = e }
    o.dg = [127, 170.5, 204.5, 240, 275.5, 311.5, 348, 384, 420, 456].map(function(c, i){ var w = i > 8 ? 30 : 26, bx = css(el('sz' + (i === 4 ? ' on' : i === 3 || i > 7 ? ' no' : ''), '', b), { left: c - 14, top: 300 }), e = css(el('pc', '', b), { left: c - w/2, top: 301, width: w, height: 27, backgroundPosition: -(c - w/2) + 'px -301px' }); return { e: e, b: bx, c: c, w: w } });
    SWATCH.forEach(function(s, i){ var e = css(el('sw' + (i === 7 ? ' w' : i === 3 ? ' x' : ''), '', b), { left: s[2], top: 229, background: s[1] }); o.sw.push(e) });
    o.un = css(el('un', '', b), { left: 150, top: 249, width: 16 }); return o }

  /* ================= 1. one jacket ================= */
  (function(){
    var box = $('jk'), cover = $('cover'), pan = el('pan', null, cover.firstElementChild, 'i'), hero = document.querySelector('.hero .wrap'), ASP = LAMP.asp, cv = el('jcv', null, box, 'canvas'), dpr = Math.min(2, window.devicePixelRatio || 1), S, G = {};
    var lamp = LAMP.make(cv, function(h){ if(h === null){ lamp = null; plain() } CS.go() }), pic = null; if(!lamp) plain();
    function plain(){ pic = el('jim', null, box, 'img'); pic.src = LAMP.src('black'); pic.alt = ''; cv.style.display = 'none'; if(S) size(S) }
    // the seven, left to right. The number is the order in which the color runs down the jacket
    var ROW = [['black', 'Black', 1], ['navy', 'Night Blue', 4], ['blue', 'Blue', 3], ['red', 'Red', 6], ['orange', 'Orange', 2], ['yellow', 'Yellow', 5], ['white', 'White', 7]];
    var J = ROW.map(function(r, i){ var b = el('jb', '<img alt="" width="720" height="1138">', box, 'button'); b.type = 'button'; b.setAttribute('aria-label', r[1]); var n = el('jn', r[1], box), o = { b: b, im: b.firstChild, n: n, w: i === 3 ? 1 : 0, sq: r[2], k: r[0] };
      b.addEventListener('pointerenter', function(e){ if(e.pointerType !== 'touch') focus(i) }); b.addEventListener('focus', function(){ focus(i) }); b.addEventListener('click', function(){ focus(i) }); return o });
    var foc = 3, big = 6; function focus(i){ foc = i; big = LAMP.keys.indexOf(J[i].k); if(lamp) lamp.more(); CS.go() }
    // the real buy box and the measure
    var card = el('card0', '', box), bb = buybox(card), pxr = el('pxr', '', box), px = el('px', '<i></i><span>16 pixels wide, at real size</span>', box);
    // two squares
    var TW = [['black', 'Black', '#353537'], ['navy', 'Night Blue', '#3b3b43']].map(function(t, i){ var b = el('tw', '<img alt="" width="720" height="1138">', box, 'button'); b.type = 'button'; b.setAttribute('aria-label', i ? 'The right square' : 'The left square'); b.addEventListener('click', function(){ choose(i) }); var q = el('pick', i ? 'The right' : 'The left', box, 'button'); q.type = 'button'; q.addEventListener('click', function(){ choose(i) }); return { b: b, im: b.firstChild, l: el('twl', t[1], box), q: q, c: t[2] } });
    var ask = el('ask', 'Which one is Night Blue?', box), ans = el('ans', '', box), pk = null, rv = 0;
    function choose(i){ if(pk != null || !S || S.T < 3.6) return; pk = i; ans.textContent = i ? 'You got it. Now try it at 16 pixels.' : 'That was Black. At 16 pixels, anyone would miss it.'; CS.go() }
    var got = 0; function more(){ if(got) return; got = 1; if(lamp) lamp.more(); J.forEach(function(j){ j.im.src = LAMP.src(j.k) }); TW[0].im.src = LAMP.src('black'); TW[1].im.src = LAMP.src('navy') }
    addEventListener('load', function(){ setTimeout(more, 500) });

    var tx = null, ty = 0, lx = .36, ly = .3, lm = 0, idle = 0;
    addEventListener('pointermove', function(e){ if(e.pointerType === 'touch') return; tx = e.clientX; ty = e.clientY - (S ? S.inn.getBoundingClientRect().top : 0); idle = 0; if(S && S.near && S.T > .5 && S.T < 1.2) CS.go() }, { passive: true });

    function size(s){ S = s; var W = s.W, H = s.H, m = s.mob, cw = Math.min(1120, W - (W <= 760 ? 40 : 64)), ch = cw*1050/1600, hh = hero.parentNode.offsetHeight, cy = Math.max(m ? 16 : 24, Math.min((H - ch)/2, hh + (m ? 30 : 50)));
      cover.style.width = cw + 'px'; s.el.style.marginTop = ((m ? 36 : 56) - cy) + 'px'; s.o.late = m ? Math.max(8, cy - 60) : 8;
      G.cw = cw; G.ch = ch; G.cx = (W - cw)/2; G.cy = cy; G.k0 = cw/1600; G.a = { x: G.cx + (525.3 + 438*.1082)*G.k0, y: cy + (290.7 + 657*.0382)*G.k0, h: 657*.8316*G.k0 };
      var h = Math.min(H - s.top - (m ? 70 : 40), (W - 40)*ASP, 760); G.b = { h: h, x: (W - h/ASP)/2, y: s.top + (m ? 24 : 14) + Math.max(0, H - s.top - (m ? 70 : 40) - h)/2 };
      G.pw = Math.round(h/ASP*dpr); G.ph = Math.round(h*dpr); cv.style.width = (h/ASP).toFixed(1) + 'px'; cv.style.height = h.toFixed(1) + 'px'; if(pic) css(pic, { width: h/ASP, height: h });
      // the line-up
      if(m){ G.sm = (W - 28)/7*ASP*.94; G.big = { h: Math.min(H - s.top - G.sm - 120, 420) }; G.big.x = (W - G.big.h/ASP)/2; G.big.y = s.top + 18 + Math.max(0, H - s.top - G.big.h - G.sm - 90)*.4; G.by = G.big.y + G.big.h + G.sm + 46 }
      else { var hs = h*.46, hb = h*.9, tot = (6*hs + hb)/ASP*1.03, q = Math.min(1, (W - 72)/tot); G.hs = hs*q; G.hb = hb*q; G.by = s.top + 14 + (H - s.top - 14)*.5 + G.hb*.44 }
      J.forEach(function(j){ css(j.b, { width: 360, height: 360*ASP }) });
      // the real buy box, at its real size
      var kb = m ? 1 : Math.min(1, (H - s.top - 74)/480, (W - 80)/720), cwid = m ? Math.min(350, W - 28) : 720, chei = m ? 262 : 480; G.kb = kb; G.card = { x: (W - cwid*kb)/2, y: s.top + (m ? 30 : 30) + Math.max(0, H - s.top - 60 - chei*kb)*.4, w: cwid, h: chei, ox: m ? 104 : 0, oy: m ? 166 : -28 };
      css(card, { width: cwid, height: chei }); bb.e.style.transform = 'translate(' + -G.card.ox + 'px,' + -G.card.oy + 'px)';
      // the two squares
      var th = Math.min(H - s.top - (m ? 190 : 128), m ? 250 : 430), tw = th*.665, gp = m ? 14 : 26; if(m && tw*2 + gp > W - 32){ tw = (W - 32 - gp)/2; th = tw/.665 } G.t = { w: tw, h: th, gp: gp, y: s.top + (m ? 30 : 34) + Math.max(0, H - s.top - (m ? 190 : 128) - th)*.4 }; G.q = m ? 66 : 88; G.qy = s.top + (H - s.top)*(m ? .36 : .42);
      TW.forEach(function(t){ var ih = th*.84; css(t.im, { width: ih/ASP, height: ih, left: (tw - ih/ASP)/2, top: th*.07 }) }) }

    // where each jacket stands: the one in focus is taller and takes more room
    function line(W){ var ws = J.map(function(j){ return L(G.hs, G.hb, j.w)/ASP*1.03 }), t = ws.reduce(function(a, b){ return a + b }, 0), x = (W - t)/2; return J.map(function(j, i){ var c = x + ws[i]/2, h = L(G.hs, G.hb, j.w); x += ws[i]; return { cx: c, h: h, y: G.by - h - (1 - j.w)*(G.hb - G.hs)*.07 } }) }

    function draw(T, s){ var W = s.W, H = s.H, m = s.mob, t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), t3 = cl(T - 3), t4 = cl(T - 4);
      if(T > .02) more();
      hero.style.opacity = 1 - seg(t0, 0, .16);
      // the cover closes in on its black middle
      var g = io(seg(t0, 0, .56)), a = G.a, b = G.b, kz = L(1, b.h/a.h, g), jx = L(a.x, b.x, g), jy = L(a.y, b.y, g);
      cover.style.transform = 'translate3d(' + (jx - (a.x - G.cx)*kz).toFixed(2) + 'px,' + (jy - (a.y - G.cy)*kz).toFixed(2) + 'px,0) scale(' + kz.toFixed(4) + ')'; fade(cover, 1 - io(seg(t0, .06, .40))); pan.style.opacity = seg(t0, .03, .12).toFixed(3);
      // the jacket, lit by one lamp
      var jo = seg(t0, .03, .10)*(T > 1.72 && !m ? 0 : 1)*(1 - seg(t2, 0, .3)), run = io(seg(t1, .04, .60)), dim = io(seg(t0, .40, .72))*(1 - io(seg(t1, 0, .16)));
      if(jo > 0){ var u = seg(t0, .46, 1), ax = L(.08, .72, io(cl(u*1.6))) - .36*io(seg(u, .58, 1)), ay = .16 + .5*Math.sin(Math.PI*cl(u*1.1))*(1 - u*.2) + .1*u, X = L(ax, lx, lm), Y = L(ay, ly, lm);
        if(T > 1){ X = L(X, .5, run); Y = L(Y, 1.05*seg(t1, .04, .6), io(seg(t1, 0, .12))) }
        var c = run*6, hh = b.h, xx = jx, yy = jy, kk = kz*a.h/b.h; if(m && T > 1){ var z = io(seg(t1, .62, .9)); kk = L(1, G.big.h/b.h, z); xx = L(b.x, G.big.x, z); yy = L(b.y, G.big.y, z); if(T >= 1.98) c = cnow }
        var st = { w: G.pw, h: G.ph, c: c, amb: L(1, .40, dim), lit: 3*dim + (T > 1 ? .5*Math.sin(Math.PI*seg(t1, .04, .6)) : 0), gl: T > 1 ? 1 : 0, x: X, y: Y, z: .3 };
        if(lamp){ lamp.draw(st); put(cv, xx, yy, kk, jo) } else { put(pic, xx, yy, kk, jo) } }
      else { fade(cv, 0); if(pic) fade(pic, 0) }
      // all seven step out
      var on = T > 1.55 && T < 3, out = io(seg(t1, .66, 1)), sh = io(seg(t2, .10, .78)), P = m ? null : line(W), ks = G.kb*16;
      J.forEach(function(j, i){ var o = on ? 1 : 0, cx, y, h, no = 0; if(on){
          if(m){ var u2 = oc(seg(t1, .64 + i*.03, .86 + i*.03)); h = G.sm; cx = 14 + (W - 28)/7*(i + .5); y = G.by - h + (1 - u2)*40; o = u2 }
          else { var p = P[i], c0 = W/2, d = Math.abs(i - 3), e = io(seg(t1, .66 + (3 - d)*.02, .94 + (3 - d)*.02)); if(i === 3){ h = L(b.h, p.h, e); cx = L(c0, p.cx, e); y = L(b.y, p.y, e) } else { h = L(b.h*.62, p.h, e); cx = L(c0, p.cx, e); y = L(b.y + b.h*.3, p.y, e); o = seg(e, 0, .25) } no = seg(t1, .9, 1)*(1 - seg(t2, 0, .1)) } 
          if(t2 > 0){ var q = io(seg(t2, .06 + i*.035, .62 + i*.045)), sx = G.card.x + (SWATCH[j.sq][2] + 8 - G.card.ox)*G.kb, sy = G.card.y + (237 - G.card.oy)*G.kb, h1 = ks*1.25; cx = L(cx, sx, q); y = L(y, sy - h1/2, q) - Math.sin(Math.PI*q)*(m ? 10 : 34); h = L(h, h1, Math.pow(q, .8)); o *= 1 - seg(q, .93, 1); fade(bb.sw[j.sq], seg(q, .9, .97)) } }
        fade(j.b, o); if(o > 0){ j.b.style.transform = 'translate3d(' + (cx - h/ASP/2).toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + (h/(360*ASP)).toFixed(5) + ')'; j.b.style.zIndex = 4 + (i === foc ? 2 : 0) } j.b.style.pointerEvents = on && T > 1.9 && T < 2.05 ? 'auto' : 'none';
        put(j.n, cx || 0, m ? G.by + 10 : G.by + 16, 1, m ? 0 : no); cls(j.n, 'on', i === foc) });
      if(T >= 3) J.forEach(function(j){ fade(bb.sw[j.sq], 1) }); if(T < 2) J.forEach(function(j){ fade(bb.sw[j.sq], 0) });
      if(m) J.forEach(function(j, i){ if(i === foc) put(j.n, W/2, G.by - G.sm - 32, 1, seg(t1, .9, 1)*(1 - seg(t2, 0, .1))) })
      // the page it all has to fit on
      var co = seg(t2, .04, .30)*(1 - seg(t3, .02, .24)), cr = G.card; fade(card, co); if(co > 0) card.style.transform = 'translate3d(' + cr.x.toFixed(1) + 'px,' + (cr.y + (1 - oc(seg(t2, .04, .5)))*60).toFixed(1) + 'px,0) scale(' + G.kb + ')';
      var po = seg(t2, .84, .96)*(1 - seg(t3, 0, .1)), x0 = cr.x + (118 - cr.ox)*G.kb, y0 = cr.y + (229 - cr.oy)*G.kb; fade(pxr, po); fade(px, po); css(pxr, { left: x0 - 8, top: y0 - 8, width: 240*G.kb + 16, height: 16*G.kb + 18 }); px.firstChild.style.transform = 'scaleX(' + io(seg(t2, .86, 1)).toFixed(3) + ')';
      if(m) put(px, x0 - 8, cr.y - 30, 1, po); else put(px, x0 + 240*G.kb + 18, y0 + 8*G.kb - 7, 1, po); px.firstChild.style.display = m ? 'none' : '';
      // two of the squares, up close
      var qo = seg(t3, .03, .10), up = io(seg(t3, .05, .62)), r = Math.max(io(seg(t4, .04, .82)), io(rv)), q0 = G.q, t = G.t;
      TW.forEach(function(w, i){ var s0 = 16*G.kb, sx = cr.x + (SWATCH[i ? 4 : 1][2] - cr.ox)*G.kb, sy = cr.y + (229 - cr.oy)*G.kb, dx = (m ? 70 : 92), ex = W/2 + (i ? dx : -dx) - q0/2, ey = G.qy - q0/2, fx = W/2 + (i ? t.gp/2 : -t.gp/2 - t.w), fy = t.y;
        var x = L(L(sx, ex, up), fx, r), y = L(L(sy, ey, up) - Math.sin(Math.PI*up)*24, fy, r), ww = L(L(s0, q0, up), t.w, r), h2 = L(L(s0, q0, up), t.h, r); css(w.b, { width: ww.toFixed(2) + 'px', height: h2.toFixed(2) + 'px', borderRadius: (18*seg(r, 0, .6)).toFixed(1) + 'px', background: CS.mix(w.c, '#000000', r) }); put(w.b, x, y, 1, qo); var ik = L(.72, 1, r); w.im.style.opacity = seg(r, .28, .8).toFixed(3); w.im.style.transform = 'translate(' + ((ww - t.w)/2).toFixed(1) + 'px,' + ((h2 - t.h)/2).toFixed(1) + 'px) scale(' + ik.toFixed(3) + ')'; w.im.style.transformOrigin = '50% 50%';
        put(w.l, fx + t.w/2, fy + t.h + 16, 1, seg(r, .7, 1)); var bo = oc(seg(t3, .66 + i*.05, .88 + i*.05))*(1 - seg(r, 0, .2)); put(w.q, W/2 + (i ? dx : -dx), G.qy + q0/2 + 26 + (1 - bo)*10, 1, bo); w.b.style.pointerEvents = T > 3.8 && r < .1 ? 'auto' : 'none' });
      var ao = oc(seg(t3, .5, .74))*(1 - seg(r, 0, .2)); put(ask, W/2, G.qy - q0/2 - (m ? 58 : 66) + (1 - ao)*10, 1, ao); put(ans, W/2, t.y + t.h + (m ? 44 : 46), 1, pk != null ? seg(r, .8, 1) : 0); if(T < 3.4 && pk != null){ pk = null; rv = 0 } }

    var cnow = 6;
    CS.scene('jacket', { n: 5, late: 8, dur: [2600, 4600, 2300, 1500, 1500], len: [1.25, 1.9, 1.25, 1.05, 1.1], size: size, draw: draw,
      bg: function(T){ return T <= 2 ? CS.mixA([255, 255, 255], [0, 0, 0], io(seg(T, .04, .36))) : CS.mixA([0, 0, 0], [245, 245, 247], io(seg(T, 2.02, 2.4))) },
      live: function(s, ts, dt){ var mv = false, f = Math.min(1, dt/170);
        if(s.T > .98 && s.T < 1.02 && !CS.RMS){ idle += dt; var gx = .36 + .30*Math.sin(ts/1900), gy = .36 + .20*Math.sin(ts/2700 + 1); if(tx != null && idle < 4000){ gx = (tx - G.b.x)/(G.b.h/ASP); gy = (ty - G.b.y)/G.b.h; gx = Math.max(-.35, Math.min(1.35, gx)); gy = Math.max(-.1, Math.min(1.1, gy)) } if(lm < 1){ if(lm === 0){ lx = .36; ly = .3 } lm = Math.min(1, lm + dt/900) } lx += (gx - lx)*f; ly += (gy - ly)*f; mv = true }
        if(s.T > 1.95 && s.T < 2.05){ J.forEach(function(j, i){ var g = i === foc ? 1 : 0, d = g - j.w; if(Math.abs(d) > .002){ j.w += d*Math.min(1, dt/130); mv = true } else j.w = g }); if(s.mob){ var d = big - cnow; if(Math.abs(d) > .01){ cnow += (d > 0 ? 1 : -1)*Math.min(Math.abs(d), dt/170*Math.max(1, Math.abs(d)*.5)); mv = true } else cnow = big } }
        if(pk != null && rv < 1){ rv = Math.min(1, rv + dt/1200); mv = true }
        return mv } });
  })();

  /* ---- how far the answers are from the button. The same drawing opens the audit and closes the story ---- */
  var ROWS = [['Will it fit me?', 1.44, '“Size and fit”, a closed tab', 'Right under the sizes'], ['What exactly am I getting?', 4.83, 'The last photo', 'One row, in the first screen'], ['When will it arrive?', 1.54, '“Shipping and returns”, a closed tab', 'Right above the button']];
  function dist(F, note){
    var ax = el('dax', '', F), tick = ['The button', '1 screen', '2', '3', '4', '5'].map(function(t, i){ return { l: el('dtk' + (i ? '' : ' z'), t, ax), v: el('dvl' + (i ? '' : ' z'), '', ax) } }), foot = el('dft', note, F), G = {};
    var R = ROWS.map(function(r){ return { q: el('dq', r[0], F), t: el('dtr', '', F), l: el('dln', '', F), p: el('dpt', '', F), a: el('dla', r[2], F), b: el('dlb', r[3], F), d: r[1] } });
    var im = el('dim0', '<img data-src="' + M + 'p-back.webp" alt="" width="900" height="1350">', F);
    return { G: G, qw: [],
      size: function(s){ var m = s.mob; G.m = m; G.x = m ? 8 : 330; G.u = m ? 61 : 138; G.y = m ? [96, 236, 376] : [112, 246, 380]; var y0 = m ? 22 : 34, y1 = m ? 440 : 444;
        tick.forEach(function(t, i){ var x = G.x + i*G.u; css(t.l, { left: x - 50, top: m ? 0 : 2 }); t.l.textContent = m && i === 1 ? '' : m && i === 5 ? '5 screens' : ['The button', '1 screen', '2', '3', '4', '5'][i]; if(m && i === 5) css(t.l, { left: x - 62 }); if(m && i === 0) css(t.l, { left: x - 8 }); t.l.style.textAlign = m && !i ? 'left' : ''; css(t.v, { left: x, top: y0, height: y1 - y0 }) });
        R.forEach(function(r, i){ css(r.q, { left: m ? G.x + 12 : 0, top: G.y[i] - (m ? 62 : 38), width: m ? 320 : 290 }); css(r.l, { left: G.x, top: G.y[i] - 1.5, width: r.d*G.u }); css(r.t, { left: G.x + 10, top: G.y[i] - 1, width: r.d*G.u - 16 }) }); css(foot, { top: m ? 462 : 470 }); css(im, { width: m ? 34 : 64, height: m ? 51 : 96 }); this.qw = R.map(function(r){ r.q.style.width = 'auto'; return r.q.offsetWidth }) },
      // ax: the axis, g: how far each line has grown, k: how far it has come back
      draw: function(o){ var m = G.m; fade(ax, o.ax); fade(foot, o.ft); tick.forEach(function(t, i){ t.v.style.transform = 'scaleY(' + io(seg(o.ax, i*.08, .6 + i*.08)).toFixed(3) + ')' });
        R.forEach(function(r, i){ var g = o.g[i], k = o.k ? o.k[i] : 0, e = g*(1 - k), x = G.x + r.d*G.u*e, on = g > 0 ? 1 : 0; put(r.q, (1 - oc(o.q[i]))*-14, 0, 1, o.q[i]); r.l.style.transform = 'scaleX(' + Math.max(.0001, e).toFixed(4) + ')'; fade(r.l, on); put(r.p, x, G.y[i], 1, on*(o.q[i] > 0 ? 1 : 0)); fade(r.t, k > 0 ? seg(k, 0, .2)*.9 : 0);
          var la = seg(g, .86, 1)*(1 - seg(k, 0, .16)), end = i === 1; if(m) put(r.a, end ? G.x + r.d*G.u - 118 : G.x + 12, G.y[i] + 14, 1, la); else put(r.a, end ? G.x + r.d*G.u - 128 : G.x + r.d*G.u + 20, end ? G.y[i] + 18 : G.y[i] - 11, 1, la); var lb = seg(k, .84, 1); put(r.b, G.x + 20, G.y[i] + (m ? 14 : 16) + (1 - lb)*8, 1, lb) });
        put(im, G.x + ROWS[1][1]*G.u + (m ? -14 : 20), G.y[1] + (m ? 14 : -48), 1, seg(o.g[1], .9, 1)*(1 - seg(o.k ? o.k[1] : 0, 0, .14))) } } }

  /* ================= 2. how it started ================= */
  (function(){
    var F = $('stF'), clip = el('stc', '', F), N = 7, SL = []; for(var i = 0; i < N; i++) SL.push({ e: el('slc', '<img data-src="' + A + 'o' + (i + 1) + '.webp" width="1440" height="' + (i === 6 ? 654 : 803) + '" alt="">', clip), c: i < 6 ? el('cap', 'Screen ' + (i + 1), F) : null });
    var big = el('big run', '<b>1</b><span>screens to the last photo</span>', F), num = big.firstChild, cv = -1;
    // number, x and y on the page at 1440 wide, what, why
    var ISS = [[918, 171, 'No sense of place', 'A small back link above the name. The full trail only shows up at the very bottom of the page.'], [945, 225, 'Nothing leads the eye', 'Name, price and description share one thin weight, and every label is in the same small caps.'], [974, 387, 'Colors hard to tell apart', '16-pixel squares. Black and Night Blue look the same, and sold out is a hairline.'], [1012, 463, 'Sizes with no context', '00 to 8, in Moncler’s own system. No conversion beside them and no sign of stock.'], [1293, 508, 'Nowhere to save it', 'No wishlist near the button, so an undecided shopper has nowhere to park the jacket.'], [900, 547, 'Help is hard to find', 'Two small text links. No chat, and no stock for each boutique.'], [1064, 855, 'An empty first screen', 'The buy box ends early and white space fills the rest, while the details hide further down.'], [371, 1305, 'Small, thin type', 'Most of the copy is about 13 pixels, in a light weight.'], [607, 1406, 'A zigzag reading order', 'Text on the left and photo on the right, then the other way around. The eye keeps bouncing.'], [188, 1659, 'Fit, far from the sizes', '“Size and fit” is a closed tab, 1.4 screens below the button.'], [225, 1743, 'Delivery, far from the button', '“Shipping and returns” is a closed tab, 1.5 screens down.'], [1080, 2925, 'A gallery that never ends', 'Photos are stacked down the page. The last one is five and a half screens down.']];
    var list = el('iss', '', F), cur = -1, hint = el('dft', TOUCH ? 'Tap a number to read it' : 'Point at a number to read it', F), one = el('is1', '<b></b><div><h3></h3><p></p></div>', F);
    var P = ISS.map(function(d, i){ var p = el('pin0', '' + (i + 1), F, 'button'); p.type = 'button'; p.setAttribute('aria-label', 'Issue ' + (i + 1) + ': ' + d[2]); var li = el('li', '<b>' + (i + 1) + '</b><div><h3>' + d[2] + '</h3><p>' + d[3] + '</p></div>', list);
      [p, li].forEach(function(x){ x.addEventListener('pointerenter', function(e){ if(e.pointerType !== 'touch') pick(i) }); x.addEventListener('pointerleave', function(e){ if(e.pointerType !== 'touch') pick(-1) }); x.addEventListener('click', function(){ pick(TOUCH && cur === i && !G.m ? -1 : i) }) }); p.addEventListener('focus', function(){ pick(i) }); p.addEventListener('blur', function(){ pick(-1) }); return { p: p, li: li, x: d[0], y: d[1] } });
    function pick(i){ if(i === cur || (G.m && i < 0)) return; cur = i; P.forEach(function(q, j){ cls(q.p, 'on', j === i); cls(q.li, 'on', j === i) }); cls(list, 'has', i >= 0); if(G.m) say(i) }
    function say(i){ if(one._i === i) return; one._i = i; one.children[0].textContent = i + 1; one.querySelector('h3').textContent = ISS[i][2]; one.querySelector('p').textContent = ISS[i][3] }
    var NUDGE = [[-12, -9], [17, 1], [-7, -5], [15, 7], [6, 0], [-6, 9], [0, 0], [0, 0], [0, 0], [-6, 2], [23, 9], [0, 0]];
    var KEEP = { 3: [0, 0], 9: [0, 1], 2: [1, 0], 6: [1, 1], 11: [1, 2], 5: [2, 0], 10: [2, 1] };   // which doubt each issue belongs to
    var D = dist(F, 'How far a shopper had to scroll from the button to the answer, on a 1440 by 800 laptop'), G = {};
    function size(s){ var m = s.mob; G.m = m; D.size(s); G.win = m ? [25, 0, 300, 420] : [240, 6, 640, 470]; G.k0 = G.win[2]/1440;
      G.g1 = m ? { x: [0, 182], y: [0, 124, 248], w: 168, c: 2 } : { x: [20, 390, 760], y: [18, 254], w: 340, c: 3 }; G.g2 = m ? { x: [0, 182], y: [0, 112, 224], w: 168, c: 2 } : { b: [[0, 20, 466], [486, 20, 226], [486, 156.5, 226], [0, 293, 226], [243, 293, 226], [486, 293, 226]] };
      css(list, { left: 772, top: 14, width: 348 }); list.style.display = m ? 'none' : ''; one.style.display = m ? '' : 'none'; css(one, { left: 0, top: 356, width: 350 }); css(hint, { top: m ? 498 : 474, left: m ? 0 : 772, width: m ? 350 : 348 }); hint.style.textAlign = m ? 'center' : 'left';
      big.style.display = m ? 'none' : ''; SL.forEach(function(c){ if(c.c){ c.c.style.fontSize = m ? '12px' : '14px' } }) }
    function cell(g, i){ if(g.b) return [g.b[i][0], g.b[i][1], g.b[i][2]/1440]; var c = i % g.c, r = Math.floor(i/g.c); return [g.x[c], g.y[r], g.w/1440] }
    function draw(T, s){ var m = G.m, t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), W = G.win, k0 = G.k0, inn = oc(seg(t0, .02, .16)), run = io(seg(t0, .14, .60)), end = 4374*k0 - W[3], off = run*end, op = io(seg(t0, .62, .82)), gone = io(seg(t2, 0, .26));
      // the page runs past in one window, then falls apart into the screens it takes to see it
      clip.style.clipPath = t0 < .97 ? 'inset(' + L(W[1], -8, op).toFixed(1) + 'px ' + L(s.w - W[0] - W[2], -40, op).toFixed(1) + 'px ' + L(s.h - W[1] - W[3], -40, op).toFixed(1) + 'px ' + L(W[0], -40, op).toFixed(1) + 'px round ' + L(18, 0, op).toFixed(1) + 'px)' : 'none'; fade(clip, inn*(1 - gone));
      var sh = io(seg(t1, 0, .3)), dimm = 1 - .5*seg(t1, .12, .4); SL.forEach(function(c, i){ var y0 = W[1] + i*800*k0 - off + (1 - inn)*30, vis = y0 < W[1] + W[3] && y0 + 800*k0 > W[1]; if(i === 6){ put(c.e, W[0], y0, k0, op > 0 ? 0 : 1); return }
        var u = io(seg(t0, .62 + i*.02, .90 + i*.018)), a = cell(G.g1, i), b = cell(G.g2, i), hid = op > 0 && !vis, x = L(L(hid ? W[0] + W[2]*.2 : W[0], a[0], u), b[0], sh), y = L(L(hid ? W[1] + W[3]*.3 : y0, a[1], u), b[1], sh), k = L(L(hid ? k0*.6 : k0, a[2], u), b[2], sh), o = hid ? seg(u, .04, .4) : 1; c.e.style.zIndex = hid ? 0 : 1; put(c.e, x, y, k, o*dimm); c.e.style.borderRadius = (10*seg(u, .3, 1)/k).toFixed(1) + 'px'; cls(c.e, 'cut', u > .5);
        put(c.c, x, y + 800*k + (m ? 5 : 11), 1, seg(t0, .9, 1)*(1 - seg(t1, 0, .16))); c.c.style.textAlign = 'left' });
      var v = Math.min(5.5, 1 + run*4.5), vt = v >= 5.45 ? '5.5' : '' + Math.floor(v + .02); if(cv !== vt){ cv = vt; num.textContent = vt } put(big, W[0] + W[2] + 44, W[1] + 120, 1, seg(t0, .08, .2)*(1 - op));
      // twelve pins, one after the other
      var g2 = G.g2, last = -1; P.forEach(function(q, i){  var b0 = .26 + i*.05, u = seg(t1, b0, b0 + .13), si = Math.floor(q.y/800), c = cell(g2, si), x = c[0] + q.x*c[2], y = c[1] + (q.y - si*800)*c[2], sc = m ? .62 : .84, nd = NUDGE[i], o = u > 0 ? 1 : 0, z = Math.max(.001, bk(u))*sc, drop = (1 - oc(u))*-26; x += nd[0]*(m ? .5 : 1); y += nd[1]*(m ? .5 : 1); if(u > .3) last = i;
        if(t2 > 0){ var kp = KEEP[i], w = io(seg(t2, .06 + (kp ? kp[0]*.05 + kp[1]*.03 : 0), .44 + (kp ? kp[0]*.05 + kp[1]*.03 : 0))); if(kp){ var ty = D.G.y[kp[0]] + (m ? -49 : 26); x = L(x, m ? D.G.x + 12 + (D.qw[kp[0]] || 150) + 22 + kp[1]*23 : 13 + kp[1]*30, w); y = L(y, ty, w) - Math.sin(Math.PI*w)*30; z = L(sc, m ? .7 : .84, w) } else o = 1 - seg(t2, 0, .16) }
        put(q.p, x, y + drop, z, o); q.p.style.pointerEvents = T > 1.9 && T < 2.1 ? 'auto' : 'none'; cls(q.p, 'cl', T > 2.3);
        var lo = oc(seg(t1, b0 + .02, b0 + .16)); q.li.style.opacity = lo.toFixed(3); q.li.style.transform = 'translateX(' + ((1 - lo)*18).toFixed(1) + 'px)' });
      fade(list, t1 > 0 ? 1 - seg(t2, 0, .14) : 0); list.style.pointerEvents = T > 1.9 && T < 2.1 ? 'auto' : 'none'; if(m && last >= 0 && (T < 2 || cur < 0) && T <= 2.02){ cur = last; say(last); P.forEach(function(q, j){ cls(q.p, 'on', j === last) }) } fade(one, seg(t1, .26, .36)*(1 - seg(t2, 0, .14))); if(T > 2.02 && cur >= 0){ P.forEach(function(q){ cls(q.p, 'on', false); cls(q.li, 'on', false) }); cur = -1; cls(list, 'has', false) }
      fade(hint, seg(t1, .92, 1)*(1 - seg(t2, 0, .1)));
      // the distances
      var g = function(i){ return io(seg(t2, .40 + i*.13, .66 + i*.13)) }, q = function(i){ return oc(seg(t2, .14 + i*.07, .36 + i*.07)) }; D.draw({ ax: seg(t2, .16, .46), ft: seg(t2, .9, 1), g: [g(0), g(1), g(2)], q: [q(0), q(1), q(2)] }) }
    CS.scene('start', { n: 3, dur: [3200, 2600, 2800], len: [1.35, 1.5, 1.5], w: 1120, h: 500, mw: 350, mh: 522, size: size, draw: draw });
  })();

  /* ================= 3. how it went ================= */
  (function(){
    var F = $('wtF'), win = el('card0 wn', '', F), cam = el('cam', '', win), bb = buybox(cam), tabs = el('tbs', '<img data-src="' + A + 'tabs.webp" width="720" height="580" alt="">', cam), ring = el('pxr', '', cam), stock = el('stk', 'Only 2 left in stock', bb.e);
    var FIX = [['Margins', 'Even on both sides'], ['Colors', 'From 16 to 28 pixels'], ['Sizes', 'In boxes, with the stock'], ['The button', 'From 36 to 54 pixels']].map(function(f){ return el('fx', '<i><svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.6" pathLength="1" stroke-dasharray="1"/></svg></i><h3>' + f[0] + '</h3><p>' + f[1] + '</p>', F) });
    var RT = [0, 1].map(function(){ return el('pxr', '', cam) }), LN = [0, 1].map(function(){ return el('lnk', '', F) });
    var Q = ROWS.map(function(r){ return el('qq', r[0], F) }), G = {};
    // the first version, step by step: m margins, c colors, s sizes, b button
    function pose(m, c, s, b){ var x = 17*m, g = 12*c, h = 23*s, links = L(376, 346, m) + g + h + 18*b, top = L(24, (450 - links - 20)/2 + 10, m), P = bb.p, y = function(o, v){ return top + L(o, v, m) };
      function at(e, dx, dy){ e.style.transform = 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px)' }
      at(P.crumb, x, y(0, 0) - 22); at(P.title, x, y(53, 54) - 75); at(P.price, x - 4*m, y(53, 54) - 75); at(P.desc, x, y(113, 74) - 135); P.desc.style.opacity = (1 - seg(m, 0, .45)).toFixed(3);
      [y(17, 17), y(165, 90), y(240, 194) + g].forEach(function(v, i){ at(bb.ln[i], x, v - [38, 187, 262][i]) }); at(P.colour, x, y(185, 124) - 207); var st = y(207, 147);
      bb.sw.forEach(function(e, i){ var cx = L(SWATCH[i][2] + 8 + x, 134 + 14 + 39*i, c), z = L(16, 28, c); e.style.transform = 'translate(' + (cx - SWATCH[i][2] - 8).toFixed(2) + 'px,' + (st + z/2 - 237).toFixed(2) + 'px) scale(' + (z/16).toFixed(3) + ')' });
      var ux = L(158 + x, 134 + 14 + 39, c), uw = L(16, 28, c); bb.un.style.transform = 'translate(' + (ux - 158).toFixed(2) + 'px,' + (st + uw + 4 - 249).toFixed(2) + 'px) scaleX(' + (uw/16).toFixed(3) + ')';
      at(P.size, x, y(260, 228) + g - 282); at(P.find, x - 4*m, y(260, 228) + g - 282); at(stock, 0, y(260, 228) + g - 8); stock.style.opacity = seg(s, .5, 1);
      var dy = y(292, 262) + g + 9*s; bb.dg.forEach(function(d, i){ var cx = L(d.c + x, 134 + 14 + 39*i, s); at(d.e, cx - d.c, dy - 314.5); d.e.style.opacity = i === 3 || i > 7 ? L(1, .35, s) : 1; at(d.b, cx - d.c, dy - 314); d.b.style.opacity = seg(s, .3 + i*.03, .7 + i*.03) });
      var by = y(319, 289) + g + h, bh = L(36, 54, b); css(bb.btn, { left: 117 + x, width: L(456, 452, m), top: by, height: bh }); at(P.label, x, by + bh/2 - 359); at(P.reserve, x, top + links - 398); at(P.contact, x - 4*m, top + links - 398);
      return { all: [L(103, 118, m), top - 16, L(484, 484, m), links + 32], sw: [L(110 + x, 126, c), st - 8, L(256, 317, c), L(16, 28, c) + 16], dg: [L(110 + x, 126, s), dy - L(18, 22, s), L(372, 395, s), L(36, 44, s)], bt: [110 + x, by - 7, 470, bh + 14] } }
    function size(s){ var m = s.mob; snap(s, m ? 350 : 720); G.m = m; G.k = m ? 350/520 : 1; G.w = m ? 350 : 720; G.h = 450*G.k; css(win, { width: G.w, height: G.h, top: m ? 0 : 14 }); G.cx = m ? -100 : 0;
      FIX.forEach(function(f, i){ css(f, m ? { left: (i % 2)*180, top: G.h + 26 + Math.floor(i/2)*72, width: 170 } : { left: 782, top: 40 + i*102, width: 330 }) });
      G.t = [228, 312].map(function(y){ return [139, y + 3, 472, 36] }); G.qs = m ? 36 : 74; G.qy = m ? [120, 210, 300] : [104, 214, 324]; }
    var fnt = 0;
    function draw(T, s){ var m = G.m, t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), st = [.10, .32, .54, .75], u = st.map(function(a){ return io(seg(t0, a, a + .17)) }), R = pose(u[0], u[1], u[2], u[3]);
      var inn = oc(seg(t0, 0, .1)), out = io(seg(t2, 0, .22)); put(win, 0, (1 - inn)*30, 1, inn*(1 - out)); win.style.transformOrigin = '50% 50%'; if(out > 0) win.style.transform += ' scale(' + (1 - .04*out).toFixed(3) + ')';
      // one ring points at what is changing
      var B = [R.all, R.sw, R.dg, R.bt], i = 0, mv = 0; for(var k = 1; k < 4; k++) if(t0 > st[k] - .07){ i = k; mv = io(seg(t0, st[k] - .07, st[k] + .01)) } var a = B[Math.max(0, i - 1)], b = B[i], q = i ? mv : 1, z = [0, 1, 2, 3].map(function(j){ return L(a[j], b[j], q) }); css(ring, { left: z[0], top: z[1], width: z[2], height: z[3] }); fade(ring, seg(t0, .04, .1)*(1 - seg(t0, .93, 1)));
      FIX.forEach(function(f, j){ var o = oc(seg(t0, .04 + j*.03, .16 + j*.03)), on = seg(t0, st[j] + .08, st[j] + .17); put(f, 0, (1 - o)*14 - 20*io(seg(t1, 0, .2)), 1, o*(.36 + .64*seg(t0, st[j] - .02, st[j] + .08))*(1 - seg(t1, 0, .16))); f.querySelector('path').setAttribute('stroke-dashoffset', (1 - on).toFixed(3)); cls(f, 'ok', on > .1) });
      // the camera drops to the tabs
      var p = io(seg(t1, .04, .56)), fy = 660; cam.style.transform = 'scale(' + G.k.toFixed(4) + ') translate(' + (G.cx + (m ? -30*p : 0)).toFixed(1) + 'px,' + (-p*fy).toFixed(1) + 'px)';
      RT.forEach(function(e, j){ var g = G.t[j], o = io(seg(t1, .58 + j*.12, .74 + j*.12)); css(e, { left: g[0], top: g[1] + fy, width: g[2], height: g[3] }); fade(e, o); e.style.transform = 'scale(' + (1.03 - .03*o).toFixed(3) + ')';
        var y = (g[1] + 18)*G.k + (m ? 0 : 14); css(LN[j], { left: 612, top: y, width: 168 }); fade(LN[j], m ? 0 : (1 - out)*(o > 0 ? 1 : 0)); LN[j].style.transform = 'scaleX(' + io(seg(t1, .66 + j*.12, .82 + j*.12)).toFixed(3) + ')' });
      // two questions come out of the closed tabs, and the third one joins them
      var big = G.qs, ink = CS.mix('#1d1d1f', '#f5f5f7', io(seg(t2, .02, .3))); Q.forEach(function(e, j){ var j2 = j === 0 ? 0 : j === 2 ? 1 : -1, f = io(seg(t2, .06, .46)), sm = (m ? 23 : 30)/big, y1 = G.qy[j], x1 = s.w/2, w = e._w || (e._w = e.offsetWidth), x0, y0, o0;
        if(j2 < 0){ x0 = x1; y0 = y1 + 20; o0 = 0 } else { x0 = m ? 175 : 796 + w*sm/2; y0 = m ? G.h + 48 + j2*46 : (G.t[j2][1] + 18) + 15; o0 = oc(seg(t1, .76 + j2*.12, .9 + j2*.12)) }
        var o1 = j2 < 0 ? seg(t2, .3, .5) : 1, kk = L(j2 < 0 ? 1 : sm, 1, f), lit = [.34, .52, .7][j], li = seg(t2, lit, lit + .14); put(e, L(x0, x1, f) - w*kk/2, L(y0, y1, f) - big*kk*.5, kk, Math.max(o0, T > 2 ? o1 : 0)*(T > 2.2 ? L(.34, 1, Math.max(li, 1 - seg(t2, .2, .34))) : 1)); e.style.color = ink }) }
    CS.scene('went', { n: 3, dur: [4400, 2600, 2300], len: [1.9, 1.25, 1.2], w: 1120, h: 478, mw: 350, mh: 500, size: size, draw: draw, bg: function(T){ return CS.mixA([255, 255, 255], [0, 0, 0], io(seg(T, 2.02, 2.36))) } });
  })();

  /* ---- the new page, at its real size. Every window on this page draws it in real pixels and then scales it as one piece, so the bar is always as small as it is on the site.
     The numbers are the ones of the working page further down (moncler-page.html) ---- */
  function wd(n){ var d = new Date(), k = 0; while(k < n){ d.setDate(d.getDate() + 1); if(d.getDay() % 6) k++ } return d }
  var DAY = wd(3).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), CHEV = '<svg viewBox="0 0 12 12" fill="none" stroke="#111" stroke-width="1.1"><path d="M2 8l4-4 4 4"/></svg>', SAVE = '<svg viewBox="0 0 20 20" fill="none" stroke="#111" stroke-width="1.1"><path d="M5 3h10v14l-5-4-5 4z"/></svg>';
  var SIZES = { m: ['00', '0', '1', '2', '3', '4', '5', '6', '7', '8'], it: ['42', '44', '46', '48', '50', '52', '54', '56', '58', '60'], us: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'] }, STOCK = [0, 2, 2, 2, 1, 2, 2, 2, 0, 2];
  var COLOR = [['black', 'Black'], ['navy', 'Night Blue'], ['blue', 'Blue'], ['red', 'Red'], ['orange', 'Orange'], ['yellow', 'Yellow'], ['white', 'White']], NAVH = document.documentElement.classList.contains('embedded') ? 0 : 52;
  // a browser window around a page of w by h real pixels. A phone has no bar on top
  function windowOf(p, w, h, ph){ return css(el('nw' + (ph ? ' ph' : ''), ph ? '' : '<div class="bar"><i></i><i></i><i></i></div>', p), { width: w, height: h + (ph ? 0 : 34) }) }
  // the page itself: the header, the space for the photos, and where the bar goes
  function pageIn(p, w, h, ph){ var hd = ph ? 50 : 56, bw = ph ? w - 28 : Math.min(600, w - 48), o = { w: w, h: h, ph: ph, hd: hd, bw: bw, bx: (w - bw)/2, by: h - 62 - (ph ? 14 : 18), dh: ph ? 49.64 : 53.64 };
    o.e = css(el('pv' + (ph ? ' ph' : ''), '', p), { width: w, height: h });
    el('nh', '<img src="' + M + 'm-logo.webp" width="143" height="127" alt="">' + (ph ? '' : '<p>' + ['New In', 'Men', 'Women', 'Children', 'Accessories', 'Grenoble', 'Genius', 'Moncler Now'].map(function(t){ return '<span>' + t + '</span>' }).join('') + '</p>') + '<b>' + (ph ? ['search', 'shopping-bag'] : ['call', 'search', 'profile', 'shopping-bag']).map(function(i){ return '<img src="' + M + 'i-' + i + '.svg" alt="">' }).join('') + (ph ? '<svg viewBox="0 0 20 20" width="34" height="34" fill="none" stroke="#111" stroke-width="1.1"><path d="M3 6h14M3 14h14"/></svg>' : '') + '</b>', o.e);
    o.g = css(el('ng', '', o.e), { top: hd, height: h - hd }); return o }
  function brief(t, ph){ return ph ? t.replace(', Choose your size', '') : t }   // a phone has no room for it
  function buybar(o, name, sub, img, btn){ sub = brief(sub, o.ph); return css(el('nb', '<span class="sum"><img src="' + img + '" alt=""><span><b>' + name + '</b><small>' + sub + '</small></span><i>' + CHEV + '</i></span><i class="s">' + SAVE + '</i><em>' + btn + '</em>', o.e), { left: o.bx, top: o.by, width: o.bw }) }
  function dated(o, tag){ return css(el('nd', '<span><b>Free delivery by ' + DAY + '</b><small>Free returns within 20 days</small></span>' + (o.ph ? '' : '<s>Ask an advisor</s>'), o.e, tag), { left: o.bx, width: o.bw, bottom: o.h - o.by, height: o.dh }) }
  // the photos of the first screen, in their order on the page, with the points that open a detail
  var SHOTS = [['p-full', 61, 31], ['c-black', 56, 52], ['p-close', 88, 80], ['p-front', 38, 52], ['p-back', 58, 62], ['p-fabric']];
  function shot(g, q){ return el('np' + (q[0] === 'c-black' ? ' k' : ''), '<img data-src="' + M + q[0] + '.webp" alt="" width="900" height="1350">' + (q[1] ? '<i style="left:' + q[1] + '%;top:' + q[2] + '%"></i>' : ''), g) }
  function arrows(g){ return ['M8 2 4 6l4 4', 'm4 2 4 4-4 4'].map(function(d, i){ return el('ar' + (i ? ' r' : ''), '<svg viewBox="0 0 12 12" fill="none" stroke="#111" stroke-width="1.1"><path d="' + d + '"/></svg>', g) }) }
  // the scenes with a column of text on the left: the window takes the rest
  function beside(s, box, F, w0, h0){ var m = innerWidth < 1100, w = box.clientWidth, h = box.clientHeight, k = Math.min(w/w0, (h - (m ? 10 : 60))/h0, 1.3); k = Math.round(w0*k)/w0; s.k = k; css(F, { width: w0, height: h0 }); F.style.transform = 'translate(' + Math.round((w - w0*k)/2) + 'px,' + (m ? 0 : Math.round((h - h0*k)/2)) + 'px) scale(' + k.toFixed(6) + ')' }

  /* ================= 4. the redesign ================= */
  (function(){
    var sec = $('redesign'), box = $('blR'), F = $('blF'), SX = [].slice.call(document.querySelectorAll('#bl .sx')), say = $('blS'), lst = $('blList'), bar = $('blBar'), qz = $('blQ'), Mo = innerWidth < 700, W0 = Mo ? 430 : 780, H0 = Mo ? Math.round(Math.max(440, Math.min(660, (innerHeight - NAVH - 250)/.814))) : 500;
    // the window: a laptop's browser, 1280 wide, or a phone, 390 wide
    var VW = Mo ? 390 : 1280, PS = W0/VW, BAR = Mo ? 0 : 34, VH = Math.floor(H0/PS) - BAR;
    // the answers, where they were
    var PK = Mo ? .1736 : .2, PX = Mo ? 90 : 246, PW = 1440*PK, OLD = []; for(var oi = 1; (oi - 1)*800*PK < H0; oi++) OLD.push(oi);
    var strip = el('pst', OLD.map(function(i){ return '<img data-src="' + A + 'o' + i + '.webp" width="1440" height="803" alt="" style="top:' + (i - 1)*800*PK + 'px;width:' + PW + 'px;height:' + 803*PK + 'px">' }).join(''), F); css(strip, { left: PX, top: 0, width: PW, height: H0 });
    function pg(x, y){ return [PX + x*PK, y*PK] }
    var b0 = pg(837, 491), b1 = pg(1293, 527), SP = [[147, 1639, 456, 42], [0, 2216, 1440, 700], [147, 1722, 456, 42]].map(function(q){ var a = pg(q[0], q[1]); return [a[0] - 3, a[1] - 2.5, q[2]*PK + 6, Math.min(q[3]*PK + 5, H0 - 8 - a[1])] });
    function lit(e, q, sl){ var i = el('lit', '', e), at = function(n){ return (PX - q[0] - 1.5).toFixed(2) + 'px ' + ((n - 1)*800*PK - q[1] - 1.5).toFixed(2) + 'px' }; i.style.cssText = 'background-size:' + PW + 'px auto;background-position:' + at(sl) + ',' + at(sl + 1); i.dataset.s = sl; return e }
    var RG = SP.map(function(q, k){ return lit(css(el('pxr sp', '', F), { left: q[0], top: q[1], width: q[2], height: q[3] }), q, 3) }), RB = lit(css(el('pxr sp bt', '', F), { left: b0[0] - 4, top: b0[1] - 4, width: b1[0] - b0[0] + 8, height: b1[1] - b0[1] + 8 }), [b0[0] - 4, b0[1] - 4], 1);
    var svg = sv('svg', { width: W0, height: H0, 'class': 'arc' }, F), cyb = (b0[1] + b1[1])/2, lx = Mo ? 6 : 70, LX = PX - (Mo ? 8 : 16), LBL = [['Fit', LX, SP[0][1] + SP[0][3]/2 - 13, 1], ['The photos', PX + PW + (Mo ? 8 : 16), SP[1][1] + 34, 0], ['Delivery', LX, SP[2][1] + SP[2][3]/2 + 11, 1]].map(function(l){ var e = el('spl' + (l[3] ? ' r' : ''), l[0], F); css(e, { left: l[1], top: l[2] - 9 }); return e }),
      ARC = [[LX - (Mo ? 22 : 24), SP[0][1] + SP[0][3]/2 - 13, lx + (Mo ? 30 : 64), b0[0] - 7, cyb - 1.5], [PX + PW + (Mo ? 34 : 54), SP[1][1] + 22, PX + PW + (Mo ? 60 : 130), b1[0] + 7, cyb], [LX - (Mo ? 56 : 62), SP[2][1] + SP[2][3]/2 + 11, lx - (Mo ? 0 : 26), b0[0] - 7, cyb + 1.5]].map(function(a){ return { p: sv('path', { d: 'M' + a[0] + ' ' + a[1] + 'C' + a[2] + ' ' + a[1] + ' ' + a[2] + ' ' + a[4] + ' ' + a[3] + ' ' + a[4], pathLength: 1, 'stroke-dasharray': 1 }, svg), h: sv('path', { 'class': 'hd', d: 'M' + (a[3] + (a[3] > b1[0] ? 7 : -7)) + ' ' + (a[4] - 5) + 'L' + a[3] + ' ' + a[4] + 'L' + (a[3] + (a[3] > b1[0] ? 7 : -7)) + ' ' + (a[4] + 5) }, svg) } });
    // the new first screen
    var win = css(windowOf(F, VW, VH, Mo), { borderRadius: 18/PS }), P = pageIn(win, VW, VH, Mo), gal = P.g, HG = VH - P.hd, WP = Mo ? VW : HG/1.5, WL = Mo ? VW : HG*.75, TW = WP*5 + WL, MAX = TW - VW;
    var PH = SHOTS.map(function(q, i){ return { e: shot(gal, q), c: [0, 1, 1, 0, 0, 1][i], r: [0, 1, 2, 2, 3, 3][i], x: i*WP, w: i === 5 ? WL : WP } }), AR = Mo ? [] : arrows(gal), pgr = el('npg', '<i></i>', gal), nb = buybar(P, 'Maya Short Down Jacket', '£950, Black, Choose your size', M + 'c-black.webp', 'Select size'), at = { left: P.bx, width: P.bw, bottom: VH - P.by };
    // what attaches above the button, one answer at a time. The same panel as on the page
    var a1 = css(el('nq', '<div><div class="hd"><span>Size</span><u><button type="button" data-u="m" class="on">Moncler</button><button type="button" data-u="it">IT</button><button type="button" data-u="us">US</button></u></div><div class="zs">' + SIZES.m.map(function(z, i){ return '<button type="button" class="' + (STOCK[i] ? '' : 'out') + '"><span>' + z + '</span>' + (STOCK[i] === 1 ? '<small>Last one</small>' : '') + '</button>' }).join('') + '</div><p>Regular fit: fitted shoulders and chest, boxy waistline, 67 cm long. The model is 185 cm and wears a 3.</p><div class="lk0"><s>Find my size</s><s>Size guide</s></div></div>', P.e), at), I1 = a1.firstChild;
    var a2 = css(el('nq', '<div><div class="hd"><span>Colour <em>Black</em></span><small>7 colours</small></div><div class="cs">' + COLOR.map(function(c, i){ return '<button type="button" data-k="' + c[0] + '" class="' + (i ? '' : 'on') + '" aria-label="' + c[1] + '"><img data-src="' + A + 'j-' + c[0] + '.webp" alt="" width="720" height="1138"></button>' }).join('') + '</div></div>', P.e), at), I2 = a2.firstChild;
    var a3 = dated(P), FT = [418, 502].map(function(y){ return css(el('ftb', '', F), { backgroundPosition: '-147px -' + y + 'px' }) }), rg = el('pxr n', '', P.e), U = 'm';
    function unit(u){ if(U === u) return; U = u; a1.querySelectorAll('[data-u]').forEach(function(b){ cls(b, 'on', b.dataset.u === u) }); a1.querySelectorAll('.zs span').forEach(function(e, i){ e.textContent = SIZES[u][i] }); a1.querySelector('p').lastChild.textContent = 'Regular fit: fitted shoulders and chest, boxy waistline, 67 cm long. The model is 185 cm and wears ' + (u === 'us' ? 'an ' : 'a ') + SIZES[u][4] + '.' }
    var mine = false, moved = false; a1.querySelectorAll('[data-u]').forEach(function(b){ b.addEventListener('click', function(){ mine = true; unit(b.dataset.u) }) }); a1.querySelectorAll('.zs button').forEach(function(b){ b.addEventListener('click', function(){ if(b.classList.contains('out')) return; a1.querySelectorAll('.zs button').forEach(function(x){ x.classList.toggle('on', x === b) }) }) });
    a2.querySelectorAll('button').forEach(function(b){ b.addEventListener('click', function(){ var n = b.getAttribute('aria-label'), src = M + 'c-' + b.dataset.k + '.webp'; a2.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b) }); a2.querySelector('em').textContent = n; PH[1].e.firstChild.src = src; nb.querySelector('small').textContent = brief('£950, ' + n + ', Choose your size', Mo); nb.querySelector('img').src = src; if(off > WP*.7){ moved = true; goal = 0; CS.go() } }) });
    // the row can be dragged
    var off = 0, goal = null, dn = null; gal.addEventListener('pointerdown', function(e){ if(S && S.T > 2.95 && e.pointerType === 'mouse'){ dn = { x: e.clientX, o: off, k: gal.getBoundingClientRect().width/VW }; gal.setPointerCapture(e.pointerId); cls(gal, 'dg', true); goal = null; moved = true } }); gal.addEventListener('pointermove', function(e){ if(dn){ off = Math.max(0, Math.min(MAX, dn.o - (e.clientX - dn.x)/dn.k)); CS.go() } }); function up(){ if(dn){ dn = null; cls(gal, 'dg', false); goal = Math.max(0, Math.min(MAX, Math.round(off/WP)*WP)); CS.go() } } gal.addEventListener('pointerup', up); gal.addEventListener('pointercancel', up);
    // the same page for real, underneath. It takes over once the first screen is complete, and scrolls down to its quiz
    var ifr = css(el('lv', null, win, 'iframe'), { top: BAR, width: VW, height: VH }), LV = { w: null, y: 0, n: 0, h: -1, own: false, s: -1 }, PICK = [1, 0, 1], cur = el('mse', '<svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.4-4.1 2.7 6.2 3-1.3-2.7-6.1h6z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>', win); ifr.title = 'The quiz on the product page. It works.'; ifr.scrolling = 'no'; ifr.tabIndex = -1; fade(ifr, 0); fade(cur, 0);
    function where(){ var t = LV.a.at(), lo = P.hd, hi = P.by - P.dh; LV.y = Math.round(Mo ? t.q - lo - Math.max(14, (hi - lo - t.qh)*.7) : Math.max(t.d - lo + 2, t.y - lo - (hi - lo - t.h)/2)); LV.p = LV.a.spots(PICK) }
    ifr.addEventListener('load', function(){ if(!ifr.src) return; try { LV.a = ifr.contentWindow.PDP; LV.w = ifr.contentWindow; where(); if(LV.w.document.fonts) LV.w.document.fonts.ready.then(function(){ where(); LV.s = -1; CS.poke(S) }) } catch(e){ LV.w = null } CS.poke(S) });
    var io2 = new IntersectionObserver(function(q){ if(q.some(function(k){ return k.isIntersecting })){ io2.disconnect(); ifr.src = 'moncler-page.html#quiz' } }, { rootMargin: '120% 0px' }); io2.observe(sec);
    addEventListener('message', function(e){ var d = e.data || {}; if(!LV.w || e.source !== LV.w) return; if(d.pdp === 'mine'){ LV.own = true; CS.poke(S) } if(d.pdp === 'go') LV.w.scrollTo({ top: d.y, behavior: CS.RMS ? 'auto' : 'smooth' }) });
    $('blAgain').addEventListener('click', function(){ if(!LV.w) return; LV.own = true; LV.a.quiz([]); LV.w.scrollTo({ top: LV.y, behavior: CS.RMS ? 'auto' : 'smooth' }); CS.poke(S) });
    var S, G = {};
    function size(s){ S = s; beside(s, box, F, W0, H0); G.h1 = I1.offsetHeight || 236; G.h2 = I2.offsetHeight || 126 }
    function draw(T, s){ var t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), t3 = cl(T - 3), t4 = cl(T - 4), i = T <= 1 ? -1 : Math.max(0, Math.min(2, Math.ceil(T - 1e-6) - 2)); SX.forEach(function(e, k){ cls(e, 'on', k === i) }); bar.style.transform = 'scaleX(' + cl((T - 1)/3).toFixed(3) + ')';
      function told(e, o){ e.style.opacity = o; e.style.filter = o < 1 ? 'blur(' + ((1 - o)*8).toFixed(1) + 'px)' : ''; e.style.visibility = o > 0 ? '' : 'hidden' }
      told(say, 1 - seg(t1, 0, .16)); told(qz, seg(t4, .07, .17)); var lo = seg(t1, .12, .3)*(1 - seg(t4, 0, .07)); lst.style.opacity = lo; lst.style.visibility = lo > 0 ? '' : 'hidden';
      // where they were
      var u = oc(seg(t0, 0, .2)), po = u*(1 - seg(t1, .1, .3)); put(strip, 0, (1 - u)*50, 1, po); var dk = seg(t0, .24, .44); strip.style.setProperty('--v', (.62*dk).toFixed(3)); RG.forEach(function(e, k){ var b = [.24, .52, .38][k], o = seg(t0, b, b + .08)*(1 - seg(t1, k === 0 ? .06 : 0, k === 0 ? .12 : .14)); fade(e, o); e.style.transform = 'scale(' + (1.06 - .06*o).toFixed(3) + ')'; fade(LBL[k], seg(t0, b + .02, b + .1)*(1 - seg(t1, 0, .1))); var p = io(seg(t0, b + .08, b + .36)); ARC[k].p.setAttribute('stroke-dashoffset', (1 - p).toFixed(3)); var ao = p > 0 ? 1 - seg(t1, 0, .12) : 0; ARC[k].p.style.opacity = ao; ARC[k].h.style.opacity = ao*seg(p, .94, 1) }); fade(RB, seg(t0, .8, .9)*(1 - seg(t1, 0, .14)));
      // the new first screen comes up under them
      var w = oc(seg(t1, .08, .32)); put(win, 0, (1 - w)*40, PS, w); fade(nb, seg(t1, .12, .3));
      // 1: the closed tab flies to the button and opens
      var k1 = P.bw*PS/456, h0 = 42*P.bw/456;
      function fly(e, t, src){ var f = io(seg(t, .04, .38)), a = pg(147, src), k = L(PK, k1, f), x = L(a[0], P.bx*PS, f), y = L(a[1], (BAR + P.by - h0)*PS, f) - Math.sin(Math.PI*f)*30; put(e, x, y, k, seg(t, 0, .06)*(1 - seg(t, .40, .50))) }
      fly(FT[0], t1, 1638); if(T <= 1) fade(FT[0], 0);
      var op = io(seg(t1, .40, .62))*(1 - io(seg(t2, 0, .14))); a1.style.height = L(h0, G.h1, op).toFixed(1) + 'px'; fade(a1, T > 1 ? seg(t1, .38, .44)*(1 - seg(t2, .10, .15)) : 0); [].forEach.call(I1.children, function(e, k){ e.style.opacity = seg(op, .3 + k*.12, .7 + k*.1) });
      if(T > 1 && T < 2 && !mine) unit(t1 > .94 ? 'it' : t1 > .86 ? 'us' : t1 > .78 ? 'it' : 'm'); a1.style.pointerEvents = T > 1.9 && T < 2.1 ? 'auto' : 'none';
      // 2: the photos, stacked as they were, fold into one row
      var st = seg(t2, .06, .16), sc = io(seg(t2, .10, .36)), fo = io(seg(t2, .38, .70)), sw = T > 2 && T < 3 ? io(seg(t2, .72, .86)) - io(seg(t2, .88, 1)) : 0, cw = VW/2, ch = cw*1.5, end = 4*ch - HG; if(T <= 2.7) moved = false; if(!moved) off = Math.max(0, sw)*MAX;
      PH.forEach(function(p, k){ var x = L(p.c*cw, p.x - off, fo), y = L(Math.max(-ch - 20, p.r*ch - sc*end), 0, fo); css(p.e, { width: L(cw, p.w, fo) + .6, height: L(ch, HG, fo) + .6 }); put(p.e, x, y, 1, st*(k === 5 ? fo : 1)); if(p.e.children[1]) p.e.children[1].style.opacity = seg(t2, .70, .80) }); AR.concat(pgr).forEach(function(e){ fade(e, seg(t2, .7, .78)) }); pgr.firstChild.style.transform = 'translateX(' + (off/TW*VW).toFixed(1) + 'px)'; pgr.firstChild.style.width = (VW/TW*VW).toFixed(1) + 'px'; cls(gal, 'ok', T > 2.95 && T < 4.02);
      var c2 = io(seg(t2, .64, .82))*(1 - io(seg(t3, .02, .2))); a2.style.height = (G.h2*c2).toFixed(1) + 'px'; fade(a2, c2 > 0 ? 1 : 0); a2.style.pointerEvents = T > 2.9 && T < 3.1 ? 'auto' : 'none';
      // 3: and the last closed tab turns into a date
      fly(FT[1], t3, 1722); if(T <= 3) fade(FT[1], 0); var d = io(seg(t3, .42, .58)); a3.style.height = L(h0, P.dh, d).toFixed(1) + 'px'; fade(a3, T > 3 ? seg(t3, .40, .48) : 0); [].forEach.call(a3.children, function(e, k){ e.style.opacity = seg(d, .3 + k*.2, .8 + k*.2) });
      // a ring says where to look
      var o1 = seg(t1, .66, .72)*(1 - seg(t1, .96, 1)), o3 = seg(t3, .62, .70)*(1 - seg(t4, 0, .04)); if(o1 > 0){ var pp = I1.children[2]; css(rg, { left: P.bx + 11, top: P.by - G.h1 + pp.offsetTop - 7, width: P.bw - 22, height: pp.offsetHeight + 14 }) } else css(rg, { left: P.bx + 6, top: P.by - P.dh + 4, width: 250, height: P.dh - 9 }); fade(rg, Math.max(o1, o3));
      // 4: still not sure? The page scrolls to its quiz, and someone takes it
      var lv = LV.w ? seg(t4, .012, .06) : 0; fade(ifr, lv); P.e.style.visibility = lv >= 1 ? 'hidden' : ''; ifr.style.pointerEvents = T > 4.9 ? 'auto' : 'none'; ifr.tabIndex = T > 4.9 ? 0 : -1;
      if(LV.w){ if(T <= 4.012){ LV.own = false } if(!LV.own){ var y = Math.round(LV.y*io(seg(t4, .06, .31))*4)/4, n = t4 > .79 ? 3 : t4 > .645 ? 2 : t4 > .50 ? 1 : 0, h = t4 > .745 && n === 2 ? 1 : t4 > .60 && n === 1 ? 0 : t4 > .455 && n === 0 ? 1 : -1; if(y !== LV.s){ LV.s = y; LV.w.scrollTo(0, y) } if(n !== LV.n){ LV.n = n; LV.h = -1; LV.a.quiz(PICK.slice(0, n)) } if(h !== LV.h){ LV.h = h; LV.a.hit(h) } }
        else LV.n = LV.h = LV.s = -1;
        var c = LV.p, q = [[VW*.60, VH - 40], [c[0][0], c[0][1] - LV.y], [c[1][0], c[1][1] - LV.y], [c[2][0], c[2][1] - LV.y], [VW*.60, VH - 30]], K = [[.33, .44], [.53, .59], [.67, .735], [.82, .90]], j = 0; for(var z = 0; z < 4; z++) if(t4 >= K[z][0]) j = z; var f = io(seg(t4, K[j][0], K[j][1])), cd = Math.max(1 - Math.abs(t4 - .47)/.018, 1 - Math.abs(t4 - .615)/.018, 1 - Math.abs(t4 - .76)/.018, 0); put(cur, L(q[j][0], q[j + 1][0], f), BAR + L(q[j][1], q[j + 1][1], f), 1 - .14*cd, LV.own || Mo ? 0 : seg(t4, .33, .37)*(1 - seg(t4, .84, .89))) } }
    CS.scene('redesign', { n: 5, dur: [3200, 3300, 4200, 1900, 7200], len: [1.35, 1.5, 1.75, 1.15, 2.1], size: size, draw: draw, live: function(s, ts, dt){ if(goal == null) return false; var d = goal - off; if(Math.abs(d) < .4){ off = goal; goal = null } else off += d*Math.min(1, dt/90); return true } });
  })();

  /* ================= 5. want it ================= */
  (function(){
    var F = $('waF'), ASP = LAMP.asp, cv = null, lamp = null, pic = null, JH = 520, JX = 128, S, G = {};
    var ST = [[.675, .60, 'p-fabric.webp', 'The fabric', 'Nylon laqué', 'The lacquered nylon behind the shine. Light, smooth and glossy, inside and out.'], [.335, .44, 'd-quilt.webp', 'The filling', 'Traceable down', '90% down, 10% feather, and traced back to the farm it came from.'], [.30, .765, 'd-boudin.webp', 'The construction', 'Boudin quilting', 'Wide, rounded channels keep the down evenly spread, so the warmth stays where it should.'], [.905, .535, 'd-pocket.webp', 'The signature', 'The sleeve pocket', 'A flap pocket with a felt logo patch. The detail people recognize from across the street.']];
    var hold = el('wj', '', F), card = el('sty', '<div class="im">' + ST.map(function(t){ return '<img data-src="' + M + t[2] + '" alt="" width="800" height="600">' }).join('') + '</div>' + ST.map(function(t){ return '<div class="tx"><small>' + t[3] + '</small><h3>' + t[4] + '</h3><p>' + t[5] + '</p></div>' }).join(''), F), svg = sv('svg', { width: 1120, height: 520, 'class': 'arc wl' }, F), ln = sv('path', { pathLength: 1, 'stroke-dasharray': 1 }, svg);
    var DOT = ST.map(function(t, i){ var b = el('ht', '<i></i>', F, 'button'); b.type = 'button'; b.setAttribute('aria-label', t[4]); function on(){ auto = false; go(i) } b.addEventListener('pointerenter', function(e){ if(e.pointerType !== 'touch') on() }); b.addEventListener('focus', on); b.addEventListener('click', on); return b });
    var cur = -1, prev = -1, auto = true, clock = 0, lp = 0, lx = .5, ly = .2; function go(i){ if(i === cur) return; prev = cur; cur = i; lp = 0; clock = 0; DOT.forEach(function(d, k){ cls(d, 'on', k === i) }); [].forEach.call(card.querySelectorAll('.tx'), function(e, k){ cls(e, 'on', k === i) }); [].forEach.call(card.querySelectorAll('.im img'), function(e, k){ cls(e, 'on', k === i) }); CS.go() }
    function begin(){ if(cv) return; cv = el('jcv', null, hold, 'canvas'); lamp = LAMP.make(cv, function(h){ if(h === null){ lamp = null; alt() } CS.go() }); if(!lamp) alt() } function alt(){ if(cv) cv.style.display = 'none'; pic = pic || el('jim', null, hold, 'img'); pic.alt = ''; pic.src = LAMP.src('black'); css(pic, { width: G.w, height: G.h, filter: 'brightness(1.6)' }) }
    function size(s){ S = s; var m = s.mob; snap(s, m ? 350 : 1120); G.m = m; G.h = m ? 300 : JH; G.w = G.h/ASP; G.x = m ? (350 - G.w)/2 : JX; G.y = 0; begin(); var d = Math.min(2, window.devicePixelRatio || 1); G.pw = Math.round(G.w*s.k*d); G.ph = Math.round(G.h*s.k*d); css(cv, { width: G.w, height: G.h }); if(pic) css(pic, { width: G.w, height: G.h }); css(hold, { left: G.x, top: G.y });
      ST.forEach(function(t, i){ css(DOT[i], { left: G.x + t[0]*G.w, top: G.y + t[1]*G.h }) }); css(card, m ? { left: 0, top: 312, width: 350, height: 196 } : { left: 640, top: 34, width: 400, height: 452 }); svg.style.display = m ? 'none' : '' }
    function draw(T, s){ var m = G.m, t0 = cl(T), up = oc(seg(t0, 0, .3)), i = Math.max(0, cur), p = ST[i];
      if(T > .5 && cur < 0) go(1); if(T < .3 && cur >= 0){ cur = -1; auto = true; DOT.forEach(function(d){ cls(d, 'on', false) }) }
      if(lamp && up > 0) lamp.draw({ w: G.pw, h: G.ph, c: 0, amb: .5, lit: 2.8*seg(t0, .1, .5), x: lx, y: ly - .07, z: .3 }); fade(hold, up); hold.style.transform = 'translateY(' + ((1 - up)*40).toFixed(1) + 'px)';
      DOT.forEach(function(d, k){ var u = bk(seg(t0, .30 + k*.07, .48 + k*.07)); put(d, 0, 0, Math.max(.001, u), u > 0 ? 1 : 0); d.style.pointerEvents = T > .7 ? 'auto' : 'none' });
      var co = oc(seg(t0, .52, .8)); put(card, (1 - co)*(m ? 0 : 60), m ? (1 - co)*30 : 0, 1, co);
      if(!m){ var x0 = G.x + p[0]*G.w + 13, y0 = G.y + p[1]*G.h, y1 = 260; ln.setAttribute('d', 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'C' + (x0 + 130).toFixed(1) + ' ' + y0.toFixed(1) + ' 520 ' + y1 + ' 634 ' + y1); ln.setAttribute('stroke-dashoffset', (1 - io(lp)*seg(t0, .6, .8)).toFixed(3)); svg.style.opacity = co } }
    CS.scene('want', { n: 1, dur: [2400], len: [1.7], w: 1120, h: 520, mw: 350, mh: 512, size: size, draw: draw,
      live: function(s, ts, dt){ var mv = false; if(s.T > .6){ var p = ST[Math.max(0, cur)], f = Math.min(1, dt/260), dx = p[0] - lx, dy = p[1] - ly; lx += dx*f; ly += dy*f; if(lp < 1){ lp = Math.min(1, lp + dt/700); mv = true } if(Math.abs(dx) + Math.abs(dy) > .002) mv = true; if(auto && !CS.RMS){ clock += dt; mv = true; if(clock > 3000) go((cur + 1) % ST.length) } } return mv } });
  })();

  /* ================= 6. try it: how long does it take to find the date? Both pages at the same scale ================= */
  (function(){
    var box = $('tyR'), F = $('tyF'), Mo = innerWidth < 700, W0 = Mo ? 350 : 780, H0 = Mo ? Math.round(Math.max(380, Math.min(560, innerHeight - NAVH - 232))) : 500, BH = Mo ? 0 : 21, VH = H0 - BH - (Mo ? 128 : 0), KP = Mo ? .56 : W0/1440, br = css(el('brw', '<div class="bar"><i></i><i></i><i></i></div>', F), { left: 0, top: 0, width: W0 }), vw = css(el('vw', '', br), { height: VH }), pg = css(el('vp', [1, 2, 3, 4, 5, 6, 7].map(function(i){ return '<img data-src="' + A + 'o' + i + '.webp" width="1440" height="' + (i === 7 ? 654 : 803) + '" alt="" style="top:' + (i - 1)*800*KP + 'px;width:' + 1440*KP + 'px">' }).join('') + '<s style="height:' + 5454*KP + 'px"></s>', vw), { width: 1440*KP, height: VH }); pg.tabIndex = -1;
    var hit = css(el('hit', '', pg, 'button'), { left: 140*KP, top: 1722*KP, width: 470*KP, height: 42*KP }), r1 = css(el('pxr n', '', pg), { left: 140*KP, top: 1723*KP, width: 470*KP, height: 40*KP }); hit.type = 'button'; hit.setAttribute('aria-label', 'Shipping and returns');
    var z2 = Mo ? W0/390 : KP, N = pageIn(vw, Mo ? 390 : 1440, VH/z2, Mo), gh = N.h - N.hd, gw = Mo ? N.w : gh/1.5; SHOTS.slice(0, Mo ? 2 : 3).forEach(function(q, i){ css(shot(N.g, q), { width: gw + .6, height: gh, left: i*gw }) }); if(!Mo) arrows(N.g); css(el('npg', '<i></i>', N.g).firstChild, { width: Mo ? N.w/6 : N.w*N.w/(gw*5 + gh*.75) }); buybar(N, 'Maya Short Down Jacket', '£950, Black, Choose your size', M + 'c-black.webp', 'Select size'); var dt0 = dated(N, 'button'), r2 = css(el('pxr n', '', N.e), { left: N.bx + 6, top: N.by - N.dh + 4, width: 250, height: N.dh - 9 }); dt0.type = 'button'; N.e.style.zIndex = 3;
    // what to do, the clock, and the result
    var side = el('sd', '', Mo ? F : $('tyS')), bk0 = function(h){ return el('blk', h, side) }, B0 = bk0(Mo ? '<h3>The jacket is £950. When would it arrive?</h3>' : '<p>Time yourself. Click it when you find it.</p><button type="button" class="go">Start the clock</button><p class="sm">Or keep scrolling and watch</p>'), B1 = bk0('<div class="clk"><b>0.0</b><span>seconds</span></div><p>Scroll the page. Click the answer when you find it.</p><button type="button" class="lk">Show me where it is</button>'), B2 = bk0('<div class="clk"><b>0.0</b><span>seconds</span></div><p>There it is. In a closed tab, a screen and a half below the button.</p><button type="button" class="go">Now the new page</button>'), B3 = bk0('<div class="clk"><b>0.0</b><span>seconds</span></div><p>When would it arrive?</p>'), B4 = bk0('<div class="rs"><h4>The original page</h4><i></i><b></b></div><div class="rs n"><h4>The new page</h4><i></i><b></b></div><p></p><button type="button" class="lk">Try again</button>'), B5 = bk0('<div class="dd"><h4>The original page</h4><p>A screen and a half down, in a closed tab</p></div><div class="dd n"><h4>The new page</h4><p>Right above the button</p></div>' + (Mo ? '' : '<button type="button" class="lk">Time yourself</button>'));
    var BL = [B0, B1, B2, B3, B4, B5], st = 'idle', t0s = 0, ta = null, tb = null, shown = null, S, slow = false, HD = [].slice.call(document.querySelectorAll('#ty .h'));
    function show(b){ if(shown === b) return; shown = b; BL.forEach(function(x){ cls(x, 'on', x === b) }) }
    function wheel(e){ e.preventDefault(); pg.scrollTop += e.deltaY*(e.deltaMode ? 18 : 1) }
    function run(on){ cls(pg, 'run', on); S.inn[on ? 'addEventListener' : 'removeEventListener']('wheel', wheel, on ? { passive: false } : undefined) }
    function begin(){ st = 'run1'; ta = tb = null; slow = false; B1.querySelector('p').textContent = 'Scroll the page. Click the answer when you find it.'; pg.scrollTop = 0; run(true); t0s = performance.now(); pg.focus({ preventScroll: true }); CS.poke(S) }
    function found(shownIt){ if(st !== 'run1') return; ta = shownIt ? null : (performance.now() - t0s)/1000; run(false); st = 'got1'; B2.querySelector('.clk').style.display = ta == null ? 'none' : ''; B2.querySelector('b').textContent = ta == null ? '' : ta.toFixed(1); pg.scrollTo({ top: 1743*KP - VH*.5, behavior: CS.RMS ? 'auto' : 'smooth' }); CS.poke(S) }
    function done(){ if(st !== 'run2') return; tb = (performance.now() - t0s)/1000; st = 'got2'; var b = B4.querySelectorAll('.rs'), mx = Math.max(ta || tb, tb), q = ta ? +ta.toFixed(1)/Math.max(.1, +tb.toFixed(1)) : 0; b[0].style.display = ta ? '' : 'none'; if(ta){ b[0].children[1].style.width = (100*ta/mx).toFixed(1) + '%'; b[0].children[2].textContent = ta.toFixed(1) + ' seconds' } b[1].children[1].style.width = Math.max(1.5, 100*tb/mx).toFixed(1) + '%'; b[1].children[2].textContent = tb.toFixed(1) + ' seconds'; B4.querySelector('p').textContent = q >= 1.6 ? 'You found it ' + (q >= 10 ? Math.round(q) : q.toFixed(1).replace('.0', '')) + ' times faster.' : 'No scrolling, no closed tab.'; CS.poke(S) }
    function beat(i){ var r = S.el.getBoundingClientRect(), span = S.el.offsetHeight - innerHeight; scrollTo({ top: r.top + scrollY - NAVH + span*((i ? S.cut[i - 1] : 0) + S.cut[i])/2, behavior: CS.RMS ? 'auto' : 'smooth' }) }
    if(!Mo){ B0.querySelector('.go').addEventListener('click', begin); B1.querySelector('.lk').addEventListener('click', function(){ found(true) }); B2.querySelector('.go').addEventListener('click', function(){ st = 'next'; beat(1) }); B4.querySelector('.lk').addEventListener('click', function(){ st = 'idle'; beat(0); setTimeout(begin, 900) }); B5.querySelector('.lk').addEventListener('click', function(){ st = 'idle'; beat(0); setTimeout(begin, 900) });
      hit.addEventListener('click', function(){ found(false) }); pg.addEventListener('click', function(e){ if(st === 'run1' && e.target !== hit){ B1.querySelector('p').textContent = 'Not there. Keep looking.'; clearTimeout(pg._t); pg._t = setTimeout(function(){ if(st === 'run1' && !slow) B1.querySelector('p').textContent = 'Scroll the page. Click the answer when you find it.' }, 1400) } }); dt0.addEventListener('click', done); addEventListener('keydown', function(e){ if(e.key === 'Escape' && st === 'run1') found(true) }) }
    function size(s){ S = s; $('tyH').style.height = Math.max.apply(null, HD.map(function(h){ return h.offsetHeight })) + 'px'; beside(s, box, F, W0, H0); if(Mo) css(side, { left: 0, top: VH + 22, width: 350 }) }
    function draw(T, s){ var a = oc(seg(T, 0, .3)), t1 = cl(T - 1), auto = st === 'idle'; put(br, 0, (1 - a)*50, 1, a); put(side, 0, (1 - oc(seg(T, .18, .45)))*20, 1, seg(T, .18, .45));
      if(T < .9 && st !== 'idle' && st !== 'run1'){ st = 'idle'; auto = true } if(T > 1.4 && st === 'run1'){ run(false); st = 'idle'; auto = true } if(T <= 1.02 && (st === 'got2' || st === 'run2')){ st = 'idle'; auto = true }
      // on its own: the page scrolls down to the closed tab, then the new page takes its place
      var to = 1743*KP - VH*.5, sc = io(seg(t1, .04, .40)); if(auto) pg.scrollTop = sc*to; if(Mo) pg.style.transform = 'translateX(' + (-L(786, 20, sc)*KP).toFixed(1) + 'px)';
      var o1 = auto ? seg(t1, .42, .5) : st === 'got1' || st === 'next' ? 1 : 0, sl = auto ? io(seg(t1, .60, .80)) : st === 'got1' || st === 'run1' ? 0 : io(seg(t1, .05, .35)); fade(r1, o1); N.e.style.transform = 'translateY(' + ((1 - sl)*(VH + 2)).toFixed(1) + 'px) scale(' + z2.toFixed(6) + ')'; fade(N.e, sl > 0 ? 1 : 0); fade(r2, auto ? seg(t1, .86, .94) : st === 'got2' ? 1 : 0); dt0.style.pointerEvents = st === 'run2' ? 'auto' : 'none';
      if((st === 'next' || st === 'got1') && T >= 1.36){ if(st === 'got1' && T < 1.5) ; else { st = 'run2'; t0s = performance.now(); CS.poke(S) } }
      show(st === 'run1' ? B1 : st === 'got1' || st === 'next' ? B2 : st === 'run2' ? B3 : st === 'got2' ? B4 : t1 > .38 ? B5 : B0); if(shown === B5){ var d = B5.querySelectorAll('.dd'); d[0].style.opacity = seg(t1, .40, .5); d[1].style.opacity = seg(t1, .82, .92); if(B5.children[2]) B5.children[2].style.opacity = seg(t1, .94, 1) }
      if(st === 'run1' || st === 'run2'){ var n = (performance.now() - t0s)/1000; (st === 'run1' ? B1 : B3).querySelector('b').textContent = n.toFixed(1); if(st === 'run1' && n > 22 && !slow){ slow = true; B1.querySelector('p').textContent = 'Still looking? That’s the point.' } } }
    CS.scene('try', { n: 2, dur: [1700, 4200], len: [1.25, 1.6], size: size, draw: draw, live: function(){ return st === 'run1' || st === 'run2' || st === 'next' } });
  })();

  /* ---- the working page, on a desktop and on a phone. The case study's own scroll moves both, so nothing traps the wheel ---- */
  (function(){
    var sec = $('shop'), inn = sec.querySelector('.sh-in'), hd = sec.querySelector('.sh-h'), D = { b: $('shD'), f: $('pgD'), w: 1280, h: 740, doc: 3221 }, P = { b: $('shP'), f: $('pgP'), w: 390, h: 780, doc: 4008 }, all = [D, P], Mo = false, range = 0;
    function fitUp(){ Mo = innerWidth < 700; var W = inn.clientWidth, H = inn.clientHeight, top = hd.offsetTop + hd.offsetHeight + (Mo ? 18 : Math.min(30, H*.035)), room = H - top - (Mo ? 14 : Math.min(28, H*.035)); all.forEach(function(o){ o.on = o === P || !Mo; if(!o.on) o.b.style.display = 'none' });
      if(Mo){ P.h = Math.min(780, Math.round(room/((W - 28)/390))); if(!P.win) P.doc = 3228 + P.h; var k = (W - 28)/390; place(P, 14, top, k) } else { P.h = 780; var k0 = Math.min(room/(D.h + 34), (W - 80)/(D.w + 40 + 400)), kp = k0*(D.h + 34)/(P.h + 14), w = D.w*k0, pw = (P.w + 14)*kp, x = (W - w - pw - 40)/2, y = top + Math.max(0, room - (D.h + 34)*k0)*.4; place(D, x, y, k0); place(P, x + w + 40, y, kp) }
      var lead = Mo ? P : D; range = (lead.doc - lead.h)*lead.k; sec.style.height = Math.round(H + range + innerHeight*.12) + 'px'; sync() }
    function place(o, x, y, k){ o.k = k; var hb = o === D ? 34 : 0; css(o.b, { left: Math.round(x), top: Math.round(y), width: Math.round(o.w*k), height: Math.round((o.h + hb)*k) }); o.b.style.display = ''; css(o.f, { width: o.w, height: o.h }); o.f.style.transform = 'scale(' + (Math.round(o.w*k)/o.w).toFixed(6) + ')'; if(hb) o.b.firstElementChild.style.height = 34*k + 'px'; if(o === D) o.f.style.top = 34*k + 'px' }
    function prog(){ var r = sec.getBoundingClientRect(), nv = document.documentElement.classList.contains('embedded') ? 0 : 52; return cl((nv - r.top - innerHeight*.04)/(range || 1)) }
    function sync(){ var p = prog(); all.forEach(function(o){ if(o.on && o.win) o.win.scrollTo(0, p*Math.max(0, o.doc - o.h)) }) }
    all.forEach(function(o){ o.f.addEventListener('load', function(){ try { o.win = o.f.contentWindow; o.doc = o.win.document.documentElement.scrollHeight || o.doc } catch(e){ o.win = null } cls(o.b, 'in', true); fitUp() }) });
    addEventListener('message', function(e){ var d = e.data || {}; if(d.pdp !== 'go') return; all.forEach(function(o){ if(o.win === e.source){ var nv = document.documentElement.classList.contains('embedded') ? 0 : 52; scrollTo({ top: sec.getBoundingClientRect().top + scrollY - nv + innerHeight*.04 + cl(d.y/Math.max(1, o.doc - o.h))*range, behavior: CS.RMS ? 'auto' : 'smooth' }) } }) });
    var io1 = new IntersectionObserver(function(q){ if(q.some(function(k){ return k.isIntersecting })){ io1.disconnect(); fitUp(); all.forEach(function(o){ if(o.on && !o.f.src) o.f.src = o.f.dataset.page }) } }, { rootMargin: '160% 0px' }); io1.observe(sec);
    addEventListener('scroll', function(){ var r = sec.getBoundingClientRect(); if(r.bottom > -50 && r.top < innerHeight + 50) sync() }, { passive: true }); var w0 = innerWidth; addEventListener('resize', function(){ if(innerWidth === w0 && innerWidth < 700) return; w0 = innerWidth; fitUp(); all.forEach(function(o){ if(o.on && !o.f.src && io1 && sec.classList.contains('ld')) o.f.src = o.f.dataset.page }) }); fitUp(); if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitUp);
  })();

  /* ================= 7. what changed ================= */
  (function(){
    var F = $('chF'), Mo = innerWidth < 700, box = el('dst', '', F), D = dist(box, 'From 1.4, 4.8 and 1.5 screens away, to none'), G = {};
    // name, the bar's second line, its button, and where the product sits in its own photo (600 by 905), so all six fill the page the same way
    var PR = [['jacket', 'Maya Short Down Jacket', '£950, Black, Choose your size', 1, [86, 46, 500, 778], 'Jacket'], ['trousers', 'Trousers', 'Choose your size', 1, [180, 86, 411, 767]], ['tee', 'T-shirt', 'Choose your size', 1, [37, 189, 570, 566]], ['case', 'Phone case', 'One size', 0, [188, 235, 402, 647]], ['boots', 'Boots', 'Choose your size', 1, [50, 121, 560, 620]], ['gloves', 'Gloves', 'Choose your size', 1, [103, 128, 437, 711]]];
    function sit(im, q, x, y, w, h, top){ var k = Math.min(w/(q[2] - q[0]), h/(q[3] - q[1]), top || 9); css(im, { width: 600*k, height: 905*k, left: x + w/2 - (q[0] + q[2])/2*k, top: y + h/2 - (q[1] + q[3])/2*k }) }
    // the same page at the same scale: a browser 1280 wide, and a phone 390 wide
    function show(w, h, ph){ var k = w/(ph ? 390 : 1280), v = Math.floor(h/k) - (ph ? 0 : 34), e = css(windowOf(F, w/k, v, ph), { borderRadius: (ph ? 24 : 18)/k }), o = pageIn(e, w/k, v, ph), top = ph ? 24 : 34, room = o.by - o.dh - o.hd - top*2, sx = ph ? 26 : 140; cls(e, 'op', true); e.style.setProperty('--l', (1/k).toFixed(2) + 'px');
      var im = PR.map(function(p){ var q = el('pi0', '<img data-src="' + A + 'x-' + p[0] + '.webp" alt="" width="600" height="905">', o.g); sit(q.firstChild, p[4], sx, top, o.w - sx*2, room, .78); return q }); return { e: e, k: k, ph: ph, im: im, nb: buybar(o, PR[0][1], PR[0][2], A + 'x-jacket.webp', 'Select size'), nd: dated(o) } }
    var W1 = Mo ? show(262, 420, 1) : show(800, 446, 0), W2 = Mo ? null : show(226, 446, 1), WS = W2 ? [W1, W2] : [W1], TH = PR.map(function(p, i){ var b = el('tb0', '<i><img data-src="' + A + 'x-' + p[0] + '.webp" alt="" width="600" height="905"></i><span>' + (p[5] || p[1]) + '</span>', F, 'button'); b.type = 'button'; sit(b.querySelector('img'), p[4], Mo ? 5 : 8, 5, Mo ? 43 : 68, Mo ? 40 : 38); b.addEventListener('click', function(){ auto = false; turn(i) }); return b });
    var cur = -1, auto = true, clock = 0; function turn(i){ if(i === cur) return; var fwd = cur < 0 || i > cur || (cur === PR.length - 1 && i === 0) ? 1 : -1, p = PR[i]; cur = i; clock = 0; WS.forEach(function(w){ w.im.forEach(function(e, k){ e.style.setProperty('--d', fwd); cls(e, 'on', k === i) }); w.nb.querySelector('b').textContent = p[1]; w.nb.querySelector('img').src = A + 'x-' + p[0] + '.webp'; w.nb.querySelector('small').textContent = brief(p[2], w.ph); w.nb.querySelector('em').textContent = p[3] ? 'Select size' : 'Add to bag' }); TH.forEach(function(b, k){ cls(b, 'on', k === i); b.setAttribute('aria-pressed', k === i) }) }
    function size(s){ var m = s.mob; snap(s, m ? 350 : 800); G.m = m; D.size(s); css(box, { top: m ? 0 : 14 }); if(m) css(W1.e, { left: 44, top: 0 }); else { var q = function(v){ return Math.round(v*s.k)/s.k }; css(W1.e, { left: q(35), top: 0 }); css(W2.e, { left: q(859), top: 0 }) } TH.forEach(function(b, i){ css(b, m ? { left: i*59.4, top: 436, width: 53 } : { left: 263 + i*102, top: 462, width: 84 }) }) }
    function draw(T, s){ var t0 = cl(T), t1 = cl(T - 1), out = 1 - seg(t1, 0, .18), g = io(seg(t0, 0, .26)), k = function(i){ return io(seg(t0, .36 + i*.16, .64 + i*.16)) }; fade(box, out); if(out > 0) D.draw({ ax: seg(t0, 0, .2), ft: seg(t0, .92, 1), g: [g, g, g], k: [k(0), k(1), k(2)], q: [seg(t0, 0, .14), seg(t0, .03, .17), seg(t0, .06, .2)] });
      var u = oc(seg(t1, .1, .34)); WS.forEach(function(w, i){ var v = oc(seg(t1, .1 + i*.05, .34 + i*.05)); put(w.e, 0, (1 - v)*60, w.k, v) }); TH.forEach(function(b, i){ var v = oc(seg(t1, .22 + i*.025, .4 + i*.025)); put(b, 0, (1 - v)*24, 1, v); b.style.pointerEvents = T > 1.5 ? 'auto' : 'none' });
      if(T <= 1.02){ auto = true; if(cur !== 0) turn(0) } else if(auto && T < 2) turn(Math.max(0, Math.min(5, Math.floor(seg(t1, .40, 1)*6 - .001)))) }
    CS.scene('changed', { n: 2, dur: [3600, 5200], len: [1.4, 1.7], w: 1120, h: 532, mw: 350, mh: 520, gap: innerWidth < 700 ? null : 26, pad: innerWidth < 700 ? null : 22, size: size, draw: draw, bg: function(T){ return CS.mixA([245, 245, 247], [0, 0, 0], io(seg(T, 1.02, 1.3))) }, live: function(s, ts, dt){ if(s.T < 1.99 || !auto || CS.RMS) return false; clock += dt; if(clock > 2200) turn((cur + 1) % PR.length); return true } });
  })();

  CS.start(); CS.panel(); addEventListener('load', function(){ setTimeout(CS.warm, 1400) });
})();
