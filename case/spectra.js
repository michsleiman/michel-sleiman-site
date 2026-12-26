/* Spectra: the scenes. Each one draws itself from T, the number of beats played so far (see kit.js). */
(function(){
  var cl = CS.cl, seg = CS.seg, oc = CS.oc, io = CS.io, iq = CS.iq, bk = CS.bk, L = CS.L, el = CS.el, put = CS.put, fade = CS.fade, $ = function(i){ return document.getElementById(i) };
  var NS = 'http://www.w3.org/2000/svg', STEPS = SP.STEPS, PI = Math.PI;
  function sv(tag, at, p){ var e = document.createElementNS(NS, tag); for(var k in at) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e }
  function cls(e, c, on){ on = !!on; if(e['_' + c] !== on){ e['_' + c] = on; e.classList.toggle(c, on) } }
  function txt(e, t){ if(e._t !== t){ e._t = t; e.textContent = t } }
  function rgbA(h){ return CS.hx(h) }

  /* ================= 1. one color ================= */
  (function(){
    var box = $('wall'), cover = $('cover'), hero = document.querySelector('.hero .wrap'), cv = el('', null, box, 'canvas'), c = cv.getContext('2d'), S, G = {};
    // the blue on the laptop's screen and the ten colors around it, as the app made them
    var COV = ['#E1E6ED', '#CAD7E7', '#9FBCE3', '#72A4E4', '#3E88E3', '#0065B4', '#004095', '#002E67', '#041F3F', '#050E1B', '#0A0C11'].map(rgbA), FAMS = SP.FAM.map(function(f, i){ return i ? f.s.map(function(x){ return rgbA(x.hex) }) : COV }), SEED = rgbA('#0065B4');
    var N = [], i, f, s; for(f = 0; f < 5; f++) for(s = 0; s < 11; s++) N.push({ f: f, s: s, a: FAMS[f][s], b: FAMS[f][10 - s], x2: s - 5, y2: f - 2 });
    N.push({ f: 5, s: 0, a: [255, 255, 255], b: [16, 16, 18], x2: 6, y2: -.5 }, { f: 5, s: 1, a: [16, 16, 18], b: [255, 255, 255], x2: 6, y2: .5 });
    N.forEach(function(t, k){ t.k = k; t.d = (t.x2 + t.y2 + 7.5)/15 });

    // the 57 tiles become one product: x, y, w, h, corner, color. A string is a brand role, so it follows the brand color
    var BG = '#0F0F11', CARD = '#19191C', LINE = '#2A2A2F', MUT = '#4A4A50', OK = '#1F4A2E', BAD = '#52201F', BARS = [36, 62, 40, 80, 58, 66, 44, 95, 62, 74, 48, 88];
    function plan(m){ var U = []; function r(x, y, w, h, q, col){ U.push([x + w/2, y + h/2, w, h, q, col]) } var j;
      if(m){
        r(0, 0, 340, 440, 22, BG); r(0, 0, 340, 54, 22, CARD); r(14, 13, 28, 28, 8, 'b5'); r(14, 66, 86, 30, 9, 'tint'); r(108, 66, 72, 30, 9, CARD); r(188, 66, 72, 30, 9, CARD); r(268, 66, 58, 30, 9, CARD); r(24, 78, 6, 6, 3, 'b4');
        r(202, 13, 40, 28, 9, LINE); r(250, 13, 76, 28, 9, 'b5'); for(j = 0; j < 4; j++) r(14 + (j%2)*160, 108 + (j >> 1)*68, 152, 58, 12, CARD); for(j = 0; j < 4; j++) r(118 + (j%2)*160, 124 + (j >> 1)*68, 38, 18, 9, j === 2 ? BAD : OK);
        r(14, 246, 312, 118, 14, CARD); BARS.forEach(function(v, q){ var h = v*.82; r(26 + q*24.6, 354 - h, 17, h, 4, q === 7 ? 'b4' : 'b7') });
        r(14, 374, 152, 54, 12, CARD); for(j = 0; j < 3; j++) r(24 + j*28, 384, 20, 20, 6, [OK, '#4D3713', BAD][j]); r(174, 374, 152, 54, 12, 'b6'); r(186, 402, 90, 16, 8, BG); r(108, 384, 48, 20, 10, LINE);
        for(j = 0; j < 3; j++) r(24 + j*46, 414, 38, 5, 2.5, MUT); for(j = 0; j < 3; j++) r(24, 262 + j*30, 292, 1, .5, LINE); for(j = 0; j < 5; j++) r(30 + j*60, 357, 16, 3, 1.5, MUT); r(300, 254, 6, 6, 3, 'b4'); r(311, 254, 6, 6, 3, 'b7'); r(186, 384, 100, 5, 2.5, 'on'); r(186, 393, 70, 4, 2, 'on'); r(292, 384, 24, 24, 12, 'on2'); for(j = 0; j < 3; j++) r(192 + j*76, 118 - 2, 1, 1, .5, LINE); return U }
      r(0, 0, 1040, 540, 22, BG); r(0, 0, 200, 540, 22, CARD); r(24, 24, 30, 30, 9, 'b5'); r(14, 82, 172, 40, 11, 'tint'); r(28, 96, 12, 12, 4, 'b4'); r(28, 140, 12, 12, 4, MUT); r(28, 184, 12, 12, 4, MUT); r(28, 228, 12, 12, 4, MUT);
      r(748, 26, 128, 40, 11, LINE); r(888, 26, 128, 40, 11, 'b5'); for(j = 0; j < 4; j++) r(224 + j*201, 88, 189, 92, 16, CARD); for(j = 0; j < 4; j++) r(349 + j*201, 138, 50, 22, 11, j === 2 ? BAD : OK);
      r(224, 194, 533, 326, 18, CARD); BARS.forEach(function(v, q){ var h = v*2.24; r(248 + q*41.2, 484 - h, 30, h, 7, q === 7 ? 'b4' : 'b7') });
      r(771, 194, 245, 162, 18, CARD); for(j = 0; j < 3; j++) r(789, 236 + j*38, 28, 28, 9, [OK, '#4D3713', BAD][j]); r(771, 370, 245, 150, 18, 'b6'); r(791, 470, 205, 32, 16, BG); r(24, 486, 30, 30, 15, LINE);
      for(j = 0; j < 3; j++) r(830, 242 + j*38, [140, 116, 150][j], 7, 3.5, MUT); for(j = 0; j < 3; j++) r(830, 254 + j*38, [96, 128, 84][j], 5, 2.5, LINE); for(j = 0; j < 5; j++) r(252 + j*102, 498, 24, 5, 2.5, MUT); for(j = 0; j < 3; j++) r(248, 270 + j*66, 484, 1, .5, LINE); r(716, 214, 9, 9, 4.500, 'b4'); r(730, 214, 9, 9, 4.500, 'b7');
      r(791, 394, 130, 12, 6, 'on'); r(791, 418, 190, 6, 3, 'on2'); r(791, 432, 150, 6, 3, 'on2'); return U }
    // which tile becomes which part: the first color becomes the main button, its ten steps the bars
    var MAP; (function(){ var left = [], used = {}; MAP = []; var btn = 9, bars = [], q; for(q = 19; q < 31; q++) bars.push(q); MAP[5] = btn; used[btn] = 1; [0, 1, 2, 3, 4, 6, 7, 8, 9, 10].forEach(function(st, z){ MAP[st] = bars[z]; used[bars[z]] = 1 }); for(q = 0; q < 57; q++) if(!used[q]) left.push(q); for(q = 11; q < 57; q++) MAP[q] = left[q - 11] })();

    // live: the brand color moves on, on its own clock
    var HUE = [250, 292, 22, 155, 60], hi = 0, hold = 0, hue = 250, from = 250, BR = null, bh = -1, clock = 0;
    function brand(){ var h = Math.round(((hue % 360) + 360) % 360); if(h !== bh){ bh = h; BR = SP.famScale(h, h === 250 ? .15 : .17).map(function(x){ return rgbA(x.hex) }); if(h === 250) BR[5] = SEED } return BR }
    function role(col){ if(col.charAt(0) === '#') return rgbA(col); var B = brand(); return col === 'tint' ? CS.mixA(rgbA(CARD), B[7], .55) : col === 'on' ? [255, 255, 255] : col === 'on2' ? CS.mixA(B[6], [255, 255, 255], .55) : B[+col.slice(1)] }

    var dpr = 1;
    function size(s){ S = s; var W = s.W, H = s.H, m = s.mob, cw = Math.min(1120, W - (W <= 760 ? 40 : 64)), ch = cw*1050/1600, hh = hero.parentNode.offsetHeight, cy = Math.max(m ? 16 : 24, Math.min((H - ch)/2, hh + (m ? 30 : 50)));
      cover.style.width = cw + 'px'; s.el.style.marginTop = ((m ? 36 : 56) - cy) + 'px'; s.o.late = m ? Math.max(8, cy - 60) : 8;
      dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
      G = { m: m, cw: cw, ch: ch, cx: (W - cw)/2, cy: cy, W: W, H: H }; var top = s.top + (m ? 24 : 40), room = H - top - (m ? 34 : 52); G.X = W/2; G.Y = top + room/2; G.room = room;
      G.a = Math.min(m ? 190 : 300, room*.72); G.g = m ? 3 : 10; G.w1 = Math.min(m ? 31 : 112, (W - (m ? 24 : 120))/11 - G.g); G.h1 = Math.min(m ? 210 : 330, room*.74);
      G.w2 = Math.min(m ? 27 : 98, W*(m ? .074 : .063)); G.h2 = G.w2*(m ? 1.250 : .78); G.g2 = G.w2*.13;
      G.U = plan(m); G.uw = m ? 340 : 1040; G.uh = m ? 440 : 540; G.ku = Math.min((W - (m ? 30 : 96))/G.uw, (room - (m ? 34 : 48))/G.uh, m ? 1.1 : 1.22) }

    var ca, sa, cz, sz, D, KX, KY; function P(x, y, z){ var X = x*cz - y*sz, Y = x*sz + y*cz, d = Y*sa + z*ca, k = D/(D - d); return [KX + X*k, KY + (Y*ca - z*sa)*k, d] }
    // a rounded tile, turned about its own upright axis by th, at height z
    function path(x, y, w, h, r, z, th){ var ct = Math.cos(th), st = Math.sin(th), a = w/2, b = h/2; r = Math.min(r, a, b); function q(px, py){ return P(x + px*ct, y + py, z + px*st) }
      var p = [q(-a + r, -b), q(a - r, -b), q(a, -b), q(a, -b + r), q(a, b - r), q(a, b), q(a - r, b), q(-a + r, b), q(-a, b), q(-a, b - r), q(-a, -b + r), q(-a, -b)];
      c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.quadraticCurveTo(p[2][0], p[2][1], p[3][0], p[3][1]); c.lineTo(p[4][0], p[4][1]); c.quadraticCurveTo(p[5][0], p[5][1], p[6][0], p[6][1]); c.lineTo(p[7][0], p[7][1]); c.quadraticCurveTo(p[8][0], p[8][1], p[9][0], p[9][1]); c.lineTo(p[10][0], p[10][1]); c.quadraticCurveTo(p[11][0], p[11][1], p[0][0], p[0][1]); c.closePath() }
    function lumi(A){ return A[0]*.3 + A[1]*.59 + A[2]*.11 }
    function word(t, x, y, font, col, al, o){ if(o < .01) return; c.globalAlpha = o; c.font = font; c.fillStyle = col; c.textAlign = al || 'left'; c.fillText(t, x, y); c.globalAlpha = 1 }
    function hexOf(A){ return '#' + A.map(function(v){ return ('0' + Math.round(v).toString(16)).slice(-2) }).join('').toUpperCase() }

    function draw(T, s){ if(!G.W) return; var m = G.m, t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), t3 = cl(T - 3), W = G.W, H = G.H;
      // the cover closes in on its blue and goes dark
      var z0 = io(seg(t0, 0, .52)), sx = G.cx + G.cw*510/1600, sy = G.cy + G.ch*467.5/1050, sw = G.cw*234/1600, kz = 1 + .5*z0; cover.style.transform = 'translate3d(' + (L(sx, G.X, z0*.55) - (sx - G.cx)*kz).toFixed(2) + 'px,' + (L(sy, G.Y, z0*.55) - (sy - G.cy)*kz).toFixed(2) + 'px,0) scale(' + kz.toFixed(4) + ')'; fade(cover, 1 - io(seg(t0, .06, .40)));
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); if(t0 < .004) return; c.textBaseline = 'alphabetic';
      var tl = io(seg(t2, .02, .46))*(1 - io(seg(t3, .02, .46))), sway = Math.sin(clock/2600)*.05*tl, ax = tl*(m ? .92 : .96), az = tl*(m ? -.5 : -.46) + sway; ca = Math.cos(ax); sa = Math.sin(ax); cz = Math.cos(az); sz = Math.sin(az); D = m ? 900 : 1900; KX = G.X; KY = G.Y - (m ? 0 : 10)*tl;
      var split = 1, Q = [], e1, k;
      N.forEach(function(t){ var home = t.f === 0, x, y, w, h, r, z = 0, th = 0, col = t.a, o = 1;
        if(T <= 1 && t.k !== 5) return;
        if(t.k === 5 && T <= 1){ var g = io(seg(t0, .10, .56)); x = L(sx - G.X, 0, g); y = L(sy - G.Y, 0, g); w = L(sw, G.a, g); h = L(G.ch*159.5/1050, G.a, g); r = L(20*G.cw/1600, G.a*.13, g); col = CS.mixA(SEED, t.a, g); o = seg(t0, 0, .05) }
        else { // eleven steps
          var u1 = home ? io(seg(t1, .04 + Math.abs(t.x2)*.045, .46 + Math.abs(t.x2)*.045)) : 1, X1 = home ? t.x2*(G.w1 + G.g)*u1 : t.x2*(G.w2 + G.g2), a0 = G.a; x = X1; y = 0; w = home ? L(a0, G.w1, io(seg(t1, .04, .46))) : G.w2; h = home ? L(a0, G.h1, io(seg(t1, .04, .46))) : G.h2; r = home ? L(a0*.13, m ? 8 : 18, u1) : G.w2*.16; if(home) z = -Math.abs(t.x2)*(1 - u1);
          // five families, stacked in space
          if(t2 > 0){ var d2 = home ? 0 : .10 + (t.f > 4 ? 4.5 : t.f)*.055 + Math.abs(t.x2)*.012, u2 = io(seg(t2, d2, d2 + .36)), px = t.x2*(G.w2 + G.g2) - (G.w2 + G.g2)*.4, py = t.y2*(G.h2 + G.g2); x = L(home ? X1 : px, px, home ? u2 : 1); y = L(home ? 0 : -2*(G.h2 + G.g2), py, u2); w = home ? L(w, G.w2, u2) : G.w2; h = home ? L(h, G.h2, u2) : G.h2; r = home ? L(r, G.w2*.16, u2) : r; o = home ? 1 : seg(u2, 0, .12); z = Math.sin(PI*u2)*(home ? 60 : 130)*(m ? .5 : 1);
            var wv = seg(t2, .56 + t.d*.24, .78 + t.d*.22); th = PI*io(wv); z += Math.sin(PI*io(wv))*(m ? 30 : 74); if(th > PI/2) col = t.b;
            if(tl > .5) z += Math.sin(clock/900 + t.x2*.5 + t.y2*.7)*(m ? 3 : 7)*(tl - .5)*2 } else if(!home) return;
          // one product
          if(t3 > 0){ var U = G.U[MAP[t.k]], ko = G.ku, d3 = MAP[t.k]/57*.26, u3 = io(seg(t3, .04 + d3, .52 + d3)); x = L(x, (U[0] - G.uw/2)*ko, u3); y = L(y, (U[1] - G.uh/2)*ko - (m ? 12 : 16), u3); w = L(w, U[2]*ko, u3); h = L(h, U[3]*ko, u3); r = L(r, U[4]*ko, u3); z = L(z, 0, u3) + Math.sin(PI*u3)*(m ? 40 : 110)*(1 - MAP[t.k]/80); col = CS.mixA(col, role(U[5]), io(seg(u3, .35, 1))); th = PI*(1 - u3) } }
        Q.push({ x: x, y: y, w: w, h: h, r: r, z: z, th: th, c: col, o: o, t: t, q: t3 > .3 ? MAP[t.k] : (x*sz + y*cz)*sa + z*ca, n: t.k }) });
      Q.sort(function(a, b){ return a.q - b.q });
      var thk = (m ? 5 : 11)*tl; Q.forEach(function(q){ if(q.w < .3 || q.h < .3) return; if(Math.abs(Math.cos(q.th)) < .012) q.th += .02; c.globalAlpha = q.o;
        if(thk > .4) for(k = 3; k > 0; k--){ path(q.x, q.y, q.w, q.h, q.r, q.z - thk*k/3, q.th); c.fillStyle = CS.rgb(CS.mixA(q.c, [0, 0, 0], .42 + k*.07)); c.fill() }
        path(q.x, q.y, q.w, q.h, q.r, q.z, q.th); c.fillStyle = CS.rgb(q.c); c.fill(); if(lumi(q.c) < 26 && t3 < .5){ c.strokeStyle = 'rgba(255,255,255,' + (.26*(1 - t3*2)).toFixed(3) + ')'; c.lineWidth = 1; c.stroke() } c.globalAlpha = 1 });
      // names and values
      var hx = seg(t0, .5, .74)*(1 - seg(t1, 0, .12)); word('#0065B4', G.X, G.Y + (m ? 6 : 8), '500 ' + (m ? 18 : 26) + 'px "Geist Mono",monospace', '#fff', 'center', hx);
      if(t1 > 0 && t2 < .2) N.slice(0, 11).forEach(function(t){ var o = seg(t1, .52 + Math.abs(t.x2)*.04, .72 + Math.abs(t.x2)*.04)*(1 - seg(t2, 0, .10)), x = G.X + t.x2*(G.w1 + G.g) - G.w1/2 + (m ? 5 : 14), dk = lumi(t.a) < 140, q = dk ? '#fff' : '#1d1d1f'; word(String(STEPS[t.s]), x, G.Y - G.h1/2 + (m ? 18 : 32), '600 ' + (m ? 10 : 17) + 'px "Instrument Sans",sans-serif', q, 'left', o); if(!m) word(hexOf(t.a), x, G.Y + G.h1/2 - 18, '500 12.5px "Geist Mono",monospace', q, 'left', o*.85) });
      // the product's words
      var o3 = seg(t3, .76, .94); if(o3 > 0){ var ko = G.ku, X0 = G.X - G.uw/2*ko, Y0 = G.Y - G.uh/2*ko - (m ? 12 : 16), F = function(sz, w){ return (w || 500) + ' ' + (sz*ko).toFixed(1) + 'px Inter,"Instrument Sans",sans-serif' }, w_ = function(t, x, y, sz, w, col, al, o){ word(t, X0 + x*ko, Y0 + y*ko, F(sz, w), col || '#f5f5f7', al, o3*(o || 1)) }, g = '#9a9aa2', ST = [['Revenue', '$128,430', '+12.5%'], ['Active users', '2,420', '+3.2%'], ['Conversion', '4.8%', '-0.4%'], ['Churn', '1.2%', '-0.1%']];
        if(m){ w_('Overview', 52, 32, 15, 700); w_('Create', 288, 31, 11, 600, '#fff', 'center'); w_('Home', 38, 85, 11, 600); ST.forEach(function(q, j){ var x = 24 + (j%2)*160, y = 128 + (j >> 1)*68; w_(q[0], x, y, 9.5, 500, g); w_(q[1], x, y + 24, 16, 700); w_(q[2], x + 113, y + 8, 9, 600, j === 2 ? '#ffa39c' : '#86e0a4', 'center') }) }
        else { w_('Northstar', 64, 45, 16, 700); w_('Overview', 54, 107, 14, 600); w_('Projects', 54, 151, 14, 500, g); w_('Customers', 54, 195, 14, 500, g); w_('Settings', 54, 239, 14, 500, g); w_('Overview', 224, 54, 24, 700); w_('Download', 812, 51, 13, 600, '#f5f5f7', 'center'); w_('New project', 952, 51, 13, 600, '#fff', 'center'); w_('Performance', 248, 226, 13, 500, g); w_('Notifications', 789, 222, 13, 500, g); w_('Explore', 893.5, 491, 13, 600, '#f5f5f7', 'center');
          ST.forEach(function(q, j){ var x = 242 + j*201; w_(q[0], x, 116, 12.5, 500, g); w_(q[1], x, 157, 22, 700); w_(q[2], x + 132, 153, 11, 600, j === 2 ? '#ffa39c' : '#86e0a4', 'center') }) }
        // the color everything comes from
        var B5 = brand()[5], cy = Y0 + G.uh*ko + (m ? 22 : 30), hxs = hexOf(B5); c.globalAlpha = o3; c.fillStyle = CS.rgb(B5); c.beginPath(); c.arc(G.X - (m ? 74 : 96), cy, m ? 8 : 10, 0, 7); c.fill(); c.globalAlpha = 1; word('Brand 500', G.X - (m ? 58 : 76), cy + 5, '600 ' + (m ? 13 : 16) + 'px "Instrument Sans",sans-serif', '#f5f5f7', 'left', o3); word(hxs, G.X + (m ? 14 : 14), cy + 5, '500 ' + (m ? 13 : 15) + 'px "Geist Mono",monospace', '#a1a1a6', 'left', o3) } }

    CS.scene('card', { n: 4, late: 8, dur: [2600, 2300, 4600, 2700], len: [1.25, 1.1, 1.5, 1.6], size: size, draw: draw,
      bg: function(T){ return CS.mixA([255, 255, 255], [0, 0, 0], io(seg(T, .03, .30))) },
      live: function(s, ts, dt){ if(CS.RMS || s.T <= 1.5) return false; clock += dt; if(s.T <= 3) return true; if(s.T < 4) return false; hold += dt; var u = seg(hold, 1500, 2500); hue = from + (HUE[(hi + 1) % 5] - from)*io(u); if(u >= 1){ hi = (hi + 1) % 5; from = hue = HUE[hi]; hold = 0 } if(u > 0) return true; return 1 } });
  })();

  /* ================= 2. how it started ================= */
  (function(){
    var F = $('stF'), M = innerWidth < 700, i;
    // a. picked by eye
    var A = el('o', '', F), pk = el('o pk', '', A), ring = el('o pkr', '', A), PX = [[.10, .06], [.22, .05], [.30, .16], [.52, .09], [.62, .24], [1, .29], [.94, .47], [1, .56], [.90, .74], [.72, .80], [.58, .93]];
    function shade(p){ var a = CS.mixA([255, 255, 255], [0, 101, 180], p[0]); return CS.mixA(a, [0, 0, 0], p[1]) }
    function hx(A){ return '#' + A.map(function(v){ return ('0' + Math.round(v).toString(16)).slice(-2) }).join('').toUpperCase() }
    var ps = M ? 150 : 330, SL = [], sxx = M ? 0 : 392, sw = M ? 29 : 58, sg = M ? 3.1 : 9, sh = M ? 120 : 214, sy = M ? 196 : 0; pk.style.cssText = 'left:' + (M ? 100 : 0) + 'px;top:' + (M ? 14 : 6) + 'px;width:' + ps + 'px;height:' + ps + 'px';
    PX.forEach(function(p, k){ var x = sxx + k*(sw + sg), g = el('o gsl', '', A), e = el('o gs', '', A), h = el('o gh', hx(shade(p)).slice(1), A); g.style.cssText = 'width:' + sw + 'px;height:' + sh + 'px'; e.style.cssText = 'width:' + sw + 'px;height:' + sh + 'px;background:' + CS.rgb(shade(p)); h.style.width = sw + 'px'; put(g, x, sy + 6); put(h, x, sy + sh + 16); SL.push({ e: e, h: h, x: x, p: p }) });
    var DY = []; for(i = 0; i < 10; i++){ var d = el('o dy', i + 1, A), dw = M ? 31 : 44; d.style.width = d.style.height = dw + 'px'; put(d, (M ? 0 : 392) + i*(dw + (M ? 4.4 : 8)), M ? 372 : 292); DY.push(d) }
    var dl = el('o cp', M ? 'Ten working days, before the real design work starts.' : 'working days', A); dl.style.width = M ? '350px' : 'auto'; put(dl, M ? 0 : 392 + 10*52 + 10, M ? 416 : 303); if(!M){ var cc = el('o cp', 'Then type, spacing, light and dark, and the docs. All by hand.', A); put(cc, 392, 356) }
    // b. typed again, in code
    var Bx = el('o', '', F), TK = [['brand-300', '#72A4E4', 0], ['brand-500', '#0065B4', '#0066B5'], ['brand-700', '#002E67', 0], ['success-500', '#16A34A', '#22A350'], ['error-500', '#DC2626', 0], ['text-muted', '#6B7280', '#737A87']], pw = M ? 350 : 526, ph = M ? 210 : 366, rh = M ? 27 : 47, ry = M ? 40 : 58;
    var p1 = el('o pn', '<h4>In Figma</h4>', Bx), p2 = el('o pn dkp', '<h4>In code</h4>', Bx), R1 = [], R2 = [], NQ = []; [p1, p2].forEach(function(p){ p.style.width = pw + 'px'; p.style.height = ph + 'px' });
    TK.forEach(function(t, k){ var a = el('pr', '<i style="background:' + t[1] + '"></i>' + t[0] + '<span>' + t[1] + '</span>', p1), b = el('pr', '', p2); a.style.top = b.style.top = (ry + k*rh) + 'px'; R1.push(a); R2.push(b); if(t[2]){ var n = el('o nq', '≠', Bx); NQ.push({ e: n, k: k }); if(M) n.style.cssText = 'width:22px;height:22px;font-size:12px' } });
    // c, d. the same six colors: what the math says and what the eye sees
    var Cx = el('o', '', F), HU = [[60, 'Yellow', 105], [120, 'Green', 145], [180, 'Cyan', 195], [240, 'Blue', 262], [300, 'Magenta', 328], [0, 'Red', 28]], w3 = M ? 54 : 176, g3 = M ? 5.2 : 12.8, h3 = M ? 330 : 380;
    function dec(v){ return v <= .04045 ? v/12.92 : Math.pow((v + .055)/1.055, 2.4) }
    function hsl(h){ var f = function(n){ var k = (n + h/30) % 12; return .5 - .5*Math.max(-1, Math.min(k - 3, 9 - k, 1)) }; return [f(0), f(8), f(4)] }
    var CO = HU.map(function(h, k){ var r = hsl(h[0]), l = SP.okL(r.map(dec)), e = el('o hc', '<div class="fc"><b></b><small>' + (M ? 'HSL' : 'HSL lightness') + '</small></div><div class="gy"></div><b class="gb"></b><small class="gs2">' + (M ? 'looks' : 'to the eye') + '</small>', Cx), n = el('o hn', h[1], Cx); e.style.width = w3 + 'px'; e.style.height = h3 + 'px'; if(M) n.style.fontSize = '11px'; n.style.width = w3 + 'px'; n.style.textAlign = M ? 'center' : 'left';
      var c = { e: e, n: n, x: k*(w3 + g3), fc: e.children[0], gy: e.children[1], gb: e.children[2], gs: e.children[3], cb: e.children[0].children[0], cs: e.children[0].children[1], h: r.map(function(v){ return v*255 }), l: l, o: rgbA(SP.hex(SP.okSafe(.72, .15, h[2]))) }; c.cb.style.top = (M ? 12 : 20) + 'px'; c.cs.style.top = (M ? 36 : 60) + 'px'; return c });
    function gray(l){ return rgbA(SP.hex(SP.ok2lin(l, 0, 0))) } function ink(A){ return A[0]*.3 + A[1]*.59 + A[2]*.11 > 122 ? '#1d1d1f' : '#fff' }

    function draw(T, s){ var t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), t3 = cl(T - 3);
      var x0 = io(seg(t1, 0, .16)); fade(A, 1 - x0); A.style.transform = 'translateX(' + (-x0*50).toFixed(1) + 'px)';
      if(x0 < 1){ var q = seg(t0, .10, .92)*11, a = Math.min(10, Math.floor(q)), u = io(seg(q - a, 0, .55)), P0 = PX[Math.max(0, a - 1)], P1 = PX[a], wob = seg(q - a, .55, .9), wx = Math.sin(wob*PI*3)*.035*(1 - wob), px = L(P0[0], P1[0], u) + wx, py = L(P0[1], P1[1], u) + wx*.7, ap = oc(seg(t0, 0, .10));
        fade(pk, ap); put(ring, (M ? 100 : 0) + Math.min(.97, Math.max(.03, px))*ps, (M ? 14 : 6) + Math.min(.97, Math.max(.03, py))*ps, 1, ap); ring.style.background = CS.rgb(shade([px, py]));
        SL.forEach(function(l, k){ var v = k < a ? 1 : k === a ? seg(q - a, .3, .62) : 0; put(l.e, l.x, sy + 6, .6 + .4*oc(v), v); if(k === a && v > 0) l.e.style.background = CS.rgb(shade([px, py])); else if(v === 1) l.e.style.background = CS.rgb(shade(l.p)); fade(l.h, k < a || q >= 11 ? 1 : 0) });
        DY.forEach(function(e, k){ cls(e, 'on', seg(t0, .10, .92)*10 >= k + .6) }) }
      // b
      var b1 = oc(seg(t1, .10, .30)), xb = io(seg(t2, 0, .14)); fade(Bx, seg(t1, .10, .20)*(1 - xb)); Bx.style.transform = 'translateX(' + (-xb*50).toFixed(1) + 'px)';
      if(t1 > 0 && xb < 1){ put(p1, 0, (1 - b1)*50); put(p2, M ? 0 : 594, (M ? 226 : 0) + (1 - b1)*70); var ch = seg(t1, .24, .74)*6; TK.forEach(function(t, k){ var full = '--' + t[0] + ': ', val = (t[2] || t[1]) + ';', n = Math.floor(cl(ch - k)*(full.length + val.length)), key = n + (t[2] && t1 > .76 + k*.03 ? 'x' : ''); if(R2[k]._k !== key){ R2[k]._k = key; var h = '<i style="background:' + (t[2] || t[1]) + ';opacity:' + (n >= full.length + val.length ? 1 : 0) + '"></i>' + full.slice(0, n) + '<u>' + val.slice(0, Math.max(0, n - full.length)) + '</u>'; R2[k].innerHTML = h } var bad = t[2] && t1 > .76 + k*.03; cls(R2[k], 'bad', bad); cls(R1[k], 'bad', bad) });
        NQ.forEach(function(n){ var u = seg(t1, .76 + n.k*.03, .86 + n.k*.03), y = ry + n.k*rh + (M ? 7 : 6); if(M) put(n.e, 322, 226 + y - 3, Math.max(.01, bk(u)), u > 0 ? 1 : 0); else put(n.e, 543, y, Math.max(.01, bk(u)), u > 0 ? 1 : 0) }) }
      // c, d
      fade(Cx, t2 > .08 ? 1 : 0); if(t2 > .08) CO.forEach(function(c, k){ var u = oc(seg(t2, .10 + k*.04, .40 + k*.04)), v = io(seg(t3, .06 + k*.04, .46 + k*.04)), gr = io(seg(t2, .50 + k*.025, .80 + k*.025)), re = seg(t2, .78 + k*.02, .92 + k*.02), col = CS.mixA(c.h, c.o, v), lt = L(c.l, .72, v), g = gray(lt), sq = 1 - .0*v; put(c.e, c.x, (1 - u)*90, 1, seg(u, 0, .4)); put(c.n, c.x, h3 + (M ? 12 : 16), 1, u); c.fc.style.background = CS.rgb(col); c.fc.style.color = ink(col); c.gy.style.background = CS.rgb(g); c.gy.style.transform = 'translateY(' + ((1 - gr*.5)*100).toFixed(2) + '%)';
        c.gb.style.top = (h3/2 + (M ? 12 : 20)) + 'px'; c.gs.style.top = (h3/2 + (M ? 36 : 60)) + 'px'; c.gb.style.color = c.gs.style.color = ink(g); c.gb.style.opacity = c.gs.style.opacity = re; txt(c.gb, Math.round(lt*100) + '%'); txt(c.cb, Math.round(L(50, 72, v)) + '%'); txt(c.cs, v > .5 ? (M ? 'OKLCH' : 'OKLCH lightness') : (M ? 'HSL' : 'HSL lightness')) }) }
    CS.scene('start', { n: 4, dur: [5200, 4200, 3400, 2600], len: [1.4, 1.3, 1.3, 1.5], w: 1120, h: 410, mw: 350, mh: 452, draw: draw });
  })();

  /* ================= 3. how it works ================= */
  (function(){
    var R = $('sysR'), ST = [0, .157, .30, .632, 1], F = SP.SC;
    function size(s){ var W = R.clientWidth, H = R.clientHeight, m = s.mob; F.classList.toggle('nar', m); var w = m ? 960 : 1200, k = Math.min(W/w, (H - (m ? 10 : 56))/800, 1.2); s.k = k; F.style.width = w + 'px'; F.style.height = '800px'; F._x = (W - w*k)/2; F._y = m ? 0 : (H - 800*k)/2; F._k = k }
    CS.scene('system', { n: 4, dur: [4400, 3800, 7600, 8200], len: [1.2, 1.1, 1.5, 1.6], size: size, draw: function(T){ var i = Math.min(3, Math.floor(T)), u = T - i, a = io(seg(T, 0, .22)); F.style.transform = 'translate3d(' + F._x.toFixed(1) + 'px,' + (F._y + (1 - a)*60).toFixed(1) + 'px,0) scale(' + F._k.toFixed(4) + ')'; SP.sys(T >= 4 ? 1 : L(ST[i], ST[i + 1], u)) } });
  })();

  /* ================= 4. the export ================= */
  (function(){ var ST = [0, .25, .585, 1];
    CS.scene('export', { n: 3, dur: [4200, 5200, 6600], len: [1.2, 1.3, 1.5], w: 1440, h: 900, mw: 760, mh: 860, max: .9, vy: .3, draw: function(T){ var i = Math.min(2, Math.floor(T)); SP.exp(T >= 3 ? 1 : L(ST[i], ST[i + 1], T - i)) } });
  })();

  /* ================= 5. the results ================= */
  (function(){
    var F = $('rsF'), M = innerWidth < 700, A = el('o', '', F), q = M ? 28 : 36, g = M ? 6 : 8, SQ = [], i, B = '#0071e3';
    for(i = 0; i < 80; i++){ var e = el('o wk', '', A); e.style.width = e.style.height = q + 'px'; SQ.push({ e: e, x: (M ? 5 : 60) + (i%10)*(q + g), y: (M ? 0 : 14) + (i/10 | 0)*(q + g), r: ((i*47 + 13)%80)/80, k: i === 0 || i === 10 }) }
    var big = el('o tb', '2 <i class="roll"><i class="rk" style="transition:none;transform:none"><i>weeks</i><i>hours</i></i></i>', A), rk = big.querySelector('.rk'), sub = el('o tbs', 'Ten working days, hour by hour. Spectra gives all but two of them back to the design.', A);
    function R(p, x, y, w, h, rx, f){ return sv('rect', { x: x, y: y, width: w, height: h, rx: rx, fill: f }, p) }
    var FM = SP.FAM, D = [[57, 'Color variables', 'Each one with a light and a dark value.', function(s){ var Z = []; for(var k = 0; k < 57; k++){ var f = k/12 | 0, c = k%12, col = k < 55 ? FM[k/11 | 0].s[k%11].hex : k === 55 ? '#FFFFFF' : '#000000'; Z.push([R(s, c*24, f*24, 19, 19, 5, col), c*24 + 9.5, f*24 + 9.5]); if(k === 55 || k === 0) Z[k][0].setAttribute('stroke', '#d2d2d7') } return function(t){ Z.forEach(function(z, n){ var u = Math.max(.001, bk(seg(t, n*.012, n*.012 + .25))); z[0].setAttribute('transform', 'translate(' + z[1] + ' ' + z[2] + ') scale(' + u.toFixed(3) + ') translate(' + -z[1] + ' ' + -z[2] + ')') }) } }],
      [45, 'Text styles', 'From page title down to caption.', function(s){ var Z = []; for(var k = 0; k < 45; k++){ var c = k%9, r = k/9 | 0, t = sv('text', { x: c*32, y: r*23.5 + 17, 'font-size': 20 - r*2.4, 'font-weight': 300 + (c%5)*100, 'font-family': c > 4 ? 'Newsreader,Georgia,serif' : 'Inter,sans-serif', fill: '#1d1d1f' }, s); t.textContent = 'Aa'; Z.push(t) } return function(t){ Z.forEach(function(z, n){ z.setAttribute('opacity', seg(t, n*.015, n*.015 + .2)) }) } }],
      [50, 'Dimension tokens', 'All built on one 4px base.', function(s){ var Z = []; for(var k = 0; k < 50; k++) Z.push([R(s, k*5.7, 0, 3.4, 1, 1.7, k%5 === 4 ? B : '#c7c7cc'), 5 + k*2.1]); return function(t){ Z.forEach(function(z, n){ var h = Math.max(.1, z[1]*oc(seg(t, n*.012, n*.012 + .3))); z[0].setAttribute('height', h); z[0].setAttribute('y', 114 - h) }) } }]];
    var w = M ? 350 : 360, h = M ? 138 : 372, C = D.map(function(d, k){ var e = el('o rst', '<b>0</b><h3>' + d[1] + '</h3><p>' + d[2] + '</p><div class="ril"></div>', F); e.style.width = w + 'px'; e.style.height = h + 'px'; return { e: e, n: d[0], b: e.firstChild, dr: d[3](sv('svg', { viewBox: '0 0 288 116' }, e.lastChild)), x: M ? 0 : k*380, y: M ? k*150 : 8 } });
    function draw(T){ var t0 = cl(T), t1 = cl(T - 1), x = io(seg(t1, 0, .2)), f = seg(t0, .40, .86); fade(A, 1 - x); A.style.transform = 'translateX(' + (-50*x).toFixed(1) + 'px)';
      SQ.forEach(function(s, k){ var a = oc(seg(t0, (k%10)*.022 + (k/10 | 0)*.008, .14 + (k%10)*.022 + (k/10 | 0)*.008)), o = s.k ? 0 : io(seg(f, s.r*.8, s.r*.8 + .2)), on = s.k ? io(seg(t0, .74, .9)) : 0; put(s.e, s.x, s.y + Math.sin(PI*o)*-14, (.6 + .4*a)*(1 - .16*Math.sin(PI*o)), a); s.e.style.background = s.k ? CS.mix('#d2d2d7', B, on) : CS.mix('#d2d2d7', '#f4f4f6', o) });
      var a = oc(seg(t0, .10, .30)); put(big, M ? 5 : 592, (M ? 292 : 74) + (1 - a)*24, 1, a); rk.style.transform = 'translateY(' + (-io(seg(t0, .66, .88))).toFixed(3) + 'em)'; put(sub, M ? 5 : 600, (M ? 380 : 236) + (1 - oc(seg(t0, .74, .94)))*14, 1, seg(t0, .74, .94));
      C.forEach(function(c, k){ var d = .12 + k*.12, u = oc(seg(t1, d, d + .3)), v = seg(t1, d + .1, d + .6); put(c.e, c.x, c.y + (1 - u)*60, 1, seg(u, 0, .5)); txt(c.b, String(Math.round(c.n*oc(v)))); if(t1 > 0) c.dr(v) }) }
    CS.scene('results', { n: 2, dur: [4000, 3400], len: [1.4, 1.7], w: 1120, h: 392, mw: 350, mh: 446, draw: draw });
  })();

  /* ================= 6. your turn ================= */
  (function(){
    var F = $('tyF'), I = ['hue', 'chr', 'pun', 'bp'].map($), SC = $('scale'), HU = I[0], touched = false, clock = 0, hand = el('hand', '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V10m0-.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-3.8-1.8l-3.2-3.9a1.4 1.4 0 0 1 2.1-1.9L9 14" fill="#fff" stroke="#1d1d1f" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>', HU.parentElement), S;
    HU.style.background = 'linear-gradient(90deg,' + Array.from({ length: 13 }, function(_, i){ return SP.hex(SP.okSafe(.7, .14, i*30)) }).join(',') + ')'; fade(hand, 0);
    var Q = STEPS.map(function(s){ var e = el('st', '<span class="k">' + s + '</span><span class="c"></span><span class="hx"></span>', SC); return { e: e, c: e.children[1], h: e.children[2] } });
    function build(){ var H = +HU.value, C = I[1].value/100, P = I[2].value/100, BP = I[3].value/100; txt($('hueO'), H + '°'); txt($('chrO'), C.toFixed(2)); txt($('punO'), Math.round(P*100) + '%'); txt($('bpO'), Math.round(BP*100) + '%');
      Q.forEach(function(q, i){ var t = i/10, l = .975 - (.855 - BP*.9)*Math.pow(t, .92), b = Math.exp(-Math.pow((t - .5)/.32, 2)), lin = SP.okSafe(l, C*(.22 + .78*b)*(1 + P*b), H + (t - .5)*6), h = SP.hex(lin), w = SP.cr(1, SP.lum(lin)), k = SP.cr(0, SP.lum(lin)); q.e.style.background = h; q.e.style.color = w > k ? '#fff' : '#1d1d1f'; q.c.innerHTML = 'W ' + w.toFixed(1) + '<br>B ' + k.toFixed(1); txt(q.h, h); if(i === 5){ $('seedSw').style.background = h; txt($('seedHex'), h) } }) }
    I.forEach(function(e){ e.addEventListener('input', build); e.addEventListener('pointerdown', stop); e.addEventListener('keydown', stop) }); function stop(){ touched = true; fade(hand, 0) } build();
    var K = [255, 330, 400, 510, 615];
    function draw(T){ var t = cl(T); Q.forEach(function(q, i){ var u = oc(seg(t, .02 + i*.045, .42 + i*.045)); q.e.style.transform = u < 1 ? 'translateY(' + ((1 - u)*104).toFixed(2) + '%)' : '' }); [].forEach.call(F.children[1].children, function(e, i){ var u = oc(seg(t, .5 + i*.05, .8 + i*.05)); fade(e, u); e.style.transform = u < 1 ? 'translateY(' + ((1 - u)*20).toFixed(1) + 'px)' : '' }); fade(F.children[2], seg(t, .76, 1)) }
    CS.scene('try', { n: 1, dur: [2600], len: [1.5], w: 1120, h: 474, mw: 350, mh: 520, draw: draw, live: function(s, ts, dt){ if(s.T < 1){ clock = 0; return false } if(touched || CS.RMS) return false; clock += dt; var u = seg(clock, 900, 7400)*4, k = Math.min(3, Math.floor(u)), h = L(K[k], K[k + 1], io(u - k)); HU.value = Math.round(h % 360); build(); var w = HU.offsetWidth; hand.style.transform = 'translate(' + (13 + (w - 26)*HU.value/360 - 16).toFixed(1) + 'px,0)'; fade(hand, seg(clock, 500, 900)*(1 - seg(clock, 7500, 7900))); if(clock > 12000) clock = 0; return true } });
  })();

  CS.start(); CS.panel(); addEventListener('load', function(){ setTimeout(CS.warm, 1400) });
})();
