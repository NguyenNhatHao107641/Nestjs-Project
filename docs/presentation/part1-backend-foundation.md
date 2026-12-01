# Phần 1 — Kiến trúc & Nền tảng Backend (Thành viên 1)

> **Phạm vi:** "khung xương" NestJS: bootstrap, module gốc, cấu hình, kết nối DB, middleware,
> common (guards/filters/interceptors/pipes/decorators), xác thực JWT + Refresh Token,
> quản lý người dùng, **backend Chat Gemini**, **job định kỳ (cron)** và **index MongoDB**.
> Phần này giải thích cách hệ thống vận hành trước khi vào nghiệp vụ.

## 1. Mục tiêu phần này

- Hiểu kiến trúc Modular & MVC của NestJS và cách các module kết nối.
- Hiểu luồng 1 request đi từ client tới database và quay lại.
- Hiểu JWT + Refresh Token và phân quyền RBAC.
- Biết các thành phần cross-cutting: validation, error filter, transform, logging, rate limit.

## 2. File phụ trách

```
src/main.ts                     # Bootstrap: CORS, static, pipes, filters, interceptors, Swagger
src/app.module.ts               # Root module: Config, Mongoose, Throttler, Schedule, modules
src/app.controller.ts / app.service.ts
src/config/configuration.ts     # PORT, MONGODB_URI, JWT, REFRESH_TOKEN, GEMINI_API_KEY/MODEL
src/entities/user.entity.ts     # User: email, password hash, role, refreshToken, profile
src/common/                     # decorators, filters, guards, interceptors, middlewares, pipes
src/modules/auth/*              # register, login, refresh, logout, JwtStrategy
src/modules/users/*             # profile, danh sách user (admin)
src/modules/chat/*              # POST /chat — Gemini + ngữ cảnh phòng từ DB
src/modules/tasks/*             # cron: hoàn thành đơn quá hạn + hủy đơn pending quá hạn
src/scripts/indexes.ts          # tạo index cho rooms/bookings/reviews/favorites/vouchers
```

> **Ranh giới với TV2:** TV1 sở hữu *hạ tầng chạy job* (`TasksService`, `ScheduleModule`, index).
> TV2 sở hữu *nghiệp vụ được job gọi tới* (`BookingsService.autoCompleteExpired()`, `expireStalePending()`).
> Khi trình bày, TV1 chỉ nói "job chạy lúc nào, gọi hàm nào"; TV2 nói "hàm đó đổi trạng thái ra sao".

## 3. Kiến trúc & luồng request

**Bootstrap (`main.ts`):**
1. Tạo `NestExpressApplication`.
2. `enableCors()` cho FE gọi API.
3. `useStaticAssets(public/)`, trang chủ tĩnh chiếm `/`, endpoint hệ thống là `GET /api`.
4. Global `ValidationPipe` (whitelist + transform).
5. Global `HttpExceptionFilter` → lỗi `{ statusCode, timestamp, path, method, error, message }`.
6. Global `TransformInterceptor` → `{ success, statusCode, data }` (bỏ qua GraphQL).
7. Swagger `/api/docs`.

**Root module (`app.module.ts`):**
- `ConfigModule.forRoot({ isGlobal: true, load: [configuration], envFilePath: '.env' })`.
- `MongooseModule.forRootAsync` đọc `database.uri`.
- `ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }])`.
- `ScheduleModule.forRoot()` → chạy cron (`TasksService` — TV1).
- Đăng ký Users, Auth, Rooms, Bookings, Reviews, Favorites, Tasks, Chat, GraphQL.
- `APP_GUARD` = `VNThrottlerGuard`; `LoggerMiddleware` áp dụng `forRoutes('*')`.

**Luồng 1 request (ví dụ `GET /users/me`):**
```
Client → LoggerMiddleware → VNThrottlerGuard → JwtAuthGuard (Passport JwtStrategy)
      → RolesGuard (nếu có @Roles) → ValidationPipe → Controller → Service
      → Mongoose Model → MongoDB → TransformInterceptor / HttpExceptionFilter
```

**Lưu ý đã sửa:** `VNThrottlerGuard` trước đây lỗi GraphQL (`req.ip` undefined).
Hiện guard lấy `req/res` từ `GqlExecutionContext` khi `context.getType() === 'graphql'`
và có fallback IP (`x-forwarded-for` → socket → `unknown`).

## 4. Xác thực & Phân quyền

- **User schema:** email unique, password bcrypt, role `admin|host|customer`, refreshToken đã băm, fullName/phone/avatar.
- **register:** băm password → tạo user → cấp token.
- **login:** `bcrypt.compare` → `accessToken` (1h) + `refreshToken` (7d) → băm refresh token lưu DB.
- **refresh:** verify token, so khớp hash trong DB, cấp cặp token mới (rotation).
- **logout:** xóa hash refreshToken.
- **JwtStrategy:** lấy Bearer token, verify bằng `JWT_SECRET`, trả `{ sub, email, role, fullName }` → `req.user`.
- **Decorators:** `@CurrentUser('sub')`, `@Roles('admin','host')`.
- **Guards:** `JwtAuthGuard` extends `AuthGuard('jwt')`; `RolesGuard` so sánh `req.user.role`.

## 5. Common components

| Thành phần | Vai trò |
|---|---|
| `ValidationPipe` (global) | Validate DTO, whitelist, transform kiểu |
| `ParseObjectIdPipe` | Kiểm tra ObjectId hợp lệ |
| `LoggerMiddleware` | Log method, URL, IP, status, thời gian |
| `JwtAuthGuard` / `RolesGuard` | Auth + RBAC |
| `HttpExceptionFilter` | Chuẩn hóa JSON lỗi |
| `TransformInterceptor` | Bọc response thành công (không áp dụng cho GraphQL) |
| `VNThrottlerGuard` | Rate limit 429 tiếng Việt, hỗ trợ REST + GraphQL |

## 6. Rate limiting

- Mặc định **120 req/phút/IP**.
- `@Throttle` riêng: `register` 5/phút, `login` 10/phút, `refresh` 20/phút, `bookings` 20/phút, `chat` 20/phút.

## 7. Config & Database

`config/configuration.ts` trả `{ port, nodeEnv, database.uri, jwt, refreshToken }`.
Biến môi trường trong `.env` (đã nằm trong `.gitignore`):
`PORT, NODE_ENV, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN, REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRES_IN, GEMINI_API_KEY, GEMINI_MODEL`.

## 8. API & tài liệu

- Swagger `/api/docs` sinh từ `@ApiTags`, `@ApiOperation`, DTO.
- Endpoint hệ thống `GET /api` trả thông tin server.
- GraphQL `/graphql` (do TV3 demo).

## 9. Backend Chat Gemini

- Module `src/modules/chat/`, endpoint `POST /chat`, nhận `{ message, history }`, giới hạn 20 req/phút.
- Service lấy **tối đa 20 phòng `available`** từ MongoDB làm ngữ cảnh (tên, thành phố, giá, sức chứa, tiện ích, rating).
- System prompt yêu cầu trả lời tiếng Việt, ngắn gọn, **chỉ dùng dữ liệu thật của HD Home**, không bịa giá.
- Model: `GEMINI_MODEL=gemini-2.5-flash`; dự phòng `gemini-3.5-flash-lite`, `gemini-flash-lite-latest`.
- Nếu tất cả model lỗi → fallback rule-based từ DB để widget vẫn trả lời.
- Key nằm ở `.env`, **không commit**; nếu lộ key cần xoay key mới trên Google AI Studio.

## 10. Cron job & index MongoDB

**Vì sao TV1 phụ trách:** đây là hạ tầng chạy nền, không phải nghiệp vụ đặt phòng.

`ScheduleModule.forRoot()` được đăng ký trong `app.module.ts`. `TasksService` có 2 job:

| Job | Lịch chạy | Gọi tới | Kết quả |
|---|---|---|---|
| `autoCompleteExpiredBookings` | `EVERY_DAY_AT_MIDNIGHT` (00:00 mỗi ngày) | `BookingsService.autoCompleteExpired()` | Đơn `confirmed` đã qua `checkOutDate` → `completed` |
| `expireStaleBookings` | `EVERY_HOUR` | `BookingsService.expireStalePending()` | Đơn `pending` quá `checkInDate` → `cancelled`, trả lại lịch trống |

Điểm đáng nói: mỗi job bọc `try/catch` và ghi log, **lỗi một job không làm sập server**. Nếu chạy nhiều instance cần lock phân tán — hiện dự án chạy 1 instance nên chưa cần.

`src/scripts/indexes.ts` tạo index để query nhanh và chống trùng dữ liệu:

- `rooms_public_status`, `rooms_city_status`, `rooms_province`, `rooms_price` → phục vụ filter thành phố/giá.
- `bookings_overlap` trên `(roomId, status, checkInDate, checkOutDate)` → **chính là index cho câu query chống trùng lịch**.
- `favorites_unique` `(userId, roomId)` unique, `users_email_unique`, `vouchers_code_unique` → chống bản ghi trùng ở tầng DB.

## 11. Demo gợi ý (TV1)

1. Swagger `/api/docs` → `POST /auth/login` → nhận accessToken/refreshToken.
2. Authorize token → `GET /users/me` → 200; `GET /users` bằng token customer → 403.
3. Thử token sai → 401; gọi `/auth/refresh` → token mới.
4. Đập login 11 lần → 429 tiếng Việt.
5. Giải thích `POST /chat`: gửi câu hỏi về phòng → AI trả lời kèm dữ liệu DB.
6. **Cron:** mở `src/modules/tasks/tasks.service.ts` — chỉ 2 job, mỗi job 1 decorator `@Cron`; nói rõ *không demo chờ 00:00*, chỉ giải thích lịch chạy và log.

## 12. Câu hỏi likely (TV1)

- **DI trong Nest?** → Provider đăng ký trong module, inject qua constructor, singleton mặc định.
- **Middleware/Guard/Pipe/Interceptor/Filter khác nhau?** → Middleware xử lý req/res thô; Guard quyết định vào route; Pipe validate/transform input; Interceptor bọc output; Filter bắt exception.
- **Vì sao refresh token lưu hash?** → DB lộ cũng không dùng được token gốc; logout xóa hash.
- **Vì sao guard cần hỗ trợ GraphQL?** → `switchToHttp()` trả request rỗng cho GraphQL, gây lỗi `req.ip`.
- **Key Gemini có nằm trong code không?** → Không, chỉ trong `.env` (bị Git bỏ qua).
- **Cron chạy ở đâu, có làm chậm request không?** → `@nestjs/schedule` chạy nền theo lịch trong process; không liên quan vòng đời request. Server restart đúng lúc job chạy thì lần chạy đó bị bỏ, lần sau xử lý tiếp vì job luôn query theo trạng thái hiện tại.
- **Vì sao cần index `bookings_overlap`?** → Câu query chống trùng lịch lọc theo `roomId + status + khoảng ngày`; thiếu index sẽ quét toàn bộ collection khi dữ liệu lớn.

## 13. Ghi chú học thêm

- Nest docs: Modules, Middleware, Guards, Interceptors, Pipes, Exception Filters.
- `docs/ARCHITECTURE.md` → luồng Auth và sơ đồ request.
- `docs/BUGS.md` → các lỗi đã fix (Express 5 + Apollo, seed path, GraphQL throttler).
