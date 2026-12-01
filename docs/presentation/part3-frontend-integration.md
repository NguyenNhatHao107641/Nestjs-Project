# Phần 3 — Frontend HD Home & Tích hợp (Thành viên 3)

> **Phạm vi:** 8 trang HTML tĩnh do NestJS phục vụ, assets JS dùng chung, thiết kế tập trung qua
> `DESIGN.md`, hiệu ứng GSAP, widget chat AI, phân quyền hiển thị, phân trang, GraphQL và Swagger.
> `docs/` và `test/` **thuộc quyền sở hữu của TV3 nhưng chỉ nhắc 1 câu khi trình bày** — thời gian dành cho demo.
> TV3 tập trung demo tích hợp; không trình bày sâu nghiệp vụ backend.

## 1. Mục tiêu phần này

- Hiểu NestJS phục vụ frontend tĩnh và tích hợp FE–BE qua API.
- Hiểu luồng xác thực phía client: auto refresh token, RBAC redirect.
- Biết 8 trang, vai trò và demo end-to-end 3 vai trò.
- Biết cách dùng `DESIGN.md`, `theme.css`, `motion.js` (GSAP), chat AI, GraphQL/Swagger và test.

## 2. File phụ trách

```
public/
  index.html           # Hero, tìm kiếm, lọc, phân trang 12/trang, #rooms, modal đặt nhanh, ♥
  auth.html            # Đăng nhập/Đăng ký, ảnh homestay thật (Unsplash)
  room.html            # Gallery, đặt phòng, đánh giá, ♥, lịch trống
  favorites.html, my-bookings.html, profile.html, host.html, admin.html
  assets/api.js        # Fetch wrapper: Bearer, auto refresh 401, chuẩn hóa lỗi
  assets/auth.js       # localStorage, login/register/logout, requireAuth/requireRole
  assets/ui.js         # Header theo vai trò, toast, badge, roomCard, favorites, dark mode
  assets/chat.js       # Widget chat AI + 3 gợi ý nhanh
  assets/motion.js     # GSAP: hero timeline, fade-in thẻ, parallax ảnh hero
  assets/theme.css     # Token DESIGN.md, focus ring, hover thẻ, dark mode, mobile
DESIGN.md               # Bộ nhận diện: 14 màu, 4 cỡ chữ, 5 bo góc, 4 spacing, 12 component
src/modules/graphql/*   # RoomResolver, RoomGqlType, AddressGqlType
docs/*                  # ARCHITECTURE, BUGS, WORKLOG, presentation/*
test/*                  # unit + e2e
```

## 3. Frontend HD Home — tổng quan

- Multi-page HTML tĩnh, **không build step**. Tailwind CDN + JS thuần.
- `app.useStaticAssets(join(process.cwd(), 'public'), { index: 'index.html' })`.
- `express.static` chạy trước router: có file → trả file; không có → API. Vì vậy endpoint hệ thống là `GET /api`.
- Thương hiệu **HD Home**: "HD" chữ đen, "Home" chữ xanh teal; dùng ở header, footer, title. Footer `index.html` có lưới **64 liên kết tỉnh/thành** (cuộn được), kể cả tên cũ như Quảng Nam, Bình Thuận.
- Icon là SVG nét mỏng 1.75, **không dùng emoji** làm icon giao diện.

## 4. Assets dùng chung

- **`api.js`**: gắn Bearer, bắt 401 → `/auth/refresh` → retry 1 lần → vẫn 401 thì clear session.
- **`auth.js`**: token trong `localStorage` (`access_token`, `refresh_token`, `current_user`, `hdhome_dark`, `hdhome_chat_history`); `requireAuth()` giữ `next=`; `requireRole()` redirect `index.html?denied=1`.
- **`ui.js`**: header động (kèm nút dark mode), toast, badge, `roomCard` (có tên chủ nhà thật + số đánh giá), favorites engine. Link "Khám phá" trỏ `index.html#rooms`.
- **`provinces.js`**: danh sách 64 tỉnh/thành (đồng bộ từ `src/scripts/data/provinces.ts`) dùng cho datalist ô tìm kiếm và footer. `room.html` hiển thị tỉnh hiện tại (nếu khác tên cũ), link Google Maps theo tọa độ và avatar khách trong từng đánh giá.
- **`theme.css`**: CSS biến theo DESIGN.md, focus ring, hover thẻ, thanh lọc gọn trên mobile, đệm cho CTA cố định.
- **`motion.js`**: timeline hero → tiêu đề → form; thẻ phòng hiện ngay khi render (không dùng ScrollTrigger ẩn nội dung); parallax nhẹ cho ảnh hero; tôn trọng `prefers-reduced-motion`.

## 5. Thiết kế với DESIGN.md

- File `DESIGN.md` mô tả 14 màu (teal `#0D9488`, hồng `#F43F5E`…), font **Plus Jakarta Sans**, bo góc, khoảng cách, motion và 12 component.
- Kiểm tra: `npx -p @google/design.md designmd lint DESIGN.md` → hiện **0 lỗi, 0 cảnh báo**.
- Nguyên tắc chuyển đổi: **một CTA chính** ở hero ("Tìm & đặt thử"), đăng ký/chủ nhà là liên kết phụ; microcopy "không cần thẻ, hủy miễn phí 24h".

## 6. Phân quyền hiển thị (client)

| Vai trò | Header/Nav | Trang |
|---|---|---|
| Chưa login | Đăng nhập/Đăng ký | index, room, auth |
| customer | + Yêu thích, Đơn của tôi | + favorites, my-bookings, profile |
| host | + Dashboard chủ nhà | + host (CRUD phòng, đơn vào phòng) |
| admin | + Quản trị | + admin (users, toàn bộ đơn), host |

> Client chỉ ẩn/hiện nút; server (`JwtAuthGuard`/`RolesGuard`) là nguồn chân lý.

## 7. Luồng xác thực phía FE

```
HTML → Auth.loadUser() → api.js GET /users/me (Bearer)
  → 401? → Auth.refreshTokens() → POST /auth/refresh → retry 1 lần
  → vẫn 401? → clearSession + redirect auth.html?mode=login&next=...
```

## 8. Trang chủ & phân trang

- Hero: một CTA, bằng chứng thật lấy từ API (`344 homestay · 1.328 đánh giá`), ngày mặc định luôn là **mai → ngày kia**. Ô "Địa điểm" có datalist gợi ý 64 tỉnh/thành, gõ không dấu vẫn ra (`quang nam`).
- Nút **Khám phá** trỏ `index.html#rooms` → cuộn tới danh sách; có `scroll-margin-top` để header dính không che.
- Footer mục **Khám phá**: các link `index.html?city=...#rooms` → về trang chủ, đọc tham số `city` để lọc rồi cuộn tới danh sách (ví dụ Phú Quốc → 3 phòng).
- `GET /rooms?page=1&limit=12` → 29 trang cho 344 phòng; nút chuyển trang, active đúng trang.
- Đổi filter/suggestion/category → reset `page = 1`; giữ phân trang khi chỉ chuyển trang.
- CTA cố định dưới cùng trên mobile: "Tìm & đặt thử miễn phí".

## 9. Favorites, lịch trống & đặt nhanh

- ♥ → `UI.favorites.toggle(roomId)` → toast + tô đỏ; `favorites.html` gỡ thẻ; empty state có CTA.
- `room.html` gọi `GET /rooms/:id/availability` → khối "Ngày đã có khách đặt"; chặn trùng ngày trước khi gửi.
- Modal đặt nhanh giữ ý định (phòng/ngày/khách) trước, ô đăng nhập chỉ hiện ở bước cuối với thông điệp "Chỉ còn 1 bước — giữ phòng của bạn".
- Ảnh dự phòng có sẵn trong modal để không có thẻ `img src=""`.

## 10. Chat AI (widget + backend)

- Backend: `POST /chat` (20 req/phút) gọi Gemini `gemini-2.5-flash` kèm phòng thật từ MongoDB; fallback model + rule-based. Key ở `.env`.
- Frontend: `public/assets/chat.js` — nút nổi góc phải dưới, panel chat, 3 chip gợi ý (**Phòng Đà Lạt, Dưới 1 triệu, Cho 4 khách**), lưu lịch sử trong localStorage.
- Nút chat ẩn khi còn ở đầu trang trên mobile để không che CTA; hiện lại khi cuộn xuống hoặc trên desktop.
- Demo: bấm chip "Phòng Đà Lạt" → AI liệt kê 4 phòng Đà Lạt kèm giá thật từ DB.

## 11. GraphQL, Swagger & Test

- Apollo + `@as-integrations/express5` (Express 5 / Nest 12), playground `/graphql`.
- `RoomResolver`: `getRooms`, `getRoomById`; types `RoomGqlType`, `AddressGqlType`.
- Swagger `/api/docs`.
- Test: `npm run test` (unit 1/1), `npm run test:e2e` (2/2). E2E replicate bootstrap `main.ts`.
- **Cách nói gọn (1 câu):** "Ngoài phần giao diện, nhóm có unit test, e2e test và bộ tài liệu trong `docs/`; em xin dành thời gian cho demo."
- **Không trình bày:** chi tiết từng file trong `docs/`, cách viết test, `WORKLOG`. Giảng viên hỏi mới mở.

## 12. Demo gợi ý (TV3)

1. **Khách:** trang chủ → bấm "Khám phá" → lọc Đà Lạt/giá → phân trang → chi tiết phòng + lịch trống.
2. **Đăng nhập:** `auth.html` → chọn customer/host; thử `?next=...` quay lại đúng trang.
3. **Customer:** đặt nhanh → `my-bookings.html` → ♥ → `favorites.html`.
4. **Host:** `host.html` → CRUD phòng (ảnh thật, 344 phòng) → quản lý đơn.
5. **Admin:** `admin.html` → users, toàn bộ đơn, đổi trạng thái.
6. **Chat:** bấm nút chat → chip gợi ý → AI tư vấn phòng thật.
7. **GraphQL/Swagger/Rate limit** như checklist trong README.

## 13. Câu hỏi likely (TV3)

- **Sao không dùng React/Angular?** → Đơn giản, không build step, Nest phục vụ trực tiếp, phù hợp môn học.
- **Auto refresh token?** → `api.js` bắt 401 → refresh → retry 1 lần.
- **RBAC client đủ bảo mật không?** → Không; chỉ UX, server là nguồn chân lý.
- **GSAP có làm ẩn nội dung không?** → Không; thẻ phòng hiện ngay khi render, reduced-motion được tôn trọng.
- **DESIGN.md dùng để làm gì?** → Chuẩn thiết kế chung để nhóm và AI làm giao diện nhất quán.
- **Chat AI lấy dữ liệu đâu?** → Từ MongoDB qua service, không bịa giá/phòng.

## 14. Ghi chú học thêm

- Tailwind CDN, fetch API, localStorage, DOM, GSAP/ScrollTrigger.
- `docs/ARCHITECTURE.md` (mục Frontend), `docs/WORKLOG.md`, `docs/BUGS.md`.
