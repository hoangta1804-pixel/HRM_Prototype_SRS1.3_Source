# Bản vá UI/UX v2.1 — trạng thái thực hiện trong repo

Nguồn yêu cầu: `docs/ux-v2.1-audit.md` (biên bản v2.1). Làm trên nhánh `ux-v2.1-patch` (tách từ `2384e68`, kèm các chỉnh CSS sau lần đẩy đó) rồi gộp vào `main` theo yêu cầu. Chưa triển khai lên môi trường đang dùng.

Phạm vi giữ đúng như biên bản: chỉ lớp giao diện. Không đổi quy tắc duyệt, quyền, cách tính lương, mã bản ghi hay URL cũ. Số màn mở được theo vai trò vẫn là **28, 33, 38, 34, 31, 33, 38** trên 48 đường dẫn.

## Đã làm

| Mã | Nội dung | Tệp |
|---|---|---|
| S-01 | Thanh “Dữ liệu mẫu” một hàng 40 px: người dùng mẫu hiện tại, nút “Công cụ demo” (`aria-expanded`). Bảng riêng chứa chọn người dùng, đồng hồ, job nhắc và phạm vi. “Đặt lại dữ liệu mẫu…” tách ở vùng riêng, vẫn qua hộp xác nhận. | `src/upgrade/app.js`, `upgrade.css` |
| S-02 | Menu trái không cuộn ngang: liên kết co theo vùng menu, chữ dài cắt bằng dấu … | `upgrade.css` |
| S-03 | Sáu điểm vào: Tổng quan, Hộp yêu cầu, Công việc, Phát triển, Nội bộ, Cá nhân (một liên kết; các mục bên trong là thẻ). Bỏ “Dự án” khỏi menu, vẫn còn ở thẻ. Chỉ nhóm đang dùng mở sẵn. Lựa chọn mở/thu gọn lưu theo tài khoản trong `upg.navPrefs`. | `app.js` |
| S-04 | Trước khi hiển thị, bỏ mọi nút hoặc liên kết trong trang và hộp thoại trỏ tới màn không được mở. Quyền vẫn kiểm tra lại khi mở trang. | `app.js` (`prune`) |
| S-05 | Nhãn theo việc trong Trợ giúp và hộp “Bạn muốn tạo yêu cầu nào?”. Hộp này chỉ liệt kê đích được phép. | `app.js`, `build-upgrade.cjs` (core.js) |
| S-06 | Esc đóng lần lượt: hộp thoại → Công cụ demo → menu Tạo yêu cầu → menu điện thoại; focus trả về nút mở. | `app.js` |
| S-07, S-08 | Thông báo lỗi biểu mẫu theo mẫu chuẩn. Biểu mẫu đang xử lý khóa nút gửi và bỏ lần gửi thứ hai. | `app.js` |
| S-09 | “Bắt buộc” chỉ cho trường bắt buộc. “Không bắt buộc” chỉ cho ô văn bản mà nhãn chưa tự nói rõ, không cho ô lọc hoặc ô chọn. | `build-upgrade.cjs` (ux.js) |
| S-10 | Dưới 768 px: sàn chữ 14 px cho bảng, chú thích, nhãn, nút và thanh điều hướng dưới. Bảng `.upg-table` thành thẻ có nhãn trường. | `upgrade.css` |
| S-11, S-12 | Bỏ viền focus của vùng nội dung. Đổi tài khoản mẫu xóa xác thực phiếu lương (phiếu ngoài `mfa` và phiếu nội bộ `slipAccess`). | `upgrade.css`, `app.js` |
| 25T | Tổng quan: tên đối tượng là liên kết mở đúng bản ghi; tách nhóm “Chờ bạn xử lý” và “Việc của bạn”; nhãn Quá hạn / Đến hạn hôm nay / Còn n ngày; nút “Xem tất cả trong Hộp yêu cầu”. | `upgrade.js` |
| 50T | Hộp yêu cầu: “Tạo yêu cầu” chỉ ở thẻ Tôi gửi và chỉ chứa biểu mẫu vai trò được dùng. Từ khóa luôn hiện; bộ lọc phụ thu gọn và báo “n đang dùng”. Hạn không ngắt dòng. Nút dòng chuyển sang kiểu phụ. | `upgrade.js` |
| 40P | Lịch: thêm chú giải. Dưới 768 px chuyển thành danh sách theo ngày, dạng “T5 · 03/12/2026”. | `upgrade.js`, `upgrade.css` |
| 39T, 41T, 47T | Dải “Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn” cho Quản lý, HR, C&B, Điều hành. | `app.js` |
| 43T, 45P | Đổi nhãn “Bổ sung công việc” thành “Sửa công việc theo yêu cầu”; đổi “Mở” thành “Xem công việc”. | `build-upgrade.cjs` (ops.js) |
| 19T | IDP: phụ đề “Kế hoạch phát triển cá nhân (IDP)”; chữ “Hiện tại 3/5 · mục tiêu 4/5”; trình đọc màn hình đọc “3 trên 5”; bố cục lưới. | `upgrade.js`, `upgrade.css` |
| 06P | Hồ sơ: trạng thái và ngày gia nhập còn một lần; avatar nhỏ, bỏ dải bìa; “Liên kết liên quan”; một thao tác chính. Tài khoản chỉ gửi được hỗ trợ có lời giải thích. | `build-upgrade.cjs` (core.js) |
| 32P | Cổng DPO mở `…?tab=register` (Sổ yêu cầu, thẻ DPO); thẻ Cá nhân mở “Yêu cầu của tôi”. Nút chuyển trong trang giữ lựa chọn. | `app.js` |
| Tính lương | Điều hành: lối tắt hồ sơ/chính sách lương bị bỏ (cơ chế S-04). Lời trống mới: “C&B chưa tạo kỳ lương… việc duyệt sẽ xuất hiện trong Hộp yêu cầu của bạn”. | `build-upgrade.cjs` (payroll-internal.js) |
| Chỉ số cam kết | Nút “Xem kỳ”; bảng nằm trong khung cuộn riêng. | `upgrade.js` |
| VĐ-02 | Hộp yêu cầu: IDP và cam kết mở trong ngăn bên cạnh danh sách, dùng chung nút quyết định với trang đầy đủ; có liên kết “Mở trang đầy đủ”. Sau thao tác trong ngăn, ngăn tự đóng (trừ khi thao tác mở hộp thoại mới). | `upgrade.js`, `app.js` |
| 41T | Hộp quyết định đơn từ và ngăn IDP/cam kết có dòng “Đang xem: Yêu cầu/Kế hoạch/Cam kết của … (mã)”. Đơn nghỉ: lý do không gửi được (ngày quá khứ, kết thúc trước bắt đầu, không có ngày làm việc, chồng lấn, vượt số dư) hiện ngay cạnh trường ngày; quy tắc giữ nguyên. | `upgrade.js`, `app.js`, `build-upgrade.cjs` (ops.js) |
| VĐ-03 (một phần) | Cam kết (Nhân sự): bộ lọc theo hạn (Quá hạn / Đến hạn 7 ngày / Chờ mốc), trạng thái, từ khóa; đếm “n/tổng cam kết · k bộ lọc đang dùng”. Kế nhiệm: bảng thay thế cho ma trận 9 ô (ma trận ẩn với trình đọc màn hình). | `upgrade.js`, `build-upgrade.cjs` (talent.js) |
| VĐ-05 | Nâng thêm sàn 14 px cho nhãn bước quy trình, số phiên bản, lịch sử, nút thẻ cũ, dòng ngày. | `upgrade.css` |
| VĐ-06 | Mọi ô ngày trong biểu mẫu kèm dòng “Ngày đã chọn: dd/mm/yyyy” (cập nhật khi nhập và khi gửi), không phụ thuộc ngôn ngữ trình duyệt. | `app.js`, `upgrade.css` |
| P3 | Cơ hội nghề nghiệp: nút “Ứng tuyển nội bộ” thành nút phụ (không lặp ba nút chính). Phân quyền: nút ở trạng thái trống thành nút phụ. | `build-upgrade.cjs` (talent.js, governance.js) |
| Kiểm tra | Hiệu chuẩn ở 390 px: bảng cuộn trong khung riêng, hộp điều chỉnh hiện điểm đang hiển thị và trường mới, nút Lưu/Hủy thấy được. Tuyến duyệt: HR và Bảo mật đều mở được qua thẻ của cổng mình (UX-S01). | ảnh chụp, `tests/ux-shell.test.cjs` |
| Khác | Chỉ số “Ủy quyền” của Bảo mật trỏ `ca-nhan/uy-quyen`; đường dẫn cũ `quan-tri-truy-cap/uy-quyen` không tồn tại. | `upgrade.js` |

Không làm vì phụ thuộc quyết định nghiệp vụ, dữ liệu thật hoặc máy chủ:

| Mục | Lý do |
|---|---|
| **VĐ-01 (P0)**: HR, C&B, Điều hành xem công/nghỉ/bảng giờ của E001 | Cần chủ nghiệp vụ quyết định phạm vi xem; bản vá chỉ thêm dải “Đang xem”. |
| Check-in tách SBI | Cần đổi mô hình dữ liệu. |
| Đánh giá báo mục còn thiếu | Cần quy tắc “mục bắt buộc” từ nghiệp vụ. |
| Nhật ký xuất theo bộ lọc; 360° kiểm tra suy ra qua xuất tệp | Chờ DEC-UPG-02. |
| Khảo sát hạn/mức riêng tư; Báo cáo kỳ/phạm vi | Dữ liệu mẫu không có kỳ, không tạo số liệu giả. |
| Phúc khảo góc hội đồng; Kết quả “không đủ điều kiện” | Cần dữ liệu phân công hội đồng và quy tắc đủ điều kiện. |
| Lịch tách “đăng ký ca” / “phân ca” | Dữ liệu mẫu chỉ có ca hành chính. |
| VĐ-08 khóa chống trùng | Cần API/máy chủ. |
| DEC-UPG-01..13 | Không tự đặt mặc định. |

## Kiểm thử

- `npm test`: **250/250** đạt, gồm 227 ca cũ và 23 ca mới trong `tests/ux-v21.test.cjs` (18 ca theo biên bản và 5 ca cho phần làm thêm: INBOX-03, HC-01, SUCC-01, LEAVE-01, P3-01). Đã cập nhật 3 ca cũ theo IA mới (`redesign-ia`, `ux-shell` S01, `workflows` 1).
- `npm run check`: **607** kiểm tra cấu trúc đạt.
- **Kiểm kê trình duyệt thật** (`tests/browser/inventory.cjs`, Edge headless qua CDP, 235 lượt mở trang mỗi kích thước):

| Kích thước | Trang cuộn ngang | Menu trái cuộn ngang | Thanh demo | Đầu menu | Số màn theo vai trò | Nút “Mở” trơn |
|---|---|---|---|---|---|---|
| 360, 390, 768, 1024, 1280, 1366, 1440 px | 0 | 0 | 40 px | 40 px (≥ 768 px) | 28,33,38,34,31,33,38 | 0 |

- Chữ < 14 px ở 390 px (48 màn × 7 vai trò): còn **449** phần tử, đều thuộc nhóm biên bản giữ nguyên: số đếm trong huy hiệu, số trong vòng tròn bước, chữ cái avatar, chữ lồng trong khối lịch cũ, số đếm cột kanban. Biên bản báo 345 trên bộ đo của họ; hai con số dùng cách đếm khác nhau nên không so trực tiếp.
- Đã xem ảnh chụp: Tổng quan (1366 / 390), Hộp yêu cầu (Quản lý 1366, Nhân viên 390), Nghỉ phép · Quản lý, Hồ sơ · HR, Tính lương · Điều hành, Lịch 390, IDP 390, bảng Công cụ demo (1366 / 390), ngăn IDP trong Hộp yêu cầu, hộp quyết định đơn nghỉ có “Đang xem”, lỗi ngày cạnh trường, Hiệu chuẩn 390.

## Khác với biên bản

- **Trình duyệt:** biên bản dùng Chrome for Testing 158 + Playwright với các script `tests/browser/*.py` và 16 ảnh trước/sau. Máy này không có Python, nên kiểm tra thật dùng Edge headless qua CDP. Repo chưa có các script `.py` đó và chưa có ảnh trước/sau.
- **Màu dải “Đang xem”:** theo màu thông tin (xanh) của banner sẵn có.
- **Chưa chạy:** trình duyệt khác (Safari, Firefox, thiết bị di động thật), trình đọc màn hình, bàn phím ảo, đo bước theo §2.4, UIX-02..04, đo tải.

**Chưa sẵn sàng phát hành:** còn VĐ-01 và các hạng mục chưa đo ở trên.
