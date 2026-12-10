/* ============================================================
   首页 · 关于小P
   所有元素都是原图里抠出来的透明贴图，不再带方块背景
   ============================================================ */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const L = window.XP_LAYOUT.home;
    const C = window.XP_CUTOUTS && window.XP_CUTOUTS.p1;
    const host = document.getElementById('pieces');
    if (!L || !C) return;

    const place = (key, cls, opts) => {
      const c = C[key];
      if (!c) return null;
      return XP.cutout({ src: c.src, box: c.box, className: cls, parent: host });
    };

    /* 标题（透明白字） */
    const title = place('title', 'p-title');
    if (title) title.setAttribute('aria-hidden', 'true');

    /* 云上四只小动物（透明贴图，左右摇） */
    Object.keys(L.animals).forEach((key) => {
      const el = place(key, 'p-animal p-animal--' + key);
      if (!el) return;
      el.setAttribute('aria-hidden', 'true');
    });

    /* 右下三朵白云按钮：云保持原样，文字和白色光晕做出放大/缩小 */
    Object.entries(L.nav).forEach(([key, cfg]) => {
      const text = place('navtext_' + key, 'nav-text nav-text--' + key);
      if (!text) return;
      text.style.pointerEvents = 'none';

      const glow = document.createElement('div');
      glow.className = 'nav-glow nav-glow--' + key;
      XP.setBox(glow, cfg.box);
      host.appendChild(glow);

      const hot = document.createElement('button');
      hot.type = 'button';
      hot.className = 'nav-hotspot nav-hotspot--' + key;
      hot.setAttribute('aria-label', cfg.label);
      XP.setBox(hot, cfg.box);
      host.appendChild(hot);

      const setHover = (on) => {
        glow.classList.toggle('is-hover', on);
        text.classList.toggle('is-hover', on);
      };
      hot.addEventListener('mouseenter', () => setHover(true));
      hot.addEventListener('mouseleave', () => setHover(false));
      hot.addEventListener('focus', () => setHover(true));
      hot.addEventListener('blur', () => setHover(false));
      hot.addEventListener('click', () => {
        glow.classList.remove('is-clicked');
        text.classList.remove('is-clicked');
        void text.offsetWidth;
        glow.classList.add('is-clicked');
        text.classList.add('is-clicked');
        setTimeout(() => XP.go(cfg.go), 250);
      });
      hot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hot.click(); }
      });
    });
  });
})();