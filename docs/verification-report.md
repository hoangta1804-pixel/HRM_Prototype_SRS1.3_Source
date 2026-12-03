# Kết quả kiểm tra prototype HRM 0.1.0

Ngày: 03/12/2026 (Việt Nam). Nguồn: code tại commit của gói bàn giao, SRS 1.3.

## Kiểm tra tự động

`npm run check` kiểm tra cú pháp, tài nguyên, định danh, route và tính đồng bộ truy vết. `npm test` chạy 12 bài kiểm tra tích hợp trong `tests/workflows.test.cjs`; kết quả 12 đạt, 0 lỗi, 0 bỏ qua. Test nạp module thực và đi qua event dispatcher của app với DOM giả lập. Mọi tổ hợp 42 route × 6 persona đã render trong bộ test.

## Quan sát trực tiếp trong trình duyệt

| Mã | Thao tác | Kết quả quan sát | Giới hạn |
|---|---|---|---|
| BQA-01 | Mở Dashboard desktop | Sidebar, chọn vai trò, thẻ chỉ số, công việc, lịch và thông báo hiển thị; chữ/số không tràn sau chỉnh CSS | Một viewport desktop; không đo hiệu năng |
| BQA-02 | Nhân viên tạo phép ngày 14/12/2026; Quản lý duyệt; trở lại Nhân viên | Trước gửi: đã dùng 4, giữ chỗ 2, khả dụng 6; sau gửi: 4/3/5; sau duyệt: 5/2/5. Yêu cầu hiển thị Đã duyệt | Lịch và số dư mẫu; không gọi API |
| BQA-03 | Mở bảng Kanban và chọn minh chứng cho mục tiêu | Chỉ sản phẩm được nghiệm thu v1 xuất hiện; sau liên kết có nhãn Đã liên kết, tiến độ vẫn 0% | Không chạy lại toàn bộ quy trình nghiệm thu trên browser; logic nghiệm thu được test tự động |
| BQA-04 | Dashboard trong iframe rộng 390 px | Sidebar thu gọn, thẻ xếp 2 cột, nút và chữ không tràn ngang | Khung CSS trong browser desktop, không mô phỏng iOS/Android |
| BQA-05 | Mở menu trong khung 390 px, chuyển đến Nghỉ phép | Menu mở/đóng được, route chuyển đúng; bảng cuộn trong vùng nội dung | Chưa kiểm tra toàn bộ 42 route trên từng thiết bị |
| BQA-06 | Khôi phục dữ liệu mẫu qua hộp xác nhận | Trở lại Dashboard; số dư 4/2/6 và 3 yêu cầu ban đầu | Toàn bộ localStorage của demo được đặt lại theo thiết kế |

Nhật ký trình duyệt quan sát trong các luồng trên không ghi nhận lỗi JavaScript từ origin ứng dụng; có thông báo lỗi metadata từ extension của môi trường kiểm tra, không phải code HRM.

## Phạm vi chưa chứng minh

Không tuyên bố hoàn tất 148 FR; không xác nhận bảo mật backend, SSO/MFA thật, pháp lý, kết nối Payroll/LMS, tải đồng thời, nhập hồ sơ thật hoặc UAT. 12 kịch bản PQA gốc giữ trạng thái kế hoạch; kết quả BQA và test tự động được ghi riêng, không đổi toàn bộ thành Đạt. Chưa có URL GitHub/Vercel được xác nhận tại thời điểm lập báo cáo.
