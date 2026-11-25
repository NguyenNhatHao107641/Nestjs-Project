/**
 * motion.js — Hiệu ứng dùng chung cho HaoDHOME (GSAP + ScrollTrigger).
 * Nguyên tắc: nội dung luôn hiển thị ngay cả khi GSAP/CDN lỗi.
 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;

  // Không có GSAP hoặc người dùng không muốn hiệu ứng → giữ nguyên trang.
  if (reduceMotion || !gsap) return;

  const ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  function reveal(el) {
    if (!el || el.dataset.hdAnimated === '1') return;
    el.dataset.hdAnimated = '1';

    const options = {
      y: 18,
      autoAlpha: 0,
      duration: 0.55,
      ease: 'power2.out',
    };

    if (ScrollTrigger) {
      options.scrollTrigger = { trigger: el, start: 'top 88%', once: true };
    } else {
      options.delay = 0.05;
    }

    gsap.from(el, options);
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Tiêu đề và header hiện nhẹ khi vào trang.
    gsap.from('h1', { y: 16, autoAlpha: 0, duration: 0.6, ease: 'power2.out' });
    gsap.from('#appHeader', { y: -12, autoAlpha: 0, duration: 0.4, ease: 'power2.out' });

    // Tiêu đề các khu vực.
    document.querySelectorAll('section h2, [data-animate]').forEach(reveal);

    // Thẻ phòng được tạo sau khi gọi API → quan sát và hiệu ứng khi xuất hiện.
    document.querySelectorAll('.room-card').forEach(reveal);

    const observer = new MutationObserver(function () {
      const cards = document.querySelectorAll('.room-card:not([data-hd-animated])');
      if (cards.length) cards.forEach(reveal);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
