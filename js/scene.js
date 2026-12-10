/* ============================================================
   场景层：参考图当底图 + 覆盖在浅白云上的“实白云”块（带镂空洞）
   ------------------------------------------------------------
   页面 HTML：
     <img class="scene" src="assets/scenes/opt/01-about.jpg" alt="">
     <div class="scene-clouds">
       <svg class="cloud-cut" data-scene="01" viewBox="0 0 2435 1722" preserveAspectRatio="none">
         <defs>
           <mask id="solidMask01" maskUnits="userSpaceOnUse" x="0" y="0" width="2435" height="1722">
             <rect width="2435" height="1722" fill="#fff"/>
             <ellipse cx="500" cy="330" rx="110" ry="60" fill="#000"/>   <!-- 洞：露出原图的浅白云 -->
           </mask>
         </defs>
         <g class="cloud-cut__clouds" mask="url(#solidMask01)"></g>
       </svg>
     </div>
   每朵实白云在 window.XP_CLOUDS[场景] 里配置（坐标即原图 2435x1722 像素）。
   ============================================================ */
(function () {
  'use strict';

  const S = (window.XPScene = window.XPScene || {});
  const INK = '#3a2416';

  /** 云朵路径（坐标系与原图一致：2435 x 1722），c = { x, y, w, h, lumps, seed, bottom } */
  function cloudPath(c) {
    const lumps = c.lumps || 7;
    const bottom = c.bottom != null ? c.bottom : 1;
    let s = c.seed || 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const pts = [];
    for (let i = 0; i < lumps; i++) {
      const t = lumps === 1 ? 0.5 : i / (lumps - 1);
      const mid = Math.sin(t * Math.PI);
      const r = c.h * (0.3 + mid * 0.26 + rnd() * 0.06);
      const cx = c.x + c.w * (0.08 + t * 0.84);
      const cy = c.y + c.h * (bottom - 0.1 - mid * 0.3 - rnd() * 0.04);
      pts.push({ cx, cy, r });
    }
    const base = c.y + c.h * bottom;
    let d = `M${(pts[0].cx - pts[0].r).toFixed(1)} ${base.toFixed(1)}`;
    pts.forEach((p) => {
      d += ` A${p.r.toFixed(1)} ${p.r.toFixed(1)} 0 0 1 ${(p.cx + p.r).toFixed(1)} ${(base - c.h * 0.02).toFixed(1)}`;
    });
    const last = pts[pts.length - 1];
    d += ` L${(last.cx + last.r * 0.5).toFixed(1)} ${(base + c.h * 0.05).toFixed(1)}`;
    d += ` Q${(c.x + c.w / 2).toFixed(1)} ${(base + c.h * 0.11).toFixed(1)} ${(pts[0].cx - pts[0].r * 0.5).toFixed(1)} ${(base + c.h * 0.05).toFixed(1)} Z`;
    return d;
  }
  S.cloudPath = cloudPath;

  S.injectDefs = function (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    let defs = svg.querySelector('defs');
    if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.insertBefore(defs, svg.firstChild); }
    if (!svg.querySelector('filter.cloud-shadow')) {
      defs.insertAdjacentHTML('beforeend',
        '<filter class="cloud-shadow" id="cloudShadow" x="-10%" y="-10%" width="130%" height="150%">' +
        '<feDropShadow dx="9" dy="13" stdDeviation="0" flood-color="#3a2416" flood-opacity="0.2"/></filter>');
    }
  };

  S.render = function () {
    document.querySelectorAll('.cloud-cut').forEach((svg) => {
      const g = svg.querySelector('.cloud-cut__clouds');
      if (!g || g.dataset.ready) return;
      g.dataset.ready = '1';
      S.injectDefs(svg);
      const list = (window.XP_CLOUDS && window.XP_CLOUDS[svg.dataset.scene]) || [];
      g.innerHTML = list.map((c) =>
        `<path d="${cloudPath(c)}" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round" filter="url(#cloudShadow)"/>`
      ).join('');
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    S.render();
    // 页面里给云加了“轻微大小浮动”的，在这里驱动
    const floaters = [...document.querySelectorAll('[data-float]')];
    if (floaters.length) {
      const t0 = performance.now();
      (function loop(now) {
        const t = (now - t0) / 1000;
        floaters.forEach((el, i) => {
          const amp = parseFloat(el.dataset.float) || 0.012;
          el.style.setProperty('--float-s', (1 + Math.sin(t * 0.9 + i * 1.7) * amp).toFixed(4));
        });
        requestAnimationFrame(loop);
      })(t0);
    }
  });
})();
