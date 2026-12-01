# Phần 1 — Đọc hiểu chi tiết (Thành viên 1)

> Tài liệu này giải thích **sâu** phần Kiến trúc & Nền tảng Backend, dùng để đọc trước rồi lên trình bày.
> Mỗi mục đều có: *nó là gì → code ở đâu → vì sao làm vậy → nếu bị hỏi thì trả lời sao*.

---

## 0. Cách dùng tài liệu

- **Đọc lần 1 (20 phút):** đọc hết để hiểu mạch.
- **Đọc lần 2 (10 phút):** chỉ đọc các ô **“Câu nói”** và bảng.
- **Trước khi lên (5 phút):** đọc mục 14 (demo), 15 (Q&A), 16 (kịch bản).
- Khi bảo vệ: **không đọc code từng dòng**. Chỉ mở đúng 3 file: `main.ts`, `app.module.ts`, `auth.service.ts`.

---

## 1. Ba câu hỏi mà Phần 1 phải trả lời

Phần 1 không làm nghiệp vụ đặt phòng. Nó trả lời:

1. **Ứng dụng được lắp ráp ở đâu?** → `main.ts` + `app.module.ts`.
2. **Một request đi qua những lớp nào?** → Middleware → Guard → Pipe → Controller → Service → Interceptor/Filter.
3. **Ai là người dùng, và họ được làm gì?** → JWT + Refresh Token + RBAC.

Nếu người nghe chỉ nhớ 1 câu, hãy để họ nhớ câu này:

> **“Phần 1 là bộ khung: nó quyết định request được phép đi vào, dữ liệu có hợp lệ không, và kết quả trả ra có cùng một chuẩn hay không.”**

---

## 2. Bootstrap — `src/main.ts`

### 2.1. Từng bước và lý do

| # | Dòng code | Nó làm gì | Nếu thiếu thì sao |
|---|---|---|---|
| 1 | `NestFactory.create<NestExpressApplication>(AppModule)` | Tạo app từ module gốc | Không có gì chạy |
| 2 | `app.enableCors()` | Cho phép origin khác gọi API | Frontend gọi bị chặn CORS |
| 3 | `app.useStaticAssets(join(process.cwd(),'public'), { index:'index.html' })` | Trang chủ tĩnh ở `/` | `/` trả 404 hoặc trả JSON |
| 4 | `app.useGlobalPipes(new ValidationPipe({ whitelist, transform }))` | Kiểm tra DTO toàn cục | Ai gửi gì cũng nhận, dữ liệu rác vào DB |
| 5 | `app.useGlobalFilters(new HttpExceptionFilter())` | Chuẩn hóa lỗi | Mỗi lỗi trả một kiểu khác nhau |
| 6 | `app.useGlobalInterceptors(new TransformInterceptor())` | Bọc response thành công | FE phải xử lý 2 kiểu response |
| 7 | `SwaggerModule.setup('api/docs', ...)` | Sinh tài liệu API | Không có gì để demo ở `/api/docs` |
| 8 | `app.enableShutdownHooks()` | Đóng kết nối DB khi nhận SIGTERM | Tắt server có thể treo kết nối |
| 9 | `await app.listen(port)` | Mở cổng | Không truy cập được |

### 2.2. Vì sao thứ tự quan trọng

`useStaticAssets` được đặt **trước** khi app listen và chạy ở tầng Express, trước router của Nest:

```
Có request tới /
  → express.static thấy public/index.html tồn tại → trả file
  → nếu KHÔNG có file → next() → router Nest xử lý (API)
```

Đó là lý do:

- `http://localhost:3000/` → trang chủ HD Home
- `http://localhost:3000/rooms` → **API** `GET /rooms`
- `http://localhost:3000/api` → endpoint thông tin hệ thống (vì `/` đã bị trang chủ chiếm)

**Câu nói:** *“Em đặt endpoint hệ thống ở `/api` để nhường `/` cho trang chủ tĩnh. Đây là quyết định kiến trúc, không phải lỗi.”*

### 2.3. `ValidationPipe` — 2 tuỳ chọn đáng nói

```ts
new ValidationPipe({
  whitelist: true,        // xóa field không khai báo trong DTO
  transform: true,        // "2" → 2 nếu DTO khai báo number
  forbidNonWhitelisted: false,
})
```

- `whitelist: true`: client gửi `{ email, password, role: "admin" }` mà DTO không có `role` → `role` bị **xóa trước khi vào service**. Đây là lớp bảo vệ đầu tiên chống “mass assignment”.
- `transform: true`: query string luôn là string; DTO khai báo `@Type(() => Number)` hoặc `number` thì Nest tự đổi.

> Lưu ý: `whitelist` chỉ chặn field **không khai báo**. Nếu DTO có khai báo `role`, vẫn phải kiểm tra ở service — dự án làm đúng như vậy (xem 7.2).

---

## 3. Module gốc — `src/app.module.ts`

### 3.1. Ba phần của một module

```ts
@Module({
  imports: [ ... ],      // module khác cần dùng
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: VNThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
```

| Phần | Ý nghĩa |
|---|---|
| `imports` | Nạp hạ tầng: Config, Mongoose, Throttler, Schedule, 9 module nghiệp vụ |
| `controllers` | Nơi nhận HTTP request |
| `providers` | Nơi chứa logic + các thành phần được inject |
| `configure()` | Gắn middleware theo route (`'*'` = mọi route) |

### 3.2. Dependency Injection — giải thích đủ để trả lời

**DI là gì:** thay vì tự `new` đối tượng, ta **khai báo cần gì**, Nest tự tạo và truyền vào.

```ts
// Không DI
const usersService = new UsersService(new Model(...)); // phải tự lo mọi thứ

// Có DI
constructor(private readonly usersService: UsersService) {}
```

**Nest làm gì phía sau:**

1. Đọc metadata của constructor (nhờ `emitDecoratorMetadata` + `@Injectable()`).
2. Tìm provider tương ứng trong module (hoặc module được import/export).
3. Tạo **một instance duy nhất** (singleton) và dùng lại cho mọi request.
4. Nếu không tìm thấy → báo lỗi ngay khi khởi động, không phải lúc chạy.

**Vì sao tốt:**

- Dễ test: truyền mock vào constructor.
- Giảm phụ thuộc cứng: đổi implementation chỉ sửa chỗ đăng ký.
- Quản lý vòng đời: `OnModuleInit`, `OnModuleDestroy` được Nest gọi đúng lúc.

**Câu hỏi bẫy:** *“DI khác gì import trực tiếp?”*
→ Import trực tiếp tạo phụ thuộc cứng, không thay được khi test, không quản lý vòng đời. DI đảo ngược quyền khởi tạo: lớp dùng không biết lớp được dùng được tạo thế nào.

### 3.3. `forRoot` vs `forRootAsync`, và `isGlobal`

```ts
ConfigModule.forRoot({ isGlobal: true, load: [configuration] })
MongooseModule.forRootAsync({
  imports: [ConfigModule],
  useFactory: (cs: ConfigService) => ({ uri: cs.get('database.uri') }),
  inject: [ConfigService],
})
```

- `forRoot` = cấu hình tĩnh, biết ngay lúc viết code.
- `forRootAsync` = cấu hình **phụ thuộc thứ khác** (ở đây là `ConfigService` đọc `.env`), nên phải chờ inject xong mới tạo.
- `isGlobal: true` = không cần import `ConfigModule` ở từng module con nữa.

**Vì sao cần `forRootAsync`:** nếu viết `MongooseModule.forRoot(process.env.MONGODB_URI)` thì giá trị được đọc **trước khi** `ConfigModule` nạp `.env` → có thể `undefined`. Đây là lỗi rất hay gặp và là câu trả lời ăn điểm.

### 3.4. `APP_GUARD` là gì

```ts
{ provide: APP_GUARD, useClass: VNThrottlerGuard }
```

Không phải `@UseGuards(...)` ở từng controller. `APP_GUARD` là token đặc biệt: Nest áp guard này cho **toàn bộ** route, kể cả route thêm sau này. Nhờ vậy không ai quên rate limit.

---

## 4. Vòng đời một request

### 4.1. Sơ đồ

```
Client
  │
  ├─ Middleware        LoggerMiddleware: log method, URL, IP, UA, thời gian
  │
  ├─ Guard             VNThrottlerGuard: quá 120 req/phút → 429
  │                    JwtAuthGuard: token sai/thiếu → 401
  │                    RolesGuard: sai vai trò → 403
  │
  ├─ Pipe              ValidationPipe: DTO sai → 400
  │                    ParseObjectIdPipe: id rác → 400
  │
  ├─ Controller        nhận dữ liệu đã sạch, gọi Service
  │
  ├─ Service           nghiệp vụ + Mongoose
  │
  ├─ Interceptor       TransformInterceptor: bọc { success, statusCode, data }
  │
  └─ Filter            HttpExceptionFilter: nếu có lỗi → JSON lỗi chuẩn
```

### 4.2. Bảng phân biệt (câu hỏi chắc chắn bị hỏi)

| Thành phần | Chạy khi nào | Câu hỏi nó trả lời | Ví dụ trong dự án |
|---|---|---|---|
| Middleware | Trước tất cả | “Request này là gì?” | `logger.middleware.ts` |
| Guard | Sau middleware, trước pipe | “Có được vào không?” | `jwt-auth.guard.ts`, `roles.guard.ts` |
| Pipe | Ngay trước controller | “Dữ liệu có hợp lệ không?” | `ValidationPipe`, `parse-object-id.pipe.ts` |
| Interceptor | Bao quanh controller | “Sửa input/output thế nào?” | `transform.interceptor.ts` |
| Filter | Khi có exception | “Lỗi trả ra hình gì?” | `http-exception.filter.ts` |

**Mẹo nhớ:** *Middleware ghi nhận — Guard quyết định — Pipe kiểm tra — Interceptor trang trí — Filter dọn hậu quả.*

### 4.3. Trace thật: `GET /users/me`

1. **LoggerMiddleware**: `[GET] /users/me 200 210b - 12ms | IP: ::1`.
2. **VNThrottlerGuard**: đếm request theo IP, chưa vượt 120/phút → cho qua.
3. **JwtAuthGuard** (gắn bằng `@UseGuards`):
   - `getRequest()` lấy request (hỗ trợ cả GraphQL).
   - `AuthGuard('jwt')` gọi `JwtStrategy.validate(payload)`.
   - `validate()` verify chữ ký, tìm user trong DB, trả object gắn vào `req.user`.
4. **RolesGuard**: route này không có `@Roles()` → `requiredRoles` rỗng → `return true`.
5. **ValidationPipe**: không có body/param → không làm gì.
6. **UsersController.me()**: `@CurrentUser('sub') userId` → gọi `usersService.findById(userId)`.
7. **UsersService.findById**: `findById().select('-password -refreshToken')` → **không bao giờ trả hash ra ngoài**.
8. **TransformInterceptor**: `{ success: true, statusCode: 200, data: {...} }`.
9. Nếu lỗi ở bất kỳ bước nào → **HttpExceptionFilter** trả `{ statusCode, timestamp, path, method, error, message }`.

### 4.4. Vì sao code phải xử lý GraphQL riêng

GraphQL không có `req.ip` và `res.status()` như REST. Nếu dùng `context.switchToHttp()` trong context GraphQL sẽ nhận object rỗng → lỗi. Vì vậy 3 file đều có nhánh:

```ts
if (context.getType<string>() === 'graphql') {
  const ctx = GqlExecutionContext.create(context).getContext();
  req = ctx.req;
}
```

Áp dụng ở: `jwt-auth.guard.ts`, `roles.guard.ts`, `vn-throttler.guard.ts`, `transform.interceptor.ts`.

---

## 5. Validation — dữ liệu vào

### 5.1. DTO là gì

DTO (Data Transfer Object) = **hợp đồng dữ liệu** của một endpoint. Nó vừa là tài liệu, vừa là bộ lọc.

```ts
export class LoginDto {
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
  password!: string;
}
```

### 5.2. Điều gì xảy ra khi sai

```
POST /auth/login { "email": "abc", "password": "1" }
  → ValidationPipe phát hiện 2 lỗi
  → HttpExceptionFilter bắt
  → 400 { statusCode: 400, error: "Bad Request", message: ["Email không hợp lệ", "Mật khẩu phải có ít nhất 6 ký tự"] }
```

`message` có thể là **mảng** — frontend phải xử lý cả 2 trường hợp string và array. Đây là chi tiết nhỏ nhưng hay bị hỏi khi demo.

### 5.3. `ParseObjectIdPipe`

```ts
GET /rooms/abc
  → pipe kiểm tra "abc" không phải ObjectId
  → 400 ngay, KHÔNG gọi MongoDB
```

Nếu thiếu: Mongo ném `CastError` → 500. Vậy pipe biến **lỗi 500 thành lỗi 400 đúng ngữ nghĩa**.

---

## 6. Chuẩn hóa response và lỗi

### 6.1. Hai hình dạng duy nhất

**Thành công** (`TransformInterceptor`):

```json
{ "success": true, "statusCode": 200, "data": { ... } }
```

**Lỗi** (`HttpExceptionFilter`):

```json
{
  "statusCode": 400,
  "timestamp": "2026-12-02T03:20:00.000Z",
  "path": "/bookings",
  "method": "POST",
  "error": "Bad Request",
  "message": "Phòng này đã được khách khác đặt trong khoảng thời gian bạn chọn"
}
```

### 6.2. Vì sao phải chuẩn hóa

- Frontend chỉ cần **một** hàm đọc dữ liệu, **một** hàm đọc lỗi.
- Log tập trung: filter ghi `[POST] /bookings - Status: 400 - Error: ...` kèm stack.
- Không lộ stack trace ra client (chỉ log ở server).

### 6.3. Hai cái bẫy đã xử lý

1. **GraphQL**: interceptor `return next.handle()` luôn nếu `getType() === 'graphql'`, vì GraphQL tự định dạng response.
2. **Filter trong context không có `res`**: có guard `if (!response || typeof response.status !== 'function') return;` — tránh crash.

---

## 7. Xác thực & Phân quyền

### 7.1. User schema (`src/entities/user.entity.ts`)

| Trường | Ghi chú |
|---|---|
| `email` | `unique`, `lowercase`, `trim` — chuẩn hóa ngay ở schema |
| `password` | **luôn là hash**, không bao giờ là plain text |
| `role` | `admin` / `host` / `customer`, mặc định `customer` |
| `refreshToken` | hash của refresh token, `null` khi đã logout |
| `chatHistory` | mảng 40 phần tử gần nhất, đồng bộ nhiều thiết bị |
| `timestamps: true` | tự có `createdAt`, `updatedAt` |

### 7.2. Đăng ký — server ép quyền

```ts
const role = registerDto.role === RegisterRole.HOST
  ? UserRole.HOST
  : UserRole.CUSTOMER;
```

**Vì sao:** nếu tin client, ai cũng gửi `role: "admin"` là thành admin. Ở đây **chỉ có 2 giá trị được phép**, `admin` không bao giờ tạo được qua API đăng ký — admin chỉ có từ seed hoặc do admin khác tạo.

Đây là câu trả lời rất tốt cho câu *“làm sao chặn user tự nâng quyền?”*:
1. DTO không cho `admin`.
2. Service ép lại role.
3. `UsersService.update()` xóa `role` nếu người gọi không phải admin.

Ba lớp, không chỉ một.

### 7.3. Đăng nhập

```ts
const user = await usersService.findByEmail(email);
if (!user) throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');

const ok = await bcrypt.compare(password, user.password);
if (!ok) throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
```

**Chi tiết quan trọng:** hai trường hợp **cùng một message**. Nếu báo “email không tồn tại” và “sai mật khẩu” khác nhau, kẻ tấn công biết email nào có trong hệ thống (user enumeration).

**Vì sao bcrypt:** hash chậm có chủ đích (cost 10) → dò mật khẩu tốn thời gian. So sánh bằng `bcrypt.compare`, không bao giờ `===`.

### 7.4. Hai token, hai secret

```ts
accessToken  : JWT_SECRET,           1h
refreshToken : REFRESH_TOKEN_SECRET, 7d
```

**Vì sao tách secret:** nếu lộ `JWT_SECRET`, kẻ tấn công vẫn không tạo được refresh token hợp lệ. Ngược lại, refresh token bị lộ cũng không dùng để gọi API ngay.

**Vì sao access ngắn, refresh dài:**

- Access ngắn → nếu lộ, thời gian khai thác ngắn.
- Refresh dài → người dùng không phải đăng nhập lại liên tục.
- Refresh lưu DB → **có thể thu hồi** (đây là điểm mạnh so với JWT thuần).

### 7.5. Refresh token được băm + rotation

```ts
// Khi cấp
await usersService.updateRefreshToken(user._id, tokens.refreshToken);

// Trong UsersService
const hashedToken = refreshToken ? await bcrypt.hash(refreshToken, 10) : null;
await this.userModel.findByIdAndUpdate(userId, { refreshToken: hashedToken });
```

Luồng refresh:

```
POST /auth/refresh { refreshToken }
  1. verify chữ ký bằng REFRESH_TOKEN_SECRET
  2. tìm user theo payload.sub
  3. bcrypt.compare(refreshToken, user.refreshToken)   ← khớp hash trong DB?
  4. cấp cặp token MỚI, ghi đè hash
```

**Rotation nghĩa là gì:** mỗi lần refresh, refresh token cũ **hết hiệu lực**. Nếu kẻ gian đánh cắp token cũ và dùng lại → hash trong DB đã đổi → 401.

**Vì sao băm:** database lộ thì kẻ tấn công chỉ thấy hash, không lấy được token gốc.

### 7.6. Logout

```ts
await usersService.updateRefreshToken(userId, null); // hash = null
```

Chỉ xóa hash. **Access token còn hạn vẫn dùng được tới 1 giờ** — đây là bản chất stateless. Nếu bị hỏi *“logout rồi sao token cũ vẫn gọi được?”* → trả lời đúng như trên, và nói thêm: muốn chặn tuyệt đối phải dùng blacklist/Redis hoặc rút ngắn access token.

### 7.7. `JwtStrategy.validate()` — chỗ từng có bug

```ts
async validate(payload) {
  try {
    user = await this.usersService.findById(payload.sub);
  } catch (error) {
    if (error instanceof NotFoundException) {
      throw new UnauthorizedException('Token không hợp lệ hoặc người dùng không tồn tại');
    }
    throw error;
  }
  ...
}
```

**Câu chuyện thật:** sau khi chạy lại `npm run seed`, user cũ bị xóa nhưng token vẫn nằm trong `localStorage`. `findById` ném `NotFoundException` → client nhận **404**. Người dùng thấy “không tìm thấy API” và tưởng server hỏng.

**Sửa:** đổi thành **401** — vì vấn đề là danh tính, không phải tài nguyên. Đây là ví dụ hay về **đúng mã lỗi**, giảng viên rất thích.

### 7.8. RBAC

```ts
// Khai báo
@Roles(UserRole.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
@Get()
findAll() {}
```

```ts
// RolesGuard
const required = this.reflector.getAllAndOverride(ROLES_KEY, [handler, cls]);
if (!required?.length) return true;               // route công khai
if (!required.includes(req.user.role)) throw new ForbiddenException(...);
```

| Vai trò | Quyền chính |
|---|---|
| `customer` | Đặt phòng, hủy đơn của mình, đánh giá, yêu thích |
| `host` | CRUD phòng **của mình**, xử lý đơn thuộc phòng mình |
| `admin` | Quản lý user, toàn bộ đơn, voucher, refund |

**Điểm phải nói:** `RolesGuard` chỉ kiểm tra **vai trò**. Quyền **sở hữu** (host A không sửa được phòng của host B) nằm ở **service** — so sánh `hostId` với `userId`. Đây là 2 tầng khác nhau, đừng lẫn.

### 7.9. Phía frontend (chỉ cần 1 câu)

`public/assets/api.js` gặp 401 → gọi `/auth/refresh` → **retry đúng 1 lần** → vẫn 401 thì xóa session và chuyển về `auth.html`. Nhờ vậy access token 1 giờ không làm người dùng bị “văng” giữa chừng.

---

## 8. Rate limiting

### 8.1. Cơ chế

```ts
ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }])
```

- `ttl: 60_000` = cửa sổ 60 giây.
- `limit: 120` = tối đa 120 request / IP / cửa sổ.
- Khoá đếm = IP (lấy từ `req.ip`).

### 8.2. Siết riêng từng route

| Route | Giới hạn | Mục đích |
|---|---|---|
| `POST /auth/register` | 5/phút | Chống tạo tài khoản hàng loạt |
| `POST /auth/login` | 10/phút | Chống dò mật khẩu |
| `POST /auth/refresh` | 20/phút | Chống spam token |
| `POST /bookings` | 20/phút | Chống spam đơn |
| `POST /chat` | 20/phút | Bảo vệ quota Gemini |

```ts
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Post('login')
```

### 8.3. Vì sao phải viết `VNThrottlerGuard`

Hai lý do:

1. **Message tiếng Việt:** mặc định `"ThrottlerException: Too Many Requests"` → đổi thành *“Bạn thao tác quá nhanh, vui lòng đợi một phút rồi thử lại.”*
2. **GraphQL:** `ThrottlerGuard` gốc đọc `req.ip` qua HTTP context → với GraphQL `req` là `undefined` → crash. Đã override `getRequestResponse()` và thêm fallback IP (`x-forwarded-for` → socket → `unknown`).

**Câu hỏi hay:** *“Rate limit theo IP, vậy nhiều người dùng chung wifi thì sao?”*
→ Đúng, đó là hạn chế của rate limit theo IP. Production thật thường kết hợp: theo user id (nếu đã đăng nhập) + theo IP, và dùng Redis để đếm tập trung khi chạy nhiều instance.

---

## 9. Config & Database

### 9.1. `configuration.ts`

```ts
export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: { uri: process.env.MONGODB_URI || process.env.MONGO_URI || '...' },
  jwt: { secret, expiresIn: '1h' },
  refreshToken: { secret, expiresIn: '7d' },
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
});
```

**Vì sao cần file này:** gom biến rải rác thành object có cấu trúc. Trong code chỉ dùng `configService.get('jwt.secret')`, không rải `process.env.JWT_SECRET` khắp nơi — dễ đổi, dễ test, dễ tìm.

**Lưu ý bảo mật:** mọi giá trị đều có **fallback mặc định**. Với đồ án thì tiện, nhưng production **không được** để fallback cho secret — nên `throw` nếu thiếu. Nói được điều này là điểm cộng.

### 9.2. `.env` và `.gitignore`

Các biến: `PORT, NODE_ENV, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN, REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRES_IN, GEMINI_API_KEY, GEMINI_MODEL`.

`.env` nằm trong `.gitignore` → **không commit**. `.env.example` chỉ chứa tên biến, không chứa giá trị thật.

### 9.3. Health check

```ts
GET /api/health
→ { status: "ok", mongo: "connected", rooms: 344, time: "..." }
```

Dùng để demo nhanh “DB còn sống và có dữ liệu”. Nếu Mongo chết → `status: "error"`, `mongo: "disconnected"` thay vì crash.

---

## 10. Backend Chat Gemini (`src/modules/chat/`)

### 10.1. Luồng đầy đủ

```
POST /chat { message, history, userId }
  │
  ├─ 1. Cache 5 phút: câu hỏi lặp lại → trả ngay (< 10ms)
  │
  ├─ 2. getRooms()
  │      - lấy tối đa 60 phòng status=available
  │      - chỉ select field cần: name, price, capacity, address, amenities, rating
  │      - .lean() để nhận plain object (nhanh hơn document Mongoose)
  │      - cache 30 giây
  │
  ├─ 3. pickRooms(message)
  │      - địa điểm: so khớp city/province/aliases
  │      - ngân sách: regex "1 triệu", "500k" → lọc giá ≤ max × 1.2
  │      - số khách: "4 khách" → capacity ≥ 4
  │      - sort theo rating
  │
  ├─ 4. Dựng systemPrompt + tối đa 6 phòng liên quan
  │
  ├─ 5. Gọi Gemini: model chính → model dự phòng, timeout 6 giây
  │
  ├─ 6. AI lỗi / bị cắt (MAX_TOKENS) → localReply() rule-based từ DB
  │
  └─ 7. Trả { reply, rooms: 3 gợi ý } + lưu chatHistory (nếu có userId)
```

### 10.2. Bốn quyết định thiết kế đáng nói

1. **Không gửi cả DB cho AI.** 60 phòng trong cache, nhưng chỉ 6 phòng liên quan vào prompt → ngắn, nhanh, ít tốn token.
2. **Fallback 2 lớp.** Model chính lỗi → model phụ; tất cả lỗi → trả lời bằng rule từ DB. Vì vậy widget **không bao giờ trả 503**.
3. **Không cache câu trả lời fallback.** Nếu cache, lần sau AI có hoạt động lại cũng không được thử.
4. **Cắt lịch sử.** Chỉ gửi 2 lượt gần nhất, mỗi lượt ≤ 600 ký tự; câu hỏi ≤ 1000 ký tự → prompt không phình.

### 10.3. Prompt chống “bịa”

```
Bạn là trợ lý của HD Home. Trả lời tiếng Việt, TỐI ĐA 4 câu, tối đa 3 phòng...
Chỉ dùng dữ liệu phòng dưới đây; nêu tên phòng và giá, không bịa đặt.
KHÔNG trả lời chủ đề ngoài đặt phòng.
```

Ba ràng buộc: **giới hạn độ dài**, **chỉ dùng dữ liệu thật**, **giới hạn chủ đề**.

### 10.4. Rule-based `localReply()`

Khi không có key hoặc AI lỗi, service tự lọc theo:

- `city` (so khớp danh sách thành phố từ DB),
- `guests` (`\d+ khách|người`),
- `maxPrice` (`triệu|tr|k|nghìn|ngàn`),
- `amenities` (wifi, hồ bơi, bếp, điều hòa, ban công, đậu xe).

Nếu không khớp gì → trả 3 phòng rating cao nhất và gợi ý nới điều kiện.

### 10.5. Cache và chi phí

| Lớp cache | TTL | Lợi ích |
|---|---|---|
| Danh sách phòng | 30 giây | Không query Mongo mỗi câu hỏi |
| Câu trả lời | 5 phút | Câu lặp lại gần như 0ms, không tốn quota |

Cache trong bộ nhớ (`Map`), giới hạn 200 entry. Nhiều instance thì cache không chia sẻ — production nên dùng Redis.

### 10.6. Bài học từ bug PERF-01

Trước đây chat có request **170 giây** vì:

- thử model không tồn tại,
- `sleep` giữa các lần retry,
- gửi 20 phòng + prompt dài.

Đã sửa: model đúng từ `GEMINI_MODEL`, **bỏ sleep**, timeout 6 giây, lọc 6 phòng, giới hạn 512 token, cache 5 phút. Kết quả: lượt đầu ~2–3 giây, lượt lặp ~0 giây.

**Câu nói:** *“Đây là ví dụ em tối ưu theo số đo, không theo cảm giác: đo được 170 giây, tìm ra 3 nguyên nhân, sửa xong đo lại.”*

---

## 11. Cron job (`src/modules/tasks/`)

| Job | Lịch | Gọi tới | Kết quả |
|---|---|---|---|
| `autoCompleteExpiredBookings` | `EVERY_DAY_AT_MIDNIGHT` | `autoCompleteExpired()` | `confirmed` quá `checkOutDate` → `completed` |
| `expireStaleBookings` | `EVERY_HOUR` | `expireStalePending()` | `pending` quá `checkInDate` → `cancelled` |

```ts
@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, { name: 'auto-complete-bookings' })
async autoCompleteExpiredBookings() {
  try {
    const count = await this.bookingsService.autoCompleteExpired();
    if (count > 0) this.logger.log(`Đã tự động hoàn thành ${count} đơn...`);
  } catch (err) {
    this.logger.error('Lỗi khi tự động hoàn thành booking quá hạn', err);
  }
}
```

**Ba điểm để nói:**

1. **Job idempotent:** luôn query theo **trạng thái hiện tại**, không dựa vào “đã chạy hay chưa”. Chạy lại nhiều lần vẫn đúng.
2. **Không làm sập server:** `try/catch` + log.
3. **Chưa có lock phân tán:** đúng khi chạy 1 instance. Nhiều instance cần `@nestjs/locks` hoặc Redis lock để tránh chạy trùng.

**Câu hỏi bẫy:** *“Server restart lúc 23:59 thì job 00:00 có chạy không?”*
→ Lần đó bị bỏ. Nhưng lần chạy sau vẫn xử lý đúng vì job query theo trạng thái, không theo lịch sử.

---

## 12. Index MongoDB (`src/scripts/indexes.ts`)

### 12.1. Danh sách

| Index | Trường | Dùng cho |
|---|---|---|
| `rooms_public_status` | `(approvalStatus, status)` | Danh sách phòng công khai |
| `rooms_host_status` | `(hostId, status)` | Dashboard host |
| `rooms_city_status` | `(address.city, status)` | Lọc theo thành phố |
| `rooms_province` | `(address.province, address.canonicalProvince)` | Tìm tên tỉnh cũ/mới |
| `rooms_price` | `pricePerNight` | Lọc khoảng giá |
| `bookings_overlap` | `(roomId, status, checkInDate, checkOutDate)` | **Chống trùng lịch** |
| `bookings_customer` | `customerId` | “Đơn của tôi” |
| `reviews_room`, `reviews_customer` | `roomId`, `customerId` | Đánh giá theo phòng/người |
| `favorites_unique` | `(userId, roomId)` **unique** | Chống yêu thích trùng |
| `users_email_unique` | `email` **unique** | Chống trùng tài khoản |
| `vouchers_code_unique` | `code` **unique** | Chống trùng mã giảm giá |

### 12.2. Vì sao `bookings_overlap` quan trọng

Câu query chống trùng lịch:

```js
{ roomId, status: { $in: ['pending','confirmed'] },
  checkInDate: { $lt: checkOut }, checkOutDate: { $gt: checkIn } }
```

Không có index → Mongo quét **toàn bộ** collection bookings mỗi lần đặt. Có index → nhảy thẳng vào đúng phòng và đúng khoảng ngày.

**Thứ tự trường trong compound index quan trọng:** `roomId` (chọn lọc mạnh nhất) → `status` → `checkInDate` → `checkOutDate`.

### 12.3. Vì sao script xóa index cũ trước

```ts
old.filter(ix => ix.name !== '_id_').map(ix => db.collection(name).dropIndex(ix.name!));
```

Mongoose tự tạo index theo `@Prop({ unique: true })` với tên khác. Nếu không xóa, hai index cùng trường nhưng khác tên/option sẽ xung đột. Script chuẩn hóa lại toàn bộ — chạy lại nhiều lần vẫn an toàn.

---

## 13. Những lỗi thật đã gặp (kể khi bảo vệ rất tốt)

| Lỗi | Nguyên nhân | Cách sửa | Bài học |
|---|---|---|---|
| `Cannot find module dist/src/scripts/seed.js` | Nest build ra `dist/scripts/...` | Sửa script thành `node dist/scripts/seed.js` | Đừng đoán đường dẫn output, kiểm tra `dist/` |
| Logout trả 404 | `findById` ném `NotFoundException` trong `JwtStrategy` | Đổi thành `UnauthorizedException` (401) | Mã lỗi phải đúng ngữ nghĩa |
| GraphQL crash ở throttler | `req.ip` undefined | Override `getRequestResponse` + fallback IP | Guard phải hiểu cả 2 context |
| Chat 170 giây | Model sai + sleep + prompt dài | Model đúng, bỏ sleep, timeout, cache | Tối ưu theo số đo |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB chưa chạy | Bật service hoặc dùng Atlas | Kiểm tra hạ tầng trước khi debug code |
| Express 5 + Apollo cảnh báo | Nest 12 dùng Express 5 | Cài `@as-integrations/express5` | Đọc changelog khi nâng major |

---

## 14. Demo 5 phút — từng bước và kỳ vọng

| Bước | Thao tác | Kỳ vọng | Câu nói kèm theo |
|---|---|---|---|
| 1 | Mở `http://localhost:3000` | Trang chủ HD Home | “Trang chủ tĩnh do chính Nest phục vụ.” |
| 2 | Mở `/api/health` | `status: ok, rooms: 344` | “API và Mongo đều sống.” |
| 3 | Mở `/api/docs` | Swagger | “Tài liệu sinh tự động từ decorator.” |
| 4 | `POST /auth/login` với `customer@homestay.com / 123456` | access + refresh token | “Access 1h, refresh 7 ngày.” |
| 5 | Authorize → `GET /users/me` | 200, không có `password` | “Hash không bao giờ ra khỏi server.” |
| 6 | `GET /users` bằng token customer | 403 | “RBAC chặn ở Guard.” |
| 7 | Đăng nhập sai 11 lần | 429 tiếng Việt | “Rate limit siết riêng login 10/phút.” |
| 8 | `POST /chat` “Phòng Đà Lạt dưới 1 triệu” | Trả lời + 3 phòng thật | “AI chỉ thấy 6 phòng đã lọc từ DB.” |
| 9 | Mở `tasks.service.ts` | 2 job | “Không chờ 00:00, chỉ giải thích lịch.” |

**Mẹo:** chuẩn bị sẵn 1 tab Swagger đã login, tránh gõ lại giữa lúc demo.

---

## 15. Bộ câu hỏi & trả lời

**1. Vì sao chọn NestJS thay vì Express thuần?**
→ Nest có sẵn cấu trúc module, DI, guard/pipe/interceptor/filter. Express phải tự lắp tất cả; dự án 3 người làm song song nên cần ranh giới rõ.

**2. DI hoạt động thế nào?**
→ Provider đăng ký trong module; Nest đọc metadata constructor, tìm provider, tạo singleton và inject. Thiếu provider thì báo lỗi ngay khi khởi động.

**3. Middleware khác Guard ở đâu?**
→ Middleware chạy trước, không biết handler nào sẽ xử lý. Guard biết handler + metadata (`@Roles`) nên quyết định được quyền.

**4. Vì sao dùng `forRootAsync` cho Mongoose?**
→ URI nằm trong `.env`, phải chờ `ConfigService` nạp xong. `forRoot` đọc `process.env` quá sớm → có thể `undefined`.

**5. Vì sao băm refresh token?**
→ Lộ DB cũng không dùng được token gốc. So sánh bằng `bcrypt.compare`, không lưu plain.

**6. Token rotation là gì?**
→ Mỗi lần refresh cấp refresh token mới và ghi đè hash. Token cũ dùng lại sẽ bị 401.

**7. Logout rồi access token cũ còn dùng được không?**
→ Còn, tới khi hết 1 giờ. JWT là stateless. Muốn chặn ngay phải blacklist/Redis hoặc rút ngắn thời hạn.

**8. Vì sao trả 401 chứ không 404 khi user bị xóa?**
→ Lỗi thuộc danh tính (token trỏ tới người không tồn tại), không phải tài nguyên không tìm thấy. 404 khiến client tưởng sai URL.

**9. RBAC có đủ bảo mật không?**
→ RBAC kiểm tra vai trò; quyền sở hữu (host A sửa phòng host B) kiểm tra ở service. Frontend chỉ ẩn nút, không phải lớp bảo mật.

**10. Rate limit theo IP có hạn chế gì?**
→ Nhiều người chung wifi bị tính chung; kẻ tấn công có thể đổi IP. Production nên kết hợp theo user + Redis.

**11. Vì sao chuẩn hóa response?**
→ Frontend chỉ viết 1 lần xử lý; log thống nhất; không lộ stack trace.

**12. Chat có bịa phòng không?**
→ Không. Prompt chỉ chứa phòng thật từ DB, yêu cầu không bịa; AI lỗi thì trả lời rule-based từ DB.

**13. Cron chạy trùng khi có nhiều instance?**
→ Hiện chạy 1 instance nên chưa cần lock. Nhiều instance phải dùng lock phân tán (`@nestjs/locks`/Redis).

**14. Vì sao cần index `bookings_overlap`?**
→ Query chống trùng lịch lọc theo `roomId + status + khoảng ngày`; thiếu index sẽ full scan.

**15. Bảo mật key Gemini thế nào?**
→ Chỉ trong `.env` (bị Git bỏ qua), gửi qua header, không log. Lộ thì xoay key trên Google AI Studio.

---

## 16. Kịch bản nói (5 phút, có mốc thời gian)

**[0:00–0:40] Mở đầu**
> “Phần của em là nền tảng backend. Em sẽ nói ba việc: ứng dụng được lắp ráp thế nào, một request đi qua những lớp nào, và hệ thống xác thực – phân quyền ra sao.”

**[0:40–1:30] Bootstrap**
> “Ứng dụng khởi động ở `main.ts`: bật CORS, phục vụ frontend tĩnh ở `/`, gắn validate, bắt lỗi và chuẩn hóa response cho toàn hệ thống. `app.module.ts` là module gốc: nạp `.env`, kết nối MongoDB bằng `forRootAsync` để chờ config, bật rate limit và cron, rồi gắn 9 module nghiệp vụ.”

**[1:30–2:40] Vòng đời request**
> “Một request đi qua 5 lớp. Middleware ghi log. Guard kiểm tra đăng nhập và vai trò — đây là nơi trả 401 và 403. Pipe validate dữ liệu — nơi trả 400. Controller gọi Service, Service làm việc với MongoDB. Khi trả về, Interceptor bọc thành `{ success, statusCode, data }`, còn nếu có lỗi thì Filter tạo JSON lỗi thống nhất.”

**[2:40–3:50] Auth**
> “Đăng nhập trả về hai token: access 1 giờ, refresh 7 ngày. Refresh token được băm trong DB và rotate mỗi lần refresh, nên token cũ dùng lại sẽ bị từ chối. Logout chỉ cần xóa hash. Phân quyền có ba vai trò; quyền thật luôn kiểm tra ở Guard, frontend chỉ ẩn nút.”

**[3:50–4:40] Chat + cron**
> “Chat dùng Gemini nhưng chỉ gửi 6 phòng đã lọc từ DB, có cache và hai lớp fallback nên không bao giờ lỗi 503. Cron chạy nền để tự hoàn thành đơn quá hạn và hủy đơn pending quá ngày nhận. Index `bookings_overlap` phục vụ câu query chống trùng lịch — phần này bạn tiếp theo sẽ nói kỹ.”

**[4:40–5:00] Chuyển ý**
> “Đó là bộ khung. Bây giờ bạn tiếp theo sẽ nói nghiệp vụ đặt phòng chạy trên bộ khung đó như thế nào.”

---

## 17. Checklist trước khi lên

- [ ] Đã chạy `npm run start:dev`, mở được `http://localhost:3000`.
- [ ] Swagger `/api/docs` mở sẵn, đã login customer.
- [ ] Có 3 tab: trang chủ, Swagger, VS Code mở `auth.service.ts`.
- [ ] Đã thử đăng nhập sai 11 lần → thấy 429.
- [ ] Đã thử `GET /users` bằng token customer → thấy 403.
- [ ] Nhớ 3 con số: **120 req/phút**, **access 1h**, **refresh 7d**.
- [ ] Nhớ 2 câu chốt: *“Guard quyết định, Pipe kiểm tra”* và *“JWT stateless nên logout chỉ xóa refresh token”*.
- [ ] Không đọc code từng dòng; chỉ mở file để chỉ đúng chỗ khi bị hỏi.
