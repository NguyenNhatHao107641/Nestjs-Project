---
version: alpha
name: HD Home
description: Bộ nhận diện giao diện cho website đặt phòng homestay HD Home (backend NestJS, giao diện HTML tĩnh phục vụ từ thư mục public/).
colors:
  primary: "#0D9488"
  primary-dark: "#0F766E"
  primary-soft: "#F0FDFA"
  accent: "#F43F5E"
  accent-soft: "#FFF1F2"
  background: "#F8FAFC"
  surface: "#FFFFFF"
  text: "#1E293B"
  text-muted: "#64748B"
  border: "#E2E8F0"
  on-primary: "#FFFFFF"
  on-accent: "#FFFFFF"
  primary-deep: "#0B6E64"
  accent-dark: "#BE123C"
typography:
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5rem
  heading-hero:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 3.4rem
    fontWeight: 800
    lineHeight: 1.1
  heading-section:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 1.5rem
    fontWeight: 800
    lineHeight: 2rem
  label-caps:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 0.75rem
    fontWeight: 700
    letterSpacing: "0.05em"
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  full: 999px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
components:
  button-primary:
    backgroundColor: "{colors.primary-dark}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.lg}"
    padding: 12px 24px
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.lg}"
    padding: 12px 24px
  button-soft:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-dark}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.lg}"
    padding: 10px 16px
  card-room:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    padding: 16px
  badge-favorite:
    backgroundColor: "{colors.accent-dark}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: 6px 12px
  badge-info:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-dark}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.full}"
    padding: 6px 12px
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: 12px 16px
  input-hint:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    typography: "{typography.label-caps}"
    padding: 4px
  page-shell:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
  divider:
    backgroundColor: "{colors.border}"
    height: 1px
  mark-primary:
    backgroundColor: "{colors.primary}"
    height: 2px
  mark-accent:
    backgroundColor: "{colors.accent}"
    height: 2px
---

## Overview

HD Home là website tìm kiếm và đặt phòng homestay/khách sạn bằng tiếng Việt. Cảm giác thiết kế: ấm cúng, sạch sẽ, đáng tin cậy và thân thiện với gia đình. Màu xanh teal tạo cảm giác an tâm, tin cậy; màu hồng dùng có chừng mực cho các điểm nhấn cảm xúc (yêu thích) và hành động cần chú ý (hủy đơn). Giao diện ưu tiên điện thoại trước, sau đó mở rộng lên máy tính.

Nền tảng hiện tại: Tailwind CSS qua CDN, cấu hình màu nằm trong mỗi file HTML tại `public/`, font Plus Jakarta Sans tải từ Google Fonts. Không cần framework frontend để áp dụng bộ nhận diện này.

## Colors

- **primary (`#0D9488`):** Xanh teal — màu thương hiệu. Dùng cho icon, link, viền đang chọn, thanh tiến trình. Là màu nền nút trong HTML hiện tại.
- **primary-dark (`#0F766E`):** Xanh đậm hơn — dùng làm nền nút chính để chữ trắng đạt độ tương phản tốt hơn.
- **primary-deep (`#0B6E64`):** Xanh đậm nhất — nền nút khi hover/nhấn, giúp người dùng thấy rõ phản hồi mà vẫn đọc được chữ.
- **primary-soft (`#F0FDFA`):** Xanh rất nhạt — nền huy hiệu thông tin, nền nhấn nhẹ.
- **accent (`#F43F5E`):** Hồng — dùng cho tim "yêu thích", huy hiệu nổi bật và điểm nhấn. Không lạm dụng cho nội dung thường.
- **accent-dark (`#BE123C`):** Hồng đậm hơn — dùng làm nền huy hiệu/chữ trên nền hồng nhạt để đạt độ tương phản dễ đọc.
- **accent-soft (`#FFF1F2`):** Hồng rất nhạt — nền nút hủy, nền cảnh báo nhẹ.
- **background (`#F8FAFC`):** Nền trang xám rất nhạt.
- **surface (`#FFFFFF`):** Nền thẻ, panel, modal.
- **text (`#1E293B`):** Chữ chính. **text-muted (`#64748B`)**: chữ phụ, chú thích. **border (`#E2E8F0`)**: đường viền.

Quy tắc: chữ trắng chỉ đặt trên nền `primary-dark`, `primary` hoặc `accent`. Trên nền `primary-soft`/`accent-soft` dùng chữ đậm màu tương ứng để dễ đọc.

## Typography

- Font duy nhất: **Plus Jakarta Sans** (các weight 400, 500, 600, 700, 800). Dự phòng `ui-sans-serif`, `system-ui`.
- **heading-hero:** tiêu đề trang chủ, to và đậm, tối đa 3.4rem trên máy tính, nhỏ dần trên điện thoại.
- **heading-section:** tiêu đề khu vực (1.5rem, đậm).
- **body-md:** nội dung 1rem, màu chữ chính, khoảng cách dòng 1.5.
- **label-caps:** nhãn ngắn, chữ hoa hoặc in đậm 0.75rem — dùng cho nút, huy hiệu, nhãn trạng thái.

Không trộn thêm font khác. Ưu tiên câu ngắn, rõ nghĩa, có dấu tiếng Việt đầy đủ.

## Layout

- Chiều rộng nội dung tối đa `1280px` (`max-w-7xl`), căn giữa, đệm ngang 16px trên điện thoại, 24–32px trên máy tính.
- Lưới phòng: 1 cột trên điện thoại, 2–3 cột trên máy tính (`sm:`, `lg:`).
- Khoảng cách theo thang `spacing`: 8px giữa các thành phần nhỏ, 16px trong thẻ, 24px giữa các khối, 32px giữa các khu vực.
- Header dính đầu trang (`sticky`), nền trắng hơi trong suốt, có đường viền mỏng.

## Elevation & Depth

- `shadow-soft` (`0 4px 24px -6px rgba(15,23,42,.08)`): thẻ phòng, thanh lọc, input — dùng mặc định.
- `shadow-lift` (`0 20px 40px -12px rgba(15,23,42,.16)`): khi hover thẻ/nút, modal.
- `shadow-bar` (`0 12px 40px -8px rgba(15,23,42,.18)`): thanh điều hướng nổi.

Nguyên tắc: bóng mờ và nhạt, không dùng bóng đen gắt. Một thẻ chỉ cần một lớp bóng.

## Shapes

- Nút, input, thẻ nhỏ: bo `lg` (12px).
- Thẻ lớn, panel, modal: bo `xl` (16px) hoặc `3xl` (24px).
- Huy hiệu, avatar, nút tròn: bo `full` (999px).
- Ảnh phòng: bo `xl`, tỉ lệ 4:3, hover phóng to nhẹ.
- Icon: dùng SVG nét mỏng 1.75, bo tròn đầu nét, màu kế thừa; **không dùng emoji** làm icon giao diện. Trang đăng nhập dùng ảnh homestay thật thay minh họa vẽ tay.

## Motion & Micro-interaction

- Tương tác hằng ngày (hover, focus, toast) dùng `duration: 200ms` — đủ nhanh để thấy phản hồi, không gây chậm.
- Hiệu ứng kể chuyện bằng GSAP/ScrollTrigger được phép dài hơn (0,4–0,8 giây) nhưng chỉ chạy **một lần** (`once: true`), không lặp vô hạn và không làm nội dung bị ẩn nếu thư viện không tải được.
- Hover nút chính: nâng lên rất nhẹ và đậm bóng (`shadow-lift`).
- Hover ảnh thẻ: `scale(1.06)`.
- Trạng thái tải: skeleton nhấp nháy chu kỳ 1,5 giây hoặc vòng xoay màu teal.
- Thông báo (toast): mờ dần sau 3 giây, không chặn thao tác.
- Luôn tôn trọng `prefers-reduced-motion`: người dùng không muốn hiệu ứng thì nội dung hiện ngay lập tức.
- Trang chủ dùng một timeline duy nhất: header → tiêu đề → kỳ vọng → form tìm kiếm. Thẻ phòng hiện theo lô khi cuộn (`ScrollTrigger.batch`), ảnh hero parallax rất nhẹ, nút chat vào sau 1,2 giây.
- Trên điện thoại có thanh CTA cố định dưới cùng ("Tìm & đặt thử miễn phí"); nút chat được ẩn khi còn ở đầu trang để không che CTA.
- Hiệu ứng dùng chung nằm ở `public/assets/motion.js`; nếu CDN GSAP lỗi, trang vẫn hiển thị bình thường.

## Voice & Content Strategy

- Toàn bộ nội dung bằng tiếng Việt tự nhiên, xưng "bạn", ngắn gọn, rõ ràng.
- Thành công: xác nhận ngắn ("Đã lưu vào danh sách yêu thích"). Lỗi: nói rõ lý do và cách sửa ("Phòng này đã được đặt trong khoảng ngày bạn chọn. Vui lòng chọn ngày khác.").
- Tránh thuật ngữ kỹ thuật, tránh câu quá dài. Luôn có trạng thái rỗng và trạng thái lỗi thân thiện (ví dụ: "Chưa có đơn đặt phòng nào" kèm nút "Khám phá ngay").

## Components

- **button-primary (`button-primary`):** Nút hành động chính như "Tìm phòng", "Đặt phòng". Nền xanh đậm, chữ trắng, bo 12px, hover đậm hơn (`button-primary-hover`).
- **button-soft (`button-soft`):** Nút phụ/nhạy cảm như "Hủy đơn". Nền hồng nhạt, chữ hồng đậm, viền hồng mờ.
- **card-room (`card-room`):** Thẻ phòng: nền trắng, bo 16px, bóng mềm, ảnh 4:3, giá in đậm, có nút tim ở góc ảnh.
- **badge-favorite (`badge-favorite`):** Huy hiệu "Yêu thích" góc thẻ: nền hồng đậm, chữ trắng, bo tròn.
- **input-field (`input-field`):** Ô nhập liệu: nền trắng, viền xám nhạt, bo 12px, focus chuyển viền xanh teal.
- **Trạng thái:** mỗi danh sách cần 3 trạng thái — đang tải (skeleton), rỗng (empty state), lỗi (thông báo + nút thử lại).

## Do's and Don'ts

**Nên:**
- Dùng teal cho hành động chính và các yếu tố tin cậy.
- Dùng hồng chỉ cho yêu thích, cảnh báo, hủy.
- Giữ vùng chạm trên điện thoại tối thiểu 44px.
- Đảm bảo chữ và nền có độ tương phản dễ đọc; kiểm tra bằng công cụ `lint`.
- Giữ cùng một kiểu bo góc, bóng và khoảng cách trên mọi trang.

**Không nên:**
- Không đặt nhiều hơn một CTA chính trong phần đầu trang. Chủ nhà, đăng ký là liên kết phụ.
- Không dùng màu hồng làm nền cho đoạn văn dài.
- Không dùng bóng đen đậm, không lạm dụng hiệu ứng GSAP dài hoặc lặp lại.
- Không hiển thị lỗi kỹ thuật thô (mã lỗi, stack trace) cho người dùng.
- Không thêm font hay màu mới ngoài bảng trên khi chưa cập nhật file này.
