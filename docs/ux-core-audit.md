# UX audit — phần lõi HRM

Ngày: 03/12/2026. Mã nền: `c03aa46`. Phạm vi sở hữu: `dist/core.js` và kiểm thử liên quan. Đây là audit trước chỉnh sửa; vị trí dưới đây tính trên mã nền. Không đánh giá độ đúng pháp luật hoặc thay đổi engine payroll.

## Phát hiện trước chỉnh sửa

| Mã | Mức độ | Vị trí nền | Vai trò | Bằng chứng / tác động | Hướng xử lý |
|---|---|---|---|---|---|
| UX-C01 | High | core.js:25–35, dashboard | Tất cả | `tasks=s.tasks`, `goals=s.goals` và pending của toàn bộ yêu cầu được dùng cho nhiều vai trò; quản lý/DPO/bảo mật nhìn số công việc cá nhân của E001 như của mình. | Tổng quan riêng 6 vai trò; đếm theo owner/reviewer/phạm vi; ưu tiên bước tiếp theo. |
| UX-C02 | Medium | core.js:29–34, dashboard | Tất cả | Clock 09:30, thông báo và biểu đồ 6 hoạt động/6 tuần cố định; không thay khi dữ liệu đổi. | Bỏ chỉ tiêu trang trí; dùng ca, công, task, yêu cầu, handbook, DSR, incident, payroll trong state; ghi ngày dữ liệu mẫu. |
| UX-C03 | High | core.js:39, approvals | Người duyệt | Lọc role nhưng bỏ approverId/task.reviewerId; số chờ không trùng số thật sự có thể xử lý. Không có tìm kiếm/type filter. | Dùng helper quyền chung cho list/count; phân biệt chờ quyết định của tôi với yêu cầu của tôi; tìm tên/mã và loại/trạng thái. |
| UX-C04 | High | core.js:50, core-approval | Người ngoài phạm vi | Mở detail bằng id không kiểm request có thuộc phạm vi xem. | Kiểm visibleRequests trước mở modal; quyền quyết định giữ helper và handler nghiệp vụ hiện hữu. |
| UX-C05 | Medium | core.js:37, employees | Quản lý/Điều hành | CTA Dữ liệu & đồng bộ dẫn import chỉ HR được mở. Bộ đếm nhân sự thay theo từ tìm kiếm nhưng mang tên phạm vi. Manager scope cứng Sản phẩm. | Chỉ hiện CTA được phép; tách phạm vi với số kết quả; scope theo đơn vị hiện tại, empty có xóa bộ lọc. |
| UX-C06 | High | core.js:38,48,64, profile | Ngoài E001 | Hồ sơ ghép điện thoại/ngày gia nhập của E001 sang persona khác; nút chỉnh chỉ bị chặn lúc gửi. Timeline mẫu dùng chung cho mọi người. | Chỉ hiện dữ liệu có trong hồ sơ của persona; không suy điện thoại/ngày gia nhập; giữ yêu cầu cập nhật E001 và chỉ ra bước hỗ trợ cho vai trò khác. |
| UX-C07 | Medium | core.js:40,52, handbook | Điều hành | Nút soạn hiện cho executive nhưng handler chỉ HR. Draft chờ duyệt chỉ là note, không có đường xử lý. | Chỉ HR soạn; người có quyền xem draft nhận đường tới hộp phê duyệt; trạng thái và hành động đọc rõ. |
| UX-C08 | Low | core.js:41, helpdesk | Nhân viên/HR | Trộn yêu cầu đã giải quyết vào nhóm “đang theo dõi”; không tìm kiếm/lọc; empty không có next step rõ. | Bộ lọc trạng thái/tìm kiếm; đếm phạm vi; CTA mở/trao đổi, empty có tạo mới/xóa lọc. |
| UX-C09 | Medium | core.js:42,55, offboarding | Ngoài employee | Nút khởi tạo hiện dù handler chỉ employee; tên E001 và ngày gửi ghi cứng. Không có tóm tắt bước tiếp theo theo vai trò. | Khởi tạo chỉ employee; tên/ngày từ dữ liệu đã có; bước gửi/xác nhận/bàn giao/thu hồi và next action theo quyền. |
| UX-C10 | Medium | core.js:43, coverage | Tất cả | Số 25 phân hệ/56 UI/12 luồng ghi cứng dù M26 đã thêm; mọi route có nút mở dù vai trò không được xem. | Tính số từ metadata hiện có; giữ phân biệt trace nguồn và bản vá M26; chỉ route được phép có nút mở. |
| UX-C11 | Medium | core.js:25–39 | HR/Điều hành | Pending payroll M26 không trong requests, dashboard/hộp duyệt không đưa người dùng tới kỳ cần xử lý. | Card riêng theo trạng thái M26, dẫn đúng kỳ/module; không nhập payroll vào cơ chế phê duyệt chung. |

## Nguyên tắc triển khai

- Giữ nguyên fixtures, mã yêu cầu, routes và handler nghiệp vụ; không tạo dữ liệu nhân sự/kinh doanh để làm đầy dashboard.
- Quyền hiển thị dùng `C.visibleRequests()` và `C.actionableRequests()` khi có; fallback kiểm các quyền hiện hữu. Chặn mở detail ngoài phạm vi không thay cơ chế quyết định.
- Không sửa engine, thuế, luật, API hay dữ liệu lương. Số liệu quản trị chỉ là dữ liệu demo hiện có, không suy ra chỉ số toàn doanh nghiệp.
- Dashboard là nơi chọn việc tiếp theo; các màn hình nghiệp vụ hiện hữu vẫn xử lý và lưu kết quả.

## Kết quả triển khai và kiểm chứng

Đã thực hiện trong `dist/core.js`. Các fixtures kinh doanh và engine giữ nguyên; `coreUI` thêm trường bộ lọc, hồ sơ nghỉ việc mới ghi `createdAt` từ ngày mẫu đã có. Các guard nghiệp vụ phê duyệt không bị thay đổi.

| Nhóm | Kết quả |
|---|---|
| UX-C01/C02 | Sáu dashboard có tiêu đề, số liệu và việc tiếp theo riêng. Nhân viên chỉ đếm task/goal của mình; quản lý dùng reviewer và đơn vị; HR dùng hồ sơ/ticket/kỳ lương; Điều hành dùng quyết định độc lập; DPO dùng DSR/sự cố; Bảo mật dùng sự cố/quyền/IAM. Không còn biểu đồ hoặc đồng hồ trang trí ghi cứng. |
| UX-C03/C04 | Tìm không dấu, loại yêu cầu và trạng thái kết hợp được. Số chờ quyết định khớp helper quyền dùng trong list/modal. Mở request bằng id ngoài phạm vi bị chặn trước khi lộ chi tiết. Yêu cầu tự tạo vẫn được theo dõi nhưng không hiện form quyết định. |
| UX-C05/C06 | Bộ đếm nhân sự toàn phạm vi tách kết quả tìm kiếm. CTA import theo quyền; modal hồ sơ dùng cùng phạm vi danh sách. Hồ sơ persona khác không còn mượn điện thoại/ngày gia nhập của E001 hoặc timeline thăng chức/thử việc không có nguồn. |
| UX-C07/C08 | Soạn sổ tay chỉ HR và khi còn tài liệu nguồn; thiếu nguồn có đường hỗ trợ thay form gây lỗi. Ticket có tìm kiếm/trạng thái/lịch sử và trạng thái trống có hành động phục hồi. |
| UX-C09 | Chỉ employee được khởi tạo; hồ sơ chi tiết chỉ owner/HR/security/người nhận được giao. Tên lấy từ hồ sơ, ngày gửi lấy `createdAt`; thiếu ngày không tự suy. Next step theo vai trò, checklist và lịch IAM vẫn độc lập; không cho đổi lịch đã thực thi. |
| UX-C10 | Số phân hệ/route lấy từ metadata, UI nguồn từ trace đã nạp. Nêu M26 bổ sung/M25 giữ lại. Card ngoài quyền không có CTA mở. |
| UX-C11 | Card kỳ lương riêng trên dashboard/inbox HR và Điều hành; chọn đúng run trước điều hướng. Không tạo request chung, không thay trạng thái kỳ hoặc cơ chế duyệt. |

Kiểm chứng mã và hành vi: 13 kiểm thử `tests/ux-core.test.cjs` đạt, bao phủ scope/actor, tính động số liệu, không đột biến fixtures, filter/empty recovery, profile không lẫn chủ thể, giữ workflow lương, visibility bàn giao và coverage. Tại mốc tích hợp ngày 03/12/2026, toàn bộ `npm test` đạt **171/171**; `npm run check` đạt **629** kiểm tra. Log nằm trong scratch `payroll_patch/analysis/ux_core_tests.tap` và `ux_all_tests.txt`.

Các con số trên là kiểm thử Node/DOM shim và cấu trúc, không phải kiểm trực quan trình duyệt, đánh giá WCAG đầy đủ hoặc UAT. Browser QA do root thực hiện; không deploy/commit trong phần việc này.

## Tác động tới hướng dẫn khách hàng

- Dashboard: bắt đầu từ **Việc cần làm tiếp**. Tên người/đếm việc/phạm vi thay theo vai trò, không xem dashboard các vai trò như cùng một dữ liệu cá nhân.
- Nhân viên: ưu tiên việc cần bổ sung/quá hạn, kế hoạch mục tiêu nháp và tài liệu cần xác nhận. Quản lý: mở yêu cầu đủ quyền và công việc được giao nghiệm thu. HR: xử lý hồ sơ/ticket/lương/bàn giao. Điều hành: duyệt độc lập. DPO: mở DSR/sự cố. Bảo mật: sự cố, quyền và lịch thu hồi.
- Hộp yêu cầu: chọn **Loại yêu cầu**, **Trạng thái**, nhập mã/nội dung/người gửi rồi **Áp dụng bộ lọc**. Có thể tìm không dấu. **Chờ bạn quyết định** khác **Của tôi đang chờ**; mở **Xem để quyết định** hoặc **Xem trạng thái** đúng hàng.
- Kỳ lương M26 xuất hiện ở card riêng; **Mở kỳ lương** dẫn tới đúng kỳ đã chọn. Số kỳ không cộng vào số request chung. Quy trình lập/tính/trình/duyệt/công bố và số tiền giữ nguyên.
- Hồ sơ nhân sự: bộ đếm phạm vi không đổi theo từ tìm kiếm; dùng **Xóa bộ lọc** khi không có kết quả. Hồ sơ cá nhân thiếu dữ liệu hiển thị **Chưa có dữ liệu**, không thay bằng dữ liệu của người khác.
- Sổ tay: nhãn **Cần xác nhận đọc** dẫn tới đúng phiên bản; HR soạn, Điều hành xem bản chờ duyệt qua yêu cầu. Thiếu tài liệu nguồn cần bổ sung nguồn trước khi tạo phiên bản.
- Hỗ trợ: mặc định **Chưa giải quyết**; chọn **Đã giải quyết** hoặc **Tất cả trạng thái** để xem lịch sử. HR có **Xem và phản hồi**, chủ thể có **Xem trao đổi**.
- Nghỉ việc: bước tiếp theo tùy owner/HR/người nhận/security; bàn giao chưa xong không dời lịch IAM. Nút không đúng vai trò không còn xuất hiện.
- Coverage: giữ ánh xạ nguồn; hiển thị màn hình ngoài quyền để biết phạm vi nhưng không có nút mở. Prototype vẫn không đồng nghĩa triển khai backend hay nghiệm thu.

## Bổ sung sau browser QA ngày 03/12/2026

| Mã | Mức độ / vị trí | Vai trò và bằng chứng | Sửa đã thực hiện |
|---|---|---|---|
| UX-C12 | High; `core-approval`, liên kết `ops-leave` qua `relatedId` | Quản lý mở đơn một ngày chỉ thấy `r.details` chứa số ngày/chính sách; ghi chú người gửi nằm ở `leave.reason` nên chưa đọc được trước quyết định. Root xác nhận qua trình duyệt. | Modal hiển thị loại/khoảng nghỉ/số ngày, **Ghi chú khi gửi đơn nghỉ** từ đúng đơn và người gửi. **Lý do đề nghị hủy** dùng trường riêng; thiếu thì nói rõ, không lấy lý do nghỉ để suy. Ý kiến quyết định có nhãn riêng. Nội dung được escape; không thay trạng thái hay cơ chế phê duyệt. |
| UX-C13 | Low; `approvals`, dòng tóm tắt bộ lọc | Nhãn “Số kỳ lương M26” đưa mã phân hệ vào thao tác của người dùng. | Đổi thành “Số kỳ lương nội bộ được theo dõi riêng”; mã truy vết trong tài liệu kỹ thuật giữ nguyên. |

Kiểm chứng bổ sung: **15/15** kiểm thử core đạt. UX-C14 kiểm ghi chú nguồn có ký tự HTML, giữ nguyên dữ liệu khi mở và phân biệt với ý kiến quyết định; UX-C15 kiểm lý do hủy riêng, thiếu dữ liệu, ưu tiên căn cứ của đề nghị cụ thể và không hiện đơn nguồn khác chủ thể. Log: `hrm_ux/analysis/tests-core-phase2.tap`. Root thực hiện kiểm tra tích hợp và browser sau khi các tác giả đóng cửa sổ chỉnh sửa chung.
