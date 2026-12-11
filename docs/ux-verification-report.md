# UX 2.0 — báo cáo kiểm chứng tích hợp

Ngày 03/12/2026. Source nền `c03aa46`, giữ nguyên module tính toán M26 PAY-1.0.

## Kết quả

- 203/203 test source PASS, 0 fail, 0 skip: 122 engine + 24 payroll workflow + 12 regression nền + 15 core UX + 12 talent/governance UX + 9 OPS/payroll UX + 9 shell UX.
- 632 checks cấu trúc PASS. Các tổng UI/module mà script in ra là trace nền, không phải tổng phạm vi runtime sau M26.
- 180 lượt responsive: 45 route × 4 chiều rộng (320, 390, 768, 1280 px), vai trò được phép đại diện cho từng route; 0 render error, 0 tràn ngang document. Bảng rộng được cuộn trong region riêng.
- 13/13 hành trình trọng điểm thực hiện bằng điều khiển UI trên Chrome. Không dùng sửa localStorage hoặc gọi handler từ console để thay thế bước nghiệp vụ.
- Engine lương nguyên văn; SHA-256 `f640add84dbd42db058bc02506282629610095903e6274f76ca9bf70c38854e6`.
- Không bỏ view/action/form cũ. Sáu thay đổi mặc định là bộ lọc UI rỗng/trạng thái lọc, không phải dữ liệu nghiệp vụ mới.

## Hai điểm được phát hiện và sửa trong browser QA

| Mã | Quan sát trước sửa | Sửa và kiểm lại |
|---|---|---|
| UX-B01 | Modal quyết định nghỉ phép thiếu ghi chú gốc, người duyệt khó đọc căn cứ. | Hiển thị loại nghỉ, khoảng nghỉ, số ngày, ghi chú gốc; lý do quyết định là trường riêng. Browser thấy RQ-LV001 có Việc cá nhân và 10–11/12/2026. Nhánh hủy được kiểm tự động. |
| UX-B02 | Nút Quay lại công việc từ form nộp có thể thay modal trước khi xử lý nội dung chưa lưu. | Gọi C.requestTransition. Browser xác minh Tiếp tục nhập giữ văn bản; Bỏ thay đổi mới quay về task TK001. Đây là biến thể phát hiện thêm của UX-S06. |

Audit có 48 hồ sơ theo dõi, trong đó UX-B02 liên quan UX-S06, tương ứng 47 vấn đề độc lập. Mức độ được dùng để ưu tiên trải nghiệm của prototype, không phải chứng nhận pháp lý hoặc bảo mật.

## Bằng chứng và giới hạn

Các file bằng chứng nằm trong `validation/` của ZIP: `final-tests.tap`, `final-structure-check.log`, `responsive-matrix.json`, `manual-flows.json`, `ux_final_evidence.json`, `source-preservation.json`. Bảng Excel phân biệt việc đã sửa, việc kiểm tự động, việc quan sát bằng browser và các gate chưa đạt trước sản xuất.

Thay đổi đang ở phạm vi prototype. Chưa kiểm thiết bị vật lý, Safari, screen reader, tải đồng thời, phân quyền backend, tích hợp thật hoặc UAT. Trạng thái runtime dùng localStorage của một trình duyệt; nhiều tab không có cơ chế gộp thay đổi đồng thời. Chạy một tab trong buổi trình diễn. Dữ liệu nguồn/fixture trong source vẫn nguyên vẹn và có thể khôi phục bằng thao tác xác nhận của ứng dụng.

Công bố phiếu không phải chuyển tiền. Các hợp đồng OpenAPI, schema SQL và FR Design only tiếp tục là đầu vào cho dev, không được báo là dịch vụ đã chạy.
