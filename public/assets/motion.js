/**
 * motion.js — Hiệu ứng dùng chung cho HD Home (GSAP + ScrollTrigger).
 * Nguyên tắc: nội dung luôn hiển thị ngay cả khi CDN GSAP lỗi.
 */
(function () {
  'use strict';

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !gsap) return;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const isHome = !!document.getElementById('searchForm');

  function reveal(el) {
    if (!el || el.dataset.hdAnimated === '1') return;
    el.dataset.hdAnimated = '1';
    const options = { y: 18, autoAlpha: 0, duration: 0.55, ease: 'power2.out' };
    if (ScrollTrigger) {
      options.scrollTrigger = { trigger: el, start: 'top 88%', once: true };
    } else {
      options.delay = 0.05;
    }
    gsap.from(el, options);
  }

  function animateCards(cards) {
    if (!cards.length) return;
    if (ScrollTrigger) {
      ScrollTrigger.batch(cards, {
        interval: 0.12,
        batchMax: 6,
        onEnter: (batch) => {
          batch.forEach((el) => { el.dataset.hdAnimated = '1'; });
          gsap.from(batch, {
            y: 26, autoAlpha: 0, duration: 0.55, stagger: 0.08,
            ease: 'power2.out', overwrite: true,
          });
        },
      });
    } else {
      cards.forEach(reveal);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (isHome) {
      // Trình tự vào trang: header → tiêu đề → kỳ vọng → form tìm kiếm.
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('#appHeader', { y: -16, autoAlpha: 0, duration: 0.45 })
        .from('section h1', { y: 22, autoAlpha: 0, duration: 0.6 }, '-=0.2')
        .from('#heroSub, #trustProof', { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, '-=0.35')
        .from('#searchForm', { y: 24, autoAlpha: 0, duration: 0.55 }, '-=0.3');

      // Parallax rất nhẹ trên ảnh hero.
      if (ScrollTrigger) {
        gsap.to('section .absolute.inset-0 img', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: 'section', start: 'top top', end: 'bottom top', scrub: true },
        });
      }
    } else {
      gsap.from('h1', { y: 16, autoAlpha: 0, duration: 0.6, ease: 'power2.out' });
      gsap.from('#appHeader', { y: -12, autoAlpha: 0, duration: 0.4, ease: 'power2.out' });
    }

    document.querySelectorAll('section h2, [data-animate]').forEach(reveal);
    animateCards(document.querySelectorAll('.room-card:not([data-hd-animated])'));

    // Thẻ phòng được tạo sau khi gọi API → animate khi xuất hiện.
    const observer = new MutationObserver(function () {
      const cards = document.querySelectorAll('.room-card:not([data-hd-animated])');
      if (cards.length) animateCards(cards);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Nút chat xuất hiện sau khi trang đã ổn định, không cạnh tranh CTA đầu trang.
    gsap.from('#sn-chat-btn', {
      scale: 0, autoAlpha: 0, duration: 0.45, delay: 1.2, ease: 'back.out(2)',
    });
  });
})();
