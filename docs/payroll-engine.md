# M26 — Bộ tính lương tham chiếu và hướng dẫn tích hợp

**Phiên bản engine:** 1.0.0. **Ngày đối chiếu:** 03/12/2026, múi giờ nghiệp vụ Asia/Ho_Chi_Minh. **Trạng thái:** bản minh họa chạy tại trình duyệt hoặc Node, bộ tham số `DRAFT_DEMO`, xác nhận pháp lý `PENDING_REVIEW`.

Bản này tính được tiền lương, bảo hiểm hai bên, thuế TNCN tháng và thực nhận cho phạm vi đã định nghĩa. Mọi kết quả luôn có `demo: true` và `productionReady: false`. Việc tính thành công không phải phê duyệt bảng lương, không phải bằng chứng tuân thủ vận hành và không thực hiện trả tiền.

## 1. Tệp và cách chạy

| Tệp | Vai trò |
|---|---|
| `dist/payroll-engine.js` | Thư viện UMD, không gọi mạng, không dùng database, không phụ thuộc package bên ngoài |
| `docs/payroll-engine-contract.json` | Hợp đồng dữ liệu, mẫu policy/run/employee, kiểu kết quả và ngữ nghĩa trường |
| `docs/payroll-golden-vectors.json` | 21 bộ số liệu kỳ vọng tính riêng, 87 tình huống chặn, số đối soát batch |
| `tests/payroll-engine.test.cjs` | 122 kiểm thử số học, trường hợp lỗi, biên, tính xác định và UMD |
| `docs/payroll-engine.md` | Hướng dẫn này |

Trong Node hỗ trợ BigInt:

```sh
node --test tests/payroll-engine.test.cjs
```

Trong môi trường bàn giao đã kiểm tra:

```sh
"$CODEX_PRIMARY_RUNTIME_NODE" --test tests/payroll-engine.test.cjs
```

Ví dụ sử dụng:

```js
const payroll = require('./dist/payroll-engine.js');
const policy = payroll.createSamplePolicy();
const run = payroll.createSampleRun();
const result = payroll.calculateBatch(run, policy);
if (!result.ok) {
  console.table(result.errors);
} else {
  console.log(result.totals.netPay); // "117101900"
}
```

Trên web, nạp `payroll-engine.js` trước mã giao diện, sau đó dùng `globalThis.HRM_PAYROLL_ENGINE` hoặc `window.HRM_PAYROLL_ENGINE`. Cùng input tạo cùng output; không dùng thời gian hiện tại, random hoặc giá trị ngoài tham số. Hàm không sửa input.

| API | Kết quả |
|---|---|
| `validatePolicy(policy)` | `{ ok, errors, warnings }` về cấu hình và hiệu lực |
| `validateEmployee(employee, policy)` | Kiểm tra hồ sơ, công, phân loại khoản và điều kiện phạm vi |
| `calculateEmployee(employee, policy)` | Kết quả từng người, giải thích thành phần, từng quỹ và từng bậc thuế |
| `calculateBatch(run, policy)` | Kết quả toàn kỳ; không có tổng hợp lệ khi bất kỳ người nào bị lỗi |
| `canonicalize(value)` | JSON với thứ tự khóa ổn định; từ chối dữ liệu ngoài JSON |
| `createSamplePolicy()` / `createSampleRun()` | Mỗi lần gọi trả bản sao độc lập của dữ liệu minh họa |

`calculateBatch` chỉ chấp nhận `purpose: "DEMO"`. Đổi `policy.status` sang `APPROVED` không mở cổng production. Chuyển thành dịch vụ production là công việc backend có kiểm soát, không phải đổi một boolean trong trình duyệt.

## 2. Phạm vi nghiệp vụ có thể tính

MVP áp dụng công dân Việt Nam, cá nhân cư trú, HĐLĐ từ 3 tháng, lương tháng gross bằng VND. Các khả năng sau có trong engine:

- Lương theo phút được hưởng trên phút chuẩn toàn kỳ; có thể phân đoạn khi thay đổi mức lương giữa tháng.
- OT ban ngày được phê duyệt: ngày thường, ngày nghỉ hằng tuần, ngày lễ. Phân loại phải theo ngày thực tế trong snapshot nguồn.
- Phụ cấp và thưởng đã phân loại chịu thuế; hoàn chi phí phục vụ công việc đã được phân loại và có chứng từ.
- Bảo hiểm với cơ sở khai báo rõ, trần từng quỹ, tỷ lệ người lao động và người sử dụng lao động tách biệt. Không lấy gross sau phân bổ công làm cơ sở đóng.
- PIT tháng với biểu lũy tiến cấu hình, giảm trừ bản thân/người phụ thuộc và cách xử lý thuế OT theo phiên bản.
- Thu hồi tạm ứng có căn cứ; bồi thường có cơ sở tiền lương được phân loại riêng, hồ sơ được phê duyệt và giới hạn khấu trừ.
- Đối soát tổng kỳ, lưu dấu vết công thức, lỗi theo nhân viên, so sánh lại từ snapshot dữ liệu và bộ tham số.

**Phạm vi giao diện khác phạm vi engine:** bản UI hiện tập trung kỳ lương, tham số, các trường lương/công/OT/thưởng/phụ cấp/người phụ thuộc, tính và phê duyệt minh họa, công bố phiếu lương. Engine hỗ trợ phân đoạn lương, cơ sở đóng riêng và bồi thường có kiểm soát qua JSON/API; UI chưa có form nhập riêng cho tất cả các khả năng này. Không mô tả các khả năng chỉ có ở engine là màn hình đã hoàn thiện.

## 3. Ba mốc thời gian được tách riêng

| Trường | Ý nghĩa và kiểm tra |
|---|---|
| `period` | Tháng công `YYYY-MM`; quy tắc OT và tối thiểu vùng phải phủ đủ tháng |
| `insuranceMonth` | Tháng đóng bảo hiểm khai báo tường minh; dùng chọn bộ BH, không suy từ ngày chi trả |
| `paymentDate` | Ngày nhận tiền thực tế; dùng chọn bộ PIT |

Ví dụ công tháng 11, đóng bảo hiểm tháng 11 và nhận tiền trong tháng 12 phải lưu đủ cả ba trường. Các giá trị trong employee phải khớp run. Việc khác tháng tự nó không làm engine áp thuế theo tháng công.

Fixture hiện có PIT cho ngày chi trả trong năm 2026; bảo hiểm cho tháng 07–12/2026; OT và mức tối thiểu vùng trong năm 2026. Chi trả 01/01/2027 hoặc bảo hiểm ngoài khoảng đã khai báo bị chặn. Cần bộ tham số có hiệu lực và xác nhận riêng để mở kỳ khác; không kéo dài ngầm ngày hết hiệu lực.

Engine yêu cầu `paymentMonthHistoryConfirmed`, `paymentMonthHistoryRef` và `priorPayMonthRunExists: false`. Chưa hỗ trợ cộng dồn PIT cho nhiều lần chi trả thực tế cùng pháp nhân, nhân viên và tháng nhận tiền. Nếu có lần chi trả trước, phải dừng để bổ sung cơ chế lũy kế; không lặp lại giảm trừ bản thân/người phụ thuộc cho mỗi run. Revision thay thế trước chi trả và khoản chi bổ sung sau đã trả tiền là hai tình huống khác nhau, backend phải phân biệt.

## 4. Quy tắc số học và phân bổ

Tiền input là chuỗi số nguyên VND không âm, ví dụ `"30000000"`, không phải số float, không có dấu chấm/phẩy. Tỷ lệ là integer basis points: `500` = 5%, `15000` = hệ số 1,5. Phút và số người phụ thuộc là số nguyên.

Engine dùng BigInt và phép chia hữu tỷ; từng thành phần tiền được HALF_UP về 1 VND, sau đó mới cộng. Đây là giả định chính sách **PAY-AS10 / DEC-65**, cần CFO xác nhận. Riêng giới hạn bồi thường dùng FLOOR để không làm tăng giới hạn pháp luật thêm một phần VND.

| Thành phần | Công thức |
|---|---|
| Lương một đoạn | `HALF_UP(monthlySalary × paidMinutes / scheduledMinutes)` |
| Lương kỳ | Tổng lương đã làm tròn của các đoạn |
| OT từng loại ban ngày | `HALF_UP(overtimeSalaryBasis × minutes × multiplierBps / scheduledMinutes / 10000)` |
| Đóng quỹ mỗi bên | `HALF_UP(min(approvedBase, cap) × rateBps / 10000)` khi tham gia quỹ |
| Thu nhập tính thuế | `MAX(0, taxableEarnings − employeeInsurance − personalDeduction − dependentDeduction × dependentCount)` |
| PIT | Tổng phần thu nhập trong từng bậc × tỷ lệ bậc, làm tròn từng bậc |
| Thực nhận | `grossEarnings + reimbursement − employeeInsurance − pit − advanceRepayment − damageDeduction − otherDeduction` |
| Tổng chi phí employer trong bản tính | `grossEarnings + reimbursement + employerInsurance` |

`scheduledMinutes` là phút chuẩn được phê duyệt của cả kỳ, không mặc định 26 ngày. Mẫu 10.560 phút = 22 ngày × 8 giờ chỉ là dữ liệu minh họa **PAY-AS04 / DEC-59**. `paidMinutes` gồm thời gian hưởng lương hợp lệ, có thể gồm phép hưởng lương; không gồm OT. Không tự đổi phút vắng mặt thành ngày nghỉ không lương cho mục đích BH.

Mỗi salary segment có ngày đầu/cuối, lương tháng và phút hưởng lương. Các đoạn nằm trong kỳ, xếp theo ngày, không chồng lấn; tổng phút bằng `paidMinutes`. Mẫu tăng lương từ 30 triệu lên 33 triệu tính `30m×4800/10560 + 33m×5760/10560`, làm tròn từng đoạn, được **31.636.364 VND**. Không lấy bình quân hai mức lương. Kỳ nhiều đoạn lương có OT bị chặn cho đến khi bổ sung cơ sở OT theo từng ngày/đoạn.

`regularSalary` là lương công việc theo HĐLĐ trước phân bổ, tách phụ cấp/thưởng nhập riêng. Engine so sánh lương hợp đồng và từng mức lương đoạn với tối thiểu vùng. Không so sánh tiền thực nhận hoặc lương thực tế của tháng thiếu công với toàn bộ mức lương tối thiểu tháng.

## 5. OT, khoản cộng và hoàn chi phí

OT dương cần `overtimeBasisApproved: true`, `overtimeBasisRef`, `overtimeComplianceConfirmed: true`, `overtimeComplianceRef` và `overtimeClassificationRef`. Cơ sở OT phải là tiền lương đủ điều kiện đã xác nhận theo quy định, không lấy toàn bộ gross, thưởng hoặc hoàn chi phí.

Các flag/ref chỉ mô tả lời xác nhận từ snapshot. Engine tại trình duyệt không tự kiểm tra sự đồng ý làm thêm, giới hạn giờ theo ngày/tháng/năm hay lịch ngày lễ. Backend phải đối chiếu dữ liệu nguồn và căn cứ phê duyệt. Trường hợp thiếu căn cứ bị chặn thay vì mặc định khoản OT được miễn thuế.

Fixture 2026 sử dụng `overtimeTaxTreatment: "exempt_all"` đối với OT hợp lệ theo nguồn pháp lý đã đối chiếu. Engine còn kiểm thử hai chế độ cấu hình `premium_exempt` và `fully_taxable` để chứng minh không gắn cứng quy tắc. Các goldens dùng hai chế độ đó là tình huống kỹ thuật giả lập, **không phải khuyến nghị đổi tham số 2026**.

`taxableAllowance` và `taxableBonus` là số đã được phân loại chịu thuế. `reimbursement` nằm ngoài gross chỉ khi là hoàn chi phí phục vụ công việc đủ điều kiện, có `reimbursementEvidenceRef` và `reimbursableBusinessExpenseConfirmed: true`. Không chuyển một phụ cấp tùy ý sang trường hoàn chi để giảm thuế. Catalog phụ cấp miễn thuế với hạn mức riêng chưa thuộc MVP **PAY-AS05 / DEC-60**.

## 6. Bộ tham số minh họa tháng 12/2026

Các nguồn gốc nằm trong `createSamplePolicy().sourceRefs` và danh mục Legal Evidence của gói bàn giao. Chúng cung cấp căn cứ thiết kế; trạng thái pháp lý của fixture vẫn chờ chủ nghiệp vụ và Pháp chế xác nhận.

| Nhóm | Giá trị fixture |
|---|---|
| PIT tháng, phần thu nhập tính thuế | Đến 10m: 5%; trên 10–30m: 10%; trên 30–60m: 20%; trên 60–100m: 30%; trên 100m: 35% |
| Giảm trừ | Bản thân 15,5m/tháng; người phụ thuộc đủ điều kiện 6,2m/người/tháng |
| BHXH | NLĐ 8%; employer 17% |
| BHYT | NLĐ 1,5%; employer 3% |
| BHTN | NLĐ 1%; employer 1% |
| TNLĐ-BNN chuẩn | NLĐ 0%; employer 0,5%; không tự áp mức ưu đãi |
| Trần BHXH/BHYT/TNLĐ | 50.600.000 VND theo mức tham chiếu 2.530.000 từ 01/07/2026 |
| Trần BHTN vùng I/II/III/IV | 106.200.000 / 94.600.000 / 82.800.000 / 74.000.000 VND |
| Tối thiểu tháng vùng I/II/III/IV | 5.310.000 / 4.730.000 / 4.140.000 / 3.700.000 VND |
| Hệ số OT ban ngày | Ngày thường 1,5; ngày nghỉ hằng tuần 2; ngày lễ 3 |

Tham khảo chính: Luật TNCN hợp nhất 112/VBHN-VPQH, Điều 8–10 và 29; NĐ 253/2026 Điều 26; Luật BHXH 41/2024 và NĐ 158/2025, NĐ 161/2026; Luật BHYT hợp nhất 40/VBHN-VPQH và NĐ 188/2025; Luật Việc làm 74/2025, NĐ 374/2025 và NĐ 293/2025; NĐ 58/2020; BLLĐ 2019 hợp nhất 18/VBHN-VPQH và NĐ 145/2020. Không đưa thông số NĐ 399/2026 hoặc NĐ 424/2026 có hiệu lực tương lai vào fixture tháng 12/2026.

BHTN dùng trần vùng riêng; không dùng trần BHXH cho tất cả quỹ. `insuranceBase` là cơ sở chung đã xác nhận khi `insuranceBases` trống. Có thể khai đầy đủ `insuranceBases.SI/HI/UI/OAC` để dùng cơ sở khác nhau. Mức tham chiếu tối thiểu dùng kiểm tra cơ sở BH không thay thế kiểm tra lương tối thiểu vùng của hợp đồng.

Tham gia từng quỹ phải khai báo boolean rõ; quỹ không tham gia cần `insuranceExemptionRef`. Tham chiếu không làm các trường hợp đặc biệt trở thành được hỗ trợ: từ 14 ngày nghỉ không lương, thai sản, ốm dài ngày, hưởng hưu, nhiều HĐLĐ và special profile vẫn bị chặn để xử lý theo cơ chế riêng từng quỹ.

## 7. Tạm ứng, bồi thường và thực nhận âm

Tạm ứng dương cần `advanceAuthorizationRef`. Giới hạn 30% theo Điều 102 áp cho khấu trừ bồi thường, không tự áp cho mọi khoản thu hồi tạm ứng. Tiền thực nhận âm bị chặn; engine giữ số âm và công thức để người lập thấy nguyên nhân, không tự cắt về zero hoặc âm thầm giảm khoản thu hồi.

Bồi thường dương cần đồng thời:

1. `damageAuthorizationRef`: căn cứ cho phép khoản bồi thường.
2. `damageDeductionEligibleWageBasis`: tiền lương thuộc Điều 90 trước BH/PIT đã được phân loại, không gồm thưởng thuộc Điều 104 hoặc hoàn chi phí.
3. `damageDeductionBasisApproved: true` và `damageDeductionBasisRef`: C&B/Pháp chế xác nhận cơ sở thuộc phạm vi được khấu trừ.

Giới hạn nguyên VND là:

```text
FLOOR(MAX(0, damageDeductionEligibleWageBasis − employeeInsurance − PIT) × 30%)
```

Engine thêm bound kỹ thuật `eligibleWageBasis <= regularPay + overtimePay + taxableAllowance`. Bound này không chứng minh mọi phụ cấp là tiền lương hợp lệ; chủ nghiệp vụ phải phân loại từng khoản. Không dùng gross có thưởng để tự nới giới hạn. Khi input ảnh hưởng cơ sở thay đổi, backend phải vô hiệu hóa xác nhận cũ và kiểm tra lại. Giao diện MVP chưa có form nhập bồi thường; đây là khả năng của engine/hợp đồng dữ liệu.

Ví dụ basis sau BH/PIT là 26.215.002 VND: 30% = 7.864.500,6; giới hạn đúng trong VND nguyên là **7.864.500**, không làm tròn lên 7.864.501. Goldens kiểm tra đúng biên và một đồng vượt.

## 8. Lỗi, đối soát và dấu vết

Lỗi có `code`, `field`, `message`; lỗi trong batch thêm `employeeId`. UI nên hiển thị nguyên nhân và trường cần sửa. Khi sai dữ liệu trước tính, `amounts` là `null`. Khi tính ra net âm, khoản bồi thường vượt trần hoặc cơ sở vượt bound, `ok` là false nhưng `amounts` giữ giá trị tính được để giải thích. Không được coi có `amounts` là bảng lương hợp lệ; luôn kiểm tra `ok`.

Batch lỗi một người có `totals: null`, tránh cộng riêng các người hợp lệ thành tổng trông như đủ toàn bộ kỳ. Trùng employee ID, khác pháp nhân/nhóm/kỳ/ngày trả/nguồn snapshot, sai policy version, hai chế độ payroll hoặc thiếu quyền sở hữu kỳ cũng bị chặn.

`components` giải thích lương theo công, OT, khoản cộng, bảo hiểm, PIT và thực nhận. `insuranceBreakdown` ghi cơ sở khai báo, trần, cơ sở tính, tỷ lệ và số của hai bên; `taxBands` ghi từng phần thu nhập và tiền thuế.

`inputCanonical` là toàn bộ input và policy trong JSON ổn định. **Đây không phải hash mật mã, chữ ký, cơ chế chống sửa hay bằng chứng audit.** Nó chứa dữ liệu lương nhạy cảm; không đưa vào log chung hoặc màn hình nhân viên khác. Production cần snapshot server, checksum/HMAC hoặc chữ ký theo thiết kế an toàn, phiên bản công thức, khóa quyền và lịch lưu trữ được phê duyệt.

## 9. Số liệu để thuyết trình và đối soát

Tất cả là dữ liệu giả. Mã nhân viên giữ khớp persona ứng dụng.

| Người mẫu | Gross | BH người lao động | PIT | Hoàn chi | Tạm ứng | Thực nhận | BH employer |
|---|---:|---:|---:|---:|---:|---:|---:|
| E001 — Nguyễn Minh Anh | 33.511.364 | 3.150.000 | 407.500 | 500.000 | 1.000.000 | 29.453.864 | 6.450.000 |
| E002 — Trần Anh Thư | 16.863.636 | 1.890.000 | 0 | 0 | 0 | 14.973.636 | 3.870.000 |
| E005 — Vũ Đức Minh | 85.000.000 | 5.507.000 | 6.818.600 | 0 | 0 | 72.674.400 | 11.073.000 |
| **Tổng** | **135.375.000** | **10.547.000** | **7.226.100** | **500.000** | **1.000.000** | **117.101.900** | **21.393.000** |

Chi phí employer bao gồm gross, hoàn chi và BH employer: **157.268.000 VND**. Khoản BH employer không bị trừ thêm vào thực nhận nhân viên. Ngày 25 của mẫu chỉ là giả định minh họa, không phải cam kết lịch trả lương doanh nghiệp.

## 10. Kiểm chứng và giới hạn bàn giao

Ngày 03/12/2026 đã chạy **122/122 kiểm thử PASS** của riêng engine: 21 số liệu kỳ vọng độc lập, 87 error vectors và 14 kiểm tra tích hợp/biên. Expected tiền là số literal có diễn giải tính riêng trong golden file, không được sinh bằng chính hàm cần kiểm tra. Mã số liệu chuẩn dùng `PAY-GV-01`–`PAY-GV-13`; mã biên thuế dùng `PAY-PIT-*`, lỗi dùng `PAY-E*`, kiểm tra bổ sung dùng `PAY-B*`. Không dùng lại mã gate `PAY-G01`–`PAY-G08` cho test. Phạm vi gồm biên PIT và phần VND, trần BH theo vùng, phân đoạn, OT, half-up, floor giới hạn bồi thường, cash reimbursement, missing/invalid money, net âm, năm 2027, hồ sơ đặc biệt, trùng người, sai phạm vi và tính xác định trên Node/browser UMD.

Các kiểm thử đó chứng minh số học và guard của thư viện trong phạm vi fixture. Chúng không chứng minh RBAC server, SSO, hiệu năng 5.000 người, bảo mật hạ tầng, chứng từ thật, tính hợp lệ của phê duyệt hay hoạt động gửi tiền. Giới hạn 5.000 dòng của batch là ràng buộc input, không phải kết quả load test.

### Chưa hỗ trợ và bị chặn

- Net-to-gross, quyết toán PIT năm, cá nhân không cư trú, hồ sơ nước ngoài và hợp đồng ngoài phạm vi.
- Chi trả sau chấm dứt hợp đồng hoặc nhiều lần chi trả thực tế cùng tháng cần lũy kế.
- Giờ thường ban đêm và OT ban đêm; OT trong kỳ có nhiều mức lương.
- Nghỉ không lương từ 14 ngày làm việc, thai sản, ốm dài, hưởng hưu, nhiều nơi làm việc và cơ chế bảo hiểm đặc biệt.
- Bộ tham số ngoài hiệu lực; dữ liệu không phân loại, hồ sơ hoặc phê duyệt thiếu; thực nhận âm.

### Cần backend và chủ nghiệp vụ hoàn thiện trước vận hành

| Chủ thể | Điều kiện cần hoàn tất |
|---|---|
| C&B / CHRO / CFO / Pháp chế | Xác nhận chính sách công, OT, cơ sở bảo hiểm, phân loại khoản, PIT, khấu trừ, rounding, lịch trả và người phê duyệt; phê duyệt bộ tham số theo hiệu lực |
| Backend / CIO | Server xác thực và snapshot có phiên bản; khóa nguồn M25/M26, idempotency/giao dịch, lịch sử payment month, revision thay thế và đối soát; không tin flag của client |
| CISO / DPO | Quyền truy cập lương theo nhân viên/pháp nhân; audit có bảo vệ; xử lý lưu trữ và xuất dữ liệu nhạy cảm; bỏ dữ liệu lương khỏi log chung |
| QA / Payroll | Đối soát trên dữ liệu đã ẩn danh với hệ thống đang dùng; xác nhận từng khoản/ngoại lệ; kiểm thử nghiệp vụ và UAT có chủ sở hữu |

Lifecycle tạo kỳ → tính → trình → duyệt độc lập → công bố thuộc UI/workflow và backend, không nằm trong hàm số học. Khả năng chạy các màn hình demo không thay thế việc triển khai các kiểm soát server này.
