> Phạm vi lịch sử: đây là review PAY-1.0 trước UX 2.0. Kiểm chứng source/browser hiện hành được bổ sung trong `ux-verification-report.md` và `ux-release-status.json`; các hạn chế backend/UAT vẫn áp dụng.

# Review tích hợp M26 — phạm vi chứng minh của bản vá

Ngày review: 03/12/2026. Cơ sở: source hiện tại trong `dist/payroll-internal.js`, `dist/payroll-engine.js`, dispatcher `dist/app.js`, `tests/payroll-workflow.test.cjs` và `requirements_payload.json` do root tạo. Đây là review code và kiểm thử VM, chưa phải kiểm thử trực quan trên trình duyệt / thiết bị thật hoặc nghiệm thu bảo mật backend.

## 1. Năm rủi ro được yêu cầu kiểm tra

| Rủi ro | Kết luận trong prototype | Bằng chứng và giới hạn |
|---|---|---|
| Sửa hồ sơ / chính sách sau Submitted làm thay đổi kỳ cũ | Đạt kiểm soát snapshot local. | `makeRun()` clone cả input và policy; `pay-profile` chỉ sửa master hoặc Draft; `pay-policy` tạo version mới. `PAY-WF-17` giữ nguyên input, policy và result của kỳ Submitted sau hai lần sửa, sau đó vẫn duyệt / công bố đúng bản cũ. Không có hồ sơ master theo lịch hiệu lực đầy đủ. |
| Tạo correction làm mất phiếu đã công bố trước khi bản mới được duyệt | Đạt. Đã sửa lỗi chọn mặc định phiếu cũ sau publication mới. | `pay-correct` giữ Published cũ; `pay-publish` mới đổi cũ thành Superseded và xóa lựa chọn/mở phiếu cũ. `PAY-WF-09`, `PAY-WF-18` kiểm tra cả dữ liệu cũ, current trước/sau publish và lịch sử chọn lại. |
| Khóa INTERNAL / EXTERNAL thiếu phạm vi | Đạt trong một phiên local với khóa pháp nhân + nhóm lương + tháng kỳ. | `keyOf()`, `externalConflict()`, `internalConflict()` và wrappers thao tác M25 kiểm tra đủ ba trường. `PAY-WF-04`, `PAY-WF-05` kiểm tra xung đột hai chiều và không chặn nhầm khác pháp nhân. Form hiện cố định một pháp nhân/nhóm mẫu; chưa có database unique constraint, khóa giao dịch hoặc cutover production. |
| Lỗi lương, OT, bảo hiểm vẫn tạo tổng hợp lệ | Đạt. | `calculateBatch()` chỉ cộng totals khi toàn lô không lỗi; `validSnapshot()` bắt buộc mọi dòng thành công. `PAY-WF-20` thử riêng lương dưới sàn, BH dưới sàn, OT đêm và net âm; mỗi ca có dòng khác hợp lệ nhưng totals vẫn null, không gửi / công bố / xuất được. |
| Export bỏ qua danh tính / quyền | Đạt cho các persona demo; chưa là backend authorization. | `pay-export` yêu cầu HR/executive và kiểm tra lại bản chụp; `pay-slip-download` bắt buộc employeeId từ persona + phiếu thuộc sở hữu + mở phiếu. `PAY-WF-21` chặn employee/manager/DPO/security xuất toàn lô, chỉ xuất E002 cho chính manager E002. `PAY-WF-10`, `PAY-WF-24` kiểm tra người không có dòng công bố. JS/localStorage và bộ chọn vai trò vẫn có thể bị người dùng trình duyệt kiểm soát; server phải tự kiểm tra. |

## 2. Lỗi cụ thể đã sửa trong vòng review

| Mã nội bộ QA | Lỗi | Sửa và chứng minh |
|---|---|---|
| UI-QA-01 | Người dùng đã chọn V1 vẫn mặc định V1 lịch sử sau khi V2 công bố. | Reset `slipRunId` / `slipAccess` khi publish; mặc định bản công bố mới nhất, yêu cầu mở lại. `PAY-WF-18`. |
| UI-QA-02 | Mã snapshot tùy chọn khi tạo kỳ chỉ đổi ở run, chưa đổi đồng bộ employee; engine báo mismatch dù biểu mẫu hợp lệ. | Propagate `sourceSnapshotRef` của run khi chụp từng employee; giữ nguyên trạng thái sourceApproved riêng, không tự duyệt nguồn. `PAY-WF-19`. |
| UI-QA-03 | Một kỳ khác trong cùng tháng trả tiền có thể tính PIT riêng từ bộ giả định “chưa có chi trả trước”. | Chặn tại tạo/tính và kiểm tra lại trước publish khi có bản Published cùng pháp nhân/nhân viên/tháng nhận tiền ở phạm vi kỳ khác. `PAY-WF-16` gồm tình huống hai kỳ đã chuẩn bị trước khi một kỳ công bố. Chưa phải chức năng cộng dồn thuế. |

## 3. Bổ sung sau đối chiếu yêu cầu

| Yêu cầu | Hành vi đã bổ sung | Test |
|---|---|---|
| FR-HRM-162 / 166; UI-62 | Thẻ **Đối chiếu bản điều chỉnh** hiển thị cũ / mới / chênh lệch của gross, BH người lao động, PIT và net ở mức tổng và từng nhân viên. Hiển thị lý do và version chính sách; chưa kết luận đạt ngưỡng biến động. | PAY-WF-22 |
| FR-HRM-167; UI-63 | **Gửi thắc mắc** từ phiếu cá nhân đã mở. Server giả lập bằng dispatcher lấy employeeId từ persona, gắn publicationId, runId, revision; bỏ qua employeeId/publicationId giả gửi từ form. HR **Phản hồi**, liên kết hoặc **Tạo bản điều chỉnh** từ ticket; không sửa tiền qua ticket. | PAY-WF-23, PAY-WF-24 |

## 4. Điểm coverage phải ghi rõ trong SRS / register

| FR / UI | Mức thực hiện đúng với source hiện tại |
|---|---|
| FR149 / UI59 | Guard local đúng khóa; tạo một nhóm/pháp nhân mẫu; trùng kỳ trả thông báo, chưa có API trả lại kết quả theo idempotency key. Không có menu quản trị chọn chế độ/cutover. |
| FR150 / UI58 | Chỉnh hồ sơ mẫu + chụp riêng vào kỳ; **chưa có quản trị khoảng hiệu lực hồ sơ/overlap/per-employee profile history đầy đủ**. |
| FR151 / UI57 | Có version policy bất biến, nguồn tham chiếu, điều chỉnh phần trăm/ngưỡng và hiệu lực PIT/BH, validate trước lưu. Không có workflow ký duyệt pháp lý sản xuất. |
| FR152 | Nguồn là sample. Cho tạo Draft với cờ nguồn chưa xác nhận để minh họa lỗi; engine chặn tính hợp lệ và submit. Chưa lấy/chốt snapshot từ nguồn thật. |
| FR154 / 157 / 160 | Engine có phân đoạn lương, bases từng quỹ và khoản bồi thường; form hiện chỉ cho lương tháng, base chung, hoàn tạm ứng. Đánh dấu engine-only với phần chưa có form. |
| FR162 / 166 / UI62 | Có chênh lệch bốn khoản và lịch sử. Chưa có biến động kỳ trước, ngưỡng cảnh báo cấu hình, thanh toán phần chênh lệch. |
| FR163 / 164 | Maker-checker theo identity, khóa snapshot, công bố local và manifest tối thiểu `PUB-<runId>`. Chưa có HTTP409/If-Match/transaction hay thông báo thật. |
| FR165 / 167 | Ownership demo, phiếu hiện hành/lịch sử và ticket phản hồi local đã có. Chưa có auth server, SLA, tệp đính kèm, routing/hàng đợi production. |
| FR168 | Snapshot/result/policy giữ trong localStorage; nhật ký local không append-only bảo mật. `calculationSignature` là canonical JSON dùng so sánh, **không phải chữ ký số / cryptographic hash chống can thiệp**. |
| FR169 | CSV kiểm soát role demo, chặn lỗi, chống CSV formula injection, có kỳ/revision/trạng thái. Chưa file ngân hàng hoặc ký số. |
| FR170 / 171 | Mới minh họa giao diện/engine; backend RBAC theo scope, SSO/MFA, idempotency key/transaction/concurrency/jobs là backlog cần dev. |
| FR172 | Guard không cho hai nguồn cùng phạm vi; **chưa có flow cutover/rollback/thí điểm đầy đủ**. |

## 5. Kết quả kiểm tra

- 24 kiểm thử trong `tests/payroll-workflow.test.cjs`: PASS tại vòng review này, chạy dispatcher giao diện và engine thật trong VM DOM.
- Toàn bộ glob `tests/*.test.cjs`: **158/158 PASS**, gồm 122 engine, 24 workflow M26 và 12 regression gốc sau khi đã bổ sung delta/ticket.
- `scripts/check.cjs`: **623 checks PASS**, kiểm tra trace SRS 1.3 = 25 module / 56 UI; coverage patch cần report riêng, không coi 25/56 là số của toàn bản sau vá.
- Không dùng browser trong vòng review do đang có handoff thủ công chưa hoàn tất. Không tuyên bố đã kiểm chứng responsive bằng screenshot, accessibility thực tế, hiệu năng 5.000 người, bảo mật production hoặc UAT.
