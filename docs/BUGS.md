# Quản Lý Lỗi & Nhật Ký Khắc Phục (Bug & Issue Tracker)

Tài liệu theo dõi và quản lý các lỗi kỹ thuật phát sinh trong quá trình phát triển và vận hành hệ thống **Website Quản lý và Đặt phòng Homestay / Khách sạn**.

---

## 📌 Danh Sách Bug Đang Xử Lý (Open Bugs)

| ID | Mô tả lỗi | File / Module liên quan | Mức độ | Trạng thái | Hướng giải quyết dự kiến |
| :--- | :--- | :--- | :--- | :--- | :--- |
| — | Hiện không có bug mở. Các lỗi đã xử lý xem mục bên dưới. | — | — | — | — |

---

## ✅ Nhật Ký Lỗi Đã Khắc Phục (Resolved Bugs)

- **[2026-11-20] BUG-03 - Hủy đơn cận kề giờ check-in:**
  - *Mô tả:* Khách hàng có thể hủy đơn khi đã cận kề ngày check-in.
  - *Cách khắc phục:* Chính sách chỉ cho hủy trước 24 giờ so với check-in; backend kiểm tra lại trong `bookings.service.ts`. Đánh dấu resolved.

- **[2026-11-27] DATA-01 - Dữ liệu chỉ phủ 24 điểm đến, tìm tên tỉnh cũ không ra phòng:**
  - *Mô tả:* Seed cũ chỉ có 24 homestay với `address.city` là tên thành phố; tìm `Quảng Nam`, `Bình Thuận`… không có kết quả và mỗi nơi chưa đủ 5 phòng. Đánh giá chỉ 48 bản ghi, không có avatar.
  - *Cách khắc phục:* Thêm `src/scripts/data/provinces.ts` (64 tỉnh/thành, tọa độ Wikipedia, ảnh danh lam chỉ tham khảo) và `catalog.ts` (ảnh phòng Unsplash); seed sinh 344 phòng, 1.328 đánh giá, 24 khách có avatar; `Address` bổ sung `province/canonicalProvince/aliases/coordinates`; `RoomsService.findAll()` tìm cả alias và escape regex. Giao diện thêm datalist 64 tỉnh, footer 64 liên kết, hiển thị tỉnh hiện tại và link bản đồ.

- **[2026-11-27] DATA-02 - Ảnh phòng dùng ảnh danh lam Wikimedia bị sai nội dung:**
  - *Mô tả:* Ảnh đầu tiên của mỗi phòng là ảnh danh lam của tỉnh (chùa, núi, cầu…) nên người dùng nhầm là ảnh chỗ ở.
  - *Cách khắc phục:* `roomImages()` trong `catalog.ts` chỉ lấy 2 ảnh homestay ngẫu nhiên từ `UNSPLASH_POOL`; chạy lại seed. Tọa độ vẫn giữ để hiển thị bản đồ.

- **[2026-11-27] PERF-01 - Chatbot Gemini phản hồi quá chậm (có request 170 giây):**
  - *Mô tả:* Service thử các model không tồn tại (`gemini-3.8-flash`, `gemini-3.5-flash-lite`) kèm `sleep` giữa các lần retry, gửi 20 phòng + prompt 600 token cho mỗi câu hỏi.
  - *Cách khắc phục:* Dùng model từ `GEMINI_MODEL` (mặc định `gemini-2.5-flash`) và fallback `gemini-flash-lite-latest`, bỏ sleep, timeout 8 giây, lọc tối đa 8 phòng liên quan, `systemInstruction`, giới hạn 512 token, cache 5 phút cho câu hỏi lặp; nếu Gemini cắt câu (`MAX_TOKENS`) thì dùng câu trả lời rule-based viết trọn ý. Đo lại: lượt đầu ~2–3 giây, lượt lặp ~0 giây; hết hiển thị ký hiệu `**` trong câu trả lời.

- **[2026-11-20] BUG-02 - Giới hạn dung lượng tải ảnh phòng khi upload trực tiếp:**
  - *Mô tả:* Trước đây phòng chỉ nhận URL ảnh tĩnh.
  - *Cách khắc phục:* Thêm `POST /rooms/:id/images` (multipart, host/admin, tối đa 5MB), lưu vào `public/uploads/rooms/`, append vào `room.images`. Đánh dấu resolved.

- **[2026-11-16] BUG-01 - Lệnh `npm run seed` trỏ nhầm đường dẫn file biên dịch:**
  - *Mô tả:* Lệnh trong `package.json` trỏ tới `dist/src/scripts/seed.js` nhưng Nest CLI khi biên dịch đặt file tại `dist/scripts/seed.js`, dẫn đến lỗi `Cannot find module`.
  - *Cách khắc phục:* Đã cập nhật lại script trong `package.json` thành `"seed": "node dist/scripts/seed.js"`. File `src/scripts/seed.ts` và `configuration.ts` cũng được tối ưu hỗ trợ đồng thời cả 2 biến `MONGODB_URI` và `MONGO_URI`.

- **[2026-11-16] Tương thích Express 5 với Apollo GraphQL trong NestJS v12:**
  - *Mô tả:* NestJS v12 sử dụng Express v5 làm nền tảng HTTP mặc định, phiên bản Apollo Server chuẩn có thể gặp cảnh báo tương thích với middleware Express 5.
  - *Cách khắc phục:* Cài đặt thêm `@as-integrations/express5` làm cầu nối giữa Apollo Server và Express 5, đảm bảo GraphQL Playground và các Resolver hoạt động ổn định tại `/graphql`.

- **[2026-11-16] Lỗi kết nối ECONNREFUSED 127.0.0.1:27017:**
  - *Mô tả:* Node.js không thể kết nối tới cơ sở dữ liệu MongoDB do tiến trình MongoDB chưa được khởi động trên máy trạm Windows.
  - *Cách khắc phục:* Cung cấp hướng dẫn đăng ký `mongod.exe` thành Windows Service tự động (`MongoDB Service`) hoặc cấu hình chuỗi kết nối linh hoạt tới đám mây MongoDB Atlas trong file `.env`.

---

## 💡 Mẹo Thực Tế Khi Đẩy Code Lên GitHub

Nếu bạn sử dụng kho lưu trữ GitHub cho dự án:
1. **GitHub Issues:** Bạn có thể tạo các Issue trên tab **Issues** của GitHub với các nhãn tương ứng như `bug`, `enhancement`, `documentation`.
2. **Tự động đóng Issue qua Git Commit:** Khi push commit sửa lỗi lên GitHub, hãy thêm từ khóa trong message commit, ví dụ:
   ```bash
   git commit -m "fix(seed): fix dist path for seed script. Fixes #1"
   git push origin main
   ```
   GitHub sẽ tự động đóng Issue `#1` và liên kết commit đó vào nhật ký lỗi.
