# Website Quản lý và Đặt phòng Homestay / Khách sạn (NestJS + MongoDB)

Hệ thống backend API quản lý và đặt phòng homestay / khách sạn được xây dựng bằng **NestJS** kết hợp cơ sở dữ liệu **MongoDB**. Dự án áp dụng kiến trúc chuẩn Modular & MVC, phân quyền tài khoản (Admin, Host, Customer), xác thực JWT + Refresh Token, bộ lọc phòng nâng cao, kiểm tra trùng lịch đặt phòng, hỗ trợ đồng thời REST API (Swagger) lẫn GraphQL, và tích hợp **chat AI tư vấn homestay** (Google Gemini) kèm ngữ cảnh phòng từ DB.

---

## 🛠 Yêu Cầu Môi Trường

Trước khi chạy dự án, hãy đảm bảo máy tính đã cài đặt:
- **Node.js**: Phiên bản LTS (Node 20+ hoặc 26+)
- **MongoDB**: MongoDB Community Server đang chạy tại cổng `27017` (hoặc chuỗi kết nối MongoDB Atlas)

---

## 🚀 Cài Đặt & Khởi Chạy

### Bước 1: Cài đặt dependencies
```bash
npm install
```

### Bước 2: Cấu hình biến môi trường
Tạo file `.env` từ file mẫu `.env.example`:
```bash
cp .env.example .env
```
Nội dung file `.env` mẫu:
```env
PORT=3000
NODE_ENV=development

# Kết nối MongoDB:
MONGODB_URI=mongodb://127.0.0.1:27017/homestay_booking

# Cấu hình JWT & Refresh Token:
JWT_SECRET=HomestaySecretKey2026_SecureJwtPayloadKey
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_SECRET=HomestayRefreshTokenSecretKey2026_SuperSecure
REFRESH_TOKEN_EXPIRES_IN=7d

# Cấu hình AI Chat (Google Gemini): lấy key tại https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_api_key_here
```

### Bước 3: Biên dịch & nạp dữ liệu mẫu
```bash
# 1. Biên dịch dự án
npm run build

# 2. Nạp dữ liệu mẫu (Tài khoản Admin, Host, Khách, Phòng Homestay, Booking)
#    Lệnh này cũng tạo sẵn các index MongoDB cần thiết.
npm run seed

# 3. (Tuỳ chọn) Tạo lại index nếu bạn vừa kết nối một MongoDB khác / chưa chạy seed
npm run db:index
```

> **Lưu ý khi bạn mới connect MongoDB:** phải chạy `npm run seed` ít nhất một lần. Seed ghi `approvalStatus: 'approved'` cho 344 phòng — nếu thiếu trường này, API lọc phòng (`?city=...`) sẽ không trả phòng nào dù bản ghi vẫn còn trong DB. Nếu dữ liệu cũ bị mất sau khi đổi `MONGODB_URI`, chỉ cần chạy lại lệnh seed.

### Bước 4: Khởi động Server
```bash
# Chạy môi trường phát triển (Watch mode)
npm run start:dev

# Hoặc chạy môi trường Production
npm run start:prod
```

Sau khi khởi động thành công:
- **Trang chủ Frontend HD Home:** [http://localhost:3000](http://localhost:3000) (8 trang HTML tĩnh trong `public/`)
- **Thông tin API:** [http://localhost:3000/api](http://localhost:3000/api)
- **Tài liệu Swagger API (OpenAPI):** [http://localhost:3000/api/docs](http://localhost:3000/api/docs)
- **GraphQL Playground:** [http://localhost:3000/graphql](http://localhost:3000/graphql)

---

## 🗂 Index MongoDB được tạo tự động
`npm run seed` (hoặc `npm run db:index`) tạo các index: `rooms(approvalStatus,status)`, `rooms(hostId,status)`, `rooms(address.city,status)`, `rooms(address.province,canonicalProvince)`, `rooms(pricePerNight)`, `bookings(roomId,status,checkInDate,checkOutDate)`, `bookings(customerId)`, `reviews(roomId)`, `reviews(customerId)`, `favorites(userId,roomId)` unique, `users(email)` unique. Index cũ trùng tên sẽ bị thay thế.

## 🔑 Tài Khoản Thử Nghiệm (Seed Data)

Sau khi chạy lệnh `npm run seed`, hệ thống có sẵn các tài khoản:

| Vai trò | Email đăng nhập | Mật khẩu | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@homestay.com` | `123456` | Quản trị toàn hệ thống, quản lý người dùng, xem toàn bộ đơn đặt phòng |
| **Chủ nhà (Host)** | `host@homestay.com` | `123456` | Tạo, sửa, xóa homestay của mình; xem đơn đặt của khách |
| **Khách hàng (Customer)** | `customer@homestay.com` | `123456` | Tìm phòng, đặt phòng, hủy đặt phòng, đánh giá 5 sao |

Ngoài ra, seed tạo **24 tài khoản khách mẫu** `guest01@homestay.com` … `guest24@homestay.com` (cùng mật khẩu `123456`) với ảnh đại diện thật, dùng để hiển thị avatar trong phần đánh giá.

### Bộ dữ liệu homestay (`npm run seed`)

| Hạng mục | Số lượng | Ghi chú |
| :--- | :--- | :--- |
| Tỉnh/thành | **64** | 63 tỉnh/thành trước đợt sáp nhập 2025 + `Huế` theo tên mới. Mỗi địa danh **ít nhất 5 homestay** |
| Homestay | **344** | 24 phòng gốc + 320 phòng sinh theo tỉnh, mỗi phòng có **tọa độ WGS84 thật** |
| Ảnh | **688** | Ảnh homestay/nội thất ngẫu nhiên từ Unsplash (2 ảnh/phòng), đã kiểm tra truy cập |
| Đánh giá | **1.328** | Mỗi phòng có 2–4 đánh giá, hiển thị **tên và avatar khách thật** |
| Tài khoản | **27** | 3 tài khoản demo + 24 khách mẫu có avatar |
| Đơn đặt phòng | **1** | Đơn mẫu để thử luồng quản trị/hủy/hoàn tiền |

**Tìm kiếm theo tên cũ vẫn ra phòng:** mỗi homestay có `address.aliases` gồm tên cũ, tên tỉnh sau sáp nhập, tên thủ phủ và tên không dấu. Ví dụ tìm `Quảng Nam` trả về 6 phòng (5 phòng gắn Quảng Nam + homestay Hội An gốc); tìm `Bình Thuận`, `Hà Giang`, `quang nam` (không dấu) đều ra kết quả. Khi tra cứu theo tỉnh mới như `Lâm Đồng`, hệ thống gom cả phòng của `Bình Thuận` và `Đắk Nông` cũ.

Dữ liệu tỉnh được định nghĩa tại `src/scripts/data/provinces.ts` (tọa độ từ Wikipedia; ảnh danh lam chỉ để tham khảo), bộ sinh nội dung tại `src/scripts/data/catalog.ts` (ảnh phòng lấy ngẫu nhiên từ Unsplash). Danh sách gợi ý trên giao diện nằm ở `public/assets/provinces.js` (đồng bộ với file nguồn).

**Chức năng bổ sung (đợt nâng cấp cuối):**
- **Bản đồ Leaflet** tại trang chủ (`GET /rooms/map`, 344 điểm có tọa độ WGS84), bấm marker hiện thông tin và link vào chi tiết phòng.
- **So sánh phòng** (chọn 2–3), **gợi ý lọc nhanh** (`?amenities=hồ bơi`, `?maxPrice=1000000`) và **đã xem gần đây**.
- **Lịch trống dạng calendar** trong trang chi tiết phòng.
- **Biểu đồ doanh thu Chart.js** ở dashboard chủ nhà/admin; **kiểm duyệt homestay** (`PATCH /rooms/:id/approve`, phòng mới có `approvalStatus=pending`).
- Chat trả kèm **card phòng** có nút "Xem phòng"; widget có animation nhắn tin và lịch sử lưu trên server (`users.chatHistory`).
- Đặt phòng có **giá theo ngày** (+10% thứ Sáu/Tết, -5% nếu ở từ 3 đêm) và **mã giảm giá** `GIAM10` (`POST /bookings/vouchers` dành cho admin).
- **`GET /api/health`**, **`GET /rooms/stats`**, graceful shutdown, cron hủy đơn `pending` quá hạn mỗi giờ.
- Bảo mật: không tự đăng ký `admin`, ẩn `password` khỏi `/users/me`, phân quyền sở hữu cho `GET/PATCH /users/:id` và `GET /bookings/:id`, single-flight refresh token, chặn open redirect `?next=`, escape tên người dùng.

**Chatbot:** `POST /chat` dùng `GEMINI_MODEL` (mặc định `gemini-2.5-flash`), gửi tối đa 6 phòng liên quan thay vì 20, `systemInstruction`, giới hạn 512 token, timeout 6 giây và cache **chỉ câu trả lời AI thành công** trong 5 phút — câu hỏi lặp lại trả về ngay. Lúc khởi động service nạp sẵn 3 câu gợi ý phổ biến. Nếu Gemini cắt câu hoặc quá thời gian, service dùng câu trả lời rule-based viết trọn ý (không cache).

---

## 📚 Tài Liệu Bổ Sung

- [Tài liệu Kiến trúc & Bản đồ code (docs/ARCHITECTURE.md)](docs/ARCHITECTURE.md)
- [Nhật ký Fix Bug & Quản lý Issue (docs/BUGS.md)](docs/BUGS.md)
- [Hướng dẫn thuyết trình & phân chia 3 phần (docs/presentation/README.md)](docs/presentation/README.md)
