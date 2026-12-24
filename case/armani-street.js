/* Armani/Casa: the same street, everywhere. Houses from six cities in the hand of the palazzo drawing, and one WebGL canvas that draws them,
   the crowd at the door and the one light that is on in each house.
   A house is a list of lines: x to the right, y up from the pavement, one unit is one pixel on a 1512 wide window. */
var STREET = (function(){
  function sheet(w){
    var S = [], P = { S: S, w: w, win: [], out: [] };
    var ln = P.ln = function(x1, y1, x2, y2, o){ if(Math.abs(x1 - x2) + Math.abs(y1 - y2) > .05) S.push([x1, y1, x2, y2, o == null ? 1 : o]) };
    P.h = function(a, b, y, o){ ln(a, y, b, y, o) }; P.v = function(x, a, b, o){ ln(x, a, x, b, o) };
    P.r = function(x1, y1, x2, y2, o){ ln(x1, y1, x1, y2, o); ln(x1, y2, x2, y2, o); ln(x2, y2, x2, y1, o); ln(x2, y1, x1, y1, o) };
    P.po = function(p, open, o){ for(var i = 0; i < p.length - (open ? 1 : 0); i++){ var a = p[i], b = p[(i + 1) % p.length]; ln(a[0], a[1], b[0], b[1], o) } };
    P.arc = function(cx, cy, rx, a0, a1, n, o, ry){ P.po(P.ap(cx, cy, rx, a0, a1, n, ry), 1, o) };
    P.ap = function(cx, cy, rx, a0, a1, n, ry){ var p = []; for(var i = 0; i <= n; i++){ var t = (a0 + (a1 - a0)*i/n)*Math.PI/180; p.push([cx + rx*Math.cos(t), cy + (ry == null ? rx : ry)*Math.sin(t)]) } return p };
    P.qp = function(a, b, c, n){ var p = []; for(var i = 0; i <= n; i++){ var t = i/n, k = 1 - t; p.push([k*k*a[0] + 2*k*t*b[0] + t*t*c[0], k*k*a[1] + 2*k*t*b[1] + t*t*c[1]]) } return p };
    // what stands in front hides what is behind: every line so far loses the part inside this convex shape
    P.cut = function(q, from){ var A = 0, i, n = q.length; for(i = 0; i < n; i++){ var a = q[i], b = q[(i + 1) % n]; A += a[0]*b[1] - b[0]*a[1] } if(A < 0) q = q.slice().reverse();
      var old = S.splice(from || 0, S.length); old.forEach(function(s){ var t0 = 0, t1 = 1, dx = s[2] - s[0], dy = s[3] - s[1], out = false; for(var i = 0; i < n && !out; i++){ var a = q[i], b = q[(i + 1) % n], nx = -(b[1] - a[1]), ny = b[0] - a[0], d = (s[0] - a[0])*nx + (s[1] - a[1])*ny - 1e-6, e = dx*nx + dy*ny; if(Math.abs(e) < 1e-9){ if(d <= 0) out = true } else { var t = -d/e; if(e > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t) } }
        if(out || t0 >= t1){ S.push(s); return } if(t0 > .001) ln(s[0], s[1], s[0] + dx*t0, s[1] + dy*t0, s[4]); if(t1 < .999) ln(s[0] + dx*t1, s[1] + dy*t1, s[2], s[3], s[4]) }) };
    P.cr = function(x1, y1, x2, y2, f){ P.cut([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], f) };
    // a sash window: frame, panes, sill
    P.sash = function(x, y, w, h, nx, ny, k){ k = k || {}; P.r(x, y, x + w, y + h); if(k.in !== 0) P.r(x + 1.5, y + 1.5, x + w - 1.5, y + h - 1.5, .6); var i; for(i = 1; i < nx; i++) P.v(x + w*i/nx, y + 1.5, y + h - 1.5, .6); for(i = 1; i < ny; i++) P.h(x + 1.5, x + w - 1.5, y + h*i/ny, ny > 1 && i === ny/2 ? .9 : .6); if(k.sill !== 0) P.r(x - 2, y - 2, x + w + 2, y) };
    P.door = function(x, y, w, h, t){ P.r(x, y, x + w, y + h); if(t){ P.h(x, x + w, y + h - t); P.v(x + w/2, y + h - t, y + h, .6) } var top = y + h - (t || 0); P.r(x + 2, y + h*.40, x + w - 2, top - 2, .7); P.r(x + 2, y + 2, x + w - 2, y + h*.40 - 2.5, .7); P.v(x + w - 1.2, y + h*.34, y + h*.38) };
    P.rail = function(x0, x1, y, h, g, o){ P.cr(x0, y, x1, y + h); P.h(x0, x1, y + h); P.h(x0, x1, y + h - 1.6, .8); P.h(x0, x1, y + 1.4, .8); var n = Math.max(1, Math.round((x1 - x0)/g)); for(var i = 0; i <= n; i++) P.v(x0 + (x1 - x0)*i/n, y, y + h, i && i < n ? o || .7 : 1) };
    return P }

  // Montréal: a triplex, one flat to a floor, and the stairs to the second one outside
  function montreal(){
    var W = 118, F = 43, B = 9, P = sheet(W), i, x, y, top = B + 3*F + 7;
    P.v(0, 0, top); P.v(W, 0, top); P.h(0, W, 0); P.h(0, W, B - 2, .6);
    for(i = 0; i < 3; i++){ y = B + i*F;
      [11, 24.5].forEach(function(x){ P.sash(x, y + 9, 12, 26, 1, 2, { sill: 0 }) }); P.r(9, y + 7, 38.5, y + 9); P.r(9, y + 35, 38.5, y + 39, .8); P.v(23.7, y + 35, y + 39, .8);
      if(i === 1){ P.door(50, y, 12.5, 34, 7); P.door(65, y, 12.5, 34, 7) } else P.door(i ? 54 : 52, y, 13, 34, 7); P.r(i === 1 ? 48.5 : i ? 52.5 : 50.5, y + 34, i === 1 ? 79 : i ? 68.5 : 66.5, y + 37.5, .8);
      P.sash(88, y + 9, 17, 26, 2, 2); P.r(86, y + 35, 107, y + 39, .8); P.v(96.5, y + 35, y + 39, .8) }
    P.r(80, 1.5, 104, 6, .7); for(i = 1; i < 5; i++) P.v(80 + i*4.8, 1.5, 6, .6);
    // the cornice and its little pediment
    P.r(-3, top, W + 3, top + 2.5); P.r(-4.5, top + 2.5, W + 4.5, top + 5.5); for(i = 0; i < 24; i++) P.r(3 + i*4.82, top - 3.2, 5 + i*4.82, top, .55); for(i = 0; i < 5; i++){ x = 2 + i*27.5; P.cr(x, top - 6.5, x + 4, top); P.r(x, top - 6.5, x + 4, top) }
    P.v(2, top + 5.5, top + 14); P.v(W - 2, top + 5.5, top + 14); P.h(2, 34, top + 14); P.h(W - 34, W - 2, top + 14); P.h(2, W - 2, top + 8.5, .5);
    var p = P.qp([34, top + 14], [41, top + 15], [43, top + 21], 5).concat(P.ap(W/2, top + 21, 16, 180, 0, 14, 11), P.qp([W - 43, top + 21], [W - 41, top + 15], [W - 34, top + 14], 5)); P.po(p, 1); P.arc(W/2, top + 21, 12.5, 180, 0, 12, .7, 8); P.arc(W/2, top + 18, 4.2, 0, 360, 14); P.h(42, W - 42, top + 11.5, .6);
    [4, W - 4].forEach(function(x){ P.r(x - 2, top + 14, x + 2, top + 16.5); P.arc(x, top + 18.7, 2.1, 0, 360, 10) });
    // the balconies, one over the other
    [2, 1].forEach(function(i){ y = B + i*F; P.cr(44, y - 3, W - 3, y); P.r(44, y - 3, W - 3, y); P.rail(i === 1 ? 57 : 44, W - 3, y, 12, 3.5) }); y = B + F;
    P.rail(44, 57, y, 12, 3.3); [45, W - 5].forEach(function(x){ P.cr(x, y + 12, x + 1.6, y + F - 3); P.v(x, y + 12, y + F - 3); P.v(x + 1.6, y + 12, y + F - 3); P.cr(x, 0, x + 1.6, y - 3); if(x > 60){ P.v(x, 0, y - 3); P.v(x + 1.6, 0, y - 3) } }); [44, W - 3].forEach(function(x, k){ var s = k ? -1 : 1; P.po(P.qp([x + s*2.6, y + F - 9], [x + s*3, y + F - 4], [x + s*8, y + F - 3], 4), 1, .7) });
    // the stairs: straight down from the balcony, then a quarter turn towards the pavement. Worked out in plan, seen from the front
    var n = 15, run = 7, R = 17, w2 = 5.5, xc = 24, rise = (y - 1)/n, st = []; for(i = 0; i <= n; i++){ var a, c; if(i <= run){ a = 44 + (xc - 44)*i/run; c = [a, a] } else { var f = (i - run)/(n - run)*Math.PI/2; c = [xc - (R - w2)*Math.sin(f), xc - (R + w2)*Math.sin(f)] } st.push([c[0], c[1], y - i*rise]) }
    for(i = 0; i < n; i++){ var s = st[i], t = st[i + 1], xs = [s[0], s[1], t[0], t[1]], lo = Math.min.apply(0, xs), hi = Math.max.apply(0, xs), yt = t[2]; P.cut([[Math.min(t[0], t[1]), yt - 2.4], [Math.max(s[0], s[1]), s[2] - 2.4], [Math.max(s[0], s[1]), s[2] + 11], [Math.min(t[0], t[1]), yt + 11]].filter(function(p, k, l){ return !k || p[0] !== l[k - 1][0] || p[1] !== l[k - 1][1] })) }
    [0, 1].forEach(function(k){ for(i = 0; i < n; i++){ var s = st[i], t = st[i + 1]; if(k && i < run) continue; P.ln(s[k], Math.max(0, s[2] - 2), t[k], Math.max(0, t[2] - 2)); P.ln(s[k], s[2] + 11, t[k], t[2] + 11); P.v(t[k], t[2] - 1, t[2] + 11, .6) } });
    for(i = 0; i < n; i++){ var s = st[i], t = st[i + 1], xs = [s[0], s[1], t[0], t[1]]; P.h(Math.max.apply(0, xs), Math.min.apply(0, xs), t[2] + rise*.1, .85) } var e = st[n]; [0, 1].forEach(function(k){ P.r(e[k] - .9, 0, e[k] + .9, e[2] + 12.5); P.arc(e[k], e[2] + 14, 1.5, 0, 360, 8) });
    // two steps to the front door
    P.r(49, 0, 69.5, 4.5); P.r(51, 4.5, 67.5, B); P.win = [[24.5, B + 2*F + 9, 12, 26, 1, 2], [88, B + F + 9 + 3, 17, 23, 2, 2]]; P.top = top + 32; P.mid = W/2; return P }

  // New York: a walk-up with its fire escape, a shop below and a water tank on top
  function newyork(fl){
    fl = fl || 5; var W = 100, B = 44, F = 39, P = sheet(W), top = B + fl*F, i, j, x, y, C = [19, 50, 81];
    P.v(0, 0, top + 2); P.v(W, 0, top + 2); P.h(0, W, 0);
    for(i = 0; i < fl; i++){ y = B + i*F; C.forEach(function(c){ P.sash(c - 8.5, y + 7, 17, 25, 1, 2); if(i === 0 || i === fl - 1){ P.po(P.qp([c - 10.5, y + 32], [c, y + 38.5], [c + 10.5, y + 32], 8), 1, .9); P.h(c - 10.5, c + 10.5, y + 32) } else { P.r(c - 11, y + 32.5, c + 11, y + 36, .85); P.po([[c - 2, y + 32.5], [c - 2.8, y + 37.5], [c + 2.8, y + 37.5], [c + 2, y + 32.5]], 1, .8) } }); if(i) P.h(0, W, y + 1.5, .35) }
    // the cornice
    P.h(0, W, top + 2); P.h(-1, W + 1, top + 4, .7); for(i = 0; i < 9; i++){ x = 1 + i*11.9; P.po(P.qp([x, top - 2], [x - .5, top + 6], [x, top + 12], 4), 1, .85); P.po(P.qp([x + 3.2, top - 2], [x + 3.6, top + 6], [x + 3.2, top + 12], 4), 1, .85); P.h(x, x + 3.2, top - 2, .85) } P.po([[-1, top + 4], [-1, top + 8], [-5, top + 12], [-6.5, top + 12], [-6.5, top + 16], [W + 6.5, top + 16], [W + 6.5, top + 12], [W + 5, top + 12], [W + 1, top + 8], [W + 1, top + 4]], 1); P.h(-6.5, W + 6.5, top + 12); P.h(-6.5, W + 6.5, top + 14, .5);
    // the shop: columns, glass, an awning
    P.cr(-2, 38, W + 2, B); P.r(-2, 38, W + 2, B); P.h(-2, W + 2, 40, .6); [2, 33, 62, 93].forEach(function(x){ P.r(x, 0, x + 5, 38); P.r(x - 1, 34, x + 6, 38, .8); P.r(x - .8, 0, x + 5.8, 4, .8); P.v(x + 2.5, 5, 33, .4) }); P.r(9, 7, 31, 34); P.r(69, 7, 91, 34); P.h(9, 31, 26, .7); P.h(69, 91, 26, .7); P.r(10.5, 1.5, 29.5, 5.5, .6); P.r(70.5, 1.5, 89.5, 5.5, .6); P.v(20, 7, 26, .6); P.v(80, 7, 26, .6); P.door(43.5, 0, 13, 33, 6);
    P.cr(65, 22, 97, 35); P.po([[67, 35], [95, 35], [97, 24.5], [65, 24.5]]); for(i = 1; i < 8; i++) P.ln(67 + i*3.5, 35, 65 + i*4, 24.5, .8); for(i = 0; i < 8; i++) P.po(P.qp([65 + i*4, 24.5], [67 + i*4, 20.5], [69 + i*4, 24.5], 3), 1, .9);
    // the fire escape
    for(i = 0; i < fl; i++){ y = B + i*F + 4; P.cr(36, y - 2.5, 94, y); P.r(36, y - 2.5, 94, y); P.po([[40, y - 2.5], [36.5, y - 8]], 1, .8); P.po([[90, y - 2.5], [93.5, y - 8]], 1, .8) }
    for(i = 0; i < fl - 1; i++){ y = B + i*F + 4; var a = i % 2 ? 82 : 43, b = i % 2 ? 52 : 73, y1 = y + F - 2.5, d = a < b ? 5 : -5, q = [[a, y], [a + d, y], [b + d, y1], [b, y1]]; P.cut(q); P.ln(a, y, b, y1); P.ln(a + d, y, b + d, y1); for(j = 1; j < 11; j++){ var t = j/11; P.h(a + (b - a)*t, a + d + (b - a)*t, y + (y1 - y)*t, .75) } P.ln(a + d*1.2, y + 9, b + d*1.2, y1, .55) }
    for(i = 0; i < fl; i++){ y = B + i*F + 4; P.rail(36, 94, y, 10.5, 4.14) }
    x = 87; y = B + (fl - 1)*F + 4; P.cr(x, y + 10.5, x + 5, top + 23); P.v(x, y, top + 21); P.v(x + 5, y, top + 21); P.arc(x + 2.5, top + 21, 2.5, 180, 0, 6); for(j = y + 13; j < top + 20; j += 3.6) P.h(x, x + 5, j, .8);
    P.cr(39, 17, 43.5, B + 1.5); P.v(39, 17, B + 1.5); P.v(43.5, 17, B + 1.5); for(j = 19; j < B; j += 3.6) P.h(39, 43.5, j, .8);
    // the water tank
    y = top + 16; P.po([[27, y], [31, y + 25]], 1); P.po([[61, y], [57, y + 25]], 1); P.po([[41, y], [41, y + 25]], 1, .8); P.po([[47, y], [47, y + 25]], 1, .8); P.ln(28.5, y + 9, 57.5, y + 24, .6); P.ln(59.5, y + 9, 30.5, y + 24, .6); P.h(28.8, 59.2, y + 11, .8); P.r(25, y + 25, 63, y + 27.5); P.r(27.5, y + 27.5, 60.5, y + 56); for(i = 1; i < 9; i++) P.v(27.5 + i*3.667, y + 27.5, y + 56, .5); [32, 38, 45, 52].forEach(function(d){ P.h(27.5, 60.5, y + d, .9) }); P.po([[24.5, y + 56], [44, y + 70], [63.5, y + 56]]); P.ln(36, y + 56, 44, y + 70, .5); P.ln(52, y + 56, 44, y + 70, .5); P.arc(44, y + 71.5, 1.5, 0, 360, 8);
    P.r(72, y, 82, y + 15); P.r(70.8, y + 15, 83.2, y + 17.5); P.r(74, y + 17.5, 76, y + 22, .9); P.r(78, y + 17.5, 80, y + 22, .9);
    P.win = [[C[0] - 8.5, B + Math.min(3, fl - 1)*F + 7, 17, 25, 1, 2], [C[0] - 8.5, B + F + 7, 17, 25, 1, 2]]; P.top = top + 88; P.mid = W/2; return P }

  // London: three houses of a terrace
  function london(){
    var w = 42, n = 3, W = w*n, P = sheet(W), i, j, k, x, y; P.h(0, W, 0); P.v(0, 0, 131); P.v(W, 0, 131);
    for(y = 9; y < 37; y += 5.4) P.h(0, W, y, .38); [38, 40].forEach(function(y){ P.h(-1, W + 1, y) }); P.v(-1, 38, 40); P.v(W + 1, 38, 40); P.h(-2, W + 2, 104); P.h(-3, W + 3, 106.5); P.h(-3, W + 3, 109); P.v(-3, 106.5, 109); P.v(W + 3, 106.5, 109); for(i = 0; i < 31; i++) P.v(2 + i*4.07, 104, 106.5, .5); P.h(-1, W + 1, 131); P.h(-1, W + 1, 128.5, .8); P.v(-1, 128.5, 131); P.v(W + 1, 128.5, 131);
    for(i = 1; i < n; i++) P.v(i*w, 40, 104, .55);
    for(i = 0; i < n; i++){ x = i*w; [[43, 26, 1.5, 4], [77, 20, 1.5, 4], [111, 12.5, 1.5, 2]].forEach(function(f, k){ [x + 6.5, x + 24].forEach(function(c){ P.sash(c, f[0], 11.5, f[1], 3, f[3], { in: 0 }); if(k === 0){ P.r(c - 2, f[0] + 26, c + 13.5, f[0] + 28.5, .9); P.h(c - 3, c + 14.5, f[0] + 30) } else if(k === 1) P.r(c - 1.5, f[0] + 20, c + 13, f[0] + 23, .7) }) });
      // the balcony of the first floor
      P.cr(x + 3.5, 40, x + w - 3.5, 49); P.rail(x + 3.5, x + w - 3.5, 40, 8.5, 2.5, .6);
      // ground floor: a window, and the door under its fanlight
      P.cr(x + 5, 10, x + 18, 34); P.sash(x + 6, 12, 11.5, 21, 3, 4, { in: 0 }); var d = x + 23, q = P.ap(d + 6.5, 27.5, 9, 180, 0, 12).concat([[d + 15.5, 0], [d - 2.5, 0]]); P.cut(q); P.v(d - 2.5, 5, 27.5); P.v(d + 15.5, 5, 27.5); P.arc(d + 6.5, 27.5, 9, 180, 0, 14); P.arc(d + 6.5, 27.5, 6.5, 180, 0, 12); P.arc(d + 6.5, 27.5, 2.2, 180, 0, 6, .8); for(k = 1; k < 6; k++){ var a = k*Math.PI/6; P.ln(d + 6.5 + 2.2*Math.cos(a), 27.5 + 2.2*Math.sin(a), d + 6.5 + 6.5*Math.cos(a), 27.5 + 6.5*Math.sin(a), .7) } P.h(d - 2.5, d + 15.5, 27.5);
      P.r(d, 5, d + 13, 27.5); [[7, 12], [13.5, 19], [20.5, 25.8]].forEach(function(r){ P.r(d + 2, r[0], d + 5.7, r[1], .75); P.r(d + 7.3, r[0], d + 11, r[1], .75) }); P.arc(d + 6.5, 19.8, .7, 0, 360, 6); P.r(d - 3.5, 2.5, d + 16.5, 5); P.r(d - 4.5, 0, d + 17.5, 2.5);
      // railings with spears
      P.cr(x + 1, 0, x + 18, 11); P.h(x + 1, x + 18, 9); P.h(x + 1, x + 18, 1.8, .8); for(k = 0; k < 8; k++){ var c = x + 1 + k*2.43; P.v(c, 0, 11.2, .75) } }
    // chimneys on the walls between the houses
    [2, w, 2*w, W - 2].forEach(function(c, i){ var h = i % 3 ? 7.5 : 6; c += i === 0 ? 4 : i === 3 ? -4 : 0; P.r(c - h, 131, c + h, 147); P.r(c - h - 1.3, 147, c + h + 1.3, 149.5); for(var k = 0; k < (i % 3 ? 4 : 3); k++){ var g = c - h + 1.4 + k*((2*h - 2.8 - 2.6)/((i % 3 ? 4 : 3) - 1)); P.po([[g, 149.5], [g + .4, 154.5], [g + 2.2, 154.5], [g + 2.6, 149.5]], 1) } P.h(c - h, c + h, 135, .4); P.h(c - h, c + h, 139, .4); P.h(c - h, c + h, 143, .4) });
    P.win = [[w + 6.5, 48.5, 11.5, 20.5, 3, 3], [2*w + 24, 77, 11.5, 20, 3, 4]]; P.top = 155; P.mid = W/2; return P }

  // Dubai: a tower that turns as it climbs, and at its foot a house with a wind tower
  function dubai(fl){
    fl = fl || 38; var P = sheet(170), a = 50, R = a/Math.SQRT2, fh = 8.6, cx = 37, y0 = 18, tw = 78*Math.PI/180, th0 = 4*Math.PI/180, i, j, k, M = 5; P.h(0, 170, 0);
    var X = function(t, f){ var th = th0 + tw*t, c = [135, 45, -45].map(function(d){ return cx + R*Math.cos(th + d*Math.PI/180) }); return f <= 1 ? c[0] + (c[1] - c[0])*f : c[1] + (c[2] - c[1])*(f - 1) }, Y = function(t){ return y0 + t*fl*fh };
    for(i = 0; i <= fl; i++) P.h(X(i/fl, 0), X(i/fl, 2), Y(i/fl), i % 10 === 0 ? .9 : .5);
    for(j = 0; j <= 2*M; j++){ var f = j/M, big = j % M === 0; for(i = 0; i < fl; i++){ var t = i/fl, u = (i + 1)/fl, gap = Math.abs(X(t, f <= 1 ? 1 : 2) - X(t, f <= 1 ? 0 : 1))/M; P.ln(X(t, f), Y(t), X(u, f), Y(u), big ? 1 : .6*Math.min(1, gap/5)) } }
    // the crown, two floors of frame against the sky, and a mast
    var c1 = 1 + 2.4/fl; [0, .5, 1, 1.5, 2].forEach(function(f){ P.ln(X(1, f), Y(1), X(c1, f), Y(c1), f % 1 ? .6 : 1) }); P.h(X(c1, 0), X(c1, 2), Y(c1)); P.v(cx + 2, Y(c1), Y(c1) + 26); P.h(cx - 1, cx + 5, Y(c1) + 8, .7);
    // its base
    P.r(1, 0, 73, 14); P.r(-1, 14, 75, 18); for(i = 0; i < 8; i++) P.r(4 + i*9.2, 0, 6 + i*9.2, 14, .8); P.h(1, 73, 10.5, .5);
    // the old house
    var x = 82, h = 45; P.r(x, 0, x + 60, h); P.h(x, x + 60, h - 4, .7); for(i = 0; i < 10; i++) P.po([[x + i*6, h], [x + i*6, h + 3.5], [x + 1.5 + i*6, h + 3.5], [x + 3 + i*6, h + 6], [x + 4.5 + i*6, h + 3.5], [x + 6 + i*6, h + 3.5], [x + 6 + i*6, h]], 1, .9);
    [x + 6, x + 42].forEach(function(c){ P.r(c, 14, c + 11, 30); P.v(c + 5.5, 14, 30, .8); P.r(c - 1.5, 12, c + 12.5, 14); for(var k = 1; k < 6; k++){ P.h(c + 1, c + 4.7, 14 + k*2.7, .5); P.h(c + 6.3, c + 10, 14 + k*2.7, .5) } }); P.arc(x + 11.5, 33.5, 5.5, 180, 0, 8, .8); P.h(x + 6, x + 17, 33.5, .8); P.arc(x + 47.5, 33.5, 5.5, 180, 0, 8, .8); P.h(x + 42, x + 53, 33.5, .8);
    P.po([[x + 22, 0], [x + 22, 22]].concat(P.qp([x + 22, 22], [x + 22.5, 28], [x + 29.5, 32], 5), P.qp([x + 29.5, 32], [x + 36.5, 28], [x + 37, 22], 5), [[x + 37, 0]]), 1); P.r(x + 24, 0, x + 35, 21); P.v(x + 29.5, 0, 21); [5, 11, 17].forEach(function(y){ P.arc(x + 26.7, y, .8, 0, 360, 6, .8); P.arc(x + 32.3, y, .8, 0, 360, 6, .8) });
    // the wind tower catches the breeze through tall openings; its beams stick out
    var u = x + 5, b = h, T = 104; P.cr(u, b, u + 24, T); P.v(u, b, T); P.v(u + 24, b, T); P.r(u - 1.5, T, u + 25.5, T + 3); P.h(u, u + 24, 62); P.h(u, u + 24, 97, .8); for(i = 0; i < 4; i++){ var g = u + 2.4 + i*5.15; P.v(g, 65, 90); P.v(g + 3.7, 65, 90); P.arc(g + 1.85, 90, 1.85, 180, 0, 6); P.h(g, g + 3.7, 65); P.h(g, g + 3.7, 77.5, .6) } [58, 93.5].forEach(function(y){ for(var i = 0; i < 5; i++) P.arc(u + 3 + i*4.5, y, .9, 0, 360, 7, .9) }); for(i = 0; i < 6; i++) P.po([[u + i*4, T + 3], [u + i*4 + 2, T + 6], [u + i*4 + 4, T + 3]], 1, .8);
    // a date palm
    var px = 149, py = 66; P.cut([[px - 2.6, 0], [px + 2.6, 0], [px + 1.7, py], [px - 1.7, py]]); P.ln(px - 2.6, 0, px - 1.5, py); P.ln(px + 2.6, 0, px + 1.5, py); for(i = 1; i < 15; i++) P.po([[px - 2.4 + i*.05, i*4.3], [px, i*4.3 - 1.6], [px + 2.4 - i*.05, i*4.3]], 1, .6);
    [[-26, -9, -13, 16], [-23, 6, -10, 20], [-14, 19, -5, 20], [2, 24, 0, 14], [16, 18, 6, 20], [23, 5, 11, 20], [25, -10, 14, 16], [-15, -17, -10, 6], [14, -18, 10, 6]].forEach(function(f){ var q = P.qp([px, py], [px + f[2], py + f[3]], [px + f[0], py + f[1]], 9); P.po(q, 1); for(var i = 2; i < q.length; i++){ var d = [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]], l = Math.hypot(d[0], d[1]), s = 5.2*(1 - Math.pow(i/9 - .45, 2)); [-1, 1].forEach(function(k){ P.ln(q[i][0], q[i][1], q[i][0] - d[0]/l*-s*.55 + d[1]/l*k*s*.7, q[i][1] + d[1]/l*s*.55 - d[0]/l*k*s*.7 - 1.2, .7) }) } });
    var lit = function(i, j){ var t = (i + .5)/fl, f = j/M, x0 = X(t, f), x1 = X(t, f + 2/M); return [x0, y0 + i*fh, x1 - x0, fh, 2, 1] }; P.win = [lit(Math.round(fl*.60), 3), lit(Math.round(fl*.34), 1)]; P.top = Y(c1) + 26; P.mid = 76; return P }

  // Tokyo: a narrow building with a café below, its sign, and the wires of the street
  function tokyo(){
    var W = 76, B = 34, F = 31, fl = 5, P = sheet(W + 14), top = B + fl*F, i, j, x, y; P.h(0, W + 14, 0); P.v(0, 0, top); P.v(W, 0, top);
    for(i = 0; i < fl; i++){ y = B + i*F; P.h(0, W, y); P.h(0, W, y - 2.5, .7); P.r(5, y, 49, y + 25, .9); for(j = 1; j < 4; j++) P.v(5 + j*11, y, y + 25, j === 2 ? .9 : .7); P.h(5, 49, y + 25 - 5, .5);
      P.r(58, y + 13, 68, y + 25); P.v(63, y + 13, y + 25, .6); P.h(56.5, 69.5, y + 12);
      P.rail(2, 52, y, 10.5, 3.57, .55); if(i === 1 || i === 3){ P.h(4, 50, y + 22.5, .9); (i === 1 ? [[8, 7, 10], [17, 5, 8], [24, 8, 11]] : [[28, 6, 9], [36, 8, 11]]).forEach(function(t){ P.cr(t[0], y + 22.5 - t[2], t[0] + t[1], y + 22.5); P.r(t[0], y + 22.5 - t[2], t[0] + t[1], y + 22.5) }) }
      P.r(57, y + 1, 70, y + 10); P.arc(62, y + 5.5, 3.3, 0, 360, 12); P.arc(62, y + 5.5, 1, 0, 360, 6, .7); P.v(67, y + 2.5, y + 8.5, .6); P.v(68.5, y + 2.5, y + 8.5, .6); P.po([[70, y + 7], [72.5, y + 7], [72.5, y + F]], 1, .6) }
    P.h(-1.5, W + 1.5, top); P.h(-1.5, W + 1.5, top + 3.5); P.v(-1.5, top, top + 3.5); P.v(W + 1.5, top, top + 3.5); P.rail(2, W - 2, top + 3.5, 8, 6, .7);
    // on the roof
    P.cr(10, top + 3.5, 34, top + 26); P.v(12, top + 3.5, top + 9); P.v(32, top + 3.5, top + 9); P.r(10, top + 9, 34, top + 24); P.h(10, 34, top + 14, .6); P.h(10, 34, top + 19, .6); P.po([[10, top + 24], [22, top + 28], [34, top + 24]], 1); x = 60; P.v(x, top + 3.5, top + 36); [[33, 8], [29, 7], [25, 6], [21, 5]].forEach(function(a){ P.h(x - a[1], x + a[1], top + a[0], .9) }); 
    // the café: a curtain at the door, and the machine that never closes
    P.r(4, 0, 50, 27); P.h(4, 50, 23.5, .8); P.v(28, 0, 23.5); P.v(16, 0, 14, .7); P.v(39, 0, 14, .7); P.h(4, 50, 4, .5); P.cr(6, 12.5, 48, 22.5); P.h(5, 49, 22.5); for(i = 0; i < 4; i++) P.r(6.5 + i*10.5, 12.5, 16 + i*10.5, 22.5); P.arc(11.2, 17.5, 2.5, 0, 360, 10, .8); P.arc(42.7, 17.5, 2.5, 0, 360, 10, .8);
    P.r(55, 0, 71, 27); P.r(57, 11.5, 69, 25, .9); [15.7, 20].forEach(function(y){ P.h(57, 69, y, .8) }); [12.3, 16.5, 20.8].forEach(function(y){ for(var i = 0; i < 4; i++) P.r(58 + i*2.8, y, 59.6 + i*2.8, y + 2.7, .7) }); P.r(58, 2.5, 65, 5.5, .8); P.r(67, 6, 69, 10, .7);
    // the sign says coffee
    x = W; P.r(x + 1.5, 74, x + 14, 158); P.r(x + 2.8, 75.3, x + 12.7, 156.7, .5); P.h(x, x + 1.5, 90); P.h(x, x + 1.5, 142); var g = x + 4.3; P.po([[g, 152], [g + 6.5, 152], [g + 6.5, 144], [g, 144]], 1); P.v(g + 3.3, 137, 125); P.po([[g + .4, 118], [g + .4, 110.5], [g + 6.5, 110.5]], 1); P.ln(g + .4, 114.8, g + 6, 116.5); P.v(g + 3.3, 103, 91); P.arc(g + 3.3, 82, 2.8, 0, 360, 10, .8);
    // the pole and what hangs from it
    x = -22; P.v(x - 1.3, 0, 142); P.v(x + 1.3, 0, 142); P.h(x - 1.3, x + 1.3, 142); [[136, 12], [128, 10]].forEach(function(a){ P.r(x - a[1], a[0], x + a[1], a[0] + 1.8); [-.85, -.45, .45, .85].forEach(function(k){ P.v(x + a[1]*k, a[0] + 1.8, a[0] + 4.5) }) }); P.cr(x + 1.3, 104, x + 9.5, 120); P.r(x + 2.5, 104, x + 9.5, 119); P.h(x + 2.5, x + 9.5, 115.5, .7); P.v(x + 4.8, 104, 115.5, .5); P.v(x + 7.2, 104, 115.5, .5); P.v(x + 6, 119, 128, .7);
    [[x - 10.2, 140.5, 58, 14], [x - 5.4, 140.5, 60, 19], [x - 8.5, 132.5, 56, 12]].forEach(function(a){ var q = P.qp([a[0], a[1]], [a[0] - a[2]*.5, a[1] - a[3]], [a[0] - a[2], a[1] - a[3]*.55], 9); for(var i = 0; i < 9; i++) P.ln(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], .8*(1 - (i + .5)/9)) }); P.po(P.qp([x + 10.2, 140.5], [x + 18, 134], [0, top - 34], 5), 1, .8); P.po(P.qp([x + 8.5, 132.5], [x + 17, 124], [0, top - 40], 5), 1, .7);
    P.win = [[5, B + 2*F + 10.7, 22, 14.17, 2, 1], [27, B + 4*F + 10.5, 22, 14.5, 2, 1]]; P.top = top + 38; P.mid = W/2; P.x0 = -34; return P }

  // Sydney: two terrace houses with their iron lace
  function sydney(){
    var w = 53, W = w*2, B = 5, F = 44, P = sheet(W), top = 92, q, i, k, x, y; P.h(0, W, 0); P.v(0, 0, top + 12); P.v(W, 0, top + 12);
    P.r(W - 15, top + 12, W - 5, top + 29); P.r(W - 16, top + 29, W - 4, top + 31.5); [W - 13.8, W - 9.2].forEach(function(x){ P.po([[x, top + 31.5], [x + .4, top + 36], [x + 2.6, top + 36], [x + 3, top + 31.5]], 1) });
    function lace(x0, x1, y, h){ var n = Math.round((x1 - x0)/6.6), g = (x1 - x0)/n; P.h(x0, x1, y); P.h(x0, x1, y - 1.5, .7); for(var i = 0; i < n; i++){ var c = x0 + (i + .5)*g; P.arc(c, y - 1.5, g/2, 180, 360, 7, .85, h); P.arc(c, y - 1.5 - h*.45, g*.17, 0, 360, 6, .8); P.v(x0 + i*g, y - 1.5, y - 3.8, .7) } }
    for(q = 0; q < 2; q++){ x = q*w; var l = x + 3.5, r = x + w - 3.5;
      // upstairs: two pairs of doors with shutters
      y = B + F; [x + 9, x + 30.5].forEach(function(c){ P.r(c, y, c + 13.5, y + 30); P.v(c + 6.75, y, y + 30); for(k = 0; k < 2; k++){ P.r(c + 1.2 + k*6.75, y + 11.5, c + 5.6 + k*6.75, y + 28.5, .7); P.h(c + 1.2 + k*6.75, c + 5.6 + k*6.75, y + 20, .7) } P.r(c - 1.2, y + 30, c + 14.7, y + 32, .8) });
      // downstairs: the door and a tall window
      P.door(x + 9, B, 13, 33, 6.5); P.sash(x + 30, B + 8, 14, 25, 2, 2); P.r(x + 28.5, B + 33, x + 45.5, B + 35, .8);
      // the veranda: its roof, two posts, the lace
      P.po(P.qp([l - 3, top - 10], [l - 1, top - 3], [l + 3, top - 2], 5), 1); P.po(P.qp([r + 3, top - 10], [r + 1, top - 3], [r - 3, top - 2], 5), 1); P.h(l + 3, r - 3, top - 2); P.cr(l - 3, top - 11.5, r + 3, top - 10); P.r(l - 3, top - 11.5, r + 3, top - 10); for(i = 1; i < 14; i++) P.v(l - 1 + i*3.5, top - 10, top - 2.3, .5);
      P.cr(l, top - 19, r, top - 11.5); lace(l, r, top - 11.5, 4.6); P.cr(l - 2, y - 4, r + 2, y); P.r(l - 2, y - 4, r + 2, y); P.h(l - 2, r + 2, y - 2, .5); P.cr(l, y - 11.5, r, y - 4); lace(l, r, y - 4, 4.6);
      [l, r - 1.4].forEach(function(c, k){ P.cr(c, B - 2, c + 1.4, y - 4); P.cr(c, y, c + 1.4, top - 11.5); P.v(c, 0, y - 4); P.v(c + 1.4, 0, y - 4); P.v(c, y, top - 11.5); P.v(c + 1.4, y, top - 11.5); var s = k ? -1 : 1, e = k ? c : c + 1.4; [y - 5.5, top - 13].forEach(function(t){ P.po(P.qp([e, t - 11], [e + s*1.5, t - 3.5], [e + s*9, t - 2.5], 5), 1, .8) }) });
      // the railing, panel by panel
      var g = (r - l - 2.8)/5; P.cr(l + 1.4, y, r - 1.4, y + 11.5); P.h(l + 1.4, r - 1.4, y + 11.5); P.h(l + 1.4, r - 1.4, y + 9.5, .8); P.h(l + 1.4, r - 1.4, y + 1.5, .8); for(i = 0; i < 5; i++){ var c = l + 1.4 + (i + .5)*g; P.v(c - g/2, y, y + 11.5, .9); P.arc(c, y + 5.5, 2.7, 0, 360, 12, .8, 3.6); P.ln(c - g/2, y + 1.5, c + g/2, y + 9.5, .45); P.ln(c + g/2, y + 1.5, c - g/2, y + 9.5, .45) }
      // the parapet: a shell between two scrolls, urns on the walls
      P.r(x - 1, top, x + w + 1, top + 3); P.h(x, x + w, top + 12); P.r(x + 6, top + 5, x + w - 6, top + 10, .6); var m = x + w/2; P.po(P.qp([m - 16, top + 12], [m - 11, top + 13], [m - 10, top + 17], 4).concat(P.ap(m, top + 17, 10, 180, 0, 12, 8), P.qp([m + 10, top + 17], [m + 11, top + 13], [m + 16, top + 12], 4)), 1); for(k = 1; k < 6; k++){ var a = k*Math.PI/6; P.ln(m, top + 13.5, m + 7.5*Math.cos(a), top + 16.5 + 6*Math.sin(a), .6) } P.arc(m, top + 16.5, 7.5, 180, 0, 10, .7, 6) }
    [2, w, W - 2].forEach(function(x){ if(x > w) P.cr(x - 3, top + 12, x + 3, top + 24); P.r(x - 2.5, top + 12, x + 2.5, top + 15); P.po([[x - 1, top + 15], [x - 1, top + 16.5], [x - 2.6, top + 19], [x - 2.2, top + 21.5], [x + 2.2, top + 21.5], [x + 2.6, top + 19], [x + 1, top + 16.5], [x + 1, top + 15]], 1); P.v(x, top + 21.5, top + 24) }); P.v(w, 0, top + 12);
    // the front fence
    P.cr(0, 0, W, 13); P.r(0, 0, W, 3.5); for(q = 0; q < 2; q++){ x = q*w; P.h(x + 1, x + w - 1, 11); P.h(x + 1, x + w - 1, 5, .7); for(i = 0; i < 17; i++) P.v(x + 2.5 + i*3, 3.5, i % 8 ? 12.8 : 15, i % 8 ? .7 : 1) }
    P.win = [[30.5, B + F + 11.5, 13.5, 18.5, 2, 2], [w + 30, B + 8.5, 14, 24, 2, 2]]; P.top = top + 36; P.mid = W/2; return P }

  // ---- when each line is drawn: from the pavement up. And how close its nearest neighbour is, so that fine work turns into tone when the house is far away
  function ready(S, top){ var n = S.length, g = new Float32Array(n).fill(99); [0, 1].forEach(function(d){ var q = []; S.forEach(function(s, i){ if(Math.abs(s[1 - d] - s[3 - d]) < .02 && Math.abs(s[d] - s[2 + d]) > .3) q.push([s[1 - d], Math.min(s[d], s[2 + d]), Math.max(s[d], s[2 + d]), i]) }); q.sort(function(a, b){ return a[0] - b[0] });
      q.forEach(function(a, i){ for(var j = i + 1; j < q.length && q[j][0] - a[0] < 7; j++){ var b = q[j], w = b[0] - a[0]; if(w < .02 || Math.min(a[2], b[2]) - Math.max(a[1], b[1]) < .4*Math.min(a[2] - a[1], b[2] - b[1])) continue; g[a[3]] = Math.min(g[a[3]], w); g[b[3]] = Math.min(g[b[3]], w); break } }) });
    return S.map(function(s, i){ return s.concat([top ? .72*Math.max(0, Math.min(s[1], s[3]))/top + .04*((i*7)%5)/5 : -9, g[i]]) }) }

  var HD = 'precision highp float;\n', PX = 'gl_Position=vec4(P.x/R.x*2.-1.,1.-P.y/R.y*2.,0.,1.);';
  function make(cv, list){
    var o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }, gl = cv.getContext('webgl', o), W = 1, H = 1; if(!gl) return flat(cv, list);
    var bad = false; function prog(v, f, at, un){ var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function(q){ var x = gl.createShader(q[0]); gl.shaderSource(x, HD + q[1]); gl.compileShader(x); gl.attachShader(p, x) }); at.forEach(function(n, i){ gl.bindAttribLocation(p, i, n) }); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)){ bad = true; return } var u = {}; un.forEach(function(n){ u[n] = gl.getUniformLocation(p, n) }); return { p: p, u: u, n: at.length } }
    // a line: always the same thickness on screen, drawn from its first point to its second, still bright where the pen has just been, warm near the lamp
    var A = prog('attribute vec4 a;attribute vec4 b;attribute float c;uniform vec4 K;uniform vec2 R;uniform float T,L,G;varying float d,s;varying vec2 v;void main(){float g=clamp((T-b.z)/.2,0.,1.);float e=1.-(1.-g)*(1.-g);vec2 p=K.xy+a.xy*K.zw,q=K.xy+mix(a.xy,a.zw,e)*K.zw,t=q-p;float l=length(t);if(g<=0.||l<.01){gl_Position=vec4(3.,3.,0.,1.);d=0.;s=0.;v=p;return;}t/=l;float w=L+1.;vec2 P=mix(p,q,b.y)+vec2(-t.y,t.x)*b.x*w+t*(b.y*2.-1.)*L;d=b.x*w;s=c*clamp(b.w*abs(K.z)/G,.22,1.)*(1.+.9*exp(-max(0.,T-b.z-.12)*7.));v=P;' + PX + '}',
      'uniform vec4 C,M;uniform vec3 N;uniform float L;varying float d,s;varying vec2 v;void main(){float k=clamp(L+.5-abs(d),0.,1.),z=length(v-M.xy)/M.z,f=M.w*exp(-z*z*2.2);float o=min(1.,s*C.a*(1.+1.7*f));gl_FragColor=vec4(mix(C.rgb,N,min(1.,f*1.2)),1.)*(k*o);}', ['a', 'b', 'c'], ['K', 'R', 'T', 'L', 'G', 'C', 'M', 'N']);
    var D = prog('attribute vec2 p;attribute vec3 q;uniform vec2 R;varying vec3 v;void main(){float s=q.x*2.+1.5;v=vec3(q.y,q.z,s);gl_PointSize=s;vec2 P=p;' + PX + 'if(q.y<=0.)gl_Position=vec4(3.,3.,0.,1.);}', 'varying vec3 v;uniform vec3 A,B;void main(){float d=length(gl_PointCoord-.5)*v.z;float k=clamp(v.z*.5-.25-d,0.,1.)*v.x;gl_FragColor=vec4(mix(A,B,v.y)*k,k);}', ['p', 'q'], ['R', 'A', 'B']);
    // light: a soft halo, or a window with its bars and the person in it. E: bars across, bars up, how much it is a screen by now, thickness of a bar
    var F = prog('attribute vec2 p;uniform vec4 B;uniform vec2 R;varying vec2 v;void main(){v=p;vec2 P=B.xy+p*B.zw;' + PX + '}', 'varying vec2 v;uniform vec4 B,E,C;uniform vec3 I;uniform float m;float bar(float x,float n,float w){float f=fract(x*n+.5)-.5;return n<1.5||x*n<.5||x*n>n-.5?0.:clamp(E.w*.5+.5-abs(f)*w/n,0.,1.);}void main(){if(m<.5){float r=length(v-.5)*2.;float g=max(0.,1.-r);g=g*g*(.55+.45*g);g*=C.a;gl_FragColor=vec4(C.rgb*g,g);return;}vec2 q=v*B.zw;vec3 w=mix(vec3(1.,.90,.66),vec3(.92,.66,.33),clamp(length((v-vec2(.5,.12))*vec2(.8,.9)),0.,1.));w=mix(w,vec3(.996,.98,.949),E.z);float b=max(bar(v.x,E.x,B.z),bar(v.y,E.y,B.w))*(1.-E.z)*.72;w=mix(w,vec3(.16,.09,.02),b);float d=I.z>0.?clamp(I.z+.5-length(q-I.xy),0.,1.):0.;w=mix(w,vec3(.03,.025,.02),d);gl_FragColor=vec4(w,1.)*C.a;}', ['p'], ['B', 'R', 'E', 'C', 'I', 'm']);
    if(bad) return flat(cv, list);
    function lines(L){ var n = L.length, d = new Float32Array(n*36), ix = new Uint16Array(n*6), k = 0; L.forEach(function(s, i){ [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(function(c){ d.set([s[0], s[1], s[2], s[3], c[0], c[1], s[5], s[6], s[4]], k); k += 9 }); ix.set([0, 1, 2, 2, 1, 3].map(function(j){ return i*4 + j }), i*6) }); return { d: d, x: ix, n: n*6 } }
    function up(m){ var v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, m.d, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.x, gl.STATIC_DRAW); return { v: v, i: i, n: m.n } }
    var HS = list.map(function(l){ return up(lines(ready(l.S, l.top))) }), one = gl.createBuffer(), db = gl.createBuffer(), dn = 0, cur = null, unit = up(lines([[0, 0, 1, 0, 1, -9, 99]]));
    gl.bindBuffer(gl.ARRAY_BUFFER, one); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    function use(p){ if(cur !== p){ for(var i = 0; i < 3; i++) if(i < p.n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i); gl.useProgram(p.p); cur = p } gl.uniform2f(p.u.R, W, H); return p.u }
    function stroke(m, x, y, kx, ky, t, w, c, a, M, g){ var u = use(A); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 36, 16); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 36, 32); gl.uniform4f(u.K, x, y, kx, ky); gl.uniform1f(u.T, t); gl.uniform1f(u.L, w); gl.uniform1f(u.G, g || 1); gl.uniform4f(u.C, c[0]/255, c[1]/255, c[2]/255, a); gl.uniform4f(u.M, M ? M[0] : 0, M ? M[1] : 0, M ? M[2] : 1, M ? M[3] : 0); gl.uniform3f(u.N, 1, .86, .58); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0) }
    function quad(x, y, w, h, m, c, a, E, I){ var u = use(F); gl.bindBuffer(gl.ARRAY_BUFFER, one); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform4f(u.B, x, y, w, h); gl.uniform1f(u.m, m); gl.uniform4f(u.C, c[0], c[1], c[2], a); gl.uniform4f(u.E, E[0], E[1], E[2], E[3]); gl.uniform3f(u.I, I[0], I[1], I[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
    return { begin: function(w, h){ if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h } W = w; H = h; gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT) },
      house: function(i, x, y, k, t, w, c, a, M, g){ if(a > 0) stroke(HS[i], x, y, k, -k, t, w, c, a, M, g) }, line: function(x0, y0, x1, w, c, a){ if(a > 0 && x0 !== x1) stroke(unit, x0, y0, x1 - x0, 1, 0, w, c, a) },
      halo: function(x, y, r, a){ if(a > 0) quad(x - r, y - r, 2*r, 2*r, 0, [1, .74, .36], a, [0, 0, 0, 0], [0, 0, 0]) }, lamp: function(x, y, w, h, nx, ny, scr, a, px, py, pr, bw){ if(a > 0) quad(x, y, w, h, 1, [1, 1, 1], a, [nx, ny, scr, bw], [px, py, pr]) },
      dots: function(a, n, A1, B1){ if(!n) return; var u = use(D); gl.bindBuffer(gl.ARRAY_BUFFER, db); if(dn !== a.byteLength){ dn = a.byteLength; gl.bufferData(gl.ARRAY_BUFFER, dn, gl.DYNAMIC_DRAW) } gl.bufferSubData(gl.ARRAY_BUFFER, 0, a.subarray(0, n*5)); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8); gl.uniform3f(u.A, A1[0]/255, A1[1]/255, A1[2]/255); gl.uniform3f(u.B, B1[0]/255, B1[1]/255, B1[2]/255); gl.drawArrays(gl.POINTS, 0, n) } } }

  // the same picture without WebGL, a little plainer
  function flat(cv, list){ var c = cv.getContext('2d'); if(!c) return null; var rg = function(a, o){ return 'rgba(' + a.map(Math.round).join(',') + ',' + o + ')' };
    return { begin: function(w, h){ if(cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h } c.clearRect(0, 0, w, h) }, line: function(x0, y0, x1, w, k, a){ c.strokeStyle = rg(k, a); c.lineWidth = w*2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke() },
      house: function(i, x, y, k, t, w, q, a){ a *= Math.max(0, Math.min(1, t)); if(a <= 0) return; c.strokeStyle = rg(q, a*.8); c.lineWidth = w*2; c.beginPath(); list[i].S.forEach(function(s){ c.moveTo(x + s[0]*k, y - s[1]*k); c.lineTo(x + s[2]*k, y - s[3]*k) }); c.stroke() },
      halo: function(x, y, r, a){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rg([255, 189, 92], a*.7)); g.addColorStop(1, rg([255, 189, 92], 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2*r, 2*r) },
      lamp: function(x, y, w, h, nx, ny, scr, a, px, py, pr){ c.globalAlpha = a; c.fillStyle = scr > .5 ? '#fefaf2' : '#f6cf7e'; c.fillRect(x, y, w, h); if(pr > 0){ c.fillStyle = '#0b0a08'; c.beginPath(); c.arc(x + px, y + py, pr, 0, 7); c.fill() } c.globalAlpha = 1 },
      dots: function(a, n, A1, B1){ for(var i = 0, k = 0; i < n; i++, k += 5){ if(a[k + 3] <= 0) continue; var m = a[k + 4]; c.fillStyle = rg(A1.map(function(v, j){ return v + (B1[j] - v)*m }), a[k + 3].toFixed(2)); c.fillRect(a[k] - a[k + 2], a[k + 1] - a[k + 2], a[k + 2]*2, a[k + 2]*2) } } } }

  // the palazzo itself, from the drawing in armani-gl.js: its door is at 0, the pavement at 0
  function palazzo(){ var f = PAL.facade(); return { S: f.wall.concat(f.leaf).map(function(s){ return [s[0] - 902.75, 579 - s[1], s[2] - 902.75, 579 - s[3], s[6]] }), top: 0, w: 1702 } }
  return { make: make, palazzo: palazzo, montreal: montreal, newyork: newyork, london: london, dubai: dubai, tokyo: tokyo, sydney: sydney };
})();
