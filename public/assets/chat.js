/**
 * chat.js — Widget chat AI tư vấn homestay (HD Home)
 * - Nút nổi góc phải dưới, mở panel chat.
 * - Gọi POST /chat, lưu lịch sử hội thoại.
 * - Không yêu cầu đăng nhập.
 */
(function () {
  'use strict';

  const HISTORY_KEY = 'hdhome_chat_history';

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
    catch (_) { return []; }
  }
  function saveHistory(h) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(-20))); } catch (_) {}
  }

  // Inject CSS
  const style = document.createElement('style');
  style.textContent = `
    #sn-chat-btn { position:fixed; right:20px; bottom:20px; z-index:9998; width:56px; height:56px; border-radius:50%; border:none; cursor:pointer; background:linear-gradient(135deg,#0D9488,#14B8A6); color:#fff; font-size:24px; box-shadow:0 8px 24px rgba(13,148,136,.35); display:flex; align-items:center; justify-content:center; transition:transform .2s; }
    #sn-chat-btn:hover { transform:scale(1.08); }
    #sn-chat-panel { position:fixed; right:20px; bottom:88px; z-index:9998; width:360px; max-width:calc(100vw - 40px); height:520px; max-height:calc(100vh - 120px); background:#fff; border-radius:16px; box-shadow:0 12px 40px rgba(0,0,0,.18); display:none; flex-direction:column; overflow:hidden; font-family:inherit; transform-origin:bottom right; }
    #sn-chat-panel.open { display:flex; animation:snPanelIn .22s cubic-bezier(.2,.9,.3,1.2) both; }
    @keyframes snPanelIn { from { opacity:0; transform:translateY(14px) scale(.94); } to { opacity:1; transform:translateY(0) scale(1); } }
    #sn-chat-header { background:linear-gradient(135deg,#0D9488,#14B8A6); color:#fff; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; }
    #sn-chat-header h4 { margin:0; font-size:15px; font-weight:600; }
    #sn-chat-header button { background:transparent; border:none; color:#fff; font-size:20px; cursor:pointer; line-height:1; }
    #sn-chat-header button#sn-chat-clear { font-size:16px; opacity:.85; }
    .sn-chat-actions { display:flex; align-items:center; gap:14px; }
    #sn-chat-messages { flex:1; overflow-y:auto; padding:12px 14px; background:#F8FAFC; display:flex; flex-direction:column; gap:8px; }
    .sn-msg { max-width:82%; padding:9px 12px; border-radius:12px; font-size:14px; line-height:1.45; white-space:pre-wrap; word-break:break-word; animation:snMsgIn .22s ease-out both; }
    .sn-msg.user { align-self:flex-end; background:#0D9488; color:#fff; border-bottom-right-radius:4px; animation-name:snMsgInUser; }
    .sn-msg.bot { align-self:flex-start; background:#fff; color:#1F2937; border:1px solid #E5E7EB; border-bottom-left-radius:4px; }
    @keyframes snMsgIn { from { opacity:0; transform:translateY(8px) translateX(-6px); } to { opacity:1; transform:none; } }
    @keyframes snMsgInUser { from { opacity:0; transform:translateY(8px) translateX(6px); } to { opacity:1; transform:none; } }
    .sn-msg.typing { color:#6B7280; font-style:normal; display:flex; align-items:center; gap:5px; min-height:34px; }
    .sn-room-cards { align-self:flex-start; max-width:86%; display:flex; flex-direction:column; gap:6px; margin-top:2px; animation:snMsgIn .22s ease-out both; }
    .sn-room-card { display:flex; align-items:center; gap:8px; padding:6px; border:1px solid #E5E7EB; border-radius:12px; background:#fff; text-decoration:none; color:#1F2937; }
    .sn-room-card:hover { border-color:#0D9488; background:#F0FDFA; }
    .sn-room-card img { width:44px; height:44px; object-fit:cover; border-radius:8px; }
    .sn-room-card span { display:block; font-size:12px; font-weight:700; }
    .sn-room-card small { display:block; font-size:11px; color:#64748B; }
    .sn-dot { width:6px; height:6px; border-radius:50%; background:#94A3B8; animation:snDot 1s infinite ease-in-out; }
    .sn-dot:nth-child(2) { animation-delay:.15s; }
    .sn-dot:nth-child(3) { animation-delay:.3s; }
    @keyframes snDot { 0%,60%,100% { transform:translateY(0); opacity:.45; } 30% { transform:translateY(-5px); opacity:1; } }
    #sn-chat-send.sending { animation:snPulse 1s infinite; }
    @keyframes snPulse { 50% { opacity:.65; } }
    @media (prefers-reduced-motion: reduce) {
      #sn-chat-panel.open, .sn-msg, .sn-msg.user, .sn-dot, #sn-chat-send.sending { animation:none !important; }
    }
    html.dark #sn-chat-panel, html.dark .sn-msg.bot, html.dark .sn-room-card { background:#0F172A; color:#E2E8F0; border-color:#334155; }
    html.dark #sn-chat-messages, html.dark #sn-chat-inputrow, html.dark #sn-chat-quick { background:#0B1220; }
    html.dark #sn-chat-input { background:#0F172A; color:#E2E8F0; border-color:#334155; }
    html.dark .sn-room-card small { color:#94A3B8; }
    #sn-chat-inputrow { display:flex; gap:8px; padding:10px; border-top:1px solid #E5E7EB; background:#fff; }
    #sn-chat-input { flex:1; border:1px solid #D1D5DB; border-radius:10px; padding:9px 12px; font-size:14px; outline:none; }
    #sn-chat-input:focus { border-color:#0D9488; }
    #sn-chat-send { background:#0D9488; color:#fff; border:none; border-radius:10px; padding:9px 14px; cursor:pointer; font-weight:600; }
    #sn-chat-send:disabled { opacity:.5; cursor:not-allowed; }
    #sn-chat-quick { display:flex; flex-wrap:wrap; gap:6px; padding:0 10px 8px; background:#fff; }
    .sn-quick { border:1px solid #E2E8F0; border-radius:999px; padding:5px 10px; font-size:11px; font-weight:700; color:#0F766E; background:#F0FDFA; cursor:pointer; transition:all .2s; }
    .sn-quick:hover { background:#0F766E; color:#fff; border-color:#0F766E; }
    @media (max-width: 640px) {
      #sn-chat-btn { right:16px; bottom:88px; width:48px; height:48px; font-size:20px; }
      #sn-chat-panel { right:12px; bottom:148px; width:calc(100vw - 24px); max-width:none; height:58vh; }
      #sn-chat-btn.hd-hidden { transform:translateY(120px); opacity:0; pointer-events:none; }
    }
  `;
  document.head.appendChild(style);

  // Build DOM
  const btn = document.createElement('button');
  btn.id = 'sn-chat-btn';
  btn.title = 'Chat tư vấn homestay';
  btn.innerHTML = '<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.5 8.5 0 018 8v.5z"/></svg>';
  document.body.appendChild(btn);

  // Trên mobile: ẩn nút chat khi còn ở đầu trang để không che nút "Tìm & đặt thử".
  function syncChatVisibility() {
    if (window.innerWidth > 640 || window.scrollY >= 260) {
      btn.classList.remove('hd-hidden');
      // Dọn inline style cũ nếu từng bị GSAP/CSS giữ ẩn.
      btn.style.removeProperty('opacity');
      btn.style.removeProperty('visibility');
      btn.style.removeProperty('transform');
      return;
    }
    btn.classList.add('hd-hidden');
  }
  window.addEventListener('scroll', syncChatVisibility, { passive: true });
  window.addEventListener('resize', syncChatVisibility);
  syncChatVisibility();

  const panel = document.createElement('div');
  panel.id = 'sn-chat-panel';
  panel.innerHTML = `
    <div id="sn-chat-header">
      <h4>Trợ lý Homestay</h4>
      <div class="sn-chat-actions">
        <button id="sn-chat-clear" aria-label="Xóa lịch sử" title="Xóa lịch sử">⌫</button>
        <button id="sn-chat-close" aria-label="Đóng">×</button>
      </div>
    </div>
    <div id="sn-chat-messages"></div>
    <div id="sn-chat-quick">
      <button type="button" class="sn-quick">Phòng Đà Lạt</button>
      <button type="button" class="sn-quick">Dưới 1 triệu</button>
      <button type="button" class="sn-quick">Cho 4 khách</button>
    </div>
    <div id="sn-chat-inputrow">
      <input id="sn-chat-input" type="text" placeholder="Hỏi về phòng, giá, địa điểm hay số khách..." maxlength="2000" />
      <button id="sn-chat-send">Gửi</button>
    </div>
  `;
  document.body.appendChild(panel);

  const messagesEl = panel.querySelector('#sn-chat-messages');
  const inputEl = panel.querySelector('#sn-chat-input');
  const sendBtn = panel.querySelector('#sn-chat-send');
  const closeBtn = panel.querySelector('#sn-chat-close');

  let history = loadHistory();
  let sending = false;
  // Ưu tiên lịch sử đã lưu trên server (đồng bộ đa thiết bị) nếu đã đăng nhập.
  try {
    const serverHistory = window.Auth && Auth.user && Auth.user.chatHistory;
    if (Array.isArray(serverHistory) && serverHistory.length) {
      history = serverHistory.map((h) => ({ role: h.role, content: h.content })).slice(-8);
    }
  } catch (_) {}

  function addMsg(role, text, typing) {
    const div = document.createElement('div');
    div.className = 'sn-msg ' + (role === 'user' ? 'user' : 'bot') + (typing ? ' typing' : '');
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function addRoomCards(rooms) {
    if (!rooms || !rooms.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'sn-room-cards';
    rooms.forEach((r) => {
      const a = document.createElement('a');
      a.className = 'sn-room-card';
      a.href = 'room.html?id=' + encodeURIComponent(r.id);
      const img = document.createElement('img');
      if (r.image) {
        img.src = r.image;
        img.alt = '';
        img.onerror = () => { img.style.display = 'none'; };
      } else {
        img.style.display = 'none';
      }
      const text = document.createElement('div');
      const name = document.createElement('span');
      name.textContent = r.name;
      const meta = document.createElement('small');
      meta.textContent = (r.city || '') + ' · ' + (r.price || 0).toLocaleString('vi-VN') + 'đ/đêm · Xem phòng →';
      text.appendChild(name); text.appendChild(meta);
      a.appendChild(img); a.appendChild(text);
      wrap.appendChild(a);
    });
    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addTyping() {
    const div = document.createElement('div');
    div.className = 'sn-msg bot typing';
    div.setAttribute('aria-label', 'Trợ lý đang trả lời');
    div.innerHTML = '<span class="sn-dot"></span><span class="sn-dot"></span><span class="sn-dot"></span>';
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  // Render history
  if (history.length === 0) {
    addMsg('bot', 'Xin chào! Tôi là trợ lý HD Home. Hãy hỏi tôi về phòng, giá, địa điểm hay số khách nhé.');
  } else {
    history.forEach((h) => addMsg(h.role, h.content));
  }

  function open() { panel.classList.add('open'); inputEl.focus(); }
  function close() { panel.classList.remove('open'); }

  btn.addEventListener('click', () => panel.classList.contains('open') ? close() : open());
  closeBtn.addEventListener('click', close);
  panel.querySelector('#sn-chat-clear').addEventListener('click', () => {
    history = [];
    saveHistory([]);
    messagesEl.innerHTML = '';
    addMsg('bot', 'Đã xóa lịch sử trò chuyện. Bạn hãy hỏi lại nhé!');
  });

  async function send() {
    const text = inputEl.value.trim();
    if (!text || sending) return;
    sending = true;
    sendBtn.disabled = true;
    sendBtn.classList.add('sending');
    inputEl.value = '';
    addMsg('user', text);
    history.push({ role: 'user', content: text });
    const typingEl = addTyping();

    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // history vừa thêm lượt user hiện tại ở trên → gửi các lượt trước đó.
        body: JSON.stringify({
          message: text,
          history: history.slice(0, -1).slice(-8),
          userId: window.Auth && Auth.user && Auth.user._id ? Auth.user._id : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      typingEl.remove();
      if (!res.ok) {
        const msg = (data && data.message) || 'Có lỗi xảy ra, vui lòng thử lại.';
        addMsg('bot', msg);
      } else {
        const reply = (data && data.data && data.data.reply) || (data && data.reply) || '...';
        addMsg('bot', reply);
        addRoomCards(data && data.data && data.data.rooms);
        history.push({ role: 'assistant', content: reply });
        saveHistory(history);
      }
    } catch (_) {
      typingEl.remove();
      addMsg('bot', 'Không thể kết nối tới máy chủ. Hãy chắc chắn API đang chạy.');
    } finally {
      typingEl.remove();
      sending = false;
      sendBtn.disabled = false;
      sendBtn.classList.remove('sending');
      inputEl.focus();
    }
  }

  panel.querySelectorAll('.sn-quick').forEach((chip) => {
    chip.addEventListener('click', () => { inputEl.value = chip.textContent.trim(); send(); });
  });
  sendBtn.addEventListener('click', send);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
})();
