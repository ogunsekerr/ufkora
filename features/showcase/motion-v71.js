/**
 * UFKORA v7.1 Motion enhancement — opt-in, no React/build step.
 * Progressive enhancement: if CDN is offline, the original site works unchanged.
 * Keeps the sun puzzle, class routing, curriculum disclosures, and existing CSS intact.
 */
(async () => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  let motion;
  try {
    motion = await import('https://cdn.jsdelivr.net/npm/motion@12.23.26/+esm');
  } catch (error) {
    console.info('[UFKORA Motion] Optional animations unavailable.', error);
    return;
  }
  if (reduced.matches) return;
  const { animate, inView } = motion;
  if (typeof animate !== 'function' || typeof inView !== 'function') return;
  document.documentElement.classList.add('ufk-motion-ready');
  const style = document.createElement('style');
  style.textContent = `
    @media (prefers-reduced-motion: no-preference) {
      .ufk-motion-ready .catalog-page .activity-card { transform-style: preserve-3d; backface-visibility: hidden; }
      .ufk-motion-ready .catalog-page .activity-card:hover { transform: none; }
      .ufk-motion-ready .catalog-page .activity-card .activity-visual img { transform-origin: center; }
      .ufk-motion-ready .catalog-page .activity-card .activity-visual { transform: translateZ(0); }
      .ufk-motion-ready .catalog-page .activity-card:focus-within { outline: 2px solid #266c56; outline-offset: 3px; }
    }
  `;
  document.head.append(style);
  const ease = [0.22, 1, 0.36, 1];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const stopFns = [];
  function enter(node, options = {}) {
    if (!node || reduced.matches) return;
    stopFns.push(inView(node, () => {
      animate(node, { opacity: [0.76, 1], y: [18, 0] }, {
        duration: 0.62, ease, delay: options.delay || 0
      });
    }, { amount: 0.12 }));
  }
  // The approved sun-quarter drag uses its own pointer handling; never hijack it.
  if (document.body.classList.contains('v71') && !document.body.classList.contains('catalog-page')) {
    const play = document.querySelector('.intro .play');
    if (play) {
      play.addEventListener('pointerenter', () => {
        if (fine.matches && !reduced.matches) animate(play, { scale: 1.055 }, { duration: 0.26, ease });
      });
      play.addEventListener('pointerleave', () => animate(play, { scale: 1 }, { duration: 0.3, ease }));
    }
    document.querySelectorAll('#atolye a').forEach((tab, index) => {
      // Animate only opacity: original skew and tab-raise transforms remain untouched.
      animate(tab, { opacity: [0.65, 1] }, {
        duration: 0.45, delay: 0.12 + index * 0.07, ease
      });
      tab.addEventListener('pointerenter', () => {
        if (fine.matches) animate(tab, { filter: 'brightness(1.09)' }, { duration: 0.22 });
      });
      tab.addEventListener('pointerleave', () => {
        animate(tab, { filter: 'brightness(1)' }, { duration: 0.22 });
      });
    });
    document.querySelectorAll('.experiment > div, .teaching > :is(h2,p,a), .story > div, .contact-section > *').forEach(enter);
  }
  // The catalog is rebuilt when filters/search/grade change. Listen for new cards.
  const catalog = document.getElementById('catalog');
  if (catalog) {
    const wired = new WeakSet();
    const hovered = new WeakMap();
    function wireCard(card, index) {
      if (wired.has(card)) return;
      wired.add(card);
      stopFns.push(inView(card, () => {
        if (!reduced.matches) {
          animate(card, { opacity: [0.72, 1], y: [22, 0] }, {
            duration: 0.55, ease, delay: Math.min(index % 3, 2) * 0.065
          });
        }
      }, { amount: 0.09 }));
      // Desktop-only subtle tilt. Links, summary buttons and details keep native events.
      const onMove = e => {
        if (!fine.matches || reduced.matches) return;
        const r = card.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
        const ny = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
        hovered.get(card)?.stop();
        hovered.set(card, animate(card, {
          rotateX: -ny * 2.5, rotateY: nx * 3.4, y: -6
        }, { duration: 0.24, ease: 'easeOut' }));
      };
      const onLeave = () => {
        hovered.get(card)?.stop();
        hovered.set(card, animate(card, { rotateX: 0, rotateY: 0, y: 0 }, {
          duration: 0.45, ease
        }));
      };
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      card.addEventListener('focusout', e => { if (!card.contains(e.relatedTarget)) onLeave(); });
    }
    let pending = false;
    const scan = () => {
      pending = false;
      catalog.querySelectorAll('.activity-card').forEach(wireCard);
    };
    const observer = new MutationObserver(() => {
      if (!pending) { pending = true; requestAnimationFrame(scan); }
    });
    observer.observe(catalog, { childList: true, subtree: true });
    scan();
    window.addEventListener('pagehide', () => {
      observer.disconnect();
      stopFns.forEach(fn => { try { fn(); } catch (_) {} });
    }, { once: true });
  }
  console.info('[UFKORA Motion] v7.1 enhancement loaded.');
})();
