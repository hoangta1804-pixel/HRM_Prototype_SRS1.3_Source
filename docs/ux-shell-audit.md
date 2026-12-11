# UX audit — Điều hướng và tương tác dùng chung

Ngày 03/12/2026. Điểm đối chiếu: commit `c03aa46`. Audit dựa trên mã nền `dist/app.js`, `dist/index.html`, `dist/styles.css` và ảnh giao diện trước sửa. Mức độ là ảnh hưởng trải nghiệm trong prototype; không phải kết luận pháp lý hay chứng nhận bảo mật.

| Mã | Mức độ | Vị trí nền | Bằng chứng / vấn đề | Nội dung đã sửa | Kiểm chứng |
|---|---|---|---|---|---|
| UX-S01 | High | app.js, navGroups/navItem/subnavs | 3 nhóm dài trộn công việc với quản trị; nhiều route chỉ có trong subnav; menu hiện cả nút khóa. | 2 điểm vào Tổng quan/Hộp yêu cầu và 7 nhóm nghiệp vụ thu gọn; mọi route đã có được tìm thấy trong menu theo vai trò hoặc Phạm vi prototype. Giữ toàn bộ 45 route. | UX-S01, UX-S07; browser nav theo 6 vai trò. |
| UX-S02 | High | app.js, navItem | Badge approvals dùng mọi request pending, không xét requester/approver/reviewer hoặc trạng thái nguồn. | visibleRequests/actionableRequests dùng guard hiện hữu; badge chỉ tính yêu cầu actor thực sự có thể xử lý. M26 giữ hàng việc riêng. | UX-S06 và UX-C03. |
| UX-S03 | Medium | app.js, searchResults | Kết quả task dùng app-go tasks, mất bản ghi đã chọn; không chuẩn hóa đ. | Tìm có dấu/không dấu, phân biệt màn hình và task; mở chi tiết đúng id; lọc task owner/reviewer hoặc HR theo phạm vi demo. | UX-S04, UX-S05; browser mở task từ kết quả. |
| UX-S04 | Medium | index.html, skip-link; app.js, currentRoute/hashchange | href=#main làm router coi main là một route không tồn tại. | Nút Bỏ qua điều hướng focus main, không đổi hash; giữ focus trap hộp thoại và menu mobile. | Browser bàn phím; UX-S03 kiểm route lỗi độc lập. |
| UX-S05 | Medium | app.js, submit/openModal; styles.css, field | Biểu mẫu chỉ gọi reportValidity; thiếu nhãn bắt buộc/không bắt buộc, lỗi từng trường và thông điệp tổng. | ux.js tăng cường native validity, nhãn bắt buộc, aria-describedby/invalid, lỗi tiếng Việt và focus trường đầu; không đổi validation nghiệp vụ. | Browser form trống/sửa lỗi. |
| UX-S06 | High | app.js, app-dismiss-backdrop/app-close/Escape | Đóng backdrop/Escape bỏ nội dung form đang nhập ngay. | Cảnh báo ngay trong modal khi có thay đổi chưa lưu; Tiếp tục nhập/Bỏ thay đổi. Lưu thành công dùng closeModal như trước. | Browser đóng form đã sửa; Ctrl/Cmd+K không bỏ form đang nhập. |
| UX-S07 | Low | app.js, workspace-switch | Không gian demo có chevron giống dropdown nhưng không có action. | Đổi thành nhãn workspace tĩnh, bỏ dấu hiệu tương tác giả; giữ chuyển persona thật. | Kiểm mã và ảnh sau sửa. |
| UX-S08 | Medium | app.js, render | Route không tồn tại render fallback dashboard dù URL không hợp lệ. | Empty/error riêng với Thử mở lại/Về tổng quan; không tự yêu cầu reset làm mất dữ liệu. | UX-S03. |
| UX-S09 | Medium | styles.css, table-wrap/sidebar/media | Bảng cuộn thiếu nhãn/focus, menu mobile không có nút đóng trong drawer; 760–900px vẫn giữ sidebar hẹp. | Bảng cuộn có region/nhãn/tabindex; drawer từ 900px có đóng và focus trap; bảng giữ cấu trúc dữ liệu khi cuộn ngang. | Browser khung 320/390/768/1280px, kiểm overflow. |
| UX-S10 | Medium | styles.css, btn/icon-button/role-picker | Nút icon 36px và nhiều control nhỏ, chữ chính có nơi 12–13px; card cột ngắn bị giãn theo cột dài. | Control thao tác chuẩn 44px, body 16px, nhãn chính 14px; spacing và badge dùng chung; cột card theo chiều cao nội dung. | Ảnh desktop/mobile, DOM kích thước. |
| UX-S11 | Medium | app.js, app-notifications | Thông báo cố định và tổng request toàn hệ thống không đổi theo actor. | Việc cần chú ý lấy hàng việc hiện tại, yêu cầu của tôi và tài liệu chưa xác nhận, không tạo thông báo nghiệp vụ giả. | UX-S06; browser role switch. |
| UX-S12 | Medium | app.js, change app-role | Chuyển role trong màn hình giới hạn giữ người dùng tại trang khóa. | Nếu role mới không được mở route hiện tại, về Tổng quan; giữ state nghiệp vụ và ngày demo. | UX-S02. |

## Hệ thống thiết kế

`dist/ux.css` là lớp giao diện dùng chung, nạp sau style module; `dist/ux.js` tăng cường biểu mẫu và bảng bằng progressive enhancement. Bộ token giữ màu tím nhận diện, nền trung tính, badge có nhãn chữ. C.workflow và C.emptyState giữ cùng cách diễn đạt bước và trạng thái rỗng ở mọi module. Không thêm dependency hoặc đổi kiến trúc backend.

## Ranh giới kiểm thử

Kiểm thử Node dùng DOM shim xác minh render và dispatcher, không chứng minh layout hay trình đọc màn hình. Browser QA dùng prototype thật và iframe có chiều rộng CSS xác định; không thay cho thiết bị iOS/Android thực, Safari, UAT khách hàng hoặc kiểm thử truy cập backend. Các vấn đề phát hiện trong browser được ghi trong báo cáo tích hợp.
