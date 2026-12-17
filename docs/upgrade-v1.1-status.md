# Trạng thái áp dụng SRS-POS-UPG 1.1 vào prototype PeopleOS

Nguồn yêu cầu: `SRS_PeopleOS_HRM_v1.1.html` (đặc tả nâng cấp delta trên prototype SRS 1.3). Dữ liệu trong prototype là dữ liệu giả; không có backend, mọi kiểm tra quyền chạy trong trình duyệt để mô phỏng máy chủ.

## Cách build

```
node scripts/build-upgrade.cjs   # ghép src/upgrade/* vào dist/index.html và vá core.js/ops.js; chạy lại cho cùng kết quả
npm test                         # 227 test, gồm tests/upgrade-v11.test.cjs cho TC-UPG
npm run check
```

Mã nguồn nâng cấp: `src/upgrade/app.js` (khung ứng dụng), `src/upgrade/upgrade.js` (IDP, cam kết, ủy quyền, hộp yêu cầu, tổng quan), `src/upgrade/upgrade.css` (token §8), `src/upgrade/icons.txt`.

## Đối chiếu 22 phát hiện F-01…F-22

| Nhóm | Đã làm | Ghi chú |
|---|---|---|
| Điều hướng (§3) | 6 nhóm sản phẩm + mục "Cổng nghiệp vụ" chỉ hiện cổng được cấp; tab trong từng nhóm; breadcrumb chỉ ở trang chi tiết | Sidebar 248 px, thu gọn 72 px ở 768–1279 px, thanh dưới 4 mục trên di động |
| Đường dẫn (§3.3) | Đường dẫn tiếng Việt (`#/lich-lam-viec?bang=nghi-phep`, `#/tinh-luong`…); đường dẫn cũ `#/leave` tự chuyển; đường dẫn lạ về Tổng quan kèm "Đường dẫn đã thay đổi" | Trang không có quyền hiện 403 chung, không lộ tên trang |
| Phân quyền (§2, BR-UPG-30) | Vai trò chức năng theo người dùng: HR Admin (E003) không còn quyền lương; C&B (E008) mới; Điều hành chỉ duyệt kỳ lương; đơn nghỉ/công/ca chỉ quản lý trực tiếp hoặc người được ủy quyền duyệt | Lớp kiểm tra thao tác tập trung trả `ERR_FORBIDDEN` |
| Tổng quan (§4.1) | Theo vai trò: "Việc tiếp theo" + tối đa 3 chỉ số, mỗi chỉ số dẫn tới danh sách lọc sẵn | Bỏ banner lớn, dải liên kết, context bar |
| Hộp yêu cầu (§4.3) | 3 tab (Chờ tôi xử lý / Tôi đã gửi / Đã xong), gộp đơn từ cũ + IDP + cam kết; bộ lọc, 20 dòng/trang; mã thống nhất `RQ-YYYY-NNNNN`, mã cũ giữ làm bí danh tìm kiếm | Thông báo sau khi gửi có mã + liên kết "Xem" |
| Duyệt (FR-UPG-041) | Ý kiến khi duyệt không bắt buộc; từ chối/trả lại bắt buộc lý do (`ERR_REASON_REQUIRED`); chặn tự duyệt (`ERR_SOD_CONFLICT`) | |
| IDP (§5) | Máy trạng thái Nháp → Chờ duyệt → Đã duyệt/Đang thực hiện → Hoàn thành, trả lại, rút, quá kỳ, phiên bản; dải điều kiện BR-UPG-01…04; khóa sửa khi chờ duyệt; xung đột phiên bản 409 | 6 kế hoạch mẫu |
| Cam kết (§6, mới) | Đề xuất → xác nhận hai bên → theo dõi → bằng chứng → hoàn thành; tranh chấp, sửa, hủy, bàn giao khi đổi quản lý; cam kết lương chỉ người hưởng + C&B thấy; job nhắc D-7/D0/chuyển dự phòng không trùng; báo cáo chỉ số (Q4/2026 đúng hạn 33,33%) | 8 cam kết mẫu CK-2026-00001…00008 |
| Ủy quyền (§7) | Tạo/thu hồi; phạm vi đơn nghỉ/IDP/hồ sơ; ghi "thực hiện thay X theo ủy quyền UQ-…"; hết hạn trả `ERR_PERMISSION_EXPIRED`; không duyệt việc của chính mình | UQ-2026-00001 mẫu (E006 → E002, IDP, 03–07/12) |
| Lịch làm việc (FR-UPG-090) | Lịch tháng; chọn ngày để xin nghỉ/đổi ca/điều chỉnh công, ngày được điền sẵn | Ghi chú phép năm không bắt buộc (DEC-UPG-05) |
| Giao diện (§8) | Màu, font Be Vietnam Pro, bán kính 6/8/12 px, viền focus 2 px, nhãn trạng thái luôn có chữ + biểu tượng, nút bị khóa luôn kèm lý do | |
| Thanh demo (§8.6) | Tách khỏi giao diện sản phẩm: chọn 7 người dùng mẫu, đồng hồ mô phỏng, chạy job nhắc, phạm vi prototype, đặt lại dữ liệu | Đổi người dùng xóa bộ lọc và bản nháp |
| Dữ liệu (F-20) | "Phạm Quỳnh Như" (không có trong danh bạ) đổi thành "Bùi Quốc Bảo" | |

## Chưa làm hoặc làm một phần

- Chưa kiểm thử trên trình duyệt thật/thiết bị thật; test chạy bằng DOM giả lập trong Node.
- Kiểm tra quyền chỉ mô phỏng phía client; cần làm lại ở backend khi triển khai.
- Các màn hình cũ (mục tiêu, đánh giá, tuyển dụng, lương…) giữ nội dung nghiệp vụ cũ; chỉ đổi khung, quyền, đường dẫn và token màu, chưa thiết kế lại từng trang.
- Email/thông báo đẩy và job 07:00 thật chưa có; job nhắc chạy bằng nút trên thanh demo.
- Dữ liệu lưu dưới key mới `peopleos-upg11-v1`; dữ liệu demo cũ (`hrm-srs13-prototype-v1`) không được chuyển sang.
