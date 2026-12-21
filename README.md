# HRM Workspace — UX 2.0 + Payroll PAY-1.0

Bản prototype HRM tương tác, đã tái thiết kế trên source SRS 1.3 và phần mở rộng M26 tính lương nội bộ. Ngày bàn giao: **03/12/2026**. Trạng thái: **In Review — dùng dữ liệu mẫu để review nghiệp vụ và trải nghiệm**.

Bản này giữ **45 route**, sáu vai trò trải nghiệm, dữ liệu mẫu và các handler nghiệp vụ đang tồn tại. Engine tính lương giữ nguyên nội dung so với commit `c03aa46`; thay đổi tập trung vào điều hướng, phân cấp thông tin, bước tiếp theo, biểu mẫu và phản hồi khi thao tác. M25 Payroll ngoài và M26 tính lương nội bộ tiếp tục tồn tại riêng theo phạm vi đã đặc tả.


> **Nâng cấp SRS-POS-UPG 1.1 (PeopleOS):** điều hướng 6 nhóm + cổng nghiệp vụ theo quyền, đường dẫn tiếng Việt, Hộp yêu cầu hợp nhất với mã `RQ-YYYY-NNNNN`, IDP có phiên bản, Theo dõi cam kết, Ủy quyền, HR Admin tách khỏi C&B, thanh công cụ demo riêng. Build bằng `node scripts/build-upgrade.cjs`; chi tiết và phần chưa làm ở `docs/upgrade-v1.1-status.md`.
>
> **Bản vá UI/UX v2.1:** thanh dữ liệu mẫu một hàng + bảng Công cụ demo, menu sáu điểm vào, bỏ lối tắt trái quyền, dải “Đang xem”, Hộp yêu cầu gọn hơn, lịch dạng danh sách trên điện thoại. Biên bản: `docs/ux-v2.1-audit.md`; trạng thái thực hiện trong repo này: `docs/ux-v2.1-status.md`. Kiểm kê trình duyệt: `node tests/browser/inventory.cjs "<đường dẫn trình duyệt>"` (cần `npm start`).

> **Giao diện v3 (đã gộp vào `main`):** Tổng quan hai phạm vi “Của tôi” / “Nhóm của tôi”, dải chỉ số liền khối, “Cần làm trước”, Đơn chờ duyệt có ngăn chi tiết và “Tác động tới lịch nhóm”; nhãn “Bản demo” trên thanh trên 56px; sidebar 224px thu về 64px; lịch Ngày/Tuần/Tháng/Danh sách; Hộp yêu cầu đếm mỗi đối tượng một lần; đọc lại trạng thái khi phiên khác vừa xử lý. Quy chuẩn hình thức ở `src/upgrade/v3.css`. Biên bản: `docs/ux-v3-audit.md`; trạng thái trong repo này: `docs/ux-v3-status.md`.

> **v1.2 / v1.2.1 (đề xuất, chờ CCB):**
> - **Tính lương:** lỗi hiện dưới từng trường và kiểm tra phút hưởng so với lịch (PAY-BUG-02); thông báo nổi không che hộp thoại (PAY-BUG-01); có bước xác nhận kèm tóm tắt trước khi Gửi duyệt, Duyệt, Công bố (PAY-UX-03); sửa câu hoàn chi (PAY-UX-05).
> - **Hôm nay:** chỉ hiện công của chính tài khoản (P0).
> - **Hồ sơ lương:** tách khỏi Dữ liệu kỳ và lưu theo phiên bản hiệu lực (PAY-UX-04).
>
> Bộ tính `payroll-engine.js` không đổi. Không có thanh toán hay kế toán. Nguồn yêu cầu: Phụ lục D của `SRS_PeopleOS_HRM_v1.1_kem_de_xuat_v1.2.1.md`. Trạng thái và phần chưa làm: `docs/payroll-v1.2-status.md`.

## Chạy source

Cần Node.js >=22. Không có dependency npm hoặc bước build frontend.

```sh
npm test
npm run check
npm start
```

Mở <http://127.0.0.1:5173/#/dashboard>. `npm start` chỉ phục vụ thư mục `dist/` trên máy cục bộ; đổi cổng qua biến `HRM_DEMO_PORT`. Dừng bằng `Ctrl+C`.

Bản HTML tự chứa trong gói bàn giao dùng để mở nhanh trên máy tính. Để dùng trên điện thoại hoặc nhiều thiết bị, nhóm triển khai cần phục vụ `dist/` tại URL HTTPS của họ. `localhost` trên laptop không phải địa chỉ truy cập từ điện thoại.

## Cách dùng giao diện mới

Chọn **Vai trò trải nghiệm** ở phía trên. Đây là bộ chuyển persona mẫu, không phải đăng nhập hoặc phân quyền phía server.

| Điểm vào | Dùng khi nào |
|---|---|
| Tổng quan | Xem việc cần làm tiếp, tình trạng cá nhân hoặc phạm vi phụ trách |
| Hộp yêu cầu | Theo dõi yêu cầu của mình hoặc mở yêu cầu đúng thẩm quyền để quyết định |
| Công việc & thời gian | Công việc, dự án, ngày làm việc, ca, nghỉ phép và bảng giờ |
| Hồ sơ & tuyển dụng | Hồ sơ cá nhân/nhân sự, tuyển dụng, thử việc và nghỉ việc |
| Hiệu suất & năng lực | Năng lực, mục tiêu, check-in, đánh giá, hiệu chuẩn và phúc khảo |
| Phát triển & gắn kết | IDP, đào tạo, nghề nghiệp, kế nhiệm, ghi nhận và khảo sát |
| Lương & đãi ngộ | Đối soát công, tính lương nội bộ, hồ sơ/chính sách lương, phiếu và đãi ngộ |
| Thông tin & hỗ trợ | Sổ tay, trung tâm hỗ trợ |
| Báo cáo & quản trị | Báo cáo, nhập dữ liệu, quyền riêng tư, bảo mật, audit và tuyến duyệt |

Menu chỉ hiển thị route mà persona hiện tại được phép mở. Một số màn hình dùng chung cho nhiều vai trò nhưng giới hạn hành động theo trạng thái và người chịu trách nhiệm. Tìm kiếm hỗ trợ tiếng Việt có/không dấu; kết quả công việc mở đúng bản ghi.

### Hành trình nên thử

1. **Nghỉ phép:** Nhân viên gửi đơn → theo dõi số dư/giữ chỗ → Quản lý mở căn cứ, đọc lý do và quyết định → Nhân viên xem lại. Yêu cầu hủy cần quyết định riêng; xử lý lặp không hoàn phép nhiều lần.
2. **Công việc:** Mở việc của mình → nộp minh chứng → người nghiệm thu độc lập chấp nhận → dùng phiên bản đã nghiệm thu làm minh chứng mục tiêu/IDP. Liên kết không tự tăng điểm hoặc tự hoàn tất IDP.
3. **Tính lương nội bộ:** Nhân sự tạo kỳ → tính và đọc giải thích → gửi duyệt → Điều hành duyệt đúng phiên bản → Nhân sự công bố → Nhân viên mở phiếu của mình, tải phiếu mẫu hoặc gửi thắc mắc.
4. **Nhập dữ liệu và quản trị:** Nhân sự kiểm tra CSV mẫu; mở lỗi từng dòng, lọc và phân trang → xác nhận thao tác phù hợp. Quyền, workflow và AI vẫn giữ các bước quyết định độc lập sẵn có.
5. **Biểu mẫu:** Thử gửi thiếu trường bắt buộc; lỗi hiển thị tại trường và đưa focus về chỗ cần sửa. Khi đóng/quay lại form đã sửa, chọn Tiếp tục nhập hoặc Bỏ thay đổi.

Để trình diễn kết quả lương đã đối chiếu, giữ dữ liệu mẫu mặc định: kỳ 12/2026, ngày trả 25/12/2026, ba hồ sơ. Tổng gross **135.375.000 đồng**, net **117.101.900 đồng**; E001 net **29.453.864 đồng**. Đây là kết quả của dữ liệu và chính sách mẫu trong gói, không phải tính toán áp cho hồ sơ nhân sự thật.

## Kiểm chứng bản này

| Nhóm kiểm tra | Kết quả và phạm vi |
|---|---|
| Automated | 203/203 test PASS, không bỏ qua; gồm 158 test engine/workflow nền và 45 test UX |
| Cấu trúc | 632 checks PASS: cú pháp, tài nguyên, trace và route theo các quy tắc của script |
| Responsive | 180 lượt: 45 route × 320/390/768/1280 px; không có render error hoặc tràn ngang toàn trang |
| Browser nghiệp vụ | 13/13 kịch bản trọng điểm PASS: tìm việc, lỗi form, nội dung chưa lưu, phép, chuỗi lương/phiếu/thắc mắc, menu mobile, lý do duyệt, xóa bảng giờ và bàn phím |
| Bảo toàn | Không bỏ view/action/form cũ; dữ liệu mặc định nghiệp vụ giữ nguyên; thêm các giá trị bộ lọc UI; engine lương có SHA-256 không đổi |

Bằng chứng trong `docs/ux-verification-report.md`, `docs/ux-release-status.json` và thư mục `validation/` của gói bàn giao. Script cấu trúc vẫn in 56 UI/25 module/42 view của trace SRS 1.3 nền; đó **không phải** tổng màn hình của bản mở rộng này. Runtime hiện tại có 45 route, bao gồm ba route bổ sung cho M26.

Các test Node sử dụng module/dispatcher thật với DOM giả lập. Responsive được đo trong khung Chrome có chiều rộng CSS xác định, với vai trò được phép đại diện cho mỗi route. 13 luồng trọng điểm không tương đương bấm thủ công tất cả biến thể của mọi nút. Chưa có UAT khách hàng, chứng nhận accessibility, kiểm thử thiết bị thật/Safari, tải nhiều người dùng hoặc kiểm thử bảo mật backend.

## Dữ liệu và giới hạn

Ứng dụng lưu dưới key `peopleos-upg11-v1` (từ bản nâng cấp SRS-POS-UPG 1.1) để các vai trò chia sẻ cùng dữ liệu demo trong một trình duyệt. Dữ liệu không đồng bộ giữa các thiết bị, trình duyệt hoặc origin. Mỗi lần review nên dùng một tab; bản demo không hòa giải các thay đổi đồng thời từ nhiều tab. Khôi phục dữ liệu mẫu đặt lại trạng thái demo sau bước xác nhận.

Mọi nội dung nhập thử phải là dữ liệu giả. Không có backend/API phục vụ thật, DB dùng chung, SSO Microsoft Entra ID, MFA thật, email bên ngoài, chuyển tiền, khai thuế hoặc nộp bảo hiểm. OpenAPI/SQL là hợp đồng và thiết kế đề xuất cho dev; chưa phải HTTP service/migration đã triển khai. Công bố phiếu chỉ thay đổi dữ liệu demo, không thực hiện trả lương.

`productionReady=false`. Các tham số lương, quyền phê duyệt và giả định nghiệp vụ giữ trạng thái In Review cho chủ nghiệp vụ xác nhận. UX 2.0 không tự nâng BRD/SRS lên Approved, không thay mã yêu cầu và không biến mọi FR được ánh xạ thành chức năng hoàn chỉnh. Đọc `docs/prototype-implementation-status.json` và `docs/payroll-prototype-status.json` để biết độ sâu từng phần.

## Cấu trúc và thay đổi

`dist/index.html` là một file tự chứa: mọi CSS/JS được inline thành các khối `<style>`/`<script data-source="<tên>">`. Tên tệp trong bảng dưới là giá trị `data-source`; `scripts/inline-sources.cjs` cho phép check và test đọc từng khối.

| Tệp/thư mục | Vai trò |
|---|---|
| `dist/redesign.js`, `.css` | IA V3.0: dashboard theo vai trò, nhóm menu theo công việc, thanh điều hướng mobile |
| `dist/app.js` | Điều hướng, persona, tìm kiếm, modal, dispatcher và lưu trạng thái |
| `dist/core.js` | Dashboard theo vai trò, Hộp yêu cầu, hồ sơ, sổ tay, hỗ trợ, nghỉ việc |
| `dist/ops.js` | Công/ca/phép, công việc, dự án, timesheet, đối soát nguồn Payroll |
| `dist/talent.js`, `dist/governance.js` | Năng lực, hiệu suất, phát triển và quản trị |
| `dist/payroll-engine.js` | Engine tính toán nguyên bản PAY-1.0 |
| `dist/payroll-internal.js`, `.css` | Workflow, giải thích và giao diện M26 |
| `dist/ux.css`, `dist/ux.js` | Token/component giao diện, trạng thái biểu mẫu và bảng dùng chung |
| `docs/ux-*-audit.md` | Bằng chứng trước/sau cho từng nhóm UI |
| `tests/` | Kiểm thử nghiệp vụ và UX, không cần cài package |
| `scripts/` | Kiểm tra cấu trúc và server phát triển |

## Nhận source và áp patch

`source/` trong ZIP là bản đã ghép, **không áp patch thêm lên source đó**. Hai patch độc lập trong gói:

- UX-only: áp lên commit `c03aa46` đã có M26 PAY-1.0.
- Payroll + UX: áp lên commit `ef7bdeb6b7d664e4e7c81d92af8b4e0e609f544b`, bản SRS 1.3 trước M26.

Chọn đúng base rồi chạy `git apply --check` trước khi áp. Nếu dev đã có thay đổi khác, review và ghép xung đột trên nhánh riêng. Không bỏ guard nghiệp vụ hoặc đổi mã để ép patch. Chi tiết và hash nằm trong README/MANIFEST của gói bàn giao. Hợp đồng lương và các giả định nằm trong `README_PAYROLL_PATCH.md` và `docs/payroll-*`.

## Triển khai

Bản UX 2.0 này chưa được push lên GitHub hoặc triển khai thành URL công khai. Hồ sơ triển khai cũ trong `docs/deployment-status.json` là lịch sử trước M26/UX 2.0, không chứng minh website cũ đã có bản vá này.

Source có sẵn `vercel.json` cho site tĩnh với thư mục phục vụ `dist/`, không cần secret hoặc dependency. Sau khi nhóm triển khai đưa source vào tài khoản/repository của họ, phải ghi URL thực và commit thực tế rồi kiểm tra lại các luồng trên môi trường đó. Không nhập dữ liệu thật vào prototype chỉ vì đã có URL HTTPS.
