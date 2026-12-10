/* ============================================================
   关于小P · 公共脚本
   ============================================================ */
(function () {
  'use strict';

  const XP = (window.XP = window.XP || {});

  /* ---------- 页面淡入淡出跳转 ---------- */
  function makeVeil() {
    let v = document.querySelector('.page-veil');
    if (!v) {
      v = document.createElement('div');
      v.className = 'page-veil';
      document.body.appendChild(v);
    }
    return v;
  }

  XP.go = function (href) {
    if (!href) return;
    const veil = makeVeil();
    requestAnimationFrame(() => {
      veil.classList.add('is-on');
      setTimeout(() => { window.location.href = href; }, 330);
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const veil = makeVeil();
    requestAnimationFrame(() => veil.classList.remove('is-on'));
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) veil.classList.remove('is-on');
    });
    initDebug();
    XP.placeBoxes(document);
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-go]');
    if (!el) return;
    e.preventDefault();
    XP.go(el.getAttribute('data-go'));
  });

  /* ---------- 鼠标位置 ---------- */
  XP.pointer = { x: 0, y: 0, nx: 0, ny: 0, active: false };
  document.addEventListener('mousemove', (e) => {
    XP.pointer.x = e.clientX;
    XP.pointer.y = e.clientY;
    XP.pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    XP.pointer.ny = (e.clientY / window.innerHeight) * 2 - 1;
    XP.pointer.active = true;
  });

  /* ---------- 音效 ---------- */
  const cache = {};
  XP.sfx = function (src, volume = 0.9) {
    let a = cache[src];
    if (!a) {
      a = new Audio(src);
      a.preload = 'auto';
      cache[src] = a;
    }
    try {
      a.pause();
      a.currentTime = 0;
      a.volume = volume;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch (err) { /* 忽略自动播放限制 */ }
  };

  XP.preload = function (list) {
    list.forEach((src) => {
      const a = new Audio();
      a.preload = 'auto';
      a.src = src;
    });
  };

  /* ---------- 小工具 ---------- */
  XP.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  XP.lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- 拖拽（鼠标 + 触摸） ---------- */
  XP.drag = function (el, opts) {
    const { onStart, onMove, onEnd } = opts || {};
    let dragging = false;

    function down(e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      el.classList.add('is-dragging');
      if (el.setPointerCapture && e.pointerId !== undefined) {
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      }
      if (onStart) onStart(e);
      e.preventDefault();
    }
    function move(e) {
      if (!dragging) return;
      if (onMove) onMove(e);
    }
    function up(e) {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('is-dragging');
      if (onEnd) onEnd(e);
    }

    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return { isDragging: () => dragging };
  };

  /* ---------- 舞台坐标 ---------- */
  XP.stageRect = function (stage) {
    return (stage || document.getElementById('stage')).getBoundingClientRect();
  };
  XP.toStage = function (stage, clientX, clientY) {
    const r = XP.stageRect(stage);
    return { x: clientX - r.left, y: clientY - r.top, w: r.width, h: r.height };
  };
  /** 屏幕坐标 → 舞台百分比 */
  XP.toPct = function (stage, clientX, clientY) {
    const s = XP.toStage(stage, clientX, clientY);
    return { x: s.x / s.w * 100, y: s.y / s.h * 100 };
  };

  /* ---------- 按 XP_LAYOUT 摆放热区 ----------
     HTML 写法：<div class="hotspot" data-spot="me" data-key="brush"></div>
     或者 data-box="x y w h"（单位 %）                                     */
  XP.placeBoxes = function (root) {
    const L = window.XP_LAYOUT || {};
    (root || document).querySelectorAll('[data-spot]').forEach((el) => {
      const scene = L[el.dataset.spot];
      if (!scene) return;
      let box = el.dataset.box;
      if (!box) box = scene[el.dataset.key];
      if (!box) return;
      const [x, y, w, h] = String(box).split(/\s+/).map(Number);
      const left = el.dataset.anchor === 'center' ? x - w / 2 : x;
      const top = el.dataset.anchor === 'center' ? y - h / 2 : y;
      el.style.left = left.toFixed(2) + '%';
      el.style.top = top.toFixed(2) + '%';
      el.style.width = w.toFixed(2) + '%';
      el.style.height = h.toFixed(2) + '%';
    });
  };

  /* ---------- 从参考图裁出“活”的元素 ----------
     scene: '01-about.jpg' 等（在 assets/scenes/opt/）
     box:   [x,y,w,h] 百分比
     返回一个 div.piece，内部用 SVG viewBox 精确裁剪原图。
     由于底图已把对应区域 inpaint 掉，元素移动时不会出现重影。 */
  XP.piece = function (opts) {
    const stage = document.getElementById('stage');
    const [x, y, w, h] = opts.box;
    const W = 2435, H = 1722;
    const el = document.createElement('div');
    el.className = 'piece ' + (opts.className || '');
    el.style.left = x + '%';
    el.style.top = y + '%';
    el.style.width = w + '%';
    el.style.height = h + '%';
    el.dataset.key = opts.key || '';
    const vx = x / 100 * W, vy = y / 100 * H;
    const vw = w / 100 * W, vh = h / 100 * H;
    el.innerHTML =
      `<svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="none" aria-hidden="true">` +
      `<image href="assets/scenes/opt/${opts.scene}?v=34" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"/></svg>`;
    (opts.parent || stage).appendChild(el);
    return el;
  };

  /* 生成透明 cutout 元素（可以真正拖走，不带背景） */
  XP.cutout = function (opts) {
    const stage = document.getElementById('stage');
    const [x, y, w, h] = opts.box;
    const el = document.createElement('div');
    el.className = 'cutout ' + (opts.className || '');
    el.style.left = x + '%';
    el.style.top = y + '%';
    el.style.width = w + '%';
    el.style.height = h + '%';
    el.dataset.homeX = x;
    el.dataset.homeY = y;
    el.innerHTML = `<img src="${opts.src}" alt="" draggable="false">`;
    (opts.parent || stage).appendChild(el);
    return el;
  };

  /* 给框加一圈余量（用于会旋转/缩放的元素，避免被裁切） */
  XP.padBox = function (box, pad) {
    const p = pad || 1;
    return [
      Math.max(0, box[0] - p),
      Math.max(0, box[1] - p),
      Math.min(100 - Math.max(0, box[0] - p), box[2] + p * 2),
      Math.min(100 - Math.max(0, box[1] - p), box[3] + p * 2),
    ];
  };

  /* 按百分比设置一个元素的框 */
  XP.setBox = function (el, box) {
    if (!el || !box) return;
    el.style.left = box[0] + '%';
    el.style.top = box[1] + '%';
    el.style.width = box[2] + '%';
    el.style.height = box[3] + '%';
  };

  /* ---------- 调试：D 键网格 + 坐标显示 ---------- */
  function initDebug() {
    const stage = document.getElementById('stage');
    if (!stage) return;
    const grid = document.createElement('div');
    grid.className = 'debug-grid';
    const coords = document.createElement('div');
    coords.className = 'debug-coords';
    stage.appendChild(grid);
    stage.appendChild(coords);
    let on = false;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'd' || e.key === 'D') {
        if (e.target && /input|textarea/i.test(e.target.tagName)) return;
        on = !on;
        grid.classList.toggle('is-on', on);
        coords.classList.toggle('is-on', on);
        document.body.classList.toggle('debug-on', on);
      }
    });
    document.addEventListener('mousemove', (e) => {
      if (!on) return;
      const p = XP.toPct(stage, e.clientX, e.clientY);
      coords.textContent = `x ${p.x.toFixed(1)}%  y ${p.y.toFixed(1)}%`;
      coords.style.left = (e.clientX + 14) + 'px';
      coords.style.top = (e.clientY + 14) + 'px';
    });
  }
})();