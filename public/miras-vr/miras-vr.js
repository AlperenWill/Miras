/*
 * Miras. Haritası — ortak VR katmanı (WebXR · Meta Quest Browser).
 *
 * Bir Three.js oyununa "VR'a Gir" düğmesi ve VR'da gezme araçlarını ekler; oyunun normal (bilgisayar/telefon)
 * hâline dokunmaz. Tarayıcı WebXR "immersive-vr" desteklemiyorsa düğme hiç görünmez, oyun eskisi gibi çalışır.
 *
 *   const vr = MirasVR.attach({
 *     THREE, renderer,
 *     getScene: () => scene, getCamera: () => camera,    // oyun sahneyi/kamerayı yeniden kurabilir
 *     getPose: () => ({ x, z, yaw }), setPose: (x, z, yaw) => {},   // oyuncunun yer konumu (metre)
 *     follow: () => ({ x, z }) | null,   // isteğe bağlı: taşıt üstünde her karede başın gideceği yer
 *     ground: (x, z) => y, walkable: (x, z) => bool,      // ışınlanma: zemin yüksekliği ve yürünebilirlik
 *     canMove: () => bool,                                // oyun "oynanıyor" mu (menü açık değil)
 *     modal: () => HTMLElement | null,                    // açık HTML penceresi → havada 3D panel olarak kopyalanır
 *                                                         // (ya da doğrudan model: { tag, title, blocks:[{k:'h'|'p'|'n',t}], buttons:[{label,run,primary}] })
 *     hud: () => ({ tag, title, lines: [], done, total }) | null,   // görev/puan bilgisi → elde taşınan küçük panel
 *     actions: () => [{ label, run, primary }],           // HUD düğmeleri (ör. "İncele")
 *     menu: () => [{ label, run }],                       // VR menüsüne oyuna özel satırlar
 *     target: () => ({ x, z }) | null,                    // "Sonraki hedef": oraya karartarak ışınla
 *     pickables: () => [{ x, y, z, r, run }],             // ışınla işaret edilip tetikle seçilebilen nesneler
 *     onStart(), onEnd(),                                 // VR'a girerken/çıkarken (kaliteyi düşür/geri al)
 *     home: '../harita', accent: '#2f6f80', frameScale: 0.8, eyeHeight: 1.6,
 *     walkSpeed: 3.6 | () => number,                      // sol joystick yürüme hızı (m/s)
 *   });
 *   // her karede, renderer.render'dan önce:   vr.update(dt)
 *   // oyun dünyayı silip yeniden kuracaksa önce: vr.unmount()
 *   vr.active · vr.teleportTo(x, z, faceX?, faceZ?) · vr.teleportNear(x, z) · vr.openMenu()
 *   sayfa kapanmadan oyun kaldırılıyorsa (ör. React rotası değişti): vr.destroy()
 *
 * Döngü renderer.setAnimationLoop ile kurulmalı (requestAnimationFrame VR'da çalışmaz).
 * Ölçek: 1 birim = 1 metre. 'local-floor' alanında göz yüksekliği gerçek boydur; zemin bilgisi yoksa eyeHeight eklenir.
 * Kontroller: tetik/pinch = seç; yere tut-bırak = ışınlan; çubuk ileri = ışınlanma yayı; çubuk sağ/sol = 30° dön;
 *             A/X = ilk eylem (İncele); B/Y = menü. El takibi: başparmak-işaret parmağı sıkıştırma = tetik.
 */
(function () {
  'use strict';
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var INK = '#1f2a2e', SOFT = '#4a5a60', LINE = '#d9e2e4', BTN = '#eef3f4';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }
  function txt(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  var BLOCKY = 'p,div,section,article,h1,h2,h3,h4,ul,ol,li,button,select,input,a,label,table';

  /** Bir HTML penceresini (başlık, paragraflar, düğmeler) panel modeline çevirir. Düğmeler gerçek HTML düğmesine tıklar. */
  function readDom(root) {
    var m = { tag: '', title: '', blocks: [], buttons: [] }, pending = '';
    (function walk(n) {
      for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
        var tg = c.tagName;
        if (c.hidden || /^(SCRIPT|STYLE|CANVAS|NOSCRIPT|svg|SVG)$/.test(tg)) continue;
        if (getComputedStyle(c).display === 'none') continue;
        if (tg === 'BUTTON') {
          if (!c.disabled && txt(c)) m.buttons.push({ label: txt(c), primary: c.classList.contains('primary'), run: (function (b) { return function () { b.click(); }; })(c) });
          continue;
        }
        if (tg === 'SELECT') {
          var opt = c.options[c.selectedIndex];
          m.buttons.push({ label: (pending ? pending + ': ' : '') + (opt ? opt.textContent : ''), run: (function (s) {
            return function () { s.selectedIndex = (s.selectedIndex + 1) % s.options.length; s.dispatchEvent(new Event('change', { bubbles: true })); };
          })(c) });
          pending = ''; continue;
        }
        if (tg === 'INPUT') {
          if (c.type === 'range') {
            var min = +c.min || 0, max = c.max === '' ? 100 : +c.max, v = +c.value;
            m.buttons.push({ label: (pending ? pending + ': ' : '') + Math.round((v - min) / ((max - min) || 1) * 100) + '%', run: (function (r, min, max) {
              return function () { var s = (max - min) / 4, nv = +r.value + s; r.value = String(nv > max + 1e-6 ? min : nv); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); };
            })(c, min, max) });
          }
          pending = ''; continue;
        }
        if (tg === 'A') { if (txt(c)) m.blocks.push({ k: 'n', t: '↗ ' + txt(c) }); continue; }
        if (!m.tag && c.classList.contains('eyebrow')) { m.tag = txt(c); continue; }
        if (!m.title && tg === 'H1') { m.title = txt(c); continue; }
        if (c.querySelector(BLOCKY)) {
          var own = '';
          for (var t = c.firstChild; t; t = t.nextSibling) if (t.nodeType === 3) own += t.textContent;
          own = own.replace(/\s+/g, ' ').trim();
          if (own) { if (c.querySelector('select,input')) pending = own; else m.blocks.push({ k: 'p', t: own }); }
          walk(c);
        } else {
          var s = txt(c);
          if (s) m.blocks.push({ k: /^H[1-4]$/.test(tg) ? 'h' : 'p', t: s });
        }
      }
    })(root);
    return m;
  }
  function modelKey(m) {
    return m ? JSON.stringify([m.tag, m.title, m.blocks, m.lines, m.done, m.total, (m.buttons || []).map(function (b) { return b.label + (b.primary ? '*' : ''); })]) : '';
  }

  function attach(o) {
    var THREE = o.THREE, renderer = o.renderer;
    var accent = o.accent || '#2f6f80', home = o.home || '../harita';
    var getScene = o.getScene || function () { return o.scene; };
    var getCamera = o.getCamera || function () { return o.camera; };
    var noop = function () {};
    var canMove = o.canMove || function () { return true; };
    var walkable = o.walkable || function () { return true; };
    var ground = o.ground || function () { return 0; };
    renderer.xr.enabled = true;

    var root = new THREE.Group(); root.name = 'miras-vr';
    var rig = new THREE.Group(); root.add(rig);
    var camera = null, session = null, active = false, eyeOffset = 0, recenter = 0, menuOpen = false, helpOpen = false;
    var v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), hp = new THREE.Vector3(), hdir = new THREE.Vector3();
    var raycaster = new THREE.Raycaster();

    // ---- Karartma (ışınlanırken) ----
    var fadeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 8),
      new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    fadeMesh.renderOrder = 999; fadeMesh.visible = false; fadeMesh.frustumCulled = false;
    var fade = { a: 0, dir: 0, cb: null };
    function fadeThen(cb) { if (!active) { cb(); return; } fade.dir = 1; fade.cb = cb; }

    // ---- Paneller (canvas → doku) ----
    function makePanel(wPx, hPx, wM) {
      var c = document.createElement('canvas'); c.width = wPx; c.height = hPx;
      var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(wM, wM * hPx / wPx),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
      mesh.renderOrder = 900; mesh.visible = false; root.add(mesh);
      return { canvas: c, ctx: c.getContext('2d'), tex: tex, mesh: mesh, w: wPx, h: hPx, hits: [], hover: -1, page: 0, model: null, key: '', yaw: 0, moving: false };
    }
    var modal = makePanel(1024, 1152, 1.1), hud = makePanel(800, 460, 0.62);

    function drawButton(p, b, x, y, w, h, i) {
      var ctx = p.ctx, hov = p.hover === i;
      roundRect(ctx, x, y, w, h, 22);
      ctx.fillStyle = b.primary ? accent : (hov ? '#dce9ec' : BTN); ctx.fill();
      if (hov) { ctx.lineWidth = 6; ctx.strokeStyle = b.primary ? INK : accent; ctx.stroke(); }
      ctx.fillStyle = b.primary ? '#fff' : INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var size = h > 70 ? 30 : 26, lines;
      do { ctx.font = '600 ' + size + 'px ' + FONT; lines = wrap(ctx, b.label, w - 28); size -= 2; } while (lines.length > 2 && size > 18);
      lines = lines.slice(0, 2);
      var lh = size + 8;
      for (var k = 0; k < lines.length; k++) ctx.fillText(lines[k], x + w / 2, y + h / 2 + (k - (lines.length - 1) / 2) * lh);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      p.hits.push({ x: x, y: y, w: w, h: h, run: b.run });
    }

    function drawModal() {
      var p = modal, m = p.model, ctx = p.ctx, W = p.w, H = p.h, P = 56, iw = W - 2 * P;
      ctx.clearRect(0, 0, W, H); p.hits = [];
      roundRect(ctx, 4, 4, W - 8, H - 8, 40); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = LINE; ctx.stroke();
      var y = P;
      if (m.tag) { ctx.font = '700 24px ' + FONT; ctx.fillStyle = accent; ctx.fillText(m.tag.toUpperCase(), P, y + 22); y += 46; }
      if (m.title) {
        ctx.font = '700 54px ' + FONT; ctx.fillStyle = INK;
        var tl = wrap(ctx, m.title, iw).slice(0, 2);
        for (var i = 0; i < tl.length; i++) { ctx.fillText(tl[i], P, y + 46); y += 60; }
      }
      y += 14;
      // düğmeler alttan yukarı
      var bs = m.buttons, cols = bs.length > 3 ? 2 : 1, bh = 84, gap = 16, rows = Math.ceil(bs.length / cols);
      var bTop = H - P - rows * bh - Math.max(0, rows - 1) * gap;
      // metin satırları
      var lines = [];
      m.blocks.forEach(function (b) {
        var font = b.k === 'h' ? '700 40px ' : b.k === 'n' ? 'italic 400 28px ' : '400 35px ';
        ctx.font = font + FONT;
        wrap(ctx, b.t, iw).forEach(function (l) { lines.push({ t: l, f: font, c: b.k === 'n' ? SOFT : INK, h: b.k === 'h' ? 54 : b.k === 'n' ? 38 : 48 }); });
        lines.push({ t: '', h: 14 });
      });
      var area = bTop - 24 - y, total = lines.reduce(function (s, l) { return s + l.h; }, 0), pages = [[]];
      if (total > area) {
        area -= 84; var acc = 0;
        lines.forEach(function (l) { if (acc + l.h > area && pages[pages.length - 1].length) { pages.push([]); acc = 0; } pages[pages.length - 1].push(l); acc += l.h; });
      } else pages[0] = lines;
      p.page = Math.max(0, Math.min(p.page, pages.length - 1));
      pages[p.page].forEach(function (l) { if (l.t) { ctx.font = l.f + FONT; ctx.fillStyle = l.c; ctx.fillText(l.t, P, y + l.h - 12); } y += l.h; });
      if (pages.length > 1) {
        var py = bTop - 24 - 72;
        drawButton(p, { label: '◀ Önceki', run: function () { p.page--; drawModal(); } }, P, py, 240, 64, p.hits.length);
        drawButton(p, { label: 'Sonraki ▶', run: function () { p.page++; drawModal(); } }, W - P - 240, py, 240, 64, p.hits.length);
        ctx.font = '600 26px ' + FONT; ctx.fillStyle = SOFT; ctx.textAlign = 'center';
        ctx.fillText((p.page + 1) + ' / ' + pages.length, W / 2, py + 42); ctx.textAlign = 'left';
      }
      var bw = (iw - (cols - 1) * gap) / cols;
      bs.forEach(function (b, i) { drawButton(p, b, P + (i % cols) * (bw + gap), bTop + Math.floor(i / cols) * (bh + gap), bw, bh, p.hits.length); });
      p.tex.needsUpdate = true;
    }

    function drawHud() {
      var p = hud, m = p.model, ctx = p.ctx, W = p.w, H = p.h, P = 32;
      ctx.clearRect(0, 0, W, H); p.hits = [];
      roundRect(ctx, 4, 4, W - 8, H - 8, 30); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = LINE; ctx.stroke();
      var y = P;
      if (m.tag) { ctx.font = '700 20px ' + FONT; ctx.fillStyle = accent; ctx.fillText(m.tag.toUpperCase().slice(0, 60), P, y + 18); y += 34; }
      if (m.title) { ctx.font = '700 38px ' + FONT; ctx.fillStyle = INK; ctx.fillText(wrap(ctx, m.title, W - 2 * P)[0] || '', P, y + 36); y += 50; }
      ctx.font = '400 29px ' + FONT; ctx.fillStyle = SOFT;
      var ls = []; (m.lines || []).forEach(function (l) { if (l) ls = ls.concat(wrap(ctx, l, W - 2 * P)); });
      ls.slice(0, 3).forEach(function (l) { ctx.fillText(l, P, y + 29); y += 38; });
      if (m.total > 12) {                 // çok parça: tek ilerleme çubuğu
        var bw0 = W - 2 * P - 120;
        roundRect(ctx, P, y + 10, bw0, 12, 6); ctx.fillStyle = LINE; ctx.fill();
        if (m.done) { roundRect(ctx, P, y + 10, Math.max(12, bw0 * m.done / m.total), 12, 6); ctx.fillStyle = accent; ctx.fill(); }
        ctx.font = '600 22px ' + FONT; ctx.fillStyle = SOFT; ctx.fillText(m.done + ' / ' + m.total, P + bw0 + 14, y + 24);
      } else if (m.total) {
        var sw = Math.min(70, (W - 2 * P - (m.total - 1) * 8) / m.total);
        for (var i = 0; i < m.total; i++) { roundRect(ctx, P + i * (sw + 8), y + 10, sw, 12, 6); ctx.fillStyle = i < m.done ? accent : LINE; ctx.fill(); }
        ctx.font = '600 22px ' + FONT; ctx.fillStyle = SOFT; ctx.fillText(m.done + ' / ' + m.total, P + m.total * (sw + 8) + 6, y + 24);
      }
      var bs = m.buttons, bw = (W - 2 * P - (bs.length - 1) * 12) / Math.max(1, bs.length);
      bs.forEach(function (b, i) { drawButton(p, b, P + i * (bw + 12), H - P - 76, bw, 76, i); });
      p.tex.needsUpdate = true;
    }

    // ---- Menü ----
    function menuModel() {
      var items = [{ label: 'Devam et', primary: true, run: function () { menuOpen = false; refresh(true); } }];
      (o.menu ? o.menu() : []).forEach(function (it) { items.push({ label: it.label, run: function () { menuOpen = false; it.run(); refresh(true); } }); });
      items.push({ label: 'VR’dan çık', run: function () { menuOpen = false; if (session) session.end(); } });
      items.push({ label: 'Haritaya dön', run: function () { var go = function () { location.href = home; }; if (session) session.end().then(go, go); else go(); } });
      items.splice(1, 0, { label: 'Tuşlar', run: function () { menuOpen = false; helpOpen = true; refresh(true); } });
      if (freeGet()) items.splice(1, 0, { label: 'Göreve dön', run: function () { menuOpen = false; freeSet(false); refresh(true); } });
      return { tag: 'Miras. · VR', title: 'Menü', buttons: items, blocks: [] };
    }
    // ---- Girişte tuş bilgisi ----
    function helpModel() {
      return { tag: 'Miras. · VR', title: 'Tuşlar', buttons: [{ label: 'Anladım, başla', primary: true, run: function () { helpOpen = false; refresh(true); } }], blocks: [
        { k: 'h', t: 'Sol kumanda' },
        { k: 'p', t: 'Joystick: yürü (baktığın yöne göre).' },
        { k: 'h', t: 'Sağ kumanda' },
        { k: 'p', t: 'Joystick sağa/sola: 30° dön. İleri it, bırak: ışınlan.' },
        { k: 'h', t: 'İki kumanda' },
        { k: 'p', t: 'Tetik: seç. Yere doğru basılı tut, bırak: ışınlan.' },
        { k: 'p', t: 'A / X: incele.   B / Y: menü.' },
        { k: 'p', t: '“Sadece gez”: görev paneli kalkar. Geri getirmek için B / Y › Göreve dön.' },
        { k: 'n', t: 'Bu ekrana menüdeki “Tuşlar”dan yeniden ulaşabilirsin.' },
      ] };
    }
    function openMenu() { menuOpen = true; refresh(true); }

    // ---- Panelleri yerleştir (baş yönünü tembelce takip eder; kamerayı asla döndürmez) ----
    function headYaw() { return Math.atan2(-hdir.x, -hdir.z); }
    function angleDiff(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
    function place(p, dist, dy, threshold, dt, instant) {
      var yaw = headYaw(), d = angleDiff(yaw, p.yaw);
      if (instant) { p.yaw = yaw; p.moving = false; }
      else if (Math.abs(d) > threshold) p.moving = true;
      if (p.moving) { p.yaw += d * Math.min(1, dt * 4); if (Math.abs(d) < 0.03) p.moving = false; }
      var ty = hp.y + dy;
      p.mesh.position.set(hp.x - Math.sin(p.yaw) * dist, instant ? ty : p.mesh.position.y + (ty - p.mesh.position.y) * Math.min(1, dt * 3), hp.z - Math.cos(p.yaw) * dist);
      p.mesh.lookAt(hp.x, hp.y, hp.z);
      p.mesh.updateMatrixWorld();
    }

    // serbest gezinti (görev dışı): miras-ui ve Hud.tsx ile ortak durum
    function freeGet() { try { return sessionStorage.getItem('miras-serbest') === '1'; } catch (e) { return false; } }
    function freeSet(on) { try { if (on) sessionStorage.setItem('miras-serbest', '1'); else sessionStorage.removeItem('miras-serbest'); } catch (e) { /* */ } window.dispatchEvent(new CustomEvent('miras:serbest', { detail: !!on })); pollT = 1; }
    var pollT = 1;
    function refresh(force) {
      var mm = null;
      if (menuOpen) mm = menuModel();
      else if (helpOpen) mm = helpModel();
      else { var el = o.modal && o.modal(); if (el) mm = el.nodeType ? readDom(el) : { tag: el.tag || '', title: el.title || '', blocks: el.blocks || [], buttons: el.buttons || [] }; }
      var k = modelKey(mm), wasOpen = !!modal.model;
      if (force || k !== modal.key) {
        modal.key = k; modal.model = mm;
        if (mm) { if (!wasOpen || force) modal.page = 0; modal.hover = -1; drawModal(); }
        if (mm && !wasOpen) modal.placeNow = true;
      }
      modal.mesh.visible = !!mm;
      var hm = null;
      if (!mm && o.hud) {
        hm = o.hud();
        // serbest gezinti: görev paneli tamamen kalkar (görüş açık kalsın); geri dönüş B/Y menüsünde
        if (hm && freeGet()) hm = null;
        else if (hm) {
          hm.buttons = (o.actions ? o.actions() : []).slice(0, 1);
          if (o.target && o.target()) hm.buttons.push({ label: 'Sonraki hedef', run: goNext });
          hm.buttons.push({ label: 'Sadece gez', run: function () { freeSet(true); } });
          hm.buttons.push({ label: 'Menü', run: openMenu });
        }
      }
      var hk = modelKey(hm);
      if (force || hk !== hud.key) { hud.key = hk; hud.model = hm; if (hm) { hud.hover = -1; drawHud(); } if (hm && !hud.mesh.visible) hud.placeNow = true; }
      hud.mesh.visible = !!hm;
    }

    // ---- Işınlanma ----
    function headWorld() {
      rig.updateMatrixWorld(true);
      hp.copy(camera.position).applyMatrix4(rig.matrixWorld);
      hdir.set(0, 0, -1).applyQuaternion(camera.quaternion).applyAxisAngle(v1.set(0, 1, 0), rig.rotation.y);
      hdir.y = 0; if (hdir.lengthSq() < 1e-6) hdir.set(0, 0, -1); hdir.normalize();
    }
    function moveHeadTo(x, z) {
      headWorld();
      rig.position.x += x - hp.x; rig.position.z += z - hp.z;
      rig.position.y = ground(x, z) + eyeOffset;
      headWorld();
    }
    function turnBy(a) {
      headWorld();
      v1.copy(rig.position).sub(hp).applyAxisAngle(v2.set(0, 1, 0), a);
      rig.position.set(hp.x + v1.x, rig.position.y, hp.z + v1.z); rig.rotation.y += a;
      headWorld();
    }
    function teleportTo(x, z, fx, fz) {
      fadeThen(function () {
        if (!active) return;
        moveHeadTo(x, z);
        if (fx !== undefined) turnBy(angleDiff(Math.atan2(-(fx - x), -(fz - z)), headYaw()));
        if (o.setPose) o.setPose(hp.x, hp.z, headYaw());
        pollT = 1;
      });
    }
    function teleportNear(x, z) {
      headWorld();
      var best = null, bd = Infinity;
      [1.8, 2.6, 3.6, 5].forEach(function (r) {
        for (var k = 0; k < 16; k++) {
          var a = k / 16 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
          if (!walkable(px, pz)) continue;
          var d = Math.hypot(px - hp.x, pz - hp.z) + r * 2;
          if (d < bd) { bd = d; best = [px, pz]; }
        }
      });
      if (best) teleportTo(best[0], best[1], x, z);
    }
    function goNext() { var t = o.target && o.target(); if (t) teleportNear(t.x, t.z); }

    // ---- Kontrolcüler ve eller ----
    var ARC = 48, hands = [], ctrls = [];
    var ringMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.9, depthTest: false, fog: false });
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 32).rotateX(-Math.PI / 2), ringMat);
    ring.renderOrder = 901; ring.visible = false; root.add(ring);
    var gripGeo = new THREE.BoxGeometry(0.04, 0.035, 0.12), gripMat = new THREE.MeshStandardMaterial({ color: '#3a4448', roughness: 0.6 });
    var jointGeo = new THREE.SphereGeometry(1, 8, 6), jointMat = new THREE.MeshStandardMaterial({ color: '#e9cdb8', roughness: 0.8 });
    for (var i = 0; i < 2; i++) {
      var ctrl = renderer.xr.getController(i), grip = renderer.xr.getControllerGrip(i), hand = renderer.xr.getHand(i);
      var gm = new THREE.Mesh(gripGeo, gripMat); gm.position.z = 0.03; grip.add(gm);
      rig.add(ctrl, grip, hand);
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC * 3), 3));
      var line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false, fog: false }));
      line.frustumCulled = false; line.renderOrder = 902; line.visible = false; root.add(line);
      var joints = new THREE.InstancedMesh(jointGeo, jointMat, 25); joints.count = 0; joints.frustumCulled = false; rig.add(joints);
      var st = { ctrl: ctrl, grip: grip, hand: hand, joints: joints, line: line, src: null, aiming: false, stickAim: false, hit: null, pick: null, target: null, valid: false, turnArmed: true, prev: [] };
      ctrls.push(st);
      (function (st) {
        st.ctrl.addEventListener('connected', function (e) { st.src = e.data; st.grip.visible = !e.data.hand; });
        st.ctrl.addEventListener('disconnected', function () { st.src = null; st.line.visible = false; st.joints.count = 0; });
        st.ctrl.addEventListener('selectstart', function () {
          if (!active || fade.dir) return;
          if (st.hit) { st.hit.p.hover = -1; var run = st.hit.p.hits[st.hit.i] && st.hit.p.hits[st.hit.i].run; if (run) { run(); pollT = 1; } return; }
          if (st.pick) { st.pick.run(); pollT = 1; return; }
          if (canMove() && !modal.model) st.aiming = true;
        });
        st.ctrl.addEventListener('selectend', function () { if (st.aiming) { st.aiming = false; doTeleport(st); } });
      })(st);
    }
    function doTeleport(st) { if (st.valid && st.target) teleportTo(st.target.x, st.target.z); st.valid = false; }

    var dtNow = 0;
    var m4 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), sc = new THREE.Vector3();
    function updateCtrl(st) {
      var line = st.line, pos = line.geometry.attributes.position.array;
      if (!st.src) { line.visible = false; return; }
      var gp = st.src.gamepad, b = gp ? gp.buttons : [], ax = gp ? gp.axes : [];
      var pressed = function (i) { return !!(b[i] && b[i].pressed); }, edge = function (i) { var r = pressed(i) && !st.prev[i]; return r; };
      // düğmeler: B/Y (5) menü, A/X (4) ilk eylem
      if (edge(5)) { if (helpOpen) { helpOpen = false; refresh(true); } else if (menuOpen) { menuOpen = false; refresh(true); } else openMenu(); }
      if (edge(4) && !modal.model && o.actions) { var a = o.actions()[0]; if (a) { a.run(); pollT = 1; } }
      for (var k = 0; k < b.length; k++) st.prev[k] = pressed(k);
      var sx = ax[2] || 0, sy = ax[3] || 0;
      // sol kol: joystick ile serbest yürüme (bakılan yöne göre)
      if (st.src.handedness === 'left') {
        var mx = Math.abs(sx) > 0.15 ? sx : 0, mz = Math.abs(sy) > 0.15 ? sy : 0;
        if ((mx || mz) && canMove() && !modal.model && !fade.dir) {
          headWorld();
          var sp = (typeof o.walkSpeed === 'function' ? o.walkSpeed() : o.walkSpeed || 3.6) * Math.min(dtNow, 0.05), fx = hdir.x, fz = hdir.z;
          var nx = hp.x + (fx * -mz + -fz * mx) * sp, nz = hp.z + (fz * -mz + fx * mx) * sp;
          if (walkable(nx, nz)) moveHeadTo(nx, nz);
          else if (walkable(nx, hp.z)) moveHeadTo(nx, hp.z);
          else if (walkable(hp.x, nz)) moveHeadTo(hp.x, nz);
        }
        sx = 0; sy = 0;
      }
      if (Math.abs(sx) > 0.7 && Math.abs(sx) > Math.abs(sy)) { if (st.turnArmed && !modal.model) { turnBy(sx > 0 ? -Math.PI / 6 : Math.PI / 6); st.turnArmed = false; } }
      else if (Math.abs(sx) < 0.3) st.turnArmed = true;
      if (sy < -0.75 && Math.abs(sy) > Math.abs(sx) && canMove() && !modal.model) st.stickAim = true;
      else if (st.stickAim && sy > -0.3) { st.stickAim = false; doTeleport(st); }

      st.ctrl.updateMatrixWorld();
      var o0 = v1.setFromMatrixPosition(st.ctrl.matrixWorld), dir = v2.set(0, 0, -1).transformDirection(st.ctrl.matrixWorld);
      st.hit = null; st.pick = null;
      // 1) panel
      raycaster.set(o0, dir); raycaster.far = 8;
      var panels = [modal, hud].filter(function (p) { return p.mesh.visible; }), end = null;
      for (var pi = 0; pi < panels.length && !st.hit; pi++) {
        var p = panels[pi], hits = raycaster.intersectObject(p.mesh, false);
        if (!hits.length) continue;
        end = hits[0].point; var px = hits[0].uv.x * p.w, py = (1 - hits[0].uv.y) * p.h, idx = -1;
        p.hits.forEach(function (h, j) { if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) idx = j; });
        st.hit = idx >= 0 ? { p: p, i: idx } : null;
      }
      // 2) seçilebilir nesneler
      if (!end && !modal.model && o.pickables && canMove()) {
        var best = 8, list = o.pickables();
        for (var j = 0; j < list.length; j++) {
          var it = list[j], ox = it.x - o0.x, oy = it.y - o0.y, oz = it.z - o0.z, t = ox * dir.x + oy * dir.y + oz * dir.z;
          if (t < 0 || t > best) continue;
          var dx = ox - dir.x * t, dy = oy - dir.y * t, dz = oz - dir.z * t;
          if (dx * dx + dy * dy + dz * dz < it.r * it.r) { best = t; st.pick = it; }
        }
        if (st.pick) end = new THREE.Vector3().copy(dir).multiplyScalar(best).add(o0);
      }
      var n = 2, color = '#ffffff';
      if (st.aiming || st.stickAim) {
        // 3) ışınlanma yayı
        var vx = dir.x * 8, vy = dir.y * 8, vz = dir.z * 8, x = o0.x, y = o0.y, z = o0.z, hit = false;
        pos[0] = x; pos[1] = y; pos[2] = z; n = 1;
        for (; n < ARC; n++) {
          var tt = n * 0.035, nx = o0.x + vx * tt, ny = o0.y + vy * tt - 4.9 * tt * tt, nz = o0.z + vz * tt, gy = ground(nx, nz);
          if (ny <= gy) { nx = x + (nx - x) * 0.5; nz = z + (nz - z) * 0.5; ny = gy; hit = true; }
          pos[n * 3] = nx; pos[n * 3 + 1] = ny; pos[n * 3 + 2] = nz; x = nx; y = ny; z = nz;
          if (hit) { n++; break; }
        }
        st.valid = hit && walkable(x, z);
        st.target = { x: x, z: z };
        ring.visible = hit; ring.position.set(x, y + 0.03, z); ringMat.color.set(st.valid ? accent : '#c0392b');
        color = st.valid ? accent : '#c0392b';
      } else {
        var len = end ? o0.distanceTo(end) : (panels.length ? 3 : 0.35);
        pos[0] = o0.x; pos[1] = o0.y; pos[2] = o0.z;
        pos[3] = o0.x + dir.x * len; pos[4] = o0.y + dir.y * len; pos[5] = o0.z + dir.z * len;
        if (st.hit || st.pick) color = accent;
      }
      line.geometry.setDrawRange(0, n); line.geometry.attributes.position.needsUpdate = true;
      line.material.color.set(color); line.visible = true;
      // el eklemleri
      var joints = st.hand.joints, c = 0;
      if (st.src.hand && joints) {
        for (var name in joints) {
          var jn = joints[name]; if (!jn.visible) continue;
          var r = Math.min(jn.jointRadius || 0.008, 0.012) * 0.85;
          st.joints.setMatrixAt(c++, m4.compose(jn.position, q1.copy(jn.quaternion), sc.set(r, r, r)));
          if (c >= 25) break;
        }
        st.joints.instanceMatrix.needsUpdate = true;
      }
      st.joints.count = c;
    }

    // ---- "VR'a Gir" düğmesi (yalnızca destek varsa) ----
    var style = document.createElement('style');
    style.textContent = '.miras-vr-btn{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;padding:12px 18px;border-radius:14px;border:1px solid #d9e2e4;background:#fff;color:#1f2a2e;font:600 15px ' + FONT + ';box-shadow:0 6px 20px rgba(0,0,0,.12);cursor:pointer}.miras-vr-btn:hover{border-color:' + accent + '}.miras-vr-btn[hidden]{display:none}';
    document.head.appendChild(style);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'miras-vr-btn'; btn.hidden = true;
    btn.innerHTML = '<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M3 1h16a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-4l-2-3h-4l-2 3H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg> VR’a Gir';
    var btnHtml = btn.innerHTML;
    btn.addEventListener('click', start);
    document.body.appendChild(btn);
    var destroyed = false, showBtn = o.button !== false, starting = false;
    function onDevice() { navigator.xr.isSessionSupported('immersive-vr').then(function (ok) { if (!destroyed) btn.hidden = !showBtn || !ok || !!session; }, noop); }
    // autoEnter: sayfa haritanın VR sürümünden açıldıysa ilk dokunuşta VR'a geç (tarayıcı kullanıcı hareketi ister)
    function tapEnter() { if (!destroyed && !session && !starting && navigator.xr) start(); }
    if (o.autoEnter) document.addEventListener('pointerup', tapEnter, true);
    if (navigator.xr && navigator.xr.isSessionSupported && window.isSecureContext !== false) {
      navigator.xr.isSessionSupported('immersive-vr').then(function (ok) { if (!destroyed) btn.hidden = !showBtn || !ok; }, noop);
      navigator.xr.addEventListener && navigator.xr.addEventListener('devicechange', onDevice);
    }

    function start() {
      if (session || starting) return;
      starting = true;
      renderer.xr.setFramebufferScaleFactor(o.frameScale || 0.8);
      navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] }).then(function (s) {
        var feats = s.enabledFeatures, floor = !feats || feats.indexOf('local-floor') >= 0;
        renderer.xr.setReferenceSpaceType(floor ? 'local-floor' : 'local');
        eyeOffset = floor ? 0 : (o.eyeHeight || 1.6);
        session = s; starting = false;
        s.addEventListener('end', onEnd);
        return renderer.xr.setSession(s).then(function () { try { renderer.xr.setFoveation(1); } catch (e) {} begin(); });
      }).catch(function (e) {
        console.error(e); session = null; starting = false;
        btn.textContent = 'VR açılamadı'; setTimeout(function () { btn.innerHTML = btnHtml; }, 3000);
      });
    }
    function begin() {
      active = true; menuOpen = false; helpOpen = true; btn.hidden = true;
      var pz = o.getPose ? o.getPose() : { x: 0, z: 0, yaw: 0 };
      rig.position.set(pz.x, ground(pz.x, pz.z) + eyeOffset, pz.z); rig.rotation.set(0, pz.yaw || 0, 0);
      mountCamera(); recenter = 3; pollT = 1;
      modal.key = hud.key = '__'; modal.model = hud.model = null;
      if (o.onStart) o.onStart();
    }
    function onEnd() {
      active = false; session = null; btn.hidden = !showBtn;
      if (camera) { rig.remove(camera); camera.remove(fadeMesh); }
      camera = null; fade.a = 0; fade.dir = 0; fadeMesh.visible = false;
      modal.mesh.visible = hud.mesh.visible = ring.visible = false;
      ctrls.forEach(function (st) { st.line.visible = false; st.aiming = st.stickAim = false; });
      if (o.onEnd) o.onEnd();
    }
    function mountCamera() {
      var cam = getCamera();
      if (cam === camera) return;
      if (camera) { rig.remove(camera); camera.remove(fadeMesh); }
      camera = cam; rig.add(camera); camera.add(fadeMesh);
    }

    function update(dt) {
      dtNow = dt || 0;
      var sc0 = getScene();
      if (!active) { if (root.parent) root.parent.remove(root); return; }
      if (sc0 && root.parent !== sc0) sc0.add(root);
      mountCamera();
      headWorld();
      if (recenter > 0 && --recenter === 0 && o.getPose) { var pz = o.getPose(); moveHeadTo(pz.x, pz.z); }
      if (o.follow && !recenter) { var fw = o.follow(); if (fw) moveHeadTo(fw.x, fw.z); }   // taşıt üstünde: baş taşıtla gider
      pollT += dt; if (pollT > 0.25) { pollT = 0; refresh(false); }
      if (modal.mesh.visible) { place(modal, 1.5, -0.08, 0.9, dt, modal.placeNow); modal.placeNow = false; }
      if (hud.mesh.visible) { place(hud, 0.9, -0.42, 0.55, dt, hud.placeNow); hud.placeNow = false; }
      ring.visible = false;
      var hov = [modal.hover, hud.hover]; modal.hover = hud.hover = -1;
      ctrls.forEach(function (st) { updateCtrl(st); if (st.hit) st.hit.p.hover = st.hit.i; });
      if (modal.hover !== hov[0] && modal.model) drawModal();
      if (hud.hover !== hov[1] && hud.model) drawHud();
      if (fade.dir) {
        fade.a += fade.dir * dt / (fade.dir > 0 ? 0.15 : 0.2);
        if (fade.dir > 0 && fade.a >= 1) { fade.a = 1; fade.dir = -1; var cb = fade.cb; fade.cb = null; if (cb) cb(); }
        else if (fade.dir < 0 && fade.a <= 0) { fade.a = 0; fade.dir = 0; }
      }
      fadeMesh.visible = fade.a > 0; fadeMesh.material.opacity = fade.a;
      if (canMove() && o.setPose && !fade.dir) o.setPose(hp.x, hp.z, headYaw());
    }

    var api = {
      get active() { return active; },
      /** test/hata ayıklama: şu an bir panel düğmesinin üstünde mi */
      get hovering() { return ctrls.map(function (st) { return st.hit ? (st.hit.p === modal ? 'modal' : 'hud') + ':' + st.hit.i : st.pick ? 'pick' : ''; }); },
      get info() { var r = renderer.info.render; return { calls: r.calls, triangles: r.triangles, presenting: renderer.xr.isPresenting }; },
      get panels() { return { modal: modal.model && modal.model.title, hud: hud.model && hud.model.title, hudButtons: hud.model && hud.model.buttons.map(function (b) { return b.label; }) }; },
      update: update,
      unmount: function () { if (root.parent) root.parent.remove(root); },
      /** düğmeyi ve stili kaldırır, VR oturumunu kapatır (tek sayfalı uygulamalarda rota değişince) */
      destroy: function () {
        destroyed = true;
        if (session) session.end();
        if (root.parent) root.parent.remove(root);
        btn.remove(); style.remove(); document.removeEventListener('pointerup', tapEnter, true);
        if (navigator.xr && navigator.xr.removeEventListener) navigator.xr.removeEventListener('devicechange', onDevice);
      },
      teleportTo: teleportTo, teleportNear: teleportNear, openMenu: openMenu,
      exit: function () { if (session) session.end(); },
    };
    window.MirasVR.last = api;
    return api;
  }

  window.MirasVR = { attach: attach, readDom: readDom };
})();
