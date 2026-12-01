# Phần 2 — Nghiệp vụ cốt lõi & Dữ liệu (Thành viên 2)

> **Phạm vi:** schema dữ liệu (Room, Booking, Review, Favorite, Voucher), CRUD phòng + lọc/phân trang,
> đặt phòng chống trùng lịch + tính tiền theo đêm + mã giảm giá, quản lý đơn, thanh toán giả lập,
> hủy trước 24h, đánh giá tự cập nhật rating, phòng yêu thích, upload ảnh và seed **344 phòng / 1.328 đánh giá** tại 64 tỉnh/thành.
> *Cron chạy job do TV1 phụ trách; TV2 phụ trách hàm nghiệp vụ mà cron gọi tới.*

## 1. Mục tiêu phần này

- Hiểu Mongoose schema và quan hệ giữa các collection.
- Hiểu thuật toán overlap chống trùng lịch.
- Hiểu filter động và phân trang `page/limit`.
- Hiểu RBAC ở mức dữ liệu (host chỉ sửa phòng của mình).
- Hiểu cách tính tiền theo đêm, phụ thu cuối tuần và mã giảm giá (voucher).
- Hiểu seed tạo dữ liệu mẫu đầy đủ cho buổi demo.

## 2. File phụ trách

```
src/entities/{room,booking,review,favorite,voucher}.entity.ts
src/modules/rooms/*          # CRUD, filter, pagination, availability, upload ảnh
src/modules/bookings/*       # đặt phòng, tính tiền, voucher, quản lý đơn, pay/refund
src/modules/reviews/*
src/modules/favorites/*
src/scripts/seed.ts          # 27 users + 344 rooms + 1.328 reviews + 1 booking + 1 voucher
src/scripts/data/provinces.ts # 64 tỉnh/thành: tọa độ Wikipedia + alias (ảnh chỉ tham khảo)
src/scripts/data/catalog.ts   # Bộ sinh tên, mô tả, tiện ích và review có avatar
src/utils/helpers.ts         # calculateNights(), formatCurrencyVND()
```

## 3. Mô hình dữ liệu

| Collection | Trường chính |
|---|---|
| **User** (TV1) | email(unique), password(hash), role `admin/host/customer`, refreshToken(hash), fullName, phone, avatar |
| **Room** | name, description, roomType `standard/deluxe/suite/villa/entire_homestay`, pricePerNight, capacity, bedroomCount, bathroomCount, address{street,district,city,country}, amenities[], images[], hostId → User, status `available/booked/maintenance`, rating, totalReviews |
| **Booking** | customerId → User, roomId → Room, checkInDate, checkOutDate, totalGuests, numberOfNights, **basePrice, discountAmount, voucherCode**, totalPrice, status `pending/confirmed/cancelled/completed`, paymentStatus `unpaid/paid/refunded`, note |
| **Review** | customerId → User, roomId → Room, rating 1–5, comment |
| **Favorite** | userId + roomId, index kép unique `(userId, roomId)` |
| **Voucher** | code(unique, uppercase), discountPercent 1–100, maxDiscount (0 = không giới hạn), active, expiresAt |

Quan hệ: Booking/Review/Favorite đều tham chiếu User + Room; Room tham chiếu User (host).

## 4. Module Rooms

**Routes:**
- `GET /rooms` (public) — filter: `city, roomType, guests, minPrice, maxPrice, keyword`; phân trang `page, limit`.
- Phản hồi: `{ items, total, page, limit, totalPages }`. FE dùng `limit = 12`.
- `GET /rooms/:id`, `GET /rooms/:id/availability` (public).
- `GET /rooms/my-rooms` (host/admin) — đã populate `hostId` để hiện tên chủ nhà.
- `POST /rooms`, `PATCH /rooms/:id`, `DELETE /rooms/:id` (host/admin, chủ phòng).
- `POST /rooms/:id/images` (multipart, tối đa 5MB, lưu `public/uploads/rooms/`).

**`findAll(filter)`:** xây query động:
- `status = available`
- city → regex `address.city`; roomType → exact; guests → `capacity >= guests`
- minPrice/maxPrice → `$gte/$lte` trên `pricePerNight`
- keyword → `$or` name/description regex

**RBAC sở hữu:** `update/remove` so sánh hostId với userId hoặc role admin.
Lưu ý: `findById()` populate `hostId` thành object → phải lấy `._id ?? room.hostId` trước khi `.toString()`.

**`findAvailability`:** booking pending/confirmed có `checkOutDate > now`, sort theo checkIn; FE dùng để chặn ngày trùng trước khi gửi.

## 5. Module Bookings — luồng đặt phòng (trọng tâm)

`create(customerId, dto)`:
1. Validate ngày, bắt buộc `checkOut > checkIn`.
2. Tìm phòng → 404 nếu thiếu; từ chối nếu `maintenance`.
3. `totalGuests <= room.capacity`.
4. **Overlap check:**
   ```js
   findOne({
     roomId,
     status: { $in: [PENDING, CONFIRMED] },
     checkInDate: { $lt: checkOut },
     checkOutDate: { $gt: checkIn },
   })
   ```
   → có → 400 "Phòng này đã được khách khác đặt...".
5. **Tính tiền theo từng đêm** (không phải `nights × giá`):
   - Mỗi đêm cộng `pricePerNight`; **thứ Sáu/thứ Bảy +10%**.
   - Ở **từ 3 đêm trở lên giảm 5%** trên tổng.
   - Làm tròn về bội số 1.000đ → `basePrice`.
6. **Áp voucher** (nếu `dto.voucherCode`): tìm `code` (uppercase) + `active: true` + chưa hết hạn;
   không có → 400 "Mã giảm giá không hợp lệ hoặc đã hết hạn".
   `discountAmount = min(basePrice × discountPercent%, maxDiscount)`, `totalPrice = max(0, basePrice - discount)`.
7. Lưu booking `PENDING`, `paymentStatus: unpaid`, kèm `basePrice/discountAmount/voucherCode` để đối soát sau.
8. Gửi email xác nhận nếu có cấu hình SMTP; **lỗi email không làm fail request**.

**Route khác:**
- `GET /bookings` (admin), `/my-bookings` (customer), `/host-bookings` (host), `GET /bookings/:id`.
- `PATCH /bookings/:id/status`: customer chỉ cancel; host xử lý đơn phòng mình; admin mọi thứ.
- `PATCH /bookings/:id/pay` → `paid`; `/refund` (admin) → `refunded`.
- `POST /bookings/vouchers` (admin, `CreateVoucherDto`) và `GET /bookings/vouchers` → tạo/liệt kê mã giảm giá.
- Khách chỉ hủy trước **24h** so với check-in.
- Hai hàm phục vụ cron (TV1 gọi): `autoCompleteExpired()` đơn `confirmed` quá checkout → `completed`; `expireStalePending()` đơn `pending` quá `checkInDate` → `cancelled` để trả lại lịch trống.

## 6. Module Reviews

- `POST /reviews` (JWT), `GET /reviews/room/:roomId`, `DELETE /reviews/:id` (người viết hoặc admin).
- Sau mỗi review: tính lại điểm trung bình → `RoomsService.updateRating()` cập nhật `rating` + `totalReviews`.
- Dữ liệu mẫu hiện có **1.328 đánh giá**, mỗi phòng 2–4 review, điểm 4.0–5.0. Mỗi review có tên và avatar khách thật.

**Cơ chế tìm theo tên tỉnh cũ:** `address.aliases` lưu tên cũ, tên mới sau sáp nhập 2025, thủ phủ và tên không dấu. `RoomsService.findAll()` tìm trên `city`, `province`, `canonicalProvince`, `aliases` và `district`; ví dụ `?city=Quảng Nam` hoặc `?city=quang nam` đều trả về 6 phòng.

## 7. Module Favorites

- API: `GET /favorites`, `GET /favorites/ids`, `POST /favorites/:roomId/toggle`, `POST /favorites/:roomId`, `DELETE /favorites/:roomId`.
- Tất cả cần JWT; xử lý duplicate key `11000` khi race.
- `findMy()` đã populate `hostId` → thẻ phòng trong trang Yêu thích hiện tên chủ nhà thật.

## 8. Seed data (`src/scripts/seed.ts`)

- Kết nối MongoDB theo `.env`; xóa sạch 6 collection (users, rooms, bookings, reviews, favorites, vouchers) rồi tạo lại.
- 3 tài khoản: admin/host/customer, mật khẩu `123456` (bcrypt).
- **344 homestay** tại **64 tỉnh/thành** (63 tỉnh cũ + Huế), mỗi tỉnh ít nhất 5 phòng, ảnh homestay ngẫu nhiên từ Unsplash.
- **1.328 đánh giá** (mỗi phòng 2–4), tự cập nhật rating/totalReviews, hiển thị avatar khách thật.
- 1 booking mẫu, trạng thái confirmed.
- **1 voucher mẫu `GIAM10`**: giảm 10%, tối đa 500.000đ, đang active.
- Chạy: `npm run build` → `npm run seed`. ⚠️ Seed sẽ thay toàn bộ dữ liệu hiện có.

## 9. Helpers

- `calculateNights(checkIn, checkOut)` — số đêm (tối thiểu 1).
- `formatCurrencyVND(amount)` — định dạng tiền Việt.

## 10. Demo gợi ý (TV2)

1. Swagger: `GET /rooms?city=Đà Lạt&minPrice=...&guests=4` → filter; `GET /rooms?page=2&limit=12` → phân trang.
2. `POST /rooms` bằng token host → tạo phòng; dùng token khác → 403 (ownership).
3. Customer `POST /bookings` → PENDING + tổng tiền đúng số đêm (thứ Sáu/Bảy +10%, từ 3 đêm −5%).
4. `POST /bookings` kèm `voucherCode: "GIAM10"` → `discountAmount` > 0, `totalPrice` giảm; mã sai → 400.
5. Đặt trùng ngày → 400 overlap.
6. `GET /rooms/:id/availability` → các khoảng đã đặt.
7. Host `PATCH /bookings/:id/status` → confirmed; `pay/refund` → đổi paymentStatus.
8. `POST /reviews` → `GET /reviews/room/:id` + rating phòng đổi.
9. `POST /favorites/:roomId/toggle` → `{ favorited: true }`; `GET /favorites/ids`.

## 11. Câu hỏi likely (TV2)

- **Overlap query?** → Hai khoảng giao nhau khi `start1 < end2 && start2 < end1`; chỉ xét pending/confirmed.
- **Vì sao populate rồi lấy `_id`?** → Populate thay ObjectId bằng document user; so sánh object với string → 403 sai.
- **Filter động?** → Object query rỗng, conditionally thêm key.
- **Rating cập nhật khi nào?** → Ngay sau khi lưu review mới.
- **Index unique kép Favorite?** → Chống duplicate ở tầng DB.
- **Tính tiền thế nào?** → Cộng giá từng đêm, thứ Sáu/Bảy +10%, từ 3 đêm −5%, làm tròn 1.000đ, rồi trừ voucher.
- **Voucher giảm giá ra sao?** → `min(basePrice × %, maxDiscount)`; `maxDiscount = 0` nghĩa là không giới hạn; hết hạn hoặc inactive → 400.
- **Seed trả bao nhiêu dữ liệu?** → 27 users (3 demo + 24 khách có avatar), 344 rooms, 1.328 reviews, 1 booking, 1 voucher `GIAM10`.

## 12. Ghi chú học thêm

- Mongoose: Schema, Model, populate, `$regex`, `$gte`, `$lte`, `$in`, `$or`.
- `docs/ARCHITECTURE.md` → luồng đặt phòng & overlap.
- `docs/BUGS.md` → BUG-02 (upload ảnh) và BUG-03 (chính sách hủy) đã xử lý.
