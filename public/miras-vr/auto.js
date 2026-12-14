/*
 * Miras. Haritası — paketlenmiş (zip) Three.js oyunları için otomatik VR katmanı.
 * Yalnızca adreste ?vr=1 varken çalışır (haritadaki 🥽 VR noktaları); normal oyuna dokunmaz.
 *
 * Oyunun kaynağı olmadığından oyunu içeriden değil dışarıdan sürer:
 *  - Renderer ve sahne three.js'in __THREE_DEVTOOLS__ kancasıyla yakalanır; kamera renderer.render çağrısından alınır.
 *  - Oyunun yazdığı kamera konumu "oyuncunun gözü" sayılır; VR teçhizatı (rig) her karede oraya taşınır.
 *  - Sol çubuk oyuna W/A/S/D tuşu olarak gider: oyunun kendi çarpışması ve zemini kullanılır.
 *    Oyun bir oyuncu nesnesi verirse (window.MirasVRAdapter.player) bakış yönü başın yönüne eşitlenir,
 *    böylece "ileri" bakılan yön olur.
 *  - Görev rozeti, etkileşim istemi ve paneller ortak arayüzden (MirasUI) ve açık HTML pencerelerinden okunur.
 *  - window.requestAnimationFrame VR oturumunda durduğundan, oturum boyunca oturumun kare döngüsüne aktarılır.
 */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('vr') !== '1') return;
  var base = (document.currentScript && document.currentScript.src) || location.href;
  var url = function (p) { return new URL(p, base).href; };

  var R = null, cam = null, vr = null, frameNo = 0, lastFrame = -1, lastT = 0, rig = null;
  var intended = { x: 0, y: 1.6, z: 0, ok: false }, headLocal = null, presenting = false;
  var A = function () { return window.MirasVRAdapter || {}; };

  /* ---- 1) requestAnimationFrame: VR oturumunda kuyruğa al, oturumun karesinde çalıştır ---- */
  var nativeRAF = window.requestAnimationFrame.bind(window), nativeCAF = window.cancelAnimationFrame.bind(window);
  var queue = [], qid = 1e6;
  var pending = new Map();   // oturum başlamadan istenmiş, henüz çalışmamış kareler (oturum başlayınca kuyruğa taşınır)
  window.requestAnimationFrame = function (cb) {
    var id = ++qid;
    if (presenting) { queue.push([id, cb]); return id; }
    pending.set(id, [nativeRAF(function (t) { pending.delete(id); cb(t); }), cb]); return id;
  };
  window.cancelAnimationFrame = function (id) {
    var p = pending.get(id); if (p) { nativeCAF(p[0]); pending.delete(id); return; }
    queue = queue.filter(function (q) { return q[0] !== id; });
  };
  function adopt() { pending.forEach(function (p, id) { nativeCAF(p[0]); queue.push([id, p[1]]); }); pending.clear(); }
  // Bekçi: bazı ortamlarda (ör. tarayıcı XR öykünücüsü) oturum karesi de window.requestAnimationFrame'e bağlıdır;
  // döngü 100 ms ilerlemezse kuyruk zamanlayıcıyla boşaltılır, böylece kilitlenme olmaz.
  var lastTick = 0;
  setInterval(function () { if (presenting && performance.now() - lastTick > 100) flush(performance.now()); }, 16);
  function flush(t) { lastTick = performance.now(); var q = queue; queue = []; for (var i = 0; i < q.length; i++) { try { q[i][1](t); } catch (e) { console.error(e); } } }

  /* ---- 2) three.js kancası ---- */
  var hook = new EventTarget();
  hook.addEventListener('observe', function (e) { var o = e.detail; if (o && o.isWebGLRenderer) wrap(o); });
  window.__THREE_DEVTOOLS__ = hook;

  var gameLoop = null, origSAL = null;
  // Sayfada birden çok renderer olabilir (ör. küçük harita); ana sahneyi sayfadaki tuvale çizen seçilir.
  function wrap(r) {
    var sal = r.setAnimationLoop.bind(r), myLoop = null;
    r.setAnimationLoop = function (cb) { myLoop = cb; if (r !== R) return sal(cb); gameLoop = cb; if (!presenting) sal(cb); };
    var origRender = r.render.bind(r);
    r.render = function (scene, camera) {
      if (!camera || !camera.isCamera) return origRender(scene, camera);
      var main = camera.isPerspectiveCamera && scene && scene.isScene;
      if (!R && main && r.getRenderTarget() === null && r.domElement && r.domElement.isConnected) {
        R = r; origSAL = sal; gameLoop = myLoop; load();
      }
      if (r !== R) return origRender(scene, camera);
      if (main && (!cam || r.getRenderTarget() === null)) cam = camera;
      if (!presenting) return origRender(scene, camera);
      // VR: karede bir kez, yalnızca ana sahne doğrudan gözlüğe çizilir (son işlem / mini harita geçişleri atlanır)
      if (!main || camera !== cam || lastFrame === frameNo) return;
      lastFrame = frameNo;
      follow(camera);
      var now = performance.now(), dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 0.016; lastT = now;
      if (vr) vr.update(dt);
      var target = r.getRenderTarget(); if (target) r.setRenderTarget(null);
      origRender(scene, camera);
      if (target) r.setRenderTarget(target);
      headLocal = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
      steer();
    };
  }

  /* ---- 3) teçhizat oyuncunun gözünü izler ---- */
  var _v = null;
  function follow(camera) {
    rig = camera.parent;
    var p = camera.position;
    // oyun bu karede kamerayı yazmadıysa (konum hâlâ gözlüğün yazdığı değer), önceki hedef korunur
    if (!headLocal || Math.abs(p.x - headLocal.x) + Math.abs(p.y - headLocal.y) + Math.abs(p.z - headLocal.z) > 1e-6) {
      intended.x = p.x; intended.y = p.y; intended.z = p.z; intended.ok = true;
    }
    if (!rig || !intended.ok || !headLocal || !_v) return;
    _v.set(headLocal.x, 0, headLocal.z).applyQuaternion(rig.quaternion);
    rig.position.set(intended.x - _v.x, intended.y - headLocal.y, intended.z - _v.z);
    rig.updateMatrixWorld(true);
  }

  /* ---- 4) sol çubuk → W/A/S/D; bakış yönü → oyuncunun yönü ---- */
  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return; held[code] = down;
    var k = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyE: 'e' }[code];
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: k, bubbles: true, cancelable: true });
    (document.activeElement && document.activeElement !== document.body ? document.activeElement : document).dispatchEvent(ev);
  }
  function releaseAll() { ['KeyW', 'KeyA', 'KeyS', 'KeyD'].forEach(function (c) { key(c, false); }); }
  var _d = null;
  function steer() {
    var s = R.xr.getSession && R.xr.getSession(); if (!s) return;
    var mx = 0, mz = 0;
    for (var i = 0; i < s.inputSources.length; i++) { var src = s.inputSources[i]; if (src.handedness === 'left' && src.gamepad) { mx = src.gamepad.axes[2] || 0; mz = src.gamepad.axes[3] || 0; } }
    var free = vr && !vr.panels.modal && !(window.MirasUI && MirasUI.menu.isOpen());
    if (!free) { mx = mz = 0; }
    key('KeyW', mz < -0.35); key('KeyS', mz > 0.35); key('KeyA', mx < -0.35); key('KeyD', mx > 0.35);
    var pl = A().player;
    if (pl && _d) {
      var xc = R.xr.getCamera(); xc.getWorldDirection(_d);
      var yaw = Math.atan2(-_d.x, -_d.z);
      if (A().setYaw) A().setYaw(yaw); else { pl.yaw = yaw; if ('pitch' in pl) pl.pitch = 0; }
    }
  }

  /* ---- 5) ortak arayüzden paneller, rozet ve düğmeler ---- */
  function visible(el) { return !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
  function modalEl() {
    var a = A(); if (a.modal) { var m = a.modal(); if (m) return m; }
    var d = document.querySelectorAll('dialog[open]'); if (d.length) return d[d.length - 1];
    var sel = ['.mu-start .mu-solid', '.mu-sheet .mu-solid', '.mu-modal .mu-solid', '.mu-modal'];
    if (window.MirasUI && MirasUI.menu.isOpen()) { var mm = document.querySelector('.mu-modal .mu-solid') || document.querySelector('.mu-modal'); if (mm) return mm; }
    for (var i = 0; i < 2; i++) { var e = document.querySelector(sel[i]); if (visible(e)) return e; }
    var pn = document.querySelectorAll('.mu-pnl'); for (var j = 0; j < pn.length; j++) if (pn[j].tagName === 'DIALOG' ? pn[j].open : visible(pn[j])) return pn[j];
    return null;
  }
  function promptBtn() { var p = document.querySelector('.mu-prompt'); return visible(p) ? p.querySelector('button') : null; }
  function hudModel() {
    var a = A(), o = document.querySelector('.mu-obj'), lab = o && visible(o) ? o.querySelector('.mu-obj-l') : null, sub = o && o.querySelector('.mu-obj-s');
    var b = promptBtn();
    var lines = []; if (sub && sub.textContent) lines.push(sub.textContent.trim());
    lines.push(b ? 'A / X: ' + b.textContent.replace(/E$/, '').trim() : 'Sol çubuk: yürü · sağ çubuk: dön · B/Y: menü');
    var m = a.hud ? a.hud() : null; if (m) return m;
    return { tag: a.tag || document.title.split(/[—·|-]/)[0].trim(), title: lab ? lab.textContent.trim() : (a.title || 'Serbest gezinti'), lines: lines };
  }
  function actions() {
    var a = A(); if (a.actions) { var l = a.actions(); if (l && l.length) return l; }
    var b = promptBtn();
    if (b) return [{ label: b.textContent.replace(/E$/, '').trim(), primary: true, run: function () { b.click(); } }];
    return [{ label: 'Etkileşim (E)', primary: true, run: function () { key('KeyE', true); setTimeout(function () { key('KeyE', false); }, 60); } }];
  }

  /* ---- 6) yükle ve bağla ---- */
  var loading = false;
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function load() {
    if (loading) return; loading = true;
    var need = window.THREE && window.THREE.Group ? Promise.resolve() : script(url('../sanliurfa-oyun/vendor/three-global.js'));
    need.then(function () { return window.MirasVR ? null : script(url('miras-vr.js')); }).then(attach).catch(function (e) { console.error('Miras VR yüklenemedi', e); });
  }
  function attach() {
    var T = window.THREE; _v = new T.Vector3(); _d = new T.Vector3();
    var tries = 0;
    (function wait() { if (!cam && tries++ < 600) return setTimeout(wait, 100); go(); })();
    function go() {
      var a = A();
      vr = MirasVR.attach({
        THREE: T, renderer: R, accent: a.accent || '#2f6f80', home: a.home || '../harita', frameScale: 0.8, button: false, autoEnter: true,
        getScene: function () { var s = cam; while (s && s.parent && !s.isScene) s = s.parent; return s && s.isScene ? s : (a.scene ? a.scene() : null); },
        getCamera: function () { return cam; },
        getPose: function () { return { x: intended.x, z: intended.z, yaw: a.player ? a.player.yaw || 0 : 0 }; },
        setPose: function () {},
        ground: function () { return intended.y - 1.6; }, walkable: function () { return false; },
        canMove: function () { return false; },
        modal: modalEl, hud: hudModel, actions: actions,
        menu: function () { return window.MirasUI ? [{ label: 'Oyun menüsü', run: function () { MirasUI.menu.open(); } }] : []; },
        onStart: function () { if (a.onStart) a.onStart(); },
        onEnd: function () { releaseAll(); if (a.onEnd) a.onEnd(); },
      });
      R.xr.addEventListener('sessionstart', function () {
        presenting = true; headLocal = null; lastT = 0; adopt();
        origSAL(function (t, f) { frameNo++; flush(t); if (gameLoop) gameLoop(t, f); });
      });
      R.xr.addEventListener('sessionend', function () {
        presenting = false; releaseAll(); origSAL(gameLoop);
        var q = queue; queue = []; q.forEach(function (x) { window.requestAnimationFrame(x[1]); });
      });
    }
  }
})();
