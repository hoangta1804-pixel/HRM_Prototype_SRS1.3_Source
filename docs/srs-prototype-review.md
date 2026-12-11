# HRM Workspace — phạm vi prototype theo SRS 1.3

**Trạng thái:** tài liệu thiết kế prototype; chưa là bằng chứng kiểm thử hệ thống hoặc phê duyệt baseline. **Ngày:** 03/12/2026. **Đích triển khai người dùng yêu cầu:** GitHub và Vercel.

**Cập nhật phạm vi PAY-1.0:** M25 giữ chế độ EXTERNAL; M26 có bộ tính lương nội bộ và workflow demo, chưa dùng để trả lương thật. Mã và trace nguồn SRS 1.3 trong tài liệu này được giữ nguyên. Coverage phần vá 24 FR/8 UI xem [payroll-prototype-status.json](payroll-prototype-status.json) và [README_PAYROLL_PATCH.md](../README_PAYROLL_PATCH.md); bằng chứng lịch sử/PQA nền không được tự chuyển thành kết quả kiểm thử M26.

## Căn cứ và phạm vi

- SRS_HRM_System_V1.3_InReview.docx: Chương 5 (FR), Chương 6 (UC), Chương 9 (UI), Chương 11 (bảo mật/phân quyền), Chương 12 (trạng thái và quy trình).
- HRM_Requirements_Register_V1.3_InReview.xlsx: các sheet UI_Inventory, Modules, FR_Register, Approvals và Test_Scenarios.
- Bản đồ `traceability.json` giữ nguyên UI-01→56 và mã FR/UC nguồn. Một route có thể chứa nhiều tab hoặc modal. Có 25 module và 41 route nghiệp vụ được ánh xạ; `coverage` là route review bổ sung, không phải UI mới của SRS.
- Trạng thái `planned` là kế hoạch, cần được chủ triển khai cập nhật theo code và QA thực tế. Liên kết màn hình không chứng minh tất cả 148 FR đã triển khai.
- UI Inventory nguồn tham chiếu 143 FR. Năm FR không có UI riêng được ghi tách ở `supplemental_fr_mapping`: FR-HRM-021, 035, 046, 088, 099. Không sửa mã hoặc tự thêm dòng vào UI Inventory nguồn.

## Ranh giới demo

Dữ liệu là giả lập. Persona cho phép thử luồng, không phải cơ chế xác thực sản xuất. HR trong demo gộp nhiều vai trò để review; ma trận RBAC thật vẫn phải tách HR Operations, C&B, L&D, Data Steward và các quyền chuyên môn. Candidate-preview là modal mô phỏng, không chứng minh một cổng tuyển dụng công khai.

Entra ID, kết nối Payroll ngoài của M25, LMS, thư điện tử, thông báo cơ quan quản lý, MFA, hàng đợi xử lý và audit bất biến chỉ được mô phỏng. M26 có engine tính từ input mẫu; productionReady luôn false, chưa có dịch vụ backend hoặc chi tiền. UI kiểm soát quyền không thay kiểm soát server. Không đưa mật khẩu, token, video có thông tin cá nhân, bộ tài liệu nội bộ đầy đủ hoặc dữ liệu nhân sự thật vào repository/website.

## Những ràng buộc phải thể hiện đúng

| Mã | Ràng buộc | Tham chiếu SRS |
|---|---|---|
| PC-01 — Mục tiêu và trọng số | Có 3–5 mục tiêu và tổng trọng số 100%. Sau phê duyệt, mục tiêu bị khóa; thay đổi cần Change Request và lý do. Trong 30 ngày cuối kỳ, cần thêm BU Head phê duyệt. | §5; FR-HRM-030, FR-HRM-031, FR-HRM-032 |
| PC-02 — RoleMap và BARS | Role Map có 8–12 năng lực và tổng trọng số 100%. BARS có 5 cấp; khi phát hành, mỗi cấp có ít nhất 2 chỉ báo hành vi. | §5; FR-HRM-016, FR-HRM-018 |
| PC-03 — Điểm đánh giá | Ba trục điểm được lưu và trình bày riêng; không có điểm gộp. Nhân viên không được thấy điểm Tiềm năng. Hiệu suất 5 thiếu bằng chứng phải bị chặn. | §5; FR-HRM-040, FR-HRM-044 |
| PC-04 — Ngưỡng ẩn danh | Tổng hợp 360 chỉ hiển thị khi có ít nhất 3 phản hồi; khảo sát cần ít nhất 5. Không hiển thị danh tính người phản hồi trong kết quả tổng hợp. | §5; FR-HRM-038, FR-HRM-039, FR-HRM-074, FR-HRM-075 |
| PC-05 — Check-in và công bố | Check-in hiệu suất ít nhất một lần mỗi tháng; nội dung SBI có quyền riêng tư. Chấm công không tự xác nhận trao đổi 1:1. Công bố kết quả cần xác nhận 1:1; sign-off không làm mất quyền phúc khảo. | §5; FR-HRM-033, FR-HRM-034, FR-HRM-044, FR-HRM-045 |
| PC-06 — Phúc khảo độc lập | Quản lý trực tiếp không quyết định phúc khảo của nhân viên mình. Yêu cầu phúc khảo phải gửi trong 10 ngày làm việc sau công bố. | §5; FR-HRM-047, FR-HRM-048 |
| PC-07 — IDP và đào tạo | IDP theo 70–20–10 phải có hoạt động thực hành; chỉ có khóa học thì không được gửi duyệt. Đánh giá ứng dụng sau đào tạo ở mốc 60 ngày sau hoàn thành. | §5; FR-HRM-051, FR-HRM-055 |
| PC-08 — Nguồn công | Mỗi phạm vi và kỳ có một nguồn công chuẩn: HRM_DIRECT hoặc EXTERNAL_READONLY. Công nguồn ngoài không sửa trực tiếp; trạng thái PendingSourceConfirmation chặn khóa kỳ. | §5; FR-HRM-101, FR-HRM-103, FR-HRM-106, FR-HRM-107, FR-HRM-108 |
| PC-09 — Ra ca độc lập | Công việc đang Review/Returned hoặc timesheet đã Locked không chặn ra ca. Hoàn thành việc không tự sinh điểm đánh giá hay khoản phạt. | §5; FR-HRM-103, FR-HRM-121, FR-HRM-136 |
| PC-10 — Sổ số dư phép | Giữ chỗ phép khi gửi đơn; phê duyệt chuyển phần giữ chỗ thành sử dụng. Rút đơn giải phóng giữ chỗ. Hủy nghỉ đã duyệt chỉ hoàn số dư sau quyết định hợp lệ; xử lý lặp không hoàn hai lần. | §5; FR-HRM-110, FR-HRM-111, FR-HRM-112, FR-HRM-113 |
| PC-11 — Phân tách nhiệm vụ | Người tạo không tự duyệt dù đồng thời có vai trò quản lý. Kiểm tra quyền và phiên bản khi ghi quyết định. Trả lại hoặc từ chối cần lý do. | §5; FR-HRM-112, FR-HRM-121, FR-HRM-138, FR-HRM-143, FR-HRM-144 |
| PC-12 — Minh chứng và điểm | Chỉ liên kết bản sản phẩm đã nghiệm thu, có quyền truy cập nguồn và đích. Dùng cùng Link_ID giữa công việc và mục tiêu/IDP; không tự tăng điểm hoặc hoàn thành IDP. | §5; FR-HRM-123, FR-HRM-148 |
| PC-13 — Kỳ và giờ phân bổ | Timesheet và kỳ công có trạng thái riêng. Dòng Submitted/Locked không sửa trực tiếp; điều chỉnh tạo phiên bản mới và giữ lịch sử. Giờ phân bổ không tự trở thành giờ công hoặc tiền lương. | §5; FR-HRM-131, FR-HRM-133, FR-HRM-134, FR-HRM-136 |
| PC-14 — Payroll | M25/EXTERNAL chỉ xuất snapshot công đã chốt từ đúng nguồn; ACK là đã tiếp nhận, phiếu cần Payroll ngoài phê duyệt và không sửa trực tiếp số tiền nhận về. M26/INTERNAL tính gross/BH/PIT/net từ dữ liệu demo theo PAY-1.0, cần duyệt độc lập và công bố; điều chỉnh qua revision. Một pháp nhân/nhóm/kỳ có một nguồn phát hành. Không tự phạt từ công việc hoặc chuyển tiền. | Nguồn §5: FR-HRM-137, FR-HRM-138, FR-HRM-139, FR-HRM-141, FR-HRM-142; bổ sung PAY-1.0: FR-HRM-149→172 |
| PC-15 — Sổ tay và thông báo | Đánh dấu thông báo đã đọc không phải phê duyệt. ACK sổ tay gắn đúng phiên bản; mở tài liệu không tự ACK. ACK không tạo consent hay chữ ký hợp đồng. | §5; FR-HRM-143, FR-HRM-145, FR-HRM-146 |
| PC-16 — Nghỉ việc | Ngày đề nghị, thời điểm duyệt, ngày làm việc cuối và Effective_At là trường riêng. IAM bắt đầu tại 17h00 ngày làm việc cuối, hoàn tất trong 4 giờ. Phê duyệt trước không thu hồi sớm; bàn giao còn mở không gia hạn quyền. | §5; FR-HRM-014, FR-HRM-015, FR-HRM-147 |
| PC-17 — DSR và sự cố | DSR có hạn phản hồi và hạn thực hiện riêng theo loại quyền. Sự cố thuộc diện thông báo tính hạn từ T0 phát hiện cộng 72 giờ, không từ T1 nhập hồ sơ. Gửi thật và kết luận tuân thủ nằm ngoài prototype. | §5; FR-HRM-090, FR-HRM-091, FR-HRM-095 |
| PC-18 — AI | AI chỉ từ V3.0. AIR dưới 0,8 tạo cảnh báo; đúng 0,8 không vi phạm ngưỡng này. Hai kỳ liên tiếp hoặc phát hiện nghiêm trọng có thể dẫn tới Kill Switch với hai lớp xác nhận. Không chạy AI sàng lọc thật trong prototype. | §5; FR-HRM-024, FR-HRM-096, FR-HRM-097 |
| PC-19 — Chính sách và dữ liệu mẫu | Quỹ phép, giới hạn làm thêm, phụ thuộc nhà cung cấp và SLA chưa xác nhận phải được ghi là cấu hình demo. Chỉ dùng người, số liệu và tài liệu giả; không có credentials hoặc hồ sơ nhân sự thật. | §5; FR-HRM-109, FR-HRM-114, FR-HRM-116, FR-HRM-141 |
| PC-20 — Phạm vi chứng minh | Quyền ở giao diện, localStorage, MFA giả lập và audit trình duyệt không chứng minh an ninh server, độ bền CSDL, hiệu năng hoặc UAT. Điều hướng tới UI không đồng nghĩa triển khai đủ 148 FR. | §5; FR-HRM-084, FR-HRM-085, FR-HRM-140 |

## Mapping theo phân hệ

Chi tiết từng UI, modal, vai trò và FR nằm trong `traceability.json`.

| Phân hệ | Route đề xuất | UI chính |
|---|---|---|
| M01 — HR Core & dữ liệu nền | import | UI-01, UI-02, UI-03, UI-04 |
| M02 — Hồ sơ nhân viên & vòng đời | employees, offboarding, profile | UI-05, UI-06, UI-54, UI-55 |
| M03 — Khung năng lực & Role Capability Map | competencies, rolemaps | UI-07, UI-08 |
| M04 — Tuyển dụng theo năng lực & thử việc | probation, recruitment | UI-09, UI-10, UI-11, UI-12 |
| M05 — Mục tiêu & check-in | checkins, goals | UI-13, UI-14, UI-56 |
| M06 — Đánh giá đa nguồn | feedback360, reviews | UI-15, UI-16 |
| M07 — Hiệu chuẩn, phê duyệt & công bố | calibration, results | UI-17, UI-18 |
| M08 — Phúc khảo kết quả đánh giá | appeals | UI-29, UI-30 |
| M09 — IDP & đào tạo | idp, learning | UI-19, UI-20 |
| M10 — Lộ trình nghề nghiệp & sàn cơ hội nội bộ | career | UI-21, UI-22 |
| M11 — Kế nhiệm | succession | UI-23 |
| M12 — Đãi ngộ theo năng lực | rewards | UI-24 |
| M13 — Employee Self-Service (ESS) | approvals, dashboard, profile | UI-25, UI-26, UI-50 |
| M14 — Ghi nhận & phản hồi ngang hàng | recognition | UI-27 |
| M15 — Khảo sát gắn kết | surveys | UI-28 |
| M16 — Hỗ trợ vận hành (Helpdesk) | handbook, helpdesk | UI-31, UI-52, UI-53 |
| M17 — Báo cáo & phân tích nhân sự | analytics | UI-37 |
| M18 — Bảo mật, phân quyền & nhật ký | audit, incidents, security, workflows | UI-34, UI-35, UI-36, UI-51 |
| M19 — Bảo vệ dữ liệu cá nhân & quản trị AI | ai, privacy | UI-32, UI-33, UI-38 |
| M20 — Chấm công và ca làm việc | attendance, shifts | UI-39, UI-40, UI-42 |
| M21 — Nghỉ phép và yêu cầu thời gian | leave | UI-41 |
| M22 — Công việc và sản phẩm bàn giao | tasks | UI-43, UI-44 |
| M23 — Dự án và nguồn lực | projects | UI-45, UI-46 |
| M24 — Phân bổ thời gian công việc | timesheet | UI-47 |
| M25 — Đối soát công và phiếu lương tích hợp | payroll, payslip | UI-48, UI-49 |

## Mười hai tình huống kiểm tra prototype

**Tất cả tình huống dưới đây chưa được chạy trong phạm vi công việc phân tích này.** Kiểm thử frontend không chứng minh chống truy cập chéo qua API hoặc xử lý giao dịch đồng thời trên backend.

| Mã | Hành trình | Kết quả cần thấy | Tham chiếu |
|---|---|---|---|
| PQA-01 — Mục tiêu có kiểm tra biên | Tạo 2 mục tiêu, tổng trọng số 100%, rồi gửi. Bổ sung mục tiêu thứ 3 nhưng giữ tổng 95%, rồi gửi. Sửa tổng thành 100%, gửi; chuyển sang manager để phê duyệt. Thử sửa trực tiếp sau duyệt. | Hai lần đầu bị chặn và có lý do cụ thể. Lần thứ ba vào inbox đúng người; duyệt chuyển sang Approved & Locked. Sửa sau duyệt phải qua Change Request. | §5; FR-HRM-030, FR-HRM-031, FR-HRM-032 |
| PQA-02 — Nghỉ phép: giữ chỗ, duyệt và hủy | Ghi nhận số dư khả dụng mẫu; gửi đơn 2 ngày làm việc. Đọc thông báo trong inbox nhưng chưa quyết định. Manager phê duyệt. Employee yêu cầu hủy; kiểm tra trước và sau khi manager duyệt hủy. | Khi gửi, khả dụng giảm 2 và giữ chỗ tăng 2. Đã đọc không đổi trạng thái yêu cầu. Duyệt chuyển giữ chỗ thành sử dụng. Chỉ hoàn sau duyệt hủy; xử lý lặp không hoàn lần hai. | §5; FR-HRM-110, FR-HRM-111, FR-HRM-112, FR-HRM-113, FR-HRM-143 |
| PQA-03 — Không tự duyệt; trả lại cần lý do | Tạo yêu cầu do chính manager khởi tạo. Dùng người đó để thử phê duyệt. Mở sản phẩm của người khác đang Review; trả lại lần đầu thiếu lý do, lần sau có lý do. | Không cho tự duyệt dù có vai trò quản lý. Thiếu lý do giữ Review; có lý do chuyển Returned và lưu lịch sử. | §5; FR-HRM-112, FR-HRM-121, FR-HRM-143 |
| PQA-04 — Ra ca độc lập công việc và timesheet | Vào ca hợp lệ. Giữ một công việc ở Review và kỳ timesheet ở Locked. Ra ca; mở lại trang và thử ra ca lần nữa. | Checkout đầu tiên được ghi; task và timesheet không đổi. Lần lặp không tạo checkout thứ hai hoặc tự tạo giờ vào. | §5; FR-HRM-103, FR-HRM-121, FR-HRM-136 |
| PQA-05 — Nguồn công ngoài và điều kiện khóa kỳ | Chọn phạm vi demo EXTERNAL_READONLY. Thử ghi công nội bộ; duyệt yêu cầu sửa công chưa được nguồn ngoài xác nhận. Thử khóa kỳ. Mô phỏng nguồn xác nhận phiên bản mới rồi thử khóa lại. | Không tạo nguồn công chính thức thứ hai. PendingSourceConfirmation giữ giá trị nguồn và chặn khóa. Chỉ khóa sau khi có snapshot nguồn được xác nhận; giữ phiên bản trước. | §5; FR-HRM-103, FR-HRM-106, FR-HRM-108 |
| PQA-06 — Nghiệm thu và liên kết minh chứng | Nộp sản phẩm công việc đang thực hiện. Manager chấp nhận đúng phiên bản sản phẩm. Employee liên kết bằng chứng vào mục tiêu và IDP. Mở lại task hoặc ghi thêm giờ phân bổ. | Chỉ bản Done có quyền mới được chọn. Dùng cùng Link_ID và không nhân bản nguồn. Điểm đánh giá không tự đổi; liên kết cũ giữ phiên bản nghiệm thu. | §5; FR-HRM-120, FR-HRM-121, FR-HRM-123, FR-HRM-148 |
| PQA-07 — Tiềm năng và công bố kết quả | Manager xem ba trục trên hồ sơ mẫu. Chuyển employee; thử mở kế nhiệm và xem chart/tooltip. Manager thử công bố khi chưa có xác nhận 1:1, sau đó xác nhận 1:1 và công bố lại. | Employee không thấy Tiềm năng trong các thành phần giao diện. Route kế nhiệm bị từ chối hoặc ẩn với employee. Chưa có 1:1 thì bị chặn; sau công bố, employee chỉ thấy dữ liệu được phép. | §5; FR-HRM-040, FR-HRM-044, FR-HRM-062 |
| PQA-08 — Ngưỡng ẩn danh | Xem tổng hợp 360 mẫu có 2 phản hồi, sau đó 3 phản hồi. Xem kết quả khảo sát mẫu có 4 phản hồi, sau đó 5 phản hồi. | 360 dưới 3 bị ẩn; đủ 3 chỉ hiện tổng hợp không danh tính. Khảo sát dưới 5 gộp hoặc ẩn; đủ 5 vẫn không hiện danh tính. | §5; FR-HRM-038, FR-HRM-039, FR-HRM-074, FR-HRM-075 |
| PQA-09 — Sổ tay đúng phiên bản | Mở sổ tay v1 rồi thoát mà không xác nhận. Xác nhận v1 hai lần. HR đưa v2 vào hiệu lực; chuyển employee để xem. | Mở trang không tự xác nhận. Chỉ có một ACK cho v1. v2 chưa được xác nhận; ACK v1 còn trong lịch sử; consent không tự đổi. | §5; FR-HRM-145, FR-HRM-146 |
| PQA-10 — Nghỉ việc tương lai và bàn giao còn mở | Tạo yêu cầu có ngày làm việc cuối 31/12/2026, Effective_At 01/01/2027. HR ghi quyết định vào ngày mô phỏng hiện tại. Giữ một mục bàn giao mở; chuyển đồng hồ mô phỏng tới 17h00 ngày làm việc cuối. | Duyệt trước không Archived hoặc thu hồi quyền sớm. IAM có mốc 17h00 và hạn 21h00; Effective_At vẫn riêng biệt. Bàn giao mở không gia hạn quyền. Không gọi Entra ID thật. | §5; FR-HRM-014, FR-HRM-015, FR-HRM-147 |
| PQA-11 — Lô Payroll, ACK và phiếu lương | Chuẩn bị lô từ kỳ công chưa khóa, rồi từ kỳ đã khóa. Thử tự duyệt; dùng người kiểm soát độc lập để gửi. Mô phỏng ACK và phiếu chưa được nguồn Payroll phê duyệt. Mô phỏng phiếu được duyệt/công bố; employee xem phiếu của mình và gửi thắc mắc. | Kỳ chưa khóa và thao tác tự duyệt đều bị chặn. ACK chỉ hiển thị đã tiếp nhận. Phiếu chưa được nguồn duyệt không công bố. Thắc mắc không sửa số tiền; công việc trễ không tạo phạt. | §5; FR-HRM-137, FR-HRM-138, FR-HRM-139, FR-HRM-140, FR-HRM-141, FR-HRM-142 |
| PQA-12 — Privacy, T0 sự cố và AI V3 | Tạo DSR chỉnh sửa và DSR xóa để so sánh hạn. Nhập sự cố có T1 sau T0 mẫu và xem hạn thông báo. Mở AI ở V2; chuyển bối cảnh demo V3 và so AIR 0,8 với 0,79. | Lưu mốc tiếp nhận, hạn phản hồi và thực hiện riêng. Hạn thông báo tính T0 + 72 giờ, không T1. V2 không chạy AI; 0,8 không vi phạm ngưỡng, 0,79 có cảnh báo. Không gửi thông báo thật. | §5; FR-HRM-091, FR-HRM-095, FR-HRM-096, FR-HRM-097 |

## Điều kiện bàn giao prototype

1. Mọi liên kết điều hướng đã xuất hiện phải dẫn tới trang, tab hoặc modal có nội dung; không dùng nút thành công giả cho tích hợp chưa thực hiện.
2. Có nhãn dữ liệu mô phỏng và cách khôi phục dữ liệu mẫu. Không hiển thị token, mật khẩu hoặc dữ liệu thật.
3. Kiểm tra ít nhất hành trình nhân viên gửi yêu cầu → người độc lập xử lý → trạng thái/số dư cập nhật; nhiệm vụ → nghiệm thu → bằng chứng; nghỉ việc → lịch IAM riêng.
4. Với phần chỉ thể hiện bố cục hoặc chưa thực hiện hành vi, ghi đúng mức độ coverage. Không tự ghi UAT Passed, tuân thủ pháp luật, đạt ISO hoặc hoàn tất tích hợp.
5. Các thông số ví dụ về phép, ca, SLA, ngân sách và người duyệt phải được gắn là cấu hình demo; chủ nghiệp vụ xác nhận trước thiết kế/triển khai thật.
