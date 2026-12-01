# 📚 Hướng Dẫn Thuyết Trình Dự Án — HD Home

> Tài liệu giúp nhóm 3 người **chia việc, học và thuyết trình** về dự án
> **HD Home — Website Quản lý và Đặt phòng Homestay / Khách sạn** (NestJS + MongoDB + frontend tĩnh).
> Mỗi thành viên phụ trách 1 phần, trình bày độc lập nhưng liên kết qua luồng dữ liệu.

---

## 1. Tổng quan dự án (cả nhóm cùng biết)

| Mục | Nội dung |
|---|---|
| Tên dự án | **HD Home** — Website Quản lý và Đặt phòng Homestay / Khách sạn |
| Kiến trúc | Modular & MVC (NestJS 12), MongoDB (Mongoose 9), REST + GraphQL |
| Vai trò người dùng | Admin, Host (chủ nhà), Customer (khách) |
| Tính năng chính | JWT + Refresh Token, RBAC, CRUD phòng, lọc + phân trang 12 phòng/trang, upload ảnh, đặt phòng chống trùng lịch, tính tiền theo đêm (phụ thu cuối tuần), **mã giảm giá (voucher)**, thanh toán giả lập, hủy trước 24h, cron hoàn thành đơn, đánh giá (tự cập nhật rating), phòng yêu thích, lịch trống, rate limiting, **chat AI Gemini** |
| Frontend | Multi-page HTML tĩnh do chính NestJS phục vụ, Tailwind CDN, JS thuần; thiết kế tập trung qua `DESIGN.md`, `theme.css`, hiệu ứng `motion.js` (GSAP) |
| Dữ liệu mẫu | **344 homestay tại 64 tỉnh/thành, 1.328 đánh giá có avatar, 27 tài khoản, 1 đơn đặt phòng**; tìm tên tỉnh cũ (Quảng Nam…) vẫn ra phòng |
| Tài liệu API | Swagger `/api/docs`, GraphQL Playground `/graphql` |
| Tài khoản demo | `admin@homestay.com`, `host@homestay.com`, `customer@homestay.com` — mật khẩu `123456` |
| AI | Google Gemini qua `POST /chat`, key nằm trong `.env` (KHÔNG đưa lên Git) |

**Luồng tổng thể (1 câu):**
> Client (HD Home) → REST/GraphQL → NestJS (Guards/Pipes/Interceptors) → Service → Mongoose → MongoDB.

---

## 2. Phân chia 3 phần

| Thành viên | Phần | Trọng tâm | File chính |
|---|---|---|---|
| **TV1** | Kiến trúc, Auth & Bảo mật | Bootstrap, Module, Config, DB, middleware, JWT/Refresh, Users, Guards/Filters/Interceptors, Rate limit, **backend Chat Gemini**, **cron + index DB** | `src/main.ts`, `app.module.ts`, `config/*`, `modules/auth`, `modules/users`, `modules/chat`, `modules/tasks`, `scripts/indexes.ts`, `common/*` |
| **TV2** | Room, Booking & Nghiệp vụ cốt lõi | Schema, CRUD phòng, filter/pagination, availability, upload ảnh, booking, **tính tiền theo đêm + voucher**, payment, cancellation, reviews, favorites, seed 344 phòng/1.328 review tại 64 tỉnh | `entities/*`, `modules/rooms`, `bookings`, `reviews`, `favorites`, `scripts/seed.ts` |
| **TV3** | Frontend & Tích hợp | 8 trang HTML, assets dùng chung, `DESIGN.md`/theme/GSAP, widget chat, GraphQL, Swagger, test, tài liệu | `public/*`, `DESIGN.md`, `modules/graphql`, `docs/*`, `test/*` |

> **Ranh giới cần nói rõ khi bảo vệ:**
> - **Cron:** TV1 nói *job chạy lúc nào* (`TasksService`), TV2 nói *nghiệp vụ job gọi tới* (`autoCompleteExpired`, `expireStalePending`).
> - **Chat AI:** TV1 nói *backend* (`POST /chat`, Gemini, fallback), TV3 nói *widget* (`chat.js`, chip gợi ý, lịch sử localStorage).
> - **Docs/test:** TV3 sở hữu nhưng chỉ nhắc 1 câu, dành thời gian cho demo.

> File hướng dẫn riêng:
> - [`part1-backend-foundation.md`](./part1-backend-foundation.md) — TV1
> - [`part2-business-logic.md`](./part2-business-logic.md) — TV2
> - [`part3-frontend-integration.md`](./part3-frontend-integration.md) — TV3

---

## 3. Lộ trình thuyết trình gợi ý (15–20 phút)

1. **Giới thiệu (1 phút)** — cả nhóm: tên HD Home, mục tiêu, tech stack, 3 vai trò, 344 phòng thật tại 64 tỉnh thành.
2. **TV1 (5 phút)** — kiến trúc NestJS, luồng request, JWT + Refresh, RBAC, rate limiting, backend chat Gemini.
3. **TV2 (7 phút)** — schema, CRUD/filter/pagination, availability, overlap booking, tính tiền theo đêm + voucher, payment/cancel, review, favorites, seed.
4. **TV3 (5 phút)** — demo 3 vai trò, DESIGN.md/GSAP, auto refresh token, chat AI, GraphQL, Swagger, test.
5. **Kết luận & Q&A (2 phút)** — điểm mạnh, hạn chế, hướng phát triển.

---

## 4. Checklist trước khi thuyết trình

- [ ] MongoDB đang chạy (`mongod` hoặc Atlas) — kiểm tra `MONGODB_URI` trong `.env`.
- [ ] Có `GEMINI_API_KEY` và `GEMINI_MODEL=gemini-2.5-flash` trong `.env`; **không commit `.env`**.
- [ ] `npm run build` + `npm run seed` → 27 tài khoản, 344 phòng tại 64 tỉnh, 1.328 đánh giá, 1 đơn, 1 voucher `GIAM10`.
- [ ] `npm run start:dev`, mở `http://localhost:3000` (nhấn Ctrl+F5 nếu giao diện cũ).
- [ ] Mở sẵn Swagger `/api/docs` và GraphQL `/graphql`.
- [ ] Test nhanh: đặt trùng lịch → 400 tiếng Việt.
- [ ] Test voucher: đặt kèm `GIAM10` → tổng tiền giảm; mã sai → 400.
- [ ] Test phân trang: 12 phòng/trang, sang trang 2, đổi bộ lọc → về trang 1.
- [ ] Test nút **Khám phá** → cuộn tới danh sách phòng (`#rooms`).
- [ ] Test chat: bấm nút chat → chip "Phòng Đà Lạt" → AI gợi ý phòng thật từ DB.
- [ ] Test rate limit: đập login 11 lần → 429 tiếng Việt.

---

## 5. Câu hỏi thường gặp (cả nhóm nên thuộc)

- **Vì sao NestJS + MongoDB?** → Modular, DI, decorator; MongoDB linh hoạt schema cho phòng/booking.
- **JWT vs Session?** → Stateless, dễ scale; refresh token được băm trong DB và có rotate.
- **Chống trùng lịch?** → Query overlap `checkInDate < checkOut && checkOutDate > checkIn` trên booking pending/confirmed.
- **RBAC ở đâu?** → `RolesGuard` + `@Roles()`; server là nguồn chân lý, FE chỉ ẩn/hiện nút.
- **FE tự refresh token?** → `api.js` bắt 401 → `/auth/refresh` → retry 1 lần → vẫn 401 thì logout.
- **Rate limiting?** → `@nestjs/throttler`, mặc định 120 req/phút/IP, siết riêng login/register/refresh/booking/chat.
- **Phân trang thế nào?** → `GET /rooms?page=&limit=12` trả `{ items, total, page, limit, totalPages }`; FE render nút ‹ 1 2 ›.
- **Tính tiền & voucher?** → Cộng giá từng đêm (thứ Sáu/Bảy +10%, từ 3 đêm −5%), làm tròn 1.000đ; voucher giảm `min(base × %, maxDiscount)`, mã sai/hết hạn → 400.
- **Cron làm gì?** → 00:00 mỗi ngày tự `completed` đơn quá checkout; mỗi giờ hủy đơn `pending` quá ngày nhận để trả lịch trống.
- **Chat AI hoạt động ra sao?** → `POST /chat` gọi Gemini kèm danh sách phòng từ DB; có fallback rule-based nếu key lỗi/quá tải.
- **Tại sao có `DESIGN.md`?** → Tài liệu thiết kế chuẩn (màu, font, bo góc, icon) để AI và nhóm cùng làm giao diện nhất quán.
- **GraphQL làm gì?** → Query phòng `getRooms`, `getRoomById` song song REST.
- **Hướng phát triển?** → Thanh toán thật (Stripe/VNPay), email production, lưu ảnh S3/Cloudinary, realtime chat, cache.

---

## 6. Bản đồ file → phần (tra cứu nhanh)

```
src/
├── main.ts, app.module.ts, app.controller.ts, app.service.ts   → TV1
├── config/configuration.ts                                     → TV1
├── entities/user.entity.ts                                     → TV1
├── common/*                                                    → TV1
├── modules/auth/*, modules/users/*, modules/chat/*             → TV1
├── modules/tasks/*, scripts/indexes.ts                         → TV1
│
├── entities/{room,booking,review,favorite,voucher}.entity.ts   → TV2
├── modules/{rooms,bookings,reviews,favorites}/*                → TV2
├── scripts/seed.ts, scripts/data/*, utils/helpers.ts           → TV2
│
├── modules/graphql/*                                           → TV3
├── public/index.html, auth.html, room.html, favorites.html,    → TV3
│   my-bookings.html, profile.html, host.html, admin.html
├── public/assets/{api,auth,ui,chat,motion}.js, theme.css       → TV3
├── DESIGN.md                                                   → TV3
├── docs/*                                                      → TV3
└── test/*                                                      → TV3
```
