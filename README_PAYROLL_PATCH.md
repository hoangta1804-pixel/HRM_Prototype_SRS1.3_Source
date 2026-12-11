# HRM Payroll PAY-1.0 — bản vá M26 để review và bàn giao dev

**Trạng thái:** In Review / Candidate. **Ngày:** 03/12/2026. **Base commit:** `ef7bdeb6b7d664e4e7c81d92af8b4e0e609f544b` (`ef7bdeb`). Bản này bổ sung bộ tính lương nội bộ có thể chạy và workflow demo vào prototype nền SRS 1.3. Chưa xác lập baseline mới hoặc phê duyệt sử dụng để trả lương thật.

M25 tiếp tục **EXTERNAL**: nhận/gửi dữ liệu và phiếu lương từ Payroll ngoài. M26 là **INTERNAL**: tính trên dữ liệu mẫu, trình người độc lập duyệt và công bố phiếu trong trình duyệt. Hai chế độ có guard xung đột phạm vi trong demo. Khóa giao dịch dùng chung giữa hai hệ thống phải được triển khai ở backend.

**Cập nhật UX 2.0:** source hiện hành đã thêm redesign và kiểm chứng tích hợp: **203/203 tests**, **632 checks**, **180 lượt responsive** và **13 luồng browser trọng điểm**. Chuỗi M26 tạo kỳ → tính → duyệt độc lập → công bố → mở/tải phiếu → gửi thắc mắc đã được quan sát trên Chrome. Các số 158/623 dưới đây lưu kết quả PAY-1.0 trước redesign; trạng thái mới nằm ở [ux-verification-report.md](docs/ux-verification-report.md). Chưa kiểm thiết bị thật hoặc UAT; chưa deploy bản UX 2.0.

## 1. Chạy bản đã ghép

Yêu cầu Node.js từ 22, npm. Bản bàn giao đã kiểm bằng Node 24.22.3. Không có package dependency cần cài hoặc bước build frontend.

```sh
npm test
npm run check
npm start
```

Mở <http://127.0.0.1:5173/#/payroll-internal>. `Ctrl+C` dừng server. Các route liên quan:

| Route | Mục đích |
|---|---|
| `/#/salary-profiles` | Xem/sửa hồ sơ lương mẫu cho kỳ mới |
| `/#/payroll-policy` | Xem bộ tham số và tạo phiên bản giả định |
| `/#/payroll-internal` | Tạo kỳ, tính, giải thích, trình, duyệt, công bố, điều chỉnh và xuất CSV |
| `/#/payslip` | Phiếu cá nhân; mở rộng route đang dùng cho M25 |

Kết quả kiểm tra PAY-1.0 trước UX 2.0: **158/158 test PASS** (122 engine, 24 workflow Payroll, 12 regression nền); `npm run check` **623 checks PASS**. Bộ check cấu trúc giữ nguyên số của trace nguồn SRS 1.3 là 56 UI/25 module/42 route view; đó không phải số coverage của phần vá. Trạng thái M26 được báo riêng trong [payroll-prototype-status.json](docs/payroll-prototype-status.json).

Các kết quả trên chưa bao gồm kiểm trình duyệt/điện thoại thật cho M26, UAT, API thật, kiểm phân quyền server, tải 5.000 người hoặc khôi phục DB. Không đánh dấu 72 AC mới đều đạt chỉ dựa vào số test.

## 2. Nếu áp dụng file patch vào repository nền

Dùng checkout sạch tại base `ef7bdeb`; tạo nhánh hoặc worktree riêng. Thay đường dẫn minh họa dưới bằng vị trí file `.patch` được bàn giao:

```sh
git worktree add -b feature/payroll-pay-1.0 ../hrm-payroll-pay-1.0 ef7bdeb
cd ../hrm-payroll-pay-1.0
git apply --check /duong-dan/toi/tep-ban-va.patch
git apply /duong-dan/toi/tep-ban-va.patch
npm test
npm run check
npm start
```

Nếu dùng gói **source đã ghép**, chạy trực tiếp mục 1, không áp patch lần thứ hai. Nếu `git apply --check` báo conflict, so sánh thay đổi theo chức năng; không đổi mã FR/BR/UI hoặc xóa kiểm soát để ép patch áp được. README không thực hiện commit, merge, publish hoặc deploy. URL deployment cũ trong README nền là lịch sử trước PAY-1.0, không phải bằng chứng bản M26 đã được đưa lên đó.

## 3. Hành trình demo chính

1. Chọn persona **Nhân sự**. Mở hồ sơ lương và chính sách để thấy dữ liệu giả định; policy giữ `DRAFT_DEMO` / `PENDING_REVIEW`.
2. Mở **Tính lương nội bộ**, tạo kỳ tháng **12/2026**, ngày trả mẫu **25/12/2026**, dùng nguồn công mẫu đã xác nhận. Đây là giả định demo, không phải lịch trả lương doanh nghiệp.
3. Tính kỳ; mở chi tiết lương theo công, OT, từng quỹ BH và từng bậc PIT. Với ba nhân viên mặc định, tổng net là **117.101.900 VND**.
4. Gửi duyệt. Chuyển sang **Điều hành**, kiểm tra đúng phiên bản và duyệt. Cùng một employee ID không được tự duyệt dù đổi vai trò.
5. Chuyển lại **Nhân sự**, công bố. Chuyển **Nhân viên** để xem phiếu của mình tại Phiếu lương. Công bố chưa có nghĩa ngân hàng đã trả tiền.
6. Tạo thắc mắc hoặc bản điều chỉnh có lý do. Bản cũ còn hiện hành đến khi revision mới được tính, duyệt và công bố; bản mới không kế thừa phê duyệt cũ.
7. Thử OT đêm, thiếu nguồn được xác nhận, net âm hoặc ngày chi trả năm 2027: hệ thống phải báo lỗi và chặn trình/công bố.

Chi tiết từng thao tác và thông báo: [payroll-client-walkthrough.md](docs/payroll-client-walkthrough.md). Dữ liệu lưu tại trình duyệt hiện tại, không đồng bộ đa thiết bị. Chỉ dùng dữ liệu giả; chuyển persona không phải đăng nhập hoặc phân quyền server thật.

## 4. Tệp chính và giới hạn thực tế

| Thành phần | Bàn giao | Giới hạn |
|---|---|---|
| Engine | `dist/payroll-engine.js`, JSON contract và golden vectors | Hàm thuần BigInt, không mạng/DB. Mọi output `productionReady:false`; batch chỉ `purpose:DEMO` |
| Giao diện M26 | `dist/payroll-internal.js` và `.css`; tích hợp shell/route hiện hữu | LocalStorage, persona, nghiệp vụ mẫu; chưa có server authority hoặc đồng bộ |
| Hợp đồng API | `docs/payroll-api.openapi.json` | **Đề xuất OpenAPI**, chưa có HTTP service hoặc kiểm thử API đang chạy |
| Mô hình dữ liệu | `docs/payroll-schema-proposal.sql` | **Đề xuất PostgreSQL**, chưa migrate, chưa load/restore/concurrency test |
| Thiết kế backend | `docs/payroll-backend-notes.md` | Transaction, khóa, idempotency, snapshot, audit và mapping trạng thái cần dev triển khai |
| QA/coverage | `docs/payroll-prototype-status.json`, `docs/payroll-ui-qa-review.md`, các test | Phân biệt phần có hành vi demo, engine-only, thiết kế và phần chưa kiểm |

Đọc [payroll-engine.md](docs/payroll-engine.md) và [payroll-engine-contract.json](docs/payroll-engine-contract.json) trước tích hợp. Tiền là chuỗi số nguyên VND; tỷ lệ là basis points. HALF_UP áp từng thành phần tiền, FLOOR áp giới hạn bồi thường. `canonicalize` chỉ tạo JSON ổn định, không phải hash/chữ ký chống sửa.

## 5. Coverage 24 FR và 8 UI

**Không FR mới nào được tuyên bố hoàn thành production.** 23 FR có triển khai một phần trong engine/prototype; FR-HRM-171 là hợp đồng thiết kế. Chi tiết từng FR và bằng chứng test nằm trong JSON coverage.

| FR | Có trong bản vá | Phần chưa hoàn chỉnh |
|---|---|---|
| 149 | Guard hai chiều M25/M26 và chống tạo kỳ trùng trong demo | Mode picker, đa pháp nhân/nhóm trên form, khóa DB và cutover |
| 150 | Hồ sơ mẫu, chỉnh cho kỳ mới; snapshot cũ không đổi | Master có hiệu lực/chống chồng khoảng và UI phân đoạn |
| 151 | Policy có version, giữ policy đã dùng | Ký duyệt pháp lý thật và quản lý nguồn pháp luật |
| 152 | Snapshot local và xác nhận nguồn mẫu | Kết nối nguồn công/hồ sơ thật, seal server |
| 153 | Validation và lỗi theo nhân viên; lỗi chặn tổng/trình | Xác minh tự động hồ sơ/chứng từ thật |
| 154 | Proration và nhiều salary segments trong engine | UI nhập phân đoạn; OT nhiều mức lương bị chặn |
| 155 | Phụ cấp/thưởng chịu thuế và hoàn chi đủ điều kiện giả lập | Catalog phụ cấp và chứng từ doanh nghiệp |
| 156 | OT ban ngày; basis/phân loại có tham chiếu | Giờ ban đêm, OT nhiều đoạn, xác minh lịch/điều kiện thật |
| 157 | BH NLĐ từng quỹ, trần riêng và base riêng trong engine | UI base riêng; hồ sơ đặc biệt bị chặn |
| 158 | BH employer tách khỏi net, tổng chi phí demo | Hạch toán hoặc nộp BH thực tế |
| 159 | PIT lũy tiến, giảm trừ, ngày hiệu lực và guard lịch sử tháng | Quyết toán, nhiều lần chi cần lũy kế và hồ sơ ngoài phạm vi |
| 160 | Tạm ứng; engine bồi thường có basis/phê duyệt riêng và FLOOR cap | UI bồi thường; khấu trừ khác tắt mặc định |
| 161 | Tính lô, giải thích, canonical input | Job server và lưu bền |
| 162 | So sánh revision tổng/từng người | Ngưỡng biến động và đối soát hệ tài chính thật |
| 163 | Trình/duyệt/trả lại độc lập theo persona | SSO, quyền server, transaction/ETag thật |
| 164 | Công bố local, một bản hiện hành | Thông báo ngoài và publication transaction server |
| 165 | Phiếu cá nhân, lịch sử, TXT, xác thực mô phỏng | MFA thật, PDF ký số |
| 166 | Revision và thay bản hiện hành khi công bố thành công | Hạch toán/thanh toán chênh lệch |
| 167 | Ticket local gắn phiếu; HR phản hồi/liên kết revision | Queue, SLA, đính kèm và thông báo ngoài |
| 168 | Lưu input/policy/result và lịch sử local | Audit append-only, checksum tin cậy, lưu bền/restore |
| 169 | CSV chống formula injection, kiểm quyền demo; TXT cá nhân | File ngân hàng, audit tải bất biến |
| 170 | Kiểm persona và ownership trong handler | RBAC/SSO/MFA/cross-tenant tại server |
| 171 | OpenAPI và thiết kế idempotency/concurrency | Chưa HTTP API, worker/queue hoặc transaction backend |
| 172 | Guard xung đột nguồn local | Cutover, đối soát song song, rollback dữ liệu production |

| UI mới | Route / phạm vi | Mức chứng minh |
|---|---|---|
| UI-57 | `payroll-policy` | Tương tác một phần: xem/tạo version giả định |
| UI-58 | `salary-profiles` | Tương tác một phần: form hồ sơ mẫu |
| UI-59 | `payroll-internal` | Tương tác một phần: tạo kỳ với một scope mẫu |
| UI-60 | `payroll-internal` | Tương tác một phần: tính, lỗi và giải thích |
| UI-61 | `payroll-internal` | Tương tác một phần: trình/duyệt/công bố |
| UI-62 | `payroll-internal` | Tương tác một phần: correction/revision |
| UI-63 | `payslip`, mở rộng UI-49 | Tương tác một phần: phiếu nội bộ cá nhân |
| UI-64 | `payroll-internal` | Tương tác một phần: delta và xuất CSV |

8 UI không có nghĩa là 8 route mới. Ba route mới là `payroll-internal`, `salary-profiles`, `payroll-policy`; `payslip` được mở rộng.

## 6. Giữ nguồn và quản trị thay đổi

Giữ nguyên `docs/traceability.json`, `dist/traceability.js` và danh mục coverage SRS 1.3 nền; không viết lại lịch sử nguồn 56 UI/25 module/148 FR. Phần bổ sung dùng BRQ-43→45, FR-HRM-149→172, UC-25→28, UR-PAY-001→004, BR-71→86, DEC-56→71, UI-57→64, API-17→24 và DATA-60→70. Khi ghép addendum vào tài liệu chính, kiểm lại truy vết hai chiều và số lượng candidate; không tự đổi tên/mã cũ.

Golden arithmetic dùng `PAY-GV-*`, khác gate `PAY-G01→08`. Các policy và giả định đang In Review; phê duyệt demo không thay phê duyệt của CHRO, CFO, C&B, Pháp chế, CIO/CISO/DPO và QA theo trách nhiệm.

## 7. Trước khi kết nối dữ liệu hoặc dùng để chi tiền

Dev cần triển khai backend xác thực, phạm vi quyền, snapshot/policy bất biến, khóa M25/M26, idempotency, giao dịch công bố, lịch sử tháng nhận tiền và audit có bảo vệ. Không tin các flag/ref phê duyệt do client gửi. SQL/OpenAPI phải được review, migration và kiểm thử trên môi trường thống nhất trước khi áp dụng.

C&B/CFO/Pháp chế xác nhận đối tượng, chính sách công, cơ sở OT/BH, phân loại khoản, PIT, khấu trừ, rounding và người duyệt. Nếu ngày thực nhận khác ngày dùng khi tính, kiểm lại hiệu lực policy/lịch sử tháng; tạo revision, tính và duyệt lại khi có ảnh hưởng. Policy hiện chặn dữ liệu ngoài khoảng năm 2026 đã cấu hình.

QA cần UAT, đối soát độc lập và kiểm desktop/mobile thực tế. Chạy song song tối thiểu hai kỳ là giả định đề xuất cần CFO chốt, không phải bằng chứng đã làm. Mọi chuyển tiền, khai thuế, nộp BH hoặc thanh toán chênh lệch là quy trình ngoài MVP này.

## 8. Hoàn tác bản vá khi tích hợp thử

Giữ checkout nền riêng tại `ef7bdeb` để quay lại bản trước Payroll. Nếu chỉ vừa áp patch vào một nhánh sạch và chưa có sửa đổi tiếp theo, kiểm tra đảo patch bằng `git apply -R --check` trước khi dùng `git apply -R`. Nếu đã commit bản vá, dùng một commit `git revert` được review trên nhánh thử nghiệm. Không chạy reset ép hoặc ghi đè nhánh chứa thay đổi của dev.

Dữ liệu mẫu trong localStorage là dữ liệu của trình duyệt, không phải migration DB. Hoàn tác mã không phải thủ tục khôi phục dữ liệu thật. DDL chỉ là đề xuất; chưa có migration production để hoàn tác. Cần thiết kế và kiểm thử backup/restore riêng trước vận hành.

## 9. Tài liệu yêu cầu đi cùng mã nguồn

`docs/payroll-requirements.json` chứa phần mở rộng BRQ/FR/AC/BR/DEC/UR/NFR/RTM và nội dung thay thế sẵn. `docs/payroll-legal-evidence.json` và `.md` lưu định vị văn bản gốc, phạm vi áp dụng và những điều cần Pháp chế xác nhận. Các file Word/Excel trong gói bàn giao là bản để khách hàng và dev review; vẫn giữ trạng thái In Review.
