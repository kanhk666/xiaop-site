/* ============================================================
   作品集：悬停时字从原图里裁出的透明字块逐字显现（约 2 秒）
   ============================================================ */
(function () {
  'use strict';

  const DELAYS = [0, .47, .94, 1.41];
  const DURATION = .55;

  document.addEventListener('DOMContentLoaded', () => {
    const L = window.XP_LAYOUT.portfolio;
    const META = window.XP_TEXTMETA;
    const fx = document.getElementById('textFx');
    const cards = [...document.querySelectorAll('.work-card')];
    const built = new Map();

    cards.forEach((card) => {
      const key = card.dataset.key;
      const cfg = L[key];
      const text = META && (META[key] || META[key === 'classroom' ? 'class' : key === 'freetime' ? 'free' : key]);
      if (!cfg || !text) return;

      XP.setBox(card, cfg.card);

      // 每个字的透明图块（来自参考图原字），放在舞台层上
      const chars = text.chars.map((ch, i) => {
        const img = document.createElement('img');
        img.className = 'text-char';
        img.alt = text.word[i] || '';
        img.src = ch.src + '?v=34';
        img.style.left = ch.box[0] + '%';
        img.style.top = ch.box[1] + '%';
        img.style.width = ch.box[2] + '%';
        img.style.height = ch.box[3] + '%';
        img.style.setProperty('--d', DELAYS[i] + 's');
        img.style.setProperty('--dur', DURATION + 's');
        img.dataset.card = key;
        fx.appendChild(img);
        return img;
      });

      const setActive = (on) => {
        if (on) {
          card.classList.add('is-writing');
          chars.forEach((img) => {
            img.classList.remove('is-on');
            void img.offsetWidth;
            img.classList.add('is-on');
          });
        } else {
          card.classList.remove('is-writing');
          chars.forEach((img) => img.classList.remove('is-on'));
        }
      };

      built.set(card, { setActive });
      card.addEventListener('mouseenter', () => {
        built.forEach((b, c) => { if (c !== card) b.setActive(false); });
        setActive(true);
      });
      card.addEventListener('focus', () => setActive(true));
      card.addEventListener('mouseleave', () => setActive(false));
      card.addEventListener('blur', () => setActive(false));
      card.addEventListener('touchstart', () => setActive(true), { passive: true });
      card.addEventListener('click', () => {
        const href = card.dataset.go;
        if (href) XP.go(href);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
      });
    });
  });
})();