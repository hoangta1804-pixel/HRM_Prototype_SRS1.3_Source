# PeopleOS HRM v1.2 / v1.2.1 (đề xuất): trạng thái thực hiện trong repo

**Nguồn yêu cầu:** Phụ lục D của `SRS_PeopleOS_HRM_v1.1_kem_de_xuat_v1.2.1.md`.

**Trạng thái mọi mục:** Đề xuất, chờ CCB. Mã `FR-PAY12-xx`, `LR-xx`, `HOT-xx` là mã làm việc, chưa được cấp chính thức.

**Phạm vi:**
- Chỉ môi trường demo, dữ liệu giả, chạy trong trình duyệt (localStorage); không có máy chủ.
- Bộ tính `payroll-engine.js` **không bị sửa**.
- Không đổi quyền thật, quy tắc duyệt, mã hồ sơ hay đường dẫn cũ.
- Không có thanh toán, kế toán hay kết nối ngân hàng.

## 1. Đã làm

| Mục | Yêu cầu | Cách làm | Tệp |
|---|---|---|---|
| PAY-BUG-01 · FR-PAY12-02 | Thông báo nổi không che nút Lưu/Hủy của hộp thoại | Mở hộp thoại thì dọn thông báo nổi của màn trước. Khi hộp thoại đang mở, thông báo mới hiện ở đầu màn hình. Chân Lưu/Hủy cố định ở đáy vùng cuộn và có chừa khoảng cuộn. | `app.js` (`openModal`), `payroll-v12.css` |
| PAY-BUG-02 · FR-PAY12-01 | Kiểm tra dữ liệu kỳ trước khi lưu | Phút hưởng là số nguyên trong khoảng 0 đến phút lịch. Lịch 0 phút đi nhánh lịch đặc biệt: không lưu, không chia cho 0, không tự gán đủ công. Thông báo đúng câu, kèm giờ và phút, và giữ giá trị đang nhập. Ô tiền nhận dạng `30.000.000` và lưu thành `30000000`. Dưới ô phút hưởng có gợi ý “Tối đa 10.560 phút (176 giờ) theo lịch”. Lỗi hiện dưới từng trường, kèm vùng tóm tắt có nút đi tới trường sai, không dùng thông báo nổi. Sửa khi kỳ còn Nháp không tạo bản điều chỉnh. Chốt kiểm soát toàn kỳ ở engine giữ nguyên. | `payroll-v12.js` |
| PAY-UX-03 · FR-PAY12-03 | Xác nhận trước khi Gửi duyệt, Duyệt, Công bố | Bản tóm tắt gồm: pháp nhân, nhóm lương, kỳ, phiên bản, số người, tổng thu nhập, tổng thực nhận, ngày trả, chênh lệch so với bản trước, thắc mắc còn mở, biến động lớn (ngưỡng minh họa 30%) và hậu quả của bước. Nút ghi rõ việc sẽ làm, ví dụ “Gửi duyệt bản V1”, “Duyệt bản V2”, “Công bố 3 phiếu”. Mã xác nhận gắn với bản, trạng thái và chữ ký bản tính. Nếu dữ liệu đổi trong lúc xác nhận thì từ chối và báo bản hiện tại. Bấm lặp chỉ cho một kết quả, một sự kiện. Hộp Trả lại nêu người nhận (người lập). | `payroll-v12.js` |
| PAY-UX-05 | Bỏ chữ lặp “Tổng thu nhập thu nhập”, viết lại câu hoàn chi | Sửa ở lớp hiển thị; câu tiếng Anh của engine giữ nguyên. | `build-upgrade.cjs` mục 6 |
| P0 Hôm nay (v1.2.1 mục 8) | Không hiện công của E001 cho người khác | Lớp `HRMAttendanceScope.read(C, nv, mụcĐích)` với bốn mục đích:<br>• `self`: chỉ người được liên kết với tài khoản.<br>• `reconcile`: cần C&B **và** phân công trong `reconAssignments`; thu hồi phân công là mất quyền.<br>• `approval`: quản lý trực tiếp.<br>• `export`: luôn từ chối.<br>HR Admin và Điều hành không có quyền đọc mặc định. Mỗi lần đọc công người khác ghi vào `attendanceAccessLog` (không ghi giờ công). Hàm trả về bản sao.<br>Trang Hôm nay có bốn trạng thái. E001 giữ nguyên luồng cá nhân; vai trò khác chỉ xem; C&B có nút “Mở Đối soát kỳ công”. Ô “Ca hôm nay” ở Tổng quan đọc cùng lớp dữ liệu. Hôm nay không còn dải “Đang xem”. | `attendance-scope.js`, `app.js`, `upgrade.js` |
| PAY-UX-04 · FR-PAY12-07 (v1.2.1 mục 9) | Tách Dữ liệu kỳ khỏi Hồ sơ lương | `profiles` chỉ giữ dữ liệu dài hạn, kèm `effectiveFrom`, `effectiveTo` và `history`. Dữ liệu từng kỳ nằm ở `periodInputs[YYYY-MM][mãNV]`.<br>Chuyển đổi dữ liệu cũ chạy một lần, có chạy thử, báo cáo trước/sau (`balanced`), có `rollback`, và không chạm kỳ đã tạo.<br>Mỗi lần sửa hồ sơ tạo một phiên bản mới theo ngày áp dụng, bắt buộc lý do và chặn chồng thời gian.<br>Lập kỳ chỉ lấy dữ liệu của đúng kỳ và từ chối mã bản công của kỳ khác. Kỳ chưa có nguồn để trống phút công và hiện “Chưa có nguồn công”.<br>Chặn tính khi thiếu nguồn hoặc chính sách không phủ kỳ.<br>Có thêm `importLines` (chống ghi trùng theo `sourceTxId`) và `salarySegments` (ngày giáp ranh thuộc phiên bản mới). | `payroll-period-data.js` |

**Thứ tự nạp:**
1. `payroll-internal.js` (mở `internals`)
2. `payroll-period-data.js`
3. `payroll-v12.js`
4. `attendance-scope.js`
5. `upgrade.js`
6. `app.js`

`node scripts/build-upgrade.cjs` có thể chạy lại nhiều lần và cho cùng kết quả.

**Hoàn tác:**
- **P0:** gỡ mục 7 trong `scripts/build-upgrade.cjs` và đưa `'attendance'` trở lại `SCOPE_ROUTES` trong `app.js`.
- **Dữ liệu kỳ trong trình duyệt:** `HRMPayrollPeriod.rollback(HRM)`.

## 2. Kiểm thử (21/12/2026, Node 24, Microsoft Edge headless qua CDP)

### Tự động
- `npm test`: **280/280 đạt**. Gồm 260 ca cũ và 20 ca mới:
  - 9 ca V12 trong `payroll-workflow.test.cjs`
  - 5 ca trong `attendance-scope.test.cjs`
  - 6 ca trong `payroll-period.test.cjs`
- `npm run check`: **613 đạt**.

### Ca cũ đã đổi mục đích, theo đúng đặc tả
- **`UXV21-SCOPE-01`:** không vai trò nào thấy dải “Đang xem” ở Hôm nay; Nghỉ phép và Ghi thời gian giữ nguyên.
- **`V3-DASH-04`:** ô “Ca hôm nay” theo dữ liệu HOT-03:
  - E003: 09:12
  - E008: “Bạn chưa có lịch làm việc hôm nay”
  - E006: chưa liên kết hồ sơ nhân sự
  - E002: có ca, chưa ghi công
- **`PAY-WF-16`:** kỳ 10/2026 nạp dữ liệu riêng (`ATT-DEMO-202610-V1`), không mượn mã công tháng 12.
- **Bộ khởi động test lương:**
  - `click()` mô phỏng “bấm + xác nhận”; `rawClick()` chỉ bấm.
  - Hồ sơ dài hạn cần ngày áp dụng và lý do.

### Trình duyệt (cần `npm start`)
- `node tests/browser/pay-bug-01.cjs "<trình duyệt>"`: **20/20 lượt đạt**. Gồm 5 bề rộng, 100% và 200%, chuột và bàn phím.
- `node tests/browser/p0-today.cjs "<trình duyệt>"`: **8/8 lượt đạt**. Đổi tài khoản, Quay lại và Tiến: 7/7.
- `node tests/browser/inventory.cjs "<trình duyệt>"`, ở 7 kích thước từ 360 đến 1440 px:
  - Mỗi kích thước 235 lượt, cuộn ngang 0, thanh trên 56px.
  - Số màn theo vai trò giữ nguyên: 28, 33, 38, 34, 31, 33, 38.

### Số liệu mẫu giữ nguyên (V12-TC07, kiểm tra cả sau chuyển đổi)
- Tổng thu nhập: 135.375.000 đ
- Tổng thực nhận: 117.101.900 đ
- E001: 29.453.864 đ
- E002: 14.973.636 đ
- E005: 72.674.400 đ

Đây chỉ là phép phát hiện thay đổi ngoài ý muốn, **không phải bằng chứng đúng luật**.

## 3. Chưa làm (không tính là đạt)

| Mục | Lý do |
|---|---|
| FR-PAY12-04, 05, 06, 08…19 | Chờ CCB mở phạm vi CR-UPG-03 hoặc chờ Pháp chế; ví dụ khóa trùng quyền hưởng, nhập tệp/API, “Việc còn thiếu”, bàn giao, ca đêm, thuế OT, thanh toán, kế toán. |
| HOT-08…16 | Chờ quyết định Pháp chế / CCB. Engine hiện **chặn** OT đêm. |
| Màn “Kỳ lương → Chuẩn bị → Dữ liệu kỳ” đầy đủ | Chưa có màn nhập hay đồng bộ tệp, bộ lọc “Chỉ dòng lỗi” và tự sinh phân đoạn lương khi lập kỳ. Mới có hàm và ca kiểm thử. Chờ C&B xác nhận dữ liệu nào được kế thừa. |
| Lịch, Nghỉ phép, Ghi thời gian | Vẫn hiện dữ liệu E001 cho người xử lý. Lịch không có dải “Đang xem”. Cần người phụ trách phân quyền quyết định đây là màn đội hay màn cá nhân. |
| Kiểm soát phía máy chủ, hai tab/hai người thật, thiết bị thật, bàn phím ảo | Bản mẫu không có máy chủ. Mức 200% được mô phỏng bằng viewport ½ và DPR 2. |

Đạt toàn bộ ca mô phỏng **không** cấp phép trả lương thật.
