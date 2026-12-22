# Giao diện v4 · ghi chú thay đổi

Ngày 22/12/2026. Nối tiếp v3 (`docs/ux-v3-audit.md`). Nguồn thẩm mỹ: video tham chiếu chủ sản phẩm chọn ngày 22/12/2026 (mẫu quản trị nhân sự, giây 12–44). Chỉ lấy phong cách: thẻ trắng xếp dọc, ô biểu tượng nền nhạt, số lớn, thanh tiến độ, nhãn có chấm màu, bộ chuyển nền xám, hộp thoại có đầu và chân. Không lấy mã nguồn, logo, ảnh, nội dung hay số liệu của mẫu.

Mã yêu cầu trong bảng là mã tạm, chờ CCB. Bộ màu mới thay #1D4ED8 của v3 và phông Manrope chưa có trong baseline BL-HRM-01 (liên quan DEC-UPG-13).

## Tệp

| Tệp | Vai trò |
| --- | --- |
| `src/upgrade/v4.css` | Biến màu, chữ, thẻ, bảng, lịch, hộp thoại, co giãn. Nạp sau cùng |
| `src/upgrade/v4.js` | Trình bày: ô biểu tượng, ảnh chữ, ô ngày, thanh phân bổ, ô nhập ngày dd/MM/yyyy và giờ 24h. Không đọc thêm dữ liệu, không ghi trạng thái |
| `src/upgrade/upgrade.js` | Lịch, Hôm nay, Nghỉ phép, Báo cáo, Hồ sơ nhân sự dựng lại trên hàm và dữ liệu sẵn có |
| `src/upgrade/app.js` | Gọi `HRMV4`, một sự kiện một thông báo, đóng hộp thoại khi đổi trang |
| `src/upgrade/attendance-scope.js` | Thêm `ownShift`, `ownSchedule`: ca của chính tài khoản |
| `dist/fonts/` | Manrope, giấy phép SIL OFL 1.1 kèm theo |
| `tests/ux-v4.test.cjs` | 8 kiểm thử cho phạm vi xem, lịch, ngày tháng, số liệu báo cáo |

Dựng lại: `node scripts/build-upgrade.cjs`. Kiểm tra: `npm run check`, `npm test`.

## Lỗi đã sửa cùng đợt

| Mã | Trước | Nay |
| --- | --- | --- |
| PH-01 | Sáu vai trò thấy ca, giờ vào và việc của E001 ở tab Lịch | Lịch chỉ đọc ca của chính tài khoản. Không có ca thì báo “Bạn chưa có lịch làm việc” |
| PH-02 (một phần) | DPO và Bảo mật thấy số dư, đơn nghỉ và bảng giờ của E001, không có dải “Đang xem” | Không hiện bản ghi. Quản lý, HR, C&B, Điều hành vẫn xem có dải “Đang xem” như cấu hình cũ |
| PH-04, PH-05 | Đổi ca, xin nghỉ hiện ở ngày không hợp lệ | Chi tiết ngày chỉ có hành động hợp lệ, nêu lý do khi không có |
| PH-06 | Ô ngày giờ theo ngôn ngữ trình duyệt | dd/MM/yyyy và 24h. Giá trị lưu vẫn là yyyy-MM-dd, HH:mm |
| PH-07 | “Tháng sau” cộng 30 ngày, lặp tháng | Tiến đúng một tháng |
| PH-08 | Tên đơn hiện ngày ISO | dd/MM/yyyy |
| PH-09 | Hộp thoại vẫn mở khi đổi trang | Đóng. Có nội dung chưa lưu thì hỏi trước |
| PH-10 | Gửi đổi ca xong, lịch không đổi | Nhãn “Đổi ca · chờ duyệt”. Không nhận đơn thứ hai cho cùng ngày |
| PH-12 | Tháng tiếng Anh, nhãn menu bị cắt | T7–T12, nhãn xuống dòng |

## Vùng bấm trên điện thoại

Mọi nút, tab, ô chọn và liên kết ở 390 × 844 và 360 × 800 có vùng nhận chạm từ 44 × 44 px (đo trên 36 màn, sáu vai trò mẫu). Liên kết chữ giữ cỡ chữ và mở rộng vùng nhận chạm.

## Còn cần quyết định

- Quản lý, HR, C&B, Điều hành có tiếp tục xem Nghỉ phép và Ghi thời gian của E001 không. SRS 1.1 mục 3.3 chỉ ghi “Của tôi”.
- Ngày làm việc của E001 chưa công bố ca vẫn hiện 08:30–17:30 theo cấu hình mẫu cũ (PH-03).
- Đổi ca nhận từ ngày mai (04/12/2026), theo mốc sẵn có trong biểu mẫu.
- Phê duyệt bộ màu tím và phông Manrope.

## Ngoại lệ màu

Màu xanh chanh #CDF343 chỉ đạt tương phản 1,27:1 trên nền trắng. Màu này luôn có viền #A9CC2A, chú giải và số đi kèm, không dùng cho chữ.

## Hoàn tác

Trên Vercel: khôi phục bản triển khai trước (commit `d1f1fc4`). Trong mã: `git revert` commit của đợt này.
