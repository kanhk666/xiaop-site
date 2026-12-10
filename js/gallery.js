/* ============================================================
   作品页：云边波浪 + 缩略图放大浏览
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    const L = window.XP_LAYOUT[page];
    const gallery = document.getElementById('gallery');
    const NS = 'http://www.w3.org/2000/svg';

    /* ---------- 缩略图：精确覆盖原图 ---------- */
    const items = L.items.map((it, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'gallery-item';
      el.style.left = it.box[0] + '%';
      el.style.top = it.box[1] + '%';
      el.style.width = it.box[2] + '%';
      el.style.height = it.box[3] + '%';
      el.setAttribute('aria-label', it.title);
      el.dataset.title = it.title;
      el.innerHTML = `<img src="${it.src}?v=34" alt="${it.title}" loading="lazy">`;
      el.addEventListener('click', () => open(i));
      gallery.appendChild(el);
      return el;
    });

    /* ---------- 放大浏览 ---------- */
    const viewer = document.getElementById('viewer');
    const viewerImg = viewer.querySelector('.viewer__img');
    const caption = viewer.querySelector('.viewer__caption');
    const counter = viewer.querySelector('.viewer__count');
    let index = 0;

    function sync(i) {
      index = (i + items.length) % items.length;
      const img = items[index].querySelector('img');
      viewerImg.src = img.src;
      viewerImg.alt = img.alt;
      caption.textContent = items[index].dataset.title;
      counter.textContent = `${index + 1} / ${items.length}`;
    }
    function open(i) {
      sync(i);
      viewer.classList.add('is-open');
      viewer.setAttribute('aria-hidden', 'false');
    }
    function close() {
      viewer.classList.remove('is-open');
      viewer.setAttribute('aria-hidden', 'true');
    }
    function step(d) {
      viewerImg.classList.add('is-swapping');
      setTimeout(() => { sync(index + d); viewerImg.classList.remove('is-swapping'); }, 170);
    }
    viewer.querySelector('.viewer__close').addEventListener('click', close);
    viewer.querySelector('.viewer__prev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
    viewer.querySelector('.viewer__next').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
    viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });
    document.addEventListener('keydown', (e) => {
      if (!viewer.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    /* ---------- 云边波浪 ---------- */
    const svg = document.getElementById('waveOverlay');
    const top = L.top;
    const bottom = L.bottom;
    if (!svg || !top) return;

    // 由采样点生成白色云体区域：
    // 顶边 -> 白色向云内延伸；底边 -> 白色同样向云内延伸
    function edgePath(vals, fillDir) {
      const n = vals.length;
      const pts = vals.map((y, i) => {
        const x = (i / (n - 1)) * 100;
        return `${(x / 100 * 2435).toFixed(1)},${(y / 100 * 1722).toFixed(1)}`;
      });
      if (fillDir === 'top') {
        // 沿云边从左到右，再向下扩展到 30% 处，闭合回左侧
        return `M-30 ${(vals[0] / 100 * 1722).toFixed(1)} L${pts.join(' L')} ` +
               `L2465 ${(vals[n - 1] / 100 * 1722).toFixed(1)} L2465 ${(1722 * .45).toFixed(1)} ` +
               `L-30 ${(1722 * .45).toFixed(1)} Z`;
      }
      // 底边：先到 82% 处，再沿云边从左到右，闭合
      return `M-30 ${(1722 * .82).toFixed(1)} L-30 ${(vals[0] / 100 * 1722).toFixed(1)} ` +
             `L${pts.join(' L')} L2465 ${(vals[n - 1] / 100 * 1722).toFixed(1)} ` +
             `L2465 ${(1722 * .82).toFixed(1)} Z`;
    }

    const topPath = document.createElementNS(NS, 'path');
    const botPath = document.createElementNS(NS, 'path');
    topPath.setAttribute('opacity', '1');
    botPath.setAttribute('opacity', '1');
    svg.appendChild(topPath);
    svg.appendChild(botPath);

    // 云边依次冒出的小圆
    const bubbles = [];
    for (let i = 0; i < 28; i++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('opacity', '.9');
      svg.appendChild(c);
      bubbles.push({ el: c, t: i / 28, speed: .014 + (i % 5) * .0025, r: 4 + (i % 4) * 1.8, top: i % 2 === 0 });
    }

    // 上下边缘各加一个很小的正弦扰动（原地浮动）
    function waveTop(base, amp, phase) {
      return base.map((y, i) => y + Math.sin(i * .55 + phase) * amp);
    }

    const t0 = performance.now();
    (function frame(now) {
      const t = (now - t0) / 1000;
      const ampPct = .16;
      const tp = waveTop(top, ampPct, t * .9);
      const bp = waveTop(bottom, ampPct, t * .8 + 1.7);
      topPath.setAttribute('d', edgePath(tp, 'top'));
      botPath.setAttribute('d', edgePath(bp, 'bottom'));

      bubbles.forEach((b, i) => {
        const x = ((b.t + t * b.speed) % 1) * 2575 - 70;
        const vals = b.top ? top : bottom;
        const idx = Math.max(0, Math.min(vals.length - 1, Math.round(x / 2575 * (vals.length - 1))));
        const y = vals[idx] / 100 * 1722 + (b.top ? -8 : 8) + Math.sin(t * 1.3 + i) * 5;
        b.el.setAttribute('cx', x.toFixed(1));
        b.el.setAttribute('cy', y.toFixed(1));
        b.el.setAttribute('r', (b.r * (0.75 + Math.sin(t * 1.6 + i) * .25)).toFixed(2));
      });
      requestAnimationFrame(frame);
    })(t0);
  });
})();