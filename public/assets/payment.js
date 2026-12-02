/**
 * payment.js — Hiện thông báo đặt phòng thành công kèm mã QR thanh toán giả lập.
 * Dùng chung cho đặt nhanh (index.html) và trang chi tiết (room.html).
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  }

  function injectStyle() {
    if (document.getElementById('hdPayStyle')) return;
    const s = document.createElement('style');
    s.id = 'hdPayStyle';
    s.textContent = `
      #hdPayModal { position:fixed; inset:0; z-index:9999; display:none; align-items:center; justify-content:center; padding:16px; background:rgba(15,23,42,.6); backdrop-filter:blur(3px); }
      #hdPayModal.open { display:flex; animation:hdPayIn .2s ease-out; }
      @keyframes hdPayIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
      .hd-pay-card { width:100%; max-width:380px; border-radius:24px; background:#fff; padding:24px; box-shadow:0 20px 60px rgba(0,0,0,.25); text-align:center; color:#1F2937; }
      .hd-pay-check { margin:0 auto 12px; display:grid; width:48px; height:48px; place-items:center; border-radius:50%; background:#F0FDFA; color:#0D9488; }
      .hd-pay-qr { margin:16px auto; display:grid; width:190px; height:190px; place-items:center; border:1px solid #E2E8F0; border-radius:16px; background:#fff; padding:8px; }
      .hd-pay-qr img, .hd-pay-qr canvas { max-width:100%; max-height:100%; }
      .hd-pay-info { border-radius:14px; background:#F8FAFC; padding:12px; text-align:left; font-size:12px; line-height:1.7; }
      .hd-pay-actions { margin-top:16px; display:flex; gap:8px; }
      .hd-pay-actions button, .hd-pay-actions a { flex:1; border-radius:12px; padding:10px 12px; font-size:13px; font-weight:700; text-align:center; }
      html.dark .hd-pay-card { background:#0F172A; color:#E2E8F0; }
      html.dark .hd-pay-info { background:#1E293B; color:#CBD5E1; }
      @media (prefers-reduced-motion: reduce) { #hdPayModal.open { animation:none; } }
    `;
    document.head.appendChild(s);
  }

  function buildModal() {
    injectStyle();
    let modal = document.getElementById('hdPayModal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'hdPayModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="hd-pay-card">
        <div class="hd-pay-check">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
        </div>
        <h3 style="margin:0;font-size:18px;font-weight:800">Đặt phòng thành công!</h3>
        <p style="margin:6px 0 0;font-size:12px;color:#64748B">Quét mã QR hoặc bấm "Đã thanh toán" để hoàn tất đơn.</p>
        <div class="hd-pay-qr" id="hdPayQr"></div>
        <div class="hd-pay-info" id="hdPayInfo"></div>
        <div class="hd-pay-actions">
          <button type="button" id="hdPayLater" style="background:#F1F5F9;color:#475569">Để sau</button>
          <button type="button" id="hdPayPaid" style="background:#0D9488;color:#fff">Đã thanh toán</button>
        </div>
        <a id="hdPayViewOrder" href="my-bookings.html" style="display:block;margin-top:12px;font-size:12px;font-weight:700;color:#0D9488">Xem đơn của tôi →</a>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => { if (e.target === modal) window.HDPay.close(); });
    return modal;
  }

  function qrPayload(b) {
    // qrcodejs chỉ xử lý tốt ASCII → mã hóa tên phòng (có dấu) bằng encodeURIComponent.
    return [
      'HDHOME-PAY',
      'ID:' + b.id,
      'AMT:' + (b.amount || 0),
      'RM:' + encodeURIComponent(b.roomName || ''),
      'IN:' + (b.checkIn || ''),
      'OUT:' + (b.checkOut || ''),
    ].join('|');
  }

  const HDPay = {
    show(booking) {
      if (!booking || !booking.id) return;
      const modal = buildModal();
      const qrBox = document.getElementById('hdPayQr');
      const info = document.getElementById('hdPayInfo');
      qrBox.innerHTML = '';
      info.innerHTML = `
        <div><b>Mã đơn:</b> ${esc(String(booking.id).slice(-8).toUpperCase())}</div>
        <div><b>Phòng:</b> ${esc(booking.roomName || 'HD Home')}</div>
        <div><b>Ngày:</b> ${esc(booking.checkIn || '')} → ${esc(booking.checkOut || '')}</div>
        <div style="margin-top:4px;font-size:15px;font-weight:800;color:#0D9488">${Number(booking.amount || 0).toLocaleString('vi-VN')}đ</div>`;

      const payload = qrPayload(booking);
      if (typeof QRCode !== 'undefined') {
        try {
          new QRCode(qrBox, { text: payload, width: 176, height: 176, colorDark: '#0F172A', colorLight: '#FFFFFF', correctLevel: QRCode.CorrectLevel.M });
        } catch (_) { qrBox.textContent = payload; }
      } else {
        qrBox.textContent = payload;
      }

      const paidBtn = document.getElementById('hdPayPaid');
      paidBtn.onclick = async () => {
        paidBtn.disabled = true;
        paidBtn.textContent = 'Đang xử lý…';
        try {
          await window.API.patch('/bookings/' + encodeURIComponent(booking.id) + '/pay', {});
          window.UI.showToast('Thanh toán giả lập thành công!');
          HDPay.close();
        } catch (err) {
          window.UI.showToast(window.API.serverMessage(err), 'error');
          paidBtn.disabled = false;
          paidBtn.textContent = 'Đã thanh toán';
        }
      };
      document.getElementById('hdPayLater').onclick = () => HDPay.close();
      modal.classList.add('open');
    },
    close() {
      const modal = document.getElementById('hdPayModal');
      if (modal) modal.classList.remove('open');
    },
  };

  window.HDPay = HDPay;
})();
