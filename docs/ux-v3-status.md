# Giao diện v3 — trạng thái thực hiện trong repo này

Nguồn: `docs/ux-v3-audit.md` (biên bản v3 được cung cấp). Làm trên nhánh `ux-v3` (tạo từ `e99d627`, đã có bản vá v2.1), đã gộp vào `main` ở commit `2ac6f74`. Chỉ lớp giao diện: không đổi quyền, quy tắc duyệt, cách tính lương, mã bản ghi hay đường dẫn cũ.

## Đã làm

| Hạng mục | Tệp | Ghi chú |
|---|---|---|
| Quy chuẩn hình thức v3 (màu, chữ, khung, thẻ, bảng, nhãn hạn có biểu tượng) | `src/upgrade/v3.css` (mới), nạp sau `upgrade.css` trong `scripts/build-upgrade.cjs` | Bỏ dòng nạp `v3.css` là về hình thức v2.1 |
| Thanh trên 56px, nhãn “Bản demo” + menu demo (đổi vai trò, đồng hồ, chạy nhắc, đặt lại); chỉ khi `ENV === 'demo'` | `src/upgrade/app.js` | Không còn dải demo riêng phía trên; Esc / bấm ra ngoài đóng menu |
| Sidebar 224px thu về 64px, lưu theo tài khoản (`upg.sidebar`), chú thích khi rê/focus; < 1024px thành ngăn kéo | `app.js`, `v3.css` | Khi thu gọn, nhóm menu trải phẳng |
| Tìm kiếm Ctrl K / ⌘ K | `app.js` | Giữ tìm không dấu, lọc theo quyền |
| Tổng quan “Của tôi”: Chào, ngày theo đồng hồ mẫu, Tạo yêu cầu; dải Ca hôm nay \| Phép còn lại \| Đơn tôi gửi đang chờ \| Việc đến hạn; Cần làm trước ≤ 5; Lịch hôm nay; Thông báo nội bộ | `src/upgrade/upgrade.js` | Ô ca chỉ có nút Vào/Ra ca khi có bản ghi công thật (E001, ngày 03/12/2026) |
| Tổng quan “Nhóm của tôi” (`?tab=nhom`): dải Đang làm việc \| Nghỉ hôm nay \| Chờ tôi duyệt \| Việc quá hạn có mốc thời gian; Đơn chờ duyệt + “Xem đơn”; Lịch vắng mặt 7 ngày (chỉ tên); Việc sắp trễ | `upgrade.js` | Chỉ hiện khi có quyền quản lý trực tiếp và có người báo cáo; liên kết nhóm của người không có quyền → thông báo + “Của tôi” |
| Ngăn chi tiết đơn nghỉ: “Tác động tới lịch nhóm” | `upgrade.js` (`teamImpact`) | Không lộ lý do nghỉ của người khác |
| Hộp yêu cầu: thẻ “Cần tôi xử lý” đứng đầu, “Đơn tôi gửi”; mỗi đối tượng một dòng (cam kết + việc nhắc hạn gộp, giữ hạn sớm nhất) | `upgrade.js` (`inboxTab`) | Menu, chuông, Tổng quan, Hộp yêu cầu dùng cùng hàm đếm |
| Lịch Ngày / Tuần / Tháng / Danh sách (`?v=`), bỏ lưới tuần trùng của ops.js | `upgrade.js` | Mặc định Tuần trên máy tính, Ngày trên điện thoại |
| Công việc: mặc định “Việc của tôi”, “Tất cả việc tôi được xem” khi có, lọc “Quá hạn”, thẻ hiện “Phụ trách: …” | `scripts/build-upgrade.cjs` (vá ops.js) | Đổi tài khoản đặt lại về “Việc của tôi” |
| Đọc lại trạng thái khi phiên khác vừa xử lý (sự kiện `storage` + kiểm tra trước khi ghi quyết định) | `app.js` | Không ghi quyết định thứ hai |

## Kiểm thử

- `npm test`: 260/260 (250 cũ + 10 ca v3 trong `tests/ux-v3.test.cjs`). Ca cũ được cập nhật cho thay đổi có chủ đích: `ux-v21` SHELL-01 (thanh demo), LABEL-01 (nhãn Tổng quan), CAL-01 (`?v=thang`); `workflows` test 1; `redesign-ia`.
- `npm run check`: đạt (608 kiểm tra).
- Edge headless, `node tests/browser/inventory.cjs`: 7 kích thước (360–1440) × 7 vai trò, 235 lượt/kích thước; không cuộn ngang; thanh trên 56px; số màn theo vai trò 28,33,38,34,31,33,38.
- Đã xem ảnh chụp: Tổng quan nhân viên và quản lý (1366, 390), ngăn “Xem đơn”, menu demo, lịch tuần, menu thu gọn.

## Khác với biên bản / chưa làm

- Luồng trình duyệt v3 37 bước và ảnh trước/sau (`tests/browser/v3_flows.py`, `docs/ux-v3/anh/`) chưa làm: máy không có Python; kiểm tra trình duyệt dùng script Node ở trên.
- Chữ chú thích 13px theo quy chuẩn v3 mâu thuẫn mức sàn 14px trên điện thoại của v2.1 (kiểm kê đếm 644 phần tử < 14px ở 390px) — cần chọn một quy chuẩn.
- Giữ nguyên các xung đột nghiệp vụ XĐ-01..03 và giới hạn GH-01..06 trong biên bản: quản lý không có chấm công/đơn cá nhân trong dữ liệu mẫu; ops.js dùng ngày cố định 03/12/2026; phạm vi xem công/nghỉ của HR, C&B, Điều hành (VĐ-01) chưa đổi.
- Lịch vẫn hiển thị ca mặc định cho mọi vai trò như trước (ops.js), trong khi ô Ca hôm nay của vai trò khác Nhân viên hiện “—”.
