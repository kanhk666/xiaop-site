/* ============================================================
   我 · 角色页（底图 = 图三）
   - 小猫 / 小狗 / 考拉 / 绵羊：点击叫 + 放大缩小
   - 小花 / 小树 / 毛球 / 小草 + 右侧小物件：一秒左右晃一次
   - 黄色发饰：从原图裁下来，拖到头发任意处
   - 青色画笔：从原图裁下来，拖到画布上，图案渐变显现
   - 蓝色耳机：10 秒《鸟之诗》
   - 眼睛：1 秒眨眼 + 停 1 秒；眼珠随鼠标
   ============================================================ */
(function () {
  'use strict';

  const ANIMALS = {
    cat: 'assets/sfx/cat.wav',
    dog: 'assets/sfx/dog.wav',
    koala: 'assets/sfx/koala.wav',
    sheep: 'assets/sfx/sheep.wav',
  };

  document.addEventListener('DOMContentLoaded', () => {
    const L = window.XP_LAYOUT.me;
    const host = document.getElementById('pieces');
    const stage = document.getElementById('stage');
    const C = window.XP_CUTOUTS && window.XP_CUTOUTS.p3;

    /* ---------- 动物 ---------- */
    Object.entries(L.animals).forEach(([key, box]) => {
      const c = C && C[key];
      if (!c) return;
      const el = XP.cutout({ src: c.src, box: c.box, className: 'p-animal p-animal--' + key, parent: host });
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', { cat: '小猫', dog: '小狗', koala: '考拉', sheep: '绵羊' }[key]);
      const pop = () => {
        XP.sfx(ANIMALS[key], .9);
        el.classList.remove('is-pop');
        void el.offsetWidth;
        el.classList.add('is-pop');
      };
      el.addEventListener('click', pop);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pop(); } });
    });

    /* ---------- 小图标（草 / 花 / 毛球 / 树） ---------- */
    Object.entries(L.icons).forEach(([key, box], i) => {
      const c = C && C[key];
      if (!c) return;
      const el = XP.cutout({ src: c.src, box: c.box, className: 'p-icon p-icon--' + key, parent: host });
      el.style.animationDelay = (-i * .23) + 's';
      el.setAttribute('aria-hidden', 'true');
    });

    /* ---------- 右侧小物件（蛋糕 / 画架 / 草莓 / 冰激凌 / 樱桃 / 音符） ---------- */
    const toolOrder = ['cake', 'easel', 'strawberry', 'icecream', 'cherries'];
    toolOrder.forEach((key, i) => {
      if (!L.tools[key]) return;
      const c = C && C[key];
      if (!c) return;
      const el = XP.cutout({ src: c.src, box: c.box, className: 'p-tool p-tool--' + key, parent: host });
      el.style.animationDelay = (-i * .17) + 's';
      el.setAttribute('aria-hidden', 'true');
    });

    /* ---------- 耳机 ---------- */
    const hpCut = C && C.headphones;
    if (!hpCut) return;
    const hpWrap = document.createElement('div');
    hpWrap.className = 'p-headphones-sway';
    XP.setBox(hpWrap, hpCut.box);
    host.appendChild(hpWrap);
    const hp = XP.cutout({ src: hpCut.src, box: hpCut.box, className: 'p-headphones', parent: hpWrap });
    hp.style.left = '0';
    hp.style.top = '0';
    hp.style.width = '100%';
    hp.style.height = '100%';
    hp.setAttribute('role', 'button');
    hp.setAttribute('tabindex', '0');
    hp.setAttribute('aria-label', '蓝色耳机：播放 10 秒《鸟之诗》');
    const song = new Audio('assets/bird.mp3');
    song.preload = 'auto';
    window.__song = song;
    let timer = 0;
    const play = () => {
      hp.classList.remove('is-pop');
      void hp.offsetWidth;
      hp.classList.add('is-pop', 'is-playing');
      try {
        song.pause();
        song.currentTime = 0;
        song.volume = .9;
        const p = song.play();
        if (p && p.catch) p.catch(() => {});
      } catch (err) { /* ignore */ }
      clearTimeout(timer);
      timer = setTimeout(() => {
        try { song.pause(); } catch (err) { /* noop */ }
        hp.classList.remove('is-playing');
      }, 10000);
    };
    hp.addEventListener('click', play);
    hp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });

    /* ---------- 发饰：从原图裁出，拖动 ---------- */
    const clips = [];
    Object.entries(L.clips).forEach(([key, box]) => {
      const el = XP.cutout({
        src: 'assets/cutouts/clip_' + key + '.png?v=34',
        box: XP.padBox(box, .62), className: 'cutout--clip cutout--' + key, parent: host,
      });
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', '黄色发饰，可拖到头发任意处');
      clips.push(el);
    });

    function makeDraggable(el, opts) {
      let grabX = 0, grabY = 0;
      XP.drag(el, {
        onStart(e) {
          const r = el.getBoundingClientRect();
          // 记住鼠标按在元素左上角起的偏移，拖动时元素才能“跟手”
          grabX = e.clientX - r.left;
          grabY = e.clientY - r.top;
          el.style.transition = 'none';
          el.style.zIndex = 95;
        },
        onMove(e) {
          const p = XP.toPct(stage, e.clientX - grabX, e.clientY - grabY);
          el.style.left = XP.clamp(p.x, opts.x0, opts.x1) + '%';
          el.style.top = XP.clamp(p.y, opts.y0, opts.y1) + '%';
          if (opts.onMove) opts.onMove(e);
        },
        onEnd(e) {
          el.style.zIndex = '';
          if (opts.onEnd) opts.onEnd(e);
        },
      });
    }

    // 发饰只能在头发范围里拖
    clips.forEach((el) => {
      makeDraggable(el, {
        x0: L.clipRange.x0, x1: L.clipRange.x1,
        y0: L.clipRange.y0, y1: L.clipRange.y1,
      });
      el.addEventListener('dblclick', () => {
        el.style.transition = '';
        el.style.left = el.dataset.homeX + '%';
        el.style.top = el.dataset.homeY + '%';
      });
    });

    /* ---------- 画笔：拖到画布上，图案渐变显现 ---------- */
    const brush = XP.cutout({
      src: 'assets/cutouts/brush.png?v=34',
      box: XP.padBox(L.tools.brush, .62),
      className: 'cutout--brush',
      parent: host,
    });
    brush.setAttribute('role', 'button');
    brush.setAttribute('tabindex', '0');
    brush.setAttribute('aria-label', '青色画笔：拖到画布上');

    const canvas = document.getElementById('canvas');
    const painting = document.getElementById('painting');
    XP.setBox(canvas, L.canvas);

    const overCanvas = (e) => {
      const r = canvas.getBoundingClientRect();
      return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    };
    const reveal = (p) => {
      painting.style.setProperty('--p', p.toFixed(3));
      painting.style.setProperty('--p-pct', (p * 100).toFixed(1) + '%');
      const done = p >= .99;
      painting.classList.toggle('is-done', done);
      canvas.classList.toggle('is-done', done);
    };
    const animateReveal = () => {
      if (painting._busy) return;
      painting._busy = true;
      const t0 = performance.now();
      const from = parseFloat(painting.style.getPropertyValue('--p')) || 0;
      (function step(now) {
        const k = XP.clamp((now - t0) / 1700, 0, 1);
        reveal(from + (1 - from) * (1 - Math.pow(1 - k, 2.2)));
        if (k < 1) requestAnimationFrame(step); else painting._busy = false;
      })(t0);
    };

    makeDraggable(brush, {
      x0: 1, x1: 98, y0: 2, y1: 96,
      onMove(e) {
        canvas.classList.toggle('is-hot', overCanvas(e));
        if (overCanvas(e)) {
          const r = canvas.getBoundingClientRect();
          const k = XP.clamp((e.clientX - r.left) / r.width, 0, 1);
          const cur = parseFloat(painting.style.getPropertyValue('--p')) || 0;
          reveal(Math.max(cur, Math.min(1, .28 + k * .72)));
        }
      },
      onEnd(e) {
        canvas.classList.remove('is-hot');
        if (overCanvas(e)) animateReveal();
        // 回到云上
        brush.classList.add('is-returning');
        brush.style.left = brush.dataset.homeX + '%';
        brush.style.top = brush.dataset.homeY + '%';
        setTimeout(() => brush.classList.remove('is-returning'), 420);
      },
    });
    brush.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        animateReveal();
      }
    });
    canvas.addEventListener('click', () => {
      if (!painting.classList.contains('is-done')) animateReveal();
    });

    /* ---------- 眼睛：原图眼睛裁切 + 上眼皮下拉眨眼 + 轻微跟随 ---------- */
    const eyeWraps = {};
    ['L', 'R'].forEach((k) => {
      const wrap = document.getElementById('eyeWrap' + k);
      XP.setBox(wrap, XP.padBox(L.eyes[k], 1.5));
      wrap.innerHTML =
        `<div class="eye-gaze"><img class="eye-cut" src="assets/cutouts/eye_${k}.png?v=34" alt=""></div>` +
        `<div class="eye-lid"><svg class="eye-lid__skin" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">` +
        `<path class="eye-lid__fill" d="M0 0 H100 V96 Q50 104 0 96 Z"/>` +
        `<path class="eye-lid__lash" d="M0 88 Q50 98 100 88"/>` +
        `</svg></div>`;
      eyeWraps[k] = wrap;
    });

    /* 默认：眼珠看向右边；鼠标在页面上移动时跟随；停约 1.1 秒后回到右侧 */
    const eyeL = eyeWraps.L;
    const unit = stage.clientWidth / 100;   // 随页面缩放
    const IDLE_X = unit * .9;               // 不看鼠标时，眼珠偏向右侧
    const IDLE_Y = 0;
    let targetX = IDLE_X, targetY = IDLE_Y;
    let gazeX = IDLE_X, gazeY = IDLE_Y;
    let lastMove = 0;
    let mouseInside = false;

    document.addEventListener('mousemove', (e) => {
      const r = eyeL.getBoundingClientRect();
      const nx = XP.clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth * .42), -1, 1);
      const ny = XP.clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight * .42), -1, 1);
      targetX = nx * unit * 1.2;
      targetY = ny * unit * .8;
      lastMove = performance.now();
      mouseInside = true;
    });
    document.addEventListener('mouseleave', () => {
      mouseInside = false;
      targetX = IDLE_X;
      targetY = IDLE_Y;
    });
    document.addEventListener('mouseenter', () => {
      mouseInside = true;
      lastMove = performance.now();
    });

    let prevTime = performance.now();
    (function gazeLoop(now) {
      const dt = Math.min(.05, Math.max(.001, (now - prevTime) / 1000));
      prevTime = now;
      const idle = !mouseInside || now - lastMove > 1100;
      if (idle) {
        targetX = IDLE_X;
        targetY = IDLE_Y;
      }
      // 指数平滑：与帧率无关，鼠标停下也不会“抖”
      const k = 1 - Math.exp(-dt * 9);
      gazeX += (targetX - gazeX) * k;
      gazeY += (targetY - gazeY) * k;
      const t = `translate(${gazeX.toFixed(2)}px, ${gazeY.toFixed(2)}px)`;
      Object.values(eyeWraps).forEach((p) => { p.style.transform = t; });
      requestAnimationFrame(gazeLoop);
    })(prevTime);

    XP.preload(Object.values(ANIMALS));
  });
})();