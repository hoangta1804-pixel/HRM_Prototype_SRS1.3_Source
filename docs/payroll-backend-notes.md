# M26 — Hợp đồng backend và mô hình dữ liệu đề xuất

**Trạng thái: PAY-1.0 Candidate / In Review — chưa có backend hoặc cơ sở dữ liệu đang chạy.**

Ngày lập: 03/12/2026. Tài liệu này đi cùng `payroll-api.openapi.json`,
`payroll-schema-proposal.sql` và `payroll-engine-contract.json`.
Đây là thiết kế để dev triển khai và review. Không có lệnh triển khai, tạo database,
chạy migration, cấp quyền dữ liệu hay kết nối ngân hàng được thực hiện khi soạn gói này.

## 1. Nguồn, mã truy vết và phạm vi

Nguồn nghiệp vụ là `requirements_payload.json` của bản vá, giữ nguyên API-17→24,
DATA-60→70, BR-71→86 và FR-HRM-149→172. Thiết kế OpenAPI sử dụng phiên bản3.1.1
và JSON Schema2020-12. OpenAPI mô tả giao diện; tài liệu đó không chứng minh một
dịch vụ đã tồn tại hoặc đã kiểm soát được giao dịch [T1].

| Mã API giữ nguyên | Hợp đồng chi tiết |
|---|---|
| API-17 | Liệt kê/tạo phiên bản policy, đọc đúng phiên bản, ghi quyết định review policy. |
| API-18 | Tạo/đọc hồ sơ lương bất biến, kích hoạt lịch hiệu lực không chồng lấn. |
| API-19 | Khóa phạm vi, tạo/đọc run, giải quyết nguồn và chụp snapshot. |
| API-20 | Tạo job tính202, truy vấn job; endpoint job dùng lại cho job xuất. |
| API-21 | Submit, Approve hoặc Return đúng revision/hash. |
| API-22 | Công bố nguyên tử; nhân viên xem phiếu của chính mình. |
| API-23 | Tạo revision mới và thắc mắc gắn với publication của chính mình. |
| API-24 | Đối soát, xuất CSV có manifest và kiểm quyền. |

Hai đường dẫn `/policies/{policyId}/versions/{version}/decisions` và
`/salary-profiles/{profileId}/activations` làm rõ thao tác quản trị đã thuộc
API-17/API-18; không tạo hoặc đổi mã nguồn. Nếu nhóm phát triển dùng dịch vụ phê duyệt
chung, có thể giữ hành vi tương đương qua adapter, nhưng phải cập nhật hợp đồng và
bằng chứng truy vết trước khi tích hợp.

Engine bàn giao chỉ cho `purpose=DEMO`; mọi kết quả có `productionReady=false`.
Việc một phiên bản policy được đánh dấu đã review không tự mở quyền tính lương thật.
Backend thật, tham số đã duyệt và UAT là các phần việc tiếp theo có gate riêng.

## 2. Tách hồ sơ lương khỏi dữ liệu của kỳ

| Lớp dữ liệu | Nội dung | Nơi lưu đề xuất |
|---|---|---|
| Salary terms | Lương tháng theo hợp đồng, căn cứ OT/BH, vùng, người phụ thuộc, tham chiếu lịch/hợp đồng, khoảng hiệu lực. | DATA-61 `salary_profile`, có version và hash. |
| Period inputs | Phút công chuẩn, phút được hưởng, giờ OT theo loại ngày, khoản thưởng/phụ cấp thực tế, hoàn chi, thu hồi tạm ứng/bồi thường, trạng thái nguồn. | Nguồn công/thu nhập đã duyệt và `period_inputs` của DATA-64. |
| Policy version | Biểu thuế, giảm trừ, quỹ BH, trần, hệ số OT, thời gian hiệu lực, cách làm tròn và nguồn. | DATA-62. |
| Resolved snapshot | Kết hợp đúng phiên bản hồ sơ, sự kiện kỳ, policy và bằng chứng; tạo đầu vào engine. | DATA-64; bất biến sau chốt. |
| Calculation | Kết quả từng người, từng khoản, lỗi và phiên bản engine. | DATA-65/66. |

Biểu mẫu của prototype đang sửa đầu vào kỳ trong trình duyệt. Nó chưa phải màn hình
quản trị toàn bộ hồ sơ lương có hiệu lực. Dev không được đưa `paidMinutes`,
`taxableBonus`, `advanceRepayment` hoặc dữ liệu tháng đang chạy thành thuộc tính của
hồ sơ lương lâu dài rồi tự dùng lại ở tháng sau.

Khoảng hiệu lực hồ sơ được chuẩn hóa thành **[effectiveFrom, effectiveTo)**;
`effectiveTo=null` nghĩa là chưa có ngày kết thúc. Thay đổi một lịch đã dùng phải
giữ bản cũ, tạo các khoảng thay thế được duyệt, và chuyển metadata vòng đời trong
cùng giao dịch. Không sửa ngày hay mức lương của phiên bản đã có trong snapshot.
`daterange` và exclusion constraint là cơ chế PostgreSQL phù hợp để chặn khoảng
ACTIVE chồng nhau [T3]. Chúng không tự kiểm tra tính đúng của hợp đồng hoặc người duyệt.

`SalaryProfileCreate.employeeId` là nhân viên được quản lý, không phải danh tính
người thao tác. Server phải kiểm tra nhân viên đó thuộc pháp nhân/nhóm mà người dùng
được phép xử lý. Các trường `actorId`, `makerId`, `tenantId`, `role`, `approvedBy`
không được nhận làm nguồn danh tính từ request body.

## 3. Hợp đồng tiền, thời gian và phiên bản

Tiền qua API là chuỗi số nguyên VND, chẳng hạn `"30000000"`. API không chấp nhận
`30000000`, `"30,000,000"`, `"30000000.00"`, chuỗi rỗng hoặc số âm làm đầu vào.
Engine giới hạn mỗi số đầu vào ở1.000.000.000.000.000VND; regex cấu trúc phải đi cùng
kiểm tra giới hạn giá trị ở server. Database dùng `numeric(20,0)` hoặc chuỗi chuẩn
trong JSON đã kiểm tra. Không chuyển qua JavaScript Number, float hoặc double để tính tiền.

Schema `Money` chỉ dùng cho đầu vào. `OutputMoney` cho kết quả và tổng có tối đa20
chữ số để không áp nhầm giới hạn16 chữ số của một đầu vào lên tổng nhiều nhân viên.
Dev phải kiểm overflow khi ghi `numeric(20,0)`; không cắt bớt chữ số hoặc chuyển tổng
sang float. `SignedMoney` dùng cho delta/chẩn đoán cùng độ lớn lưu trữ.

Tỷ lệ là số nguyên basis point:10000=100%; hệ số OT15000=150%.
Thời lượng là số phút nguyên. Kết quả làm tròn thành phần theo policy đã pin;
delta có thể âm và sử dụng `SignedMoney`. Số net âm chỉ là chẩn đoán lỗi,
không phải khoản được phép công bố hoặc chi trả.

Ba mốc thời gian phải giữ độc lập:

| Trường | Ý nghĩa |
|---|---|
| `period` | Tháng công/lương, dùng kiểm tra lịch và hiệu lực quy tắc công/OT. |
| `insuranceMonth` | Tháng bảo hiểm rõ ràng; không suy từ ngày chi trả. |
| `paymentDate` | Ngày thực tế nhận/chi thu nhập dùng xác định PIT; demo ngày25 chỉ là kịch bản. |

Đừng dùng chỉ `policyId` khi tái lập. Lưu cả `policyVersion`, checksum,
`engineVersion`, snapshot hash và result hash. `inputCanonical` của thư viện giúp
tái lập đầu vào nhưng không phải chữ ký hoặc bằng chứng chống sửa. Server tính
SHA-256 theo quy tắc canonical cố định và bảo vệ dữ liệu nguồn. Chưa dùng
chuỗi canonical làm hash hoặc lấy hash do client gửi để chứng nhận dữ liệu.

API phản hồi `rowVersion` và strong `ETag`. Mọi mutation trên aggregate đã tồn tại
cần `If-Match`; lệnh tạo mới dùng khóa idempotency và unique constraint.
`reviewedRevision`/`reviewedResultHash` trong quyết định bổ sung bằng chứng người duyệt
đã xem đúng nội dung, không thay cơ chế khóa đồng thời.

Chi tiết HTTP cần nhóm backend xác nhận khi chốt AC: `412` dành cho điều kiện
HTTP `If-Match` không còn khớp; `409` dành cho xung đột nghiệp vụ, revision/hash đã
review, chế độ phạm vi hoặc khóa idempotency khác payload. FR-HRM-171/AC hiện dùng
`409` cho stale version ở mức nghiệp vụ; bổ sung phân biệt này vào kiểm thử API,
không tự đổi hoặc xóa mã yêu cầu. Thiếu header bắt buộc trả `428`.

## 4. Mười một thực thể và ràng buộc cơ sở dữ liệu

| Mã | Bảng | Ràng buộc chính có trong DDL |
|---|---|---|
| DATA-60 | `payroll_scope` | Unique tenant/pháp nhân/nhóm/tháng; một mode; pointer đến run cùng scope. |
| DATA-61 | `salary_profile` | Unique nhân viên/version; không chồng khoảng ACTIVE; tiền chuẩn; tách trường kỳ. |
| DATA-62 | `payroll_policy_version` | PK tenant/policy/version; checksum và metadata review. |
| DATA-63 | `payroll_run` | Unique scope/revision; một nhánh đang xử lý; totals null nếu không valid. |
| DATA-64 | `payroll_snapshot` | Một snapshot chốt/run; tham chiếu và hash nguồn. |
| DATA-65 | `payroll_employee_result` | Unique run/employee; số tiền payable null khi invalid. |
| DATA-66 | `payroll_component` | Unique result/code/line; `numeric(20,0)`, chiều và phân loại khoản. |
| DATA-67 | `payroll_decision` | FK đúng revision, một approve/revision, self-check maker/checker trên metadata đã sao chép. |
| DATA-68 | `payslip_publication` | Một bản current/scope/employee; FK đúng run/result/employee; lịch sử supersedes cùng người/phạm vi. |
| DATA-69 | `payroll_revision_link` | Run cũ/mới cùng scope, khác nhau, một parent cho new run; lý do bắt buộc. |
| DATA-70 | `payroll_operation_record` | Khóa idempotency theo actor/scope/action; một job tính đang chạy/scope; metadata audit. |

Partial unique index ở publication bảo đảm **tối đa** một bản current.
Giao dịch công bố phải bảo đảm **đủ** một bản current cho mọi nhân viên thuộc tập
snapshot. Một unique index không tự chứng minh đủ dữ liệu.

Các FK tenant ghép cùng mã đối tượng giúp tránh liên kết sai tenant trong database.
Phải ghép thêm FK đến employee, legal entity, pay group, IAM và nguồn công của HRM
sau khi đọc schema hệ thống đích; tên và khóa của các bảng đó chưa được cung cấp.
Không tự tạo employee master song song trong gói này.

## 5. Invariant cần server hoặc transaction

PostgreSQL `CHECK` chỉ nên kiểm tra dữ liệu của hàng hiện tại. Với điều kiện qua nhiều
hàng/bảng, dùng unique/FK/exclusion phù hợp và giao dịch hoặc trigger được review;
không nhét truy vấn bảng khác vào `CHECK` rồi coi là bảo đảm toàn vẹn [T2].

| Invariant | Cách triển khai đề xuất |
|---|---|
| Một chủ phát hành giữa M25/M26 | Cả hai dùng DATA-60; khóa scope trước tạo run/lô, không kiểm tra hai cờ độc lập ở hai module. |
| Nguồn và hồ sơ đã duyệt | Resolve reference ở server, kiểm quyền, version, trạng thái và loại bằng chứng; không tin `sourceApproved=true` từ client. |
| Không thiếu/trùng nhân viên | Đối chiếu tập snapshot với tập kết quả và các publication, không chỉ đếm số dòng. |
| Tổng kỳ đúng | Chỉ cộng khi mọi dòng hợp lệ; so từng khoản với result/component; một lỗi khiến `totals=null`. |
| Cùng người không tự duyệt | So subject và stable employee identity từ IAM với maker của run; không dựa vào tên vai trò. |
| Duyệt đúng nội dung | Khóa run, kiểm rowVersion, revision, resultHash và trạng thái trước chèn decision. |
| Bất biến | Chặn UPDATE/DELETE nội dung policy, terms đã dùng, snapshot, result, component và decision bằng quyền và command/trigger. DDL chưa chứa đầy đủ trigger này. |
| Một phiếu hiện hành đầy đủ | Khóa scope, cập nhật current cũ và chèn toàn bộ current mới trong một transaction; rollback cả lô khi lỗi. |
| Lịch sử amendment | Run mới có revision tăng, link không tạo chu trình; approval mới và snapshot mới; không sửa tiền ở run cũ. |
| PIT nhiều khoản trả cùng tháng | Server kiểm lịch sử theo tenant/pháp nhân/nhân viên/tháng chi trả, kể cả khác nhóm hoặc tháng công. MVP chặn khoản chi thêm chưa có cộng dồn. |
| Điều chỉnh sau thực trả | Phải đọc trạng thái thanh toán đáng tin cậy; bản demo không có quy trình chi chênh lệch nên chặn, không trả lại toàn net. |
| Audit và dữ liệu nhạy cảm | Audit metadata tách khỏi nội dung snapshot/response/export; xuất dữ liệu cần quyền riêng và mục đích. |

Một scope lock theo nhóm/tháng công không đủ khóa lịch sử tháng chi trả của cùng
nhân viên ở hai nhóm. Dùng khóa theo tenant/pháp nhân/employee/payment-month theo
thứ tự ổn định, cùng kiểm tra payment history. Cấu hình isolation và retry phải
được kiểm thử; PostgreSQL có hành vi khác nhau theo mức isolation [T5].

## 6. Trạng thái, tính lại và công bố

Enum đầy đủ của backend:
`DRAFT`, `SNAPSHOTTED`, `CALCULATING`, `CALCULATION_FAILED`, `CALCULATED`,
`SUBMITTED`, `RETURNED`, `APPROVED`, `PUBLISHED`, `SUPERSEDED`, `CANCELLED`.

### Ánh xạ trạng thái prototype sang backend

`dist/payroll-internal.js` cố ý dùng ít trạng thái để trình diễn trong browser.
Không được chuyển tên trạng thái sang chữ hoa rồi coi là trạng thái server tương đương.

| Trạng thái/điều kiện trong demo | Ý nghĩa backend đề xuất |
|---|---|
| `Draft`, input còn sửa được | `DRAFT`; chưa có sealed snapshot của server. |
| Bấm tính trực tiếp trong browser | Backend tách `SNAPSHOTTED` → `CALCULATING`; demo không có queue/job thực. |
| `Calculated` và `result.ok=true`, chưa bị trả lại | `CALCULATED`, `calculation_valid=true`, tổng đầy đủ. |
| `Calculated` nhưng `result.ok=false` | **`CALCULATION_FAILED`, `calculation_valid=false`, `totals=null`**; tuyệt đối không map thành `CALCULATED` hợp lệ. |
| `Calculated` sau thao tác “Trả lại” | `RETURNED`; cần dựa vào decision/history, không chỉ nhãn trên màn hình. |
| `Submitted` | `SUBMITTED`, sau kiểm tra nguồn/hash/quyền ở server. |
| `Approved` | `APPROVED`, sau kiểm tra checker độc lập và hash phê duyệt. |
| `Published` | `PUBLISHED`; publication theo từng nhân viên được tạo nguyên tử. |
| `Superseded`, bản cũ từng công bố và bản mới đã công bố | `SUPERSEDED`; lịch sử publication được giữ. |
| `Superseded` của bản nháp/tính/chờ duyệt chưa từng công bố | `CANCELLED` nhánh cũ khi tạo revision; không giả rằng đã có phiếu được phát hành. |

Nếu không đủ history để xác định một trường hợp, yêu cầu kiểm tra lại trước import;
không tự đoán. Import dữ liệu demo sang production không nằm trong bản vá.
Mã run mẫu dạng `PAY-DEMO-…` chỉ là tham chiếu trình diễn; server phát ID kỹ thuật
riêng và giữ mapping nếu có kế hoạch nhập dữ liệu được duyệt. Các mã FR/API/DATA nguồn
không thay đổi.

### Chuyển trạng thái ở server

| Chuyển trạng thái | Điều kiện |
|---|---|
| DRAFT → SNAPSHOTTED | Nguồn đã duyệt, mapping đủ, hồ sơ hiệu lực và các căn cứ hợp lệ. |
| SNAPSHOTTED → CALCULATING | Một job hợp lệ, khóa idempotency và input hash khớp. |
| CALCULATING → CALCULATED | Toàn bộ người hợp lệ, totals đầy đủ, result hash đã lưu. |
| CALCULATING → CALCULATION_FAILED | Có lỗi; totals null, không trình/duyệt/công bố. |
| CALCULATED → SUBMITTED | Đối soát không còn lỗi chặn, người lập có quyền trình. |
| SUBMITTED → APPROVED | Checker độc lập, hash/version đúng, căn cứ review đủ. |
| SUBMITTED → RETURNED | Lý do rõ ràng. Snapshot cũ vẫn chốt; sửa bằng revision mới. |
| APPROVED → PUBLISHED | Công bố nguyên tử cả tập nhân viên; không tạo Paid. |
| PUBLISHED → SUPERSEDED | Chỉ khi revision thay thế được duyệt và công bố thành công. |

Run FAILED/RETURNED không được thay snapshot để làm mất nguyên nhân cũ. Khi cần
sửa, transaction hủy nhánh đang xử lý bằng metadata `CANCELLED`, tạo revision kế tiếp
và ghi link/lý do. Run đã PUBLISHED giữ current trong suốt quá trình chuẩn bị
revision mới. Run mới chưa có approval hoặc publication của bản cũ.

Khi tập nhân viên giữa hai revision thay đổi, server phải yêu cầu giải thích rõ
các thành viên thêm/bớt và xử lý toàn bộ publication hiện hành trong scope.
Không chỉ publish các dòng có trong tập mới rồi để sót phiếu current cũ.
MVP có thể chặn thay đổi tập nhân viên ở amendment cho đến khi luồng này được duyệt.

## 7. Idempotency, job và giao dịch

Trình tự mutation đề xuất:

1. Xác thực JWT, tenant, quyền và đối tượng. Không trả kết quả replay trước kiểm quyền.
2. Canonicalize command hợp lệ; hash method/path/body/đối tượng đích và header phiên bản cần thiết.
3. Tìm/chèn operation theo tenant + actor subject + server-derived scope + action + key.
4. Nếu key đã có nhưng hash khác:409 `IDEMPOTENCY_CONFLICT`. Nếu cùng hash: trả lại
   kết quả đã commit hoặc cùng job đang chạy, không tạo bản ghi nghiệp vụ thứ hai.
5. Khóa scope/run/các employee payment-month cần thiết, kiểm version và trạng thái,
   ghi mutation + operation outcome + audit event trong cùng transaction.
6. Nếu dùng queue, lưu job/outbox intent trong DATA-70 trước commit; worker chỉ xử lý
   một lần về mặt kết quả nghiệp vụ bằng unique key và kiểm trạng thái khi retry.

`202` chỉ xác nhận job được tiếp nhận. Poll `GET /v1/payroll/jobs/{jobId}` để đọc
QUEUED/RUNNING/SUCCEEDED/FAILED. `GET200` với stateFAILED là đọc được trạng thái job,
không phải tính thành công. Kết quả invalid luôn có `totals:null`.
Validation phát hiện trước tạo job trả422; không trả200 kèm câu “thành công” khi
batch không hợp lệ.

Worker tính từ snapshot và policy đã pin ngoài transaction dài; trước ghi kết quả,
khóa lại aggregate và kiểm đúng input hash, engine version, trạng thái job.
Lưu kết quả, tổng và trạng thái job nguyên tử. Khi worker lỗi sau commit nhưng trước
response, retry đọc lại outcome đã commit. Đừng thực hiện side effect ngân hàng
trong worker tính hoặc publication.

Idempotency response có số lương phải mã hóa hoặc tái dựng từ immutable outcome
đúng phiên bản; không lưu plaintext trong audit log. Thời gian giữ khóa/replay,
job và artifact cần thống nhất với vận hành/DPO; tài liệu không tự gán một thời hạn pháp lý.

## 8. Authentication, ownership và RLS deny-by-default

JWT cần kiểm chữ ký, issuer, audience, thời hạn, tenant, ánh xạ subject→employee và
thẩm quyền theo nhóm/pháp nhân. Dịch vụ dùng danh tính đã xác minh, không dùng persona
trong browser. “Nhân sự” hoặc “Điều hành” trong prototype không tự tương đương mọi
quyền C&B/CFO khi lên production.

`/v1/me/payslips` không nhận employeeId. Endpoint có publicationId vẫn kiểm ownership
trước trả dữ liệu. Người quản lý thông thường không có quyền xem lương cấp dưới.
403/404 không kèm tên, số người, tổng tiền hoặc thông tin nội bộ của phạm vi bị cấm.
Đọc phiếu và thao tác nhạy cảm cần chính sách step-up được CISO/CFO chốt;
UI hiện chưa thực hiện SSO/MFA thật.

DDL bật ENABLE + FORCE RLS cho cả11 bảng và không tạo allow policy. Khi RLS bật mà
không có policy cho phép, PostgreSQL dùng default-deny; superuser/BYPASSRLS vẫn là
ngoại lệ, và table owner cần được xét riêng [T4]. Vì vậy runtime phải là role không
owner, không superuser, không BYPASSRLS. Không cấp quyền SQL trực tiếp từ browser,
TRUNCATE, thay policy hoặc sửa security context cho client.

Kế hoạch policy trước production:

| Nhóm | Quyền dự kiến |
|---|---|
| Employee | Chỉ SELECT phiếu đã công bố của chính mình; tạo thắc mắc qua command kiểm ownership. |
| C&B maker | Đúng pháp nhân/nhóm được giao; chuẩn bị, đối soát, trình và công bố theo phân quyền đã chốt. |
| CFO/checker | Đọc và quyết định đúng phạm vi; không tự duyệt run mình lập. |
| Security/auditor | Projection metadata audit được duyệt; không SELECT toàn bảng chứa salary snapshot/export/response. |
| Worker | Đọc snapshot/policy theo job đã giao; ghi kết quả qua command có kiểm trạng thái. |
| Technical admin | Không mặc nhiên có quyền lương; quyền khẩn cấp riêng có phê duyệt và audit. |

RLS thực tế chưa được viết vì IAM/schema đích chưa có. Trước khi thêm policy, cần
test cross-tenant, cross-group, employee impersonation, cùng người hai tài khoản,
quyền bị thu hồi khi poll/download, và đường truy cập qua view/function.

## 9. Adapter engine và các guard bắt buộc

HTTP service tạo `EngineEmployeeSnapshot` từ hồ sơ và nguồn đã duyệt. Các boolean
trong engine là điều kiện đầu vào, không phải bằng chứng pháp lý. API trả thêm
component `sourceRef`/`taxTreatment` từ provenance đã xác minh; không tự suy phân loại
từ nhãn. Không đưa `inputCanonical` đầy đủ vào phiếu nhân viên hoặc log chung.

Khi engine trả invalid nhưng vẫn có số tiền chẩn đoán (ví dụ net âm), adapter lưu
chúng vào `diagnostic_amounts_json`. Các cột payable và `amounts_json` giữ null.
API có thể trả diagnostic chỉ cho người review có quyền; batch totals vẫn null.

Guard tối thiểu kế thừa engine:

- Công dân Việt Nam, cư trú thuế, HĐLĐ từ3 tháng, lương gross tháng VND và còn quan
  hệ lao động ở thời điểm chi trả; ngoài phạm vi trả422 có mã rõ.
- Chặn làm đêm thường và OT đêm; chặn OT nhiều đoạn lương; kiểm paidMinutes và
  scheduledMinutes theo lịch đã duyệt, không mặc định26 ngày.
- Chặn nghỉ không lương từ14 ngày làm việc, ốm dài, thai sản, hưu trí, đa HĐLĐ hoặc
  chế độ bảo hiểm đặc biệt chưa hỗ trợ; không dùng một cờ miễn BH cho mọi trường hợp.
- Xác nhận vùng, cơ sở và tham gia từng quỹ; tách phần doanh nghiệp khỏi net.
- Policy đúng paymentDate, insuranceMonth và workPeriod. Demo giới hạn PIT năm2026
  và BH tháng07–12/2026; không tự dùng lại cho2027.
- OT cần căn cứ lương, phân loại ngày, sự đồng ý/giới hạn giờ và nguồn được duyệt.
  Khoản hoàn chi cần phân loại nghiệp vụ và chứng từ; không tự miễn thuế mọi phụ cấp.
- Tạm ứng có ủy quyền riêng. Khoản bồi thường dương cần `damageDeductionEligibleWageBasis`,
  `damageDeductionBasisApproved` và `damageDeductionBasisRef` được server resolve.
  Không dùng gross có mọi thưởng/hoàn chi để nới trần30%. Bound kỹ thuật của engine
  không chứng minh mọi phụ cấp đều thuộc tiền lương đủ điều kiện.
- Bồi thường hiện chỉ có engine guard; UI chưa có biểu mẫu nhập đủ căn cứ riêng.
  Căn cứ phải được kiểm lại khi đầu vào/snapshot thay đổi. Khoản khấu trừ khác tắt mặc định.
- Kiểm lịch sử tháng chi trả; không lặp giảm trừ giữa hai actual payout. M26 chưa
  làm quyết toán năm, gross-up, khai thuế, nộp BH, lệnh ngân hàng hoặc bù sau thực trả.

Pháp chế, CFO và C&B vẫn phải xác nhận đối tượng, tham số, hiệu lực và policy của
doanh nghiệp. Không đổi trạng thái giả định BA thành “đã phê duyệt” do có một biểu mẫu demo.

## 10. Export, helpdesk, audit và kiểm thử tiếp theo

CSV phải dùng escaping đúng chuẩn và vô hiệu hóa trường văn bản có khả năng trở
thành công thức spreadsheet, gồm tiền tố `=`, `+`, `-`, `@` và biến thể khoảng trắng/
ký tự điều khiển. Kiểm header, delimiter, encoding và số dòng/tổng theo revision.
ExportManifest lưu hash, revision, số dòng và tổng net trong phạm vi người có quyền;
không đẩy manifest đó sang audit công khai. File gắn `DEMO_NO_PAYMENT`, không là
bank file hoặc chứng từ thuế.

Thắc mắc dùng FR-HRM-141. DATA-70 lưu publication/ticketRef và idempotency, còn nội
dung trao đổi giữ ở helpdesk riêng tư đã phân quyền. Nếu helpdesk là dịch vụ ngoài,
dùng outbox/retry cùng key để tránh hai ticket; không tuyên bố transaction database
tự làm atomic được với một API từ xa. Ticket không sửa tiền; sai số cần revision.

**Đã kiểm ở mức tài liệu:** JSON đọc được; tất cả local `$ref` resolve; path parameter
khớp placeholder và required; operationId duy nhất; các API/DATA ID giữ đúng phạm vi.
**Chưa thực hiện:** chạy migration PostgreSQL, kiểm quyền/RLS trên DB, mock server,
integration E2E, concurrency/fault injection hoặc xác nhận production.

| Gate kiểm thử backend | Kết quả cần chứng minh |
|---|---|
| Migration trên PG15+ | Tạo đủ11 bảng/index/FK, extension được cho phép, rollback và forward migration có kế hoạch. |
| API schema/adapter | Request sai money/date/unknown fields bị chặn; response valid/invalid đúng schema; không rò inputCanonical. |
| Đồng thời/idempotency |100 request cùng key chỉ một outcome; key khác payload409; stale review409; If-Match cũ412. |
| Snapshot | Hồ sơ có hiệu lực đúng, nguồn thiếu/đang chờ bị chặn, không sửa snapshot đã chốt. |
| Công bố | Crash ở mọi điểm không để current một phần; v1 còn current khi v2 lỗi; không phát sinh bản trùng. |
| Danh tính | Self-approve bị chặn theo subject và employee; cross-tenant/group/employee không rò dữ liệu. |
| Tính và đối soát | Golden fixture được kế toán kiểm tra; invalid row làm totals null; đúng hash/version để tái lập. |
| Thanh toán/tháng thuế | Chặn multiple payout, paid amendment và policy hết hiệu lực theo đúng nguồn trạng thái. |
| Khôi phục | Restore snapshot/policy/result/decision/publication đồng bộ; không tạo current trùng hoặc mất lịch sử. |

## Nguồn kỹ thuật chính thức

- [T1 — OpenAPI Specification3.1.1](https://spec.openapis.org/oas/v3.1.1.html).
- [T2 — PostgreSQL15: Constraints](https://www.postgresql.org/docs/15/ddl-constraints.html).
- [T3 — PostgreSQL15: Range Types](https://www.postgresql.org/docs/15/rangetypes.html).
- [T4 — PostgreSQL15: Row Security Policies](https://www.postgresql.org/docs/15/ddl-rowsecurity.html).
- [T5 — PostgreSQL15: Transaction Isolation](https://www.postgresql.org/docs/15/transaction-iso.html).

Nguồn pháp lý và phạm vi xác minh nằm trong `legal_evidence.json`/`.md` của gói
review. Tài liệu kỹ thuật này không thay văn bản phê duyệt chính sách lương của khách hàng.
