# HRM Workspace — prototype theo SRS 1.3

Prototype tương tác bằng HTML, CSS và JavaScript, phục vụ review các hành trình nhân sự từ vận hành hằng ngày đến năng lực, hiệu suất và phát triển. Dữ liệu trong ứng dụng là dữ liệu mẫu; thay đổi được lưu trong trình duyệt đang sử dụng.

**Phiên bản gói nguồn:** 0.1.0 · **Ngữ cảnh demo:** 03/12/2026 · **Căn cứ:** SRS_HRM_System_V1.3_InReview.docx và HRM_Requirements_Register_V1.3_InReview.xlsx.

**Bản chạy đã xác minh ngày 03/12/2026:** https://zippy-crater-debhuy5.tmp.now/ — triển khai trực tiếp qua Vercel Drop, hiện là temporary/unclaimed. Chủ tài khoản cần nhận dự án bằng Claim Project trên trang kết quả Vercel trước khi hết hạn để giữ website. GitHub chưa kết nối và chưa có repository remote; không có pipeline GitHub→Vercel tự động. Chi tiết ở `docs/deployment-status.json`. URL claim riêng không lưu trong mã nguồn.

## Chạy nhanh

Cần Node.js 22 trở lên. Bộ kiểm tra đã được chạy bằng Node.js 24. Không có dependency npm và không cần bước build.

```sh
npm run check
npm test
npm start
```

Mở <http://127.0.0.1:5173/#/dashboard>. Server phát triển chỉ lắng nghe trên máy cục bộ. Nhấn `Ctrl+C` để dừng. Có thể đổi cổng bằng biến `HRM_DEMO_PORT`.

| Lệnh | Mục đích |
|---|---|
| `npm start` | Phục vụ nguyên thư mục `dist/` bằng HTTP, không cài package |
| `npm run check` | Kiểm tra cú pháp toàn bộ JavaScript, tài nguyên HTML/CSS, thứ tự tải script, mã UI/module, tham chiếu FR/UC, route và tính đồng bộ hai bản traceability |
| `npm test` | Chạy các test tích hợp trên module và event dispatcher thực, dùng Node test runner và DOM giả lập |

Route dùng fragment, ví dụ `/#/leave`, nên không cần rewrite mọi URL về `index.html`. Chạy qua HTTP như hướng dẫn trên để có origin lưu trữ nhất quán.

## Cách trải nghiệm

Chọn vai trò ở góc trên bên phải. Việc đổi vai trò phục vụ review và không phải thao tác đăng nhập. Thanh điều hướng và các hành động sẽ thay đổi theo vai trò được chọn.

| Vai trò | Phạm vi thử điển hình |
|---|---|
| Nhân viên | Trang làm việc, hồ sơ cá nhân, ra/vào ca, yêu cầu nghỉ phép, công việc, timesheet, mục tiêu, IDP, quyền dữ liệu và phiếu lương mẫu |
| Quản lý | Yêu cầu của nhóm, nghiệm thu sản phẩm, duyệt mục tiêu/IDP và các tình huống đánh giá |
| Nhân sự | Danh sách nhân sự, nhập CSV mẫu, tuyển dụng, đào tạo, công/nguồn công, đối soát Payroll, sổ tay và cấu hình tuyến duyệt |
| DPO | Sổ yêu cầu dữ liệu, thẩm định sự cố và xác nhận lớp một trong kịch bản quản trị AI |
| Bảo mật | Đề xuất thay đổi quyền, nhật ký và diễn tập sự cố |
| Điều hành | Quyết định độc lập theo tuyến được phân công, cấu hình workflow, quản trị AI và các màn hình hoạch định |

Các persona gộp một số vai trò để review. RBAC sản xuất vẫn cần tách HR Operations, C&B, L&D, Data Steward và các thẩm quyền chuyên môn theo SRS.

### Các hành trình nên thử

1. **Nghỉ phép:** Nhân viên gửi đơn → xem phần số dư được giữ chỗ → Quản lý duyệt → Nhân viên yêu cầu hủy → Quản lý quyết định hủy. Số dư chỉ hoàn sau quyết định hợp lệ; quyết định lặp không hoàn thêm lần nữa.
2. **Công việc đến minh chứng:** Nhân viên nộp sản phẩm → người nghiệm thu độc lập chấp nhận → liên kết phiên bản được nghiệm thu vào mục tiêu hoặc IDP. Liên kết không tự tăng điểm hiệu suất hay tự hoàn tất IDP.
3. **Mục tiêu:** Thử gửi khi thiếu 3 mục tiêu hoặc tổng trọng số chưa đủ 100%; sau khi hợp lệ, gửi và chuyển Quản lý duyệt. Mục tiêu đã duyệt không được sửa trực tiếp.
4. **Nguồn công đến Payroll:** Nhân sự chọn nguồn chuẩn và xử lý ngoại lệ trước khóa kỳ → tạo lô snapshot → người duyệt độc lập chấp thuận. ACK mô phỏng chỉ thể hiện tiếp nhận, không đồng nghĩa phiếu lương đã được duyệt/công bố.
5. **Sổ tay:** Mở tài liệu mà chưa xác nhận → thực hiện xác nhận đúng phiên bản → phát hành phiên bản khác để xem trạng thái xác nhận mới. Mở/đọc không tự trở thành consent. Bộ lập lịch kích hoạt phiên bản có hiệu lực tương lai chưa được triển khai.
6. **Quản trị:** Thử đề xuất quyền hoặc workflow rồi tự duyệt; hành động phải bị chặn. Với AI, đổi sang kịch bản V3.0, thử AIR 0,80 và 0,79, sau đó DPO/Điều hành xác nhận hai lớp khi đủ điều kiện.

Cuối mỗi trang có **Khôi phục dữ liệu mẫu**. Thao tác này yêu cầu xác nhận và đặt lại toàn bộ trạng thái demo trong trình duyệt hiện tại, bao gồm yêu cầu và nhật ký mẫu.

## Phạm vi có thể quan sát

| Nhóm | Hành vi có trong prototype | Giới hạn |
|---|---|---|
| Không gian làm việc và ESS | Điều hướng theo persona, tìm màn hình, hồ sơ mẫu, yêu cầu cập nhật, thông báo và hộp phê duyệt | Không có quản lý tài khoản hay thông báo ngoài ứng dụng |
| Công, nghỉ phép, công việc, dự án, timesheet | Form, thay đổi trạng thái, kiểm tra biên, giữ/hoàn phép, nghiệm thu và liên kết minh chứng | Lịch/giờ, số dư, hạn mức và nguồn tích hợp là cấu hình hoặc dữ liệu mô phỏng |
| Năng lực, hiệu suất và phát triển | Mục tiêu, check-in, đánh giá, kết quả, IDP, đào tạo và các tình huống liên quan | Độ sâu triển khai khác nhau giữa các màn hình; một số biểu đồ và danh sách dùng số liệu mẫu |
| Talent và đãi ngộ | Tuyển dụng/thử việc, nghề nghiệp, kế nhiệm, đề xuất đãi ngộ trong phạm vi review | Không tính lương, thuế hay BHXH; không chạy sàng lọc AI thật |
| Nhập dữ liệu và quản trị | Kiểm tra CSV bốn cột, ngưỡng 98%, rollback một giờ, DSR, sự cố T0+72 giờ, workflow có phiên bản, Kill Switch mô phỏng | Không nhập dữ liệu sản xuất, không xóa dữ liệu thật, không thông báo cơ quan quản lý |

**Đây chưa phải HRM vận hành thực tế.** Chưa có backend/API, cơ sở dữ liệu dùng chung, SSO Microsoft Entra ID, MFA thật, lưu trữ tài liệu sản xuất, tích hợp Payroll/LMS/Microsoft 365, dịch vụ gửi email, hàng đợi, tác vụ nền hoặc kho audit bất biến. Màn hình xác thực phiếu lương là bước mô phỏng. Quyền được kiểm tra ở giao diện và handler trình duyệt không thay thế xác thực/phân quyền phía server.

## Dữ liệu và trạng thái

Ứng dụng dùng `localStorage` với key `hrm-srs13-prototype-v1`. Các persona trong cùng trình duyệt chia sẻ trạng thái demo để có thể thử hành trình gửi–duyệt. Dữ liệu không tự đồng bộ giữa thiết bị, trình duyệt hoặc origin; chế độ riêng tư và việc xóa dữ liệu trình duyệt có thể làm mất thay đổi.

Chỉ nhập dữ liệu giả để thử luồng. Repository và website không cần mật khẩu nhân sự, token dịch vụ, khóa bí mật hoặc biến môi trường. Các nút xuất tệp tạo tài liệu mẫu ngay trong trình duyệt; chúng không tải hồ sơ từ hệ thống thật.

## Truy vết SRS và bằng chứng kiểm tra

- [docs/traceability.json](docs/traceability.json): ánh xạ **56 UI nguồn, 25 phân hệ và 41 route nghiệp vụ**; có FR/UC, vai trò và vị trí nguồn. Ứng dụng có thêm route `coverage` để review, tổng cộng 42 route view.
- [docs/srs-prototype-review.md](docs/srs-prototype-review.md): phạm vi mô phỏng, 20 ràng buộc và 12 kịch bản review theo SRS.
- `dist/traceability.js`: bản dữ liệu dùng cho màn hình Phạm vi prototype. `npm run check` đối chiếu bản này với JSON trong `docs/`.
- `tests/workflows.test.cjs`: test tự động dùng logic và event dispatcher của bản phát hành, không chép lại thuật toán nghiệp vụ vào test.

Một route có thể đại diện cho nhiều UI thông qua tab hoặc modal. Ánh xạ UI/FR không chứng minh toàn bộ **148 FR** đã được triển khai. Bảng trạng thái tại [docs/prototype-implementation-status.json](docs/prototype-implementation-status.json) phân loại 56 UI: **20 có luồng tương tác, 30 mô phỏng một phần, 6 ở mức minh họa/chưa có đầy đủ workflow nguồn**. Trạng thái này đã được đồng bộ vào bảng truy vết của ứng dụng. Kết quả test tự động không tự chuyển tất cả kế hoạch PQA thành Đạt.

Kết quả kiểm tra gói nguồn ngày 03/12/2026: `npm run check` đạt; `npm test` đạt **12/12 test**. Bộ test bao gồm render các tổ hợp route/vai trò, ra ca độc lập với công việc, số dư phép và xử lý lặp, thẩm quyền duyệt, phiên bản minh chứng, timesheet, snapshot Payroll, nghỉ việc đúng thời điểm, khóa mục tiêu và DSR. Đã kiểm tra trực quan trên trình duyệt desktop và trong iframe rộng 390 px; đã thực hiện gửi–duyệt phép qua hai persona và liên kết minh chứng đã nghiệm thu, ghi trong [docs/verification-report.md](docs/verification-report.md). Đây chưa phải kiểm thử thiết bị thật, accessibility đầy đủ, tải đồng thời, an ninh backend hoặc UAT.

## Đưa lên GitHub và Vercel

Gói nguồn có cấu hình để triển khai lâu dài qua GitHub/Vercel sau khi kết nối đúng tài khoản. Bản chạy tạm phía trên được tạo qua Vercel Drop; muốn giữ dự án và tiếp tục cập nhật, chủ tài khoản cần hoàn tất bước Claim Project.

1. Đưa toàn bộ gói nguồn này vào repository GitHub được chọn. Giữ `dist/`, `docs/`, `scripts/`, `tests/`, `package.json`, `vercel.json` và workflow CI. Không chỉ đưa riêng thư mục `dist/` nếu muốn giữ truy vết và kiểm thử.
2. Chạy `npm run check` và `npm test`. Workflow `.github/workflows/check.yml` cũng chạy hai lệnh này khi push/pull request; workflow không chứa bước deploy hoặc secret.
3. Trong Vercel, import repository và cấu hình theo bảng dưới. `vercel.json` đã lưu các giá trị cần thiết.
4. Sau khi deployment hoàn tất, mở URL nhận được, thử `/#/dashboard`, `/#/leave`, đổi vai trò và kiểm tra tải lại. Ghi URL thực và commit đã triển khai vào hồ sơ bàn giao.

| Thiết lập Vercel | Giá trị của gói này |
|---|---|
| Root Directory | Thư mục gốc chứa `package.json` và `vercel.json` |
| Framework Preset | Other (`framework: null`) |
| Install Command | Để trống; không có dependency |
| Build Command | Để trống; HTML/CSS/JavaScript được phục vụ nguyên trạng |
| Output Directory | `dist` |
| Environment Variables | Không cần |

Chỉ nội dung `dist/` được phục vụ làm website theo cấu hình này. Tài liệu Vercel về [cấu hình tĩnh](https://vercel.com/docs/project-configuration/vercel-json) xác định `framework: null` là Other và hỗ trợ `outputDirectory`; phần [Skip Build Step](https://vercel.com/docs/builds/configure-a-build#skip-build-step) hướng dẫn bỏ bước build với dự án HTML/CSS/JavaScript tĩnh. Các nguồn được đối chiếu ngày 03/12/2026.

## Cấu trúc nguồn

| Vị trí | Nội dung |
|---|---|
| `dist/index.html`, `styles.css`, `favicon.svg` | Khung trang, giao diện responsive và biểu tượng |
| `dist/app.js` | App shell, route, persona, modal, dispatch và lưu trạng thái |
| `dist/core.js` | Dashboard, hồ sơ, phê duyệt, sổ tay, nghỉ việc và phạm vi prototype |
| `dist/ops.js` | Công, ca, nghỉ phép, công việc, dự án, timesheet và Payroll mẫu |
| `dist/talent.js` | Năng lực, hiệu suất, phát triển và hoạch định |
| `dist/governance.js` | Import, privacy, security, audit, incidents, workflows và AI mẫu |
| `docs/` | Truy vết và kế hoạch review |
| `scripts/` | Kiểm tra gói nguồn và server cục bộ, chỉ dùng Node builtins |
| `tests/` | Kiểm tra tích hợp trạng thái và handler |

Khi sửa yêu cầu hoặc hành vi, cập nhật code, truy vết liên quan và test phù hợp với thay đổi; giữ nguyên mã FR/UC/UI nguồn. Việc nâng thành hệ thống vận hành cần thiết kế API, mô hình dữ liệu, kiểm soát truy cập phía server, tích hợp thật và nghiệm thu nghiệp vụ riêng.
