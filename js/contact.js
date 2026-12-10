/* ============================================================
   联系我：听筒跷跷板 + 电话线拖动
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const L = window.XP_LAYOUT.contact;
    const host = document.getElementById('pieces');
    const stage = document.getElementById('stage');
    const cord = document.getElementById('cord');
    const cordShadow = document.getElementById('cordShadow');
    const plug = document.getElementById('cordPlug');

    /* 听筒已经烘进底图，电话线仍然独立可拖动 */

    /* ---------- 电话线 ---------- */
    const W = 2435, H = 1722;
    const plugPos = { x: L.plug.x, y: L.plug.y };

    const placePlug = () => {
      plug.style.left = plugPos.x + '%';
      plug.style.top = plugPos.y + '%';
    };

    /* 沿着一条下垂的曲线画盘绕的电话线：中间有连续的圈，两端收拢 */
    function buildPath() {
      const ax = L.anchor.x / 100 * W;
      const ay = L.anchor.y / 100 * H;
      const bx = plugPos.x / 100 * W;
      const by = plugPos.y / 100 * H;

      const dx = bx - ax;
      const dy = by - ay;
      const dist = Math.hypot(dx, dy);
      const sag = Math.min(230, 50 + dist * .33);

      const cx = (ax + bx) / 2;
      const cy = Math.max(ay, by) + sag;
      const N = 220;
      const turns = 5.2;
      const amp = Math.min(24, 9 + dist * .018);

      const pts = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        // 二次贝塞尔导线
        const gx = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
        const gy = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
        // 两端收拢的盘圈
        const taper = Math.sin(Math.PI * t);
        const theta = t * Math.PI * 2 * turns;
        const px = gx + Math.cos(theta) * amp * taper;
        const py = gy + Math.sin(theta) * amp * .82 * taper;
        pts.push([px, py]);
      }
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        d += ` L${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
      }
      return d;
    }

    function draw() {
      const d = buildPath();
      cord.setAttribute('d', d);
      cordShadow.setAttribute('d', d);
    }

    function movePlug(e) {
      const p = XP.toPct(stage, e.clientX, e.clientY);
      plugPos.x = XP.clamp(p.x, 2, 98);
      plugPos.y = XP.clamp(p.y, 2, 98);
      placePlug();
    }

    XP.drag(plug, {
      onStart() { plug.classList.add('is-dragging'); },
      onMove: movePlug,
      onEnd() { plug.classList.remove('is-dragging'); },
    });
    XP.drag(cord, { onMove: movePlug });

    placePlug();
    (function loop() {
      draw();
      requestAnimationFrame(loop);
    })();
  });
})();