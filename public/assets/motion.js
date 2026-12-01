/**
 * motion.js — Hiệu ứng dùng chung cho HD Home (GSAP + ScrollTrigger).
 * Nguyên tắc: nội dung KHÔNG ĐƯỢC bị giữ ẩn. Mọi hiệu ứng đều tự kết thúc.
 */
(function () {
  'use strict';

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !gsap || new URLSearchParams(location.search).has('shot')) return;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const isHome = !!document.getElementById('searchForm');

  /** Hiện nội dung từ mờ sang rõ, có chừng — không dùng autoAlpha/ScrollTrigger. */
  function fadeIn(el, delay) {
    if (!el || el.dataset.hdAnimated === '1') return;
    el.dataset.hdAnimated = '1';
    gsap.fromTo(
      el,
      { opacity: 0, y: 16 },
      {
        opacity: 1, y: 0, duration: 0.5, delay: delay || 0,
        ease: 'power2.out', clearProps: 'opacity,transform',
      },
    );
  }

  function animateCards(cards) {
    cards.forEach((el, i) => fadeIn(el, Math.min(i, 6) * 0.06));
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (isHome) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('#appHeader', { y: -16, autoAlpha: 0, duration: 0.45 })
        .from('section h1', { y: 22, autoAlpha: 0, duration: 0.6 }, '-=0.2')
        .from('#heroSub, #trustProof', { y: 12, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, '-=0.35')
        .from('#searchForm', { y: 24, autoAlpha: 0, duration: 0.55 }, '-=0.3');

      // Parallax nhẹ trên ảnh hero — không làm ẩn nội dung.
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

    document.querySelectorAll('section h2, [data-animate]').forEach((el) => fadeIn(el));
    animateCards(document.querySelectorAll('.room-card:not([data-hd-animated])'));

    // Thẻ phòng được tạo sau khi gọi API → hiện ngay khi xuất hiện.
    const observer = new MutationObserver(function () {
      const cards = document.querySelectorAll('.room-card:not([data-hd-animated])');
      if (cards.length) animateCards(cards);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    // Không animate nút chat bằng GSAP: nếu nút đang bị ẩn trên mobile lúc
    // khởi tạo, GSAP sẽ "đóng băng" trạng thái ẩn đó và nút không bao giờ hiện lại.
  });
})();
