# Bản vá UI/UX toàn hệ thống PeopleOS HRM · v2.1 — biên bản thực hiện và kiểm tra

Nhánh `ux-v2.1-patch`, tách từ `2384e68` (SRS-POS-UPG 1.1). Ngày 17/12/2026. Bản vá **chưa được phát hành**, không triển khai lên Vercel hay môi trường đang dùng; mọi kiểm thử chạy trên máy chủ cục bộ `127.0.0.1` với dữ liệu giả.

## 1. Tóm tắt

- Phạm vi: lớp giao diện — shell, điều hướng, thành phần dùng chung và các màn ghi “Đã sửa” hoặc “Một phần” ở mục 5. Không đổi framework, hợp đồng dữ liệu, mã bản ghi, URL cũ, tham số, quy tắc duyệt, xác thực, cách tính lương, ngưỡng ẩn danh, khóa dữ liệu; không cấp thêm quyền.
- Số màn mở được theo vai trò 0–6 giữ đúng mốc **28, 33, 38, 34, 31, 33, 38** ở cả 7 kích thước (không thêm/bớt liên kết để khớp số).
- Kết luận 48 đường dẫn: **15 đã sửa và kiểm thử · 20 đã kiểm tra, giữ nguyên · 6 một phần · 7 chưa sửa / chưa xác minh**. Không tính mục chưa chạy là đạt.
- Kiểm thử: `npm test` 245/245 đạt (227 ca cũ + 18 ca v2.1); `npm run check` đạt (606 kiểm tra cấu trúc); kiểm tra trình duyệt thật 121 ca, 121 đạt, 0 lỗi; kiểm kê 7 vai trò × 48 đường dẫn ở 7 kích thước, 0 trang cuộn ngang.
- **Chưa sẵn sàng phát hành:** còn một vấn đề P0 cần chủ nghiệp vụ xác minh (VĐ-01, mục 7) và các hạng mục chưa đo ở mục 6. Không tự phê duyệt phát hành.

## 2. Cách làm và môi trường

| Hạng mục | Thực tế đã dùng |
|---|---|
| Mã nguồn | Repo `HRM_Prototype_SRS1.3_Source`, HTML/CSS/JS thuần, không có phụ thuộc npm; lớp nâng cấp ở `src/upgrade/*`, vá mô-đun nền qua `scripts/build-upgrade.cjs`, đầu ra `dist/index.html` |
| Build | `node scripts/build-upgrade.cjs` (chạy lại không đổi kết quả) |
| Lint | Repo không có lệnh lint; đã chạy `node --check` cho tệp JS thay đổi và `npm run check` (kiểm tra cấu trúc) |
| Kiểm thử đơn vị | `npm test` — Node v22.23.5, DOM giả trong `vm` |
| Trình duyệt thật | Chrome for Testing 158 headless qua Playwright 1.63; chỉ trình duyệt này |
| Máy chủ | `node scripts/serve.cjs` → `http://127.0.0.1:5173` (bản vá); bản gốc `2384e68` phục vụ ở cổng 5174 để chụp ảnh trước |
| Dữ liệu | Dữ liệu mẫu trong mã; không dữ liệu thật; không gửi thông báo thật, không đổi quyền thật, không công bố lương, không khởi tạo nghỉ việc ngoài bản cục bộ |
| Trang Vercel | Chỉ đối chiếu giao diện; không chạy kiểm thử, không ghi/đặt lại dữ liệu ở đó |

Thứ tự đã làm: chạy dự án → kiểm kê 7 vai trò × mọi đường dẫn ở 1366 × 768 (mốc 28/33/38/34/31/33/38 khớp) → chụp ảnh trước → sửa lỗi lộ phạm vi/sai đối tượng/sai thao tác trước → sửa shell và thành phần chung → đi hết danh sách mục 5 → kiểm thử lại theo vai trò và kích thước.

## 3. Sáu quan sát ở mục 2

| # | Quan sát | Xử lý | Kết luận | Bằng chứng |
|---|---|---|---|---|
| 1 | Thanh demo hai hàng; menu trái cuộn ngang | S-01, S-02 | Đã sửa · đã kiểm thử | SHELL-01, inventory: thanh 40 px, menu top 40 px, 0/336 cuộn ngang ở 7 kích thước |
| 2 | Cá nhân trùng bốn đích với thẻ; Nghỉ việc chỉ ở thẻ | S-03 | Đã sửa · đã kiểm thử | NAV-NO-DUP ×7, UXV21-NAV-01; phím Tab/Enter qua thẻ là liên kết thường; điện thoại: thanh dưới có Cá nhân |
| 3 | “Mở”/“Mở việc”; “Xin nghỉ” ở thẻ việc cần xử lý | Tổng quan, Hộp yêu cầu, S-05 | Đã sửa · đã kiểm thử | UXV21-LABEL-01, UXV21-INBOX-01, INBOX-CREATE-* |
| 4 | Quản lý xem công/nghỉ/bảng giờ của một nhân viên cụ thể | Dải “Đang xem …” | Một phần | Đã có dải ở đầu trang; chưa thêm vào hộp xác nhận quyết định; chuyển phạm vi đội không làm (dữ liệu mẫu không hỗ trợ). Phát hiện liên quan quyền: mục 7, VĐ-01. |
| 5 | Điều hành có lối tắt sai ở Tính lương; vai trò mở Kết quả thấy nội dung giới hạn | S-04, lời trống Tính lương | Một phần | Lối tắt: đã sửa. “Kết quả” với vai trò không đủ điều kiện: các vai trò mẫu đều có kết quả của chính mình; chưa dựng ca “không đủ điều kiện” (cần dữ liệu mẫu). |
| 6 | Hồ sơ lặp trạng thái/ngày gia nhập; nhiều nút phụ; “Gửi yêu cầu hỗ trợ” thay “Yêu cầu cập nhật” | Hồ sơ | Đã sửa · đã kiểm thử | UXV21-PROFILE-01; lý do khác nút là dữ liệu mẫu (chỉ E001 có hồ sơ) — giờ được giải thích trên trang. |

## 4. Shell và thành phần dùng chung

| Mã | Vấn đề | Đã sửa | Ca kiểm thử |
|---|---|---|---|
| S-01 | Thanh demo tối hai hàng (106 px ở 1366 px, 188 px ở 390 px); menu trái bị đẩy lên −190 đến −425 px, che logo, Tổng quan, Hộp yêu cầu (P1). | Một hàng 40 px: nhãn “Dữ liệu mẫu”, người dùng mẫu hiện tại, nút “Công cụ demo” (aria-expanded) mở bảng riêng gồm chọn người dùng, đồng hồ, chạy nhắc, phạm vi; “Đặt lại dữ liệu mẫu…” tách ở vùng riêng và vẫn qua hộp xác nhận. Menu trái bắt đầu ngay dưới thanh. | SHELL-01 ×14, DEMO-PANEL, DEMO-RESET-CONFIRM, UXV21-SHELL-01/02 |
| S-02 | Menu trái có thanh cuộn ngang trong 336/336 lượt (liên kết rộng 100% + lề). | Liên kết co theo vùng menu, cắt chữ dài bằng dấu …; không còn cuộn ngang. | inventory 7 kích thước |
| S-03 | Cá nhân mở sẵn 5 liên kết trùng với thẻ; “Dự án” trùng thẻ; các nhóm luôn mở. | Sáu điểm vào: Tổng quan, Hộp yêu cầu, Công việc, Phát triển, Nội bộ, Cá nhân (một liên kết, thẻ bên trong). Chỉ nhóm đang dùng mở sẵn; người dùng mở/thu gọn được lưu theo từng tài khoản. | UXV21-NAV-01/02, NAV-GROUPS, NAV-NO-DUP ×7 |
| S-04 | Lối tắt trong trang dẫn tới trang người dùng không được mở (thấy rõ ở Tính lương · Điều hành). | Trước khi hiển thị, mọi nút/liên kết trong trang trỏ tới màn không được phép bị bỏ (quyền vẫn kiểm tra lại khi mở trang). | UXV21-PRUNE-01 (7 vai trò × mọi màn) |
| S-05 | Nút “Mở” trong Trợ giúp và hộp “Bạn muốn tạo yêu cầu nào?”. | Nhãn theo việc: “Xem lịch làm việc”, “Xem Hộp yêu cầu”, “Xem kế hoạch”, “Xem cam kết”, “Xem nghỉ phép”…; hộp tạo yêu cầu chỉ liệt kê đích được phép. | UXV21-LABEL-01 |
| S-06 | Esc chỉ đóng hộp thoại/menu điện thoại. | Esc đóng lần lượt: hộp thoại → bảng Công cụ demo → menu “Tạo yêu cầu” → menu điện thoại, rồi trả focus về nút mở. | DEMO-PANEL, SEARCH-CTRLK |
| S-07 | Thông báo lỗi biểu mẫu khác mẫu chuẩn. | “Chưa gửi được biểu mẫu. Dữ liệu bạn nhập vẫn được giữ. Hãy thử lại.” — chỉ dùng ở nhánh lỗi mà hộp thoại vẫn mở (dữ liệu thật sự còn). | UXV21-FORM-01 |
| S-08 | Có thể gửi lặp cùng một biểu mẫu khi xử lý đang chạy. | Biểu mẫu đánh dấu “đang xử lý”, khóa nút gửi tới khi xong; lần gửi thứ hai bị bỏ. | UXV21-FORM-01, DOUBLE-SUBMIT-LEAVE |
| S-09 | Mọi ô nhập có nhãn “Không bắt buộc”, kể cả ô lọc và ô chọn đã có giá trị; nhãn đã ghi “bắt buộc khi…” vẫn bị gắn thêm. | Chỉ gắn “Bắt buộc” cho trường bắt buộc; “Không bắt buộc” chỉ cho ô nhập văn bản mà nhãn chưa tự nói rõ; không gắn cho ô lọc. | UXV21-FORM-01 |
| S-10 | Dưới 768 px: 880 phần tử chữ nhỏ hơn 14 px trên 48 màn. | Sàn 14/20 px cho bảng, chú thích, nhãn trạng thái, nút; bảng .upg-table thành thẻ có nhãn trường. Còn 345 phần tử (số trong vòng tròn bước, chữ cái avatar, số đếm trong huy hiệu, chữ lồng trong khối lịch cũ) — xem mục 7. | font_audit, inventory 360/390 |
| S-11 | Vùng nội dung hiện viền focus sau khi đổi trang. | Bỏ viền cho <main> (focus vẫn chuyển vào để trình đọc màn hình đọc từ đầu). | ảnh sau |
| S-12 | Đổi tài khoản mẫu không xóa phiên xem phiếu lương. | resetSession() xóa xác thực phiếu lương ngoài và nội bộ. | UXV21-PRIV-01, PAYSLIP-SWITCH |

Đường dẫn cũ (mục 3.2): 9 đường dẫn cũ × 2 tài khoản (Nhân viên, C&B) đều mở trực tiếp, tải lại và quay lại đúng đích; tài khoản bị giới hạn gặp trang “không có quyền” ổn định, không lặp chuyển hướng; tham số lạ bị bỏ, `bang/tab/v` được giữ (LEGACY-*, LEGACY-PARAMS). Lưu 12 tháng (NFR-UPG-13) vẫn là đề xuất, không thay đổi.

Quyết định chưa duyệt — đã giữ nguyên quy tắc hiện tại, không tự đặt mặc định:

| Quyết định | Cách xử lý trong bản vá |
|---|---|
| DEC-UPG-01 (phạm vi chấm công/nghỉ/lương) | Chỉ cải thiện giao diện chức năng demo sẵn có; không mở rộng nghiệp vụ |
| DEC-UPG-02 (xuất tệp) | Không thêm/bớt nút xuất; “xuất theo bộ lọc” ở Nhật ký ghi là phụ thuộc |
| DEC-UPG-03 (vai trò mẫu) | Giữ 7 người dùng mẫu và quyền hiện có |
| DEC-UPG-04 (lý do khi duyệt) | Giữ: duyệt không cần lý do, từ chối/trả lại bắt buộc (test v1.1) |
| DEC-UPG-05 (rút bước xin nghỉ) | Giữ số bước hiện tại |
| DEC-UPG-06..12 | Dùng cấu hình hiện có; không đổi |
| DEC-UPG-13 (Be Vietnam Pro) | Giữ font hệ thống hiện có |

## 5. Bảng kiểm theo từng đường dẫn (48)

Shell (S-01..S-12) áp cho mọi dòng. Vai trò: 0 Nhân viên, 1 Quản lý, 2 HR Admin, 3 C&B, 4 DPO, 5 Bảo mật, 6 Điều hành.

| Mã UI | Đường dẫn | Vai trò (mục 5) | Vai trò đã thử | Phạm vi dữ liệu | Vấn đề quan sát | Đã sửa / lý do giữ | Tệp | Ca kiểm thử | Kết luận | Còn lại |
|---|---|---|---|---|---|---|---|---|---|---|
| 25T | `#/tong-quan` | Chung | 0–6 | Việc của chính người dùng + việc được giao xử lý | Nhiều nút “Mở”/“Mở việc”; không tách việc của tôi với việc chờ tôi xử lý; mục việc riêng chỉ mở danh sách Công việc. | Tên đối tượng là liên kết, mở đúng công việc (theo mã), cam kết, IDP; nhãn “Việc của bạn”/“Chờ bạn xử lý”; nhãn hạn quá hạn/đến hạn/còn lại; nút đầu khung đổi thành “Xem tất cả trong Hộp yêu cầu”. Thứ tự giữ theo hạn tăng dần (đã có). | upgrade.js, upgrade.css | UXV21-LABEL-01, DASH-FIRST ×21 | Đã sửa · đã kiểm thử |  |
| 50T 26P | `#/hop-yeu-cau` | Chung | 0–6 | Yêu cầu tôi gửi / được giao / đã quyết định | Nút đầu trang “Xin nghỉ” cả ở thẻ Chờ tôi xử lý và cho quản lý (biểu mẫu từ chối vai trò này); bộ lọc chiếm cả màn hình điện thoại, mỗi ô gắn “Không bắt buộc”; ngày hạn bị ngắt dòng; mỗi dòng một nút chính. | Nhóm “Tạo yêu cầu” chỉ ở thẻ Tôi gửi và chỉ chứa biểu mẫu vai trò được dùng; giữ ba thẻ có số đếm; từ khóa luôn hiện, bộ lọc phụ thu gọn có “n đang dùng” và Xóa bộ lọc; hạn không ngắt dòng; nút dòng chuyển sang phụ; bảng thành thẻ có nhãn trên điện thoại. Chi tiết đơn từ mở ngăn bên cạnh danh sách (giữ nguyên); IDP và cam kết mở trang đầy đủ của đối tượng. | upgrade.js, upgrade.css, build-upgrade.cjs (ux.js) | UXV21-INBOX-01/02, INBOX-CREATE-MGR/EMP, INBOX-KEEP-FILTER | Một phần | P2 — IDP/cam kết chưa mở trong khung cạnh danh sách (cần dựng lại khu quyết định IDP/cam kết trong hộp; chưa làm để không tách hai nơi quyết định). |
| 40P 42P | `#/lich-lam-viec` | Chung | 0–6 | Lịch của tôi; lịch đội chỉ khả dụng | Không có chú giải; điện thoại vẫn là lưới 7 cột chữ 11 px. | Thêm chú giải (Hôm nay, Cuối tuần, Nghỉ chờ duyệt/đã duyệt); dưới 768 px lịch chuyển thành danh sách theo ngày “T5 · 03/12/2026”, chữ 14 px. Nút Hôm nay và lịch đội không lộ lý do vắng: đã kiểm tra, giữ. | upgrade.js, upgrade.css | UXV21-CAL-01, req_probe shifts | Đã sửa · đã kiểm thử | P3 — chưa tách trực quan “đăng ký ca” với “phân ca” (dữ liệu mẫu chỉ có ca hành chính). |
| 39T | `#/lich-lam-viec?bang=hom-nay` | Chung | 0–6 | Người không phải nhân viên đang xem công của Nguyễn Minh Anh | Quản lý/HR/Điều hành mở màn thấy dữ liệu của một nhân viên cụ thể mà không có dòng nói rõ. | Dải “Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn” ở đầu trang. Hành động nổi bật duy nhất (Vào/Ra ca) đã đúng — giữ. | app.js, upgrade.css | UXV21-SCOPE-01, SCOPE-hom-nay ×4 | Đã sửa · đã kiểm thử | P0 cần xác minh — xem mục 7 (HR, C&B, Điều hành nhìn thấy dữ liệu công của nhân viên). |
| 41T | `#/lich-lam-viec?bang=nghi-phep` | Chung | 0–6 | Như trên | Như trên; ngoài ra hộp xác nhận quyết định không nêu người được xem. | Dải “Đang xem …” ở đầu trang. Số dư cạnh đơn, Rút yêu cầu / Đề nghị hủy tách riêng: đã có, giữ. Gửi đúp chỉ tạo một đơn. | app.js | UXV21-SCOPE-01, SCOPE-nghi-phep, DOUBLE-SUBMIT-LEAVE, LEAVE-CODE, M390-MODAL-SUBMIT | Một phần | P2 — hộp xác nhận quyết định (trong Hộp yêu cầu) chưa thêm dòng “Đang xem”; lý do không gửi được cạnh trường ngày chưa kiểm hết các ca lỗi. |
| 43T 44T | `#/cong-viec` | Chung | 0–6 | Việc của tôi; việc chờ nghiệm thu theo quyền | Nút “Bổ sung công việc” cho việc bị trả sửa dễ nhầm với “Tạo công việc”. | Đổi nhãn thành “Sửa công việc theo yêu cầu”. Các góc nhìn Bảng/Danh sách, hạn, người phụ trách, trạng thái: đã có, giữ. | build-upgrade.cjs (ops.js) | route_audit, UXV21-PRUNE-01 | Đã sửa · đã kiểm thử |  |
| 45P 46P | `#/cong-viec/du-an` | Chung | 0–6 | Dự án tham gia | Ba nút “Mở” trong danh sách công việc của dự án (mọi vai trò); “Dự án” lặp ở menu trái và thẻ. | “Mở” → “Xem công việc”; bỏ “Dự án” khỏi menu trái (còn ở thẻ của Công việc & dự án). Phân bổ nguồn lực trong dự án: đã có, giữ. | build-upgrade.cjs (ops.js), app.js | UXV21-LABEL-01, UXV21-NAV-01 | Đã sửa · đã kiểm thử |  |
| 47T | `#/cong-viec/ghi-thoi-gian` | Chung | 0–6 | Bảng giờ của tôi / của nhân viên | Người xử lý xem bảng giờ của Minh Anh không có dòng phạm vi. | Dải “Đang xem …”. Kỳ, tổng giờ, lỗi cần sửa, gửi/khóa: đã có, giữ. | app.js | UXV21-SCOPE-01, SCOPE-ghi-thoi-gian | Đã sửa · đã kiểm thử |  |
| 13T 56T | `#/muc-tieu` | Chung | 0–6 | Mục tiêu của tôi | Không thấy lỗi trình bày chặn luồng. | Kỳ, trọng số 100%, gửi duyệt tách lưu nháp, liên kết minh chứng: đã kiểm tra, giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 14T | `#/muc-tieu/check-in` | Chung | 0–6 | Check-in của tôi | Phản hồi SBI là một khối, không chia Tình huống / Hành vi / Tác động. | Chưa sửa: dữ liệu mẫu lưu một trường văn bản; tách cần đổi mô hình dữ liệu và biểu mẫu (không phải bản vá giao diện). | — | req_probe checkins | Chưa sửa / chưa xác minh | P2 |
| 15P | `#/danh-gia` | Chung | 0–6 | Tự đánh giá / đánh giá nhân viên | Không báo mục còn thiếu trước khi nộp. | Chưa sửa: cần quy tắc “mục bắt buộc” của nghiệp vụ; không tự đặt. | — | req_probe reviews | Chưa sửa / chưa xác minh | P2 |
| 16P | `#/danh-gia/360` | Chung | 0–6 | Tổng hợp theo ngưỡng ẩn danh | Giải thích ngưỡng ẩn danh đã có. | Giữ. Chưa kiểm tra suy ra người phản hồi qua xuất tệp (DEC-UPG-02 chưa quyết). | — | route_audit | Một phần | P2 — kiểm tra xuất tệp chờ DEC-UPG-02. |
| 17P | `#/danh-gia/hieu-chuan` | 2 6 | 2 | Phiên hiệu chuẩn | Ma trận có nhãn trục và bảng. | Giữ. Chưa kiểm tra hiển thị trước/sau khi điều chỉnh trên màn hẹp. | — | req_probe calibration | Một phần | P3 |
| 18T | `#/danh-gia/ket-qua` | Chung | 0–6 | Kết quả của tôi | Tách xác nhận đã nhận, dẫn sang IDP và phúc khảo: có. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 29P 30P | `#/danh-gia/phuc-khao` | Chung | 0–6 | Phúc khảo của tôi | Hạn 10 ngày làm việc nêu rõ. | Giữ. Góc hội đồng chưa kiểm tra (dữ liệu mẫu chưa có phân công hội đồng). | — | route_audit | Một phần | P3 |
| 19T + | `#/phat-trien/idp` | Chung | 0–6 | IDP của tôi / “Kế hoạch của …” khi quản lý xem | Chữ “IDP” không giải thích; mức năng lực chỉ là thanh, chữ “Hiện tại 3 · mục tiêu 4”; trên điện thoại tên năng lực dính vào thanh. | Phụ đề “Kế hoạch phát triển cá nhân (IDP)”; chữ “Hiện tại 3/5 · mục tiêu 4/5”; trình đọc màn hình đọc “Mức hiện tại 3 trên 5, mục tiêu 4 trên 5” (chữ lặp được ẩn khỏi trình đọc); bố cục lưới, xuống dòng trên điện thoại. Trạng thái nháp/chờ duyệt/409 giữ nguyên logic v1.1. | upgrade.js, upgrade.css, app.js (Trợ giúp) | UXV21-IDP-01, test v1.1 TC-UPG IDP (409) | Đã sửa · đã kiểm thử |  |
| 07P | `#/phat-trien/nang-luc` | Chung | 0–6 | Thư viện năng lực | Tìm theo nhóm/tên, hành vi theo cấp: có. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 08P | `#/phat-trien/yeu-cau-vi-tri` | Chung | 0–6 | Chuẩn vị trí | Vị trí và phiên bản ở đầu; bản nháp được ghi rõ. | Giữ. | — | req_probe rolemaps | Đã kiểm tra · giữ nguyên |  |
| 20P | `#/phat-trien/dao-tao` | Chung | 0–6 | Khóa học, chứng chỉ | Tách khóa học và chứng chỉ: có. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 21P 22M | `#/phat-trien/nghe-nghiep` | Chung | 0–6 | Lộ trình, cơ hội nội bộ | Ba nút chính “Ứng tuyển nội bộ” cùng trang. | Giữ (mỗi cơ hội một nút; không đổi luồng ứng tuyển). | — | req_probe career | Đã kiểm tra · giữ nguyên | P3 — cân nhắc chỉ một nút chính. |
| 27P | `#/noi-bo` | Chung | 0–6 | Ghi nhận công khai | Gửi ghi nhận ở đầu, báo cáo nội dung theo bài: có. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 28P | `#/noi-bo/khao-sat` | Chung | 0–6 | Khảo sát, kết quả tổng hợp | Không thấy hạn và mức riêng tư cạnh khảo sát. | Chưa sửa: dữ liệu mẫu không có hạn khảo sát; không tự đặt. | — | req_probe surveys | Chưa sửa / chưa xác minh | P3 |
| 52P 53T | `#/noi-bo/so-tay` | Chung | 0–6 | Tài liệu cần xác nhận | Có “Đọc và xác nhận” tách với đọc. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 31P | `#/noi-bo/ho-tro` | Chung | 0–6 | Yêu cầu hỗ trợ của tôi | Tách hỗ trợ với đơn chờ duyệt: có. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 06P 26P | `#/ca-nhan/ho-so` | Chung | 0–6 | Hồ sơ của chính người dùng | Trạng thái và ngày gia nhập lặp hai lần; avatar lớn trên dải bìa; ba nút phụ nổi bật xếp chồng; tài khoản không có hồ sơ mẫu chỉ có “Gửi yêu cầu hỗ trợ” + “Mở hỗ trợ” mà không giải thích. | Trạng thái và ngày gia nhập còn một lần; avatar nhỏ, bỏ dải bìa; nút phụ thành danh sách “Liên kết liên quan”; một thao tác chính ở đầu trang; trạng thái trống giải thích vì sao tài khoản mẫu chỉ gửi được hỗ trợ (điều kiện sửa hồ sơ giữ nguyên: hồ sơ mẫu thuộc đúng người dùng). | build-upgrade.cjs (core.js), upgrade.css | UXV21-PROFILE-01 | Đã sửa · đã kiểm thử |  |
| + | `#/ca-nhan/cam-ket` | Chung | 0–6 | Cam kết tôi hưởng / phụ trách | Nhân viên mẫu chỉ có nhóm “Tôi là người hưởng”; quản lý có cả hai nhóm. | Giữ (nhóm trống không hiện là hành vi hiện có). | — | req_probe commitments | Đã kiểm tra · giữ nguyên |  |
| 49T | `#/ca-nhan/phieu-luong` | Chung | 0–6 | Phiếu của chính người dùng sau xác thực | Đổi sang tài khoản khác rồi quay lại vẫn thấy phiếu đã mở, không cần xác thực lại. | Đổi tài khoản mẫu xóa trạng thái xác thực phiếu lương (phiếu ngoài và phiếu nội bộ). | app.js | UXV21-PRIV-01, PAYSLIP-SWITCH | Đã sửa · đã kiểm thử |  |
| 32P 33P | `#/ca-nhan/quyen-rieng-tu` | Chung | 0–6 | Yêu cầu dữ liệu của tôi; Sổ yêu cầu (DPO) | Với DPO, liên kết cổng DPO và thẻ Quyền riêng tư cá nhân cùng một địa chỉ; trang mở theo lựa chọn lần trước. | Cổng DPO mở “…?tab=register” → Sổ yêu cầu · DPO với thẻ DPO; thẻ cá nhân mở “Yêu cầu của tôi” với thẻ Cá nhân; nút chuyển trong trang giữ nguyên. | app.js | UXV21-DPO-01, DPO-PRIVACY-ENTRY, NAV-NO-DUP | Đã sửa · đã kiểm thử |  |
| 54T 55T | `#/ca-nhan/nghi-viec` | Chung | 0–6 | Hồ sơ nghỉ việc của tôi | Chỉ vào được qua thẻ; menu Cá nhân trùng bốn đích. | Giữ lối vào qua thẻ “Nghỉ việc” cho mọi vai trò; nội dung giải thích trước khi khởi tạo, nhãn dữ liệu mô phỏng: đã có, giữ. Không khởi tạo nghỉ việc khi kiểm thử. | app.js | UXV21-NAV-01, NAV-NO-DUP ×7 | Đã sửa · đã kiểm thử |  |
| 51P | `#/ca-nhan/uy-quyen` | 1 2 5 6 | 1 2 5 6 | Ủy quyền tôi giao / giao cho tôi | Như trên. | Lối vào qua thẻ “Ủy quyền” theo quyền; Tôi giao / Giao cho tôi: đã có, giữ. | app.js | UXV21-NAV-01 | Đã sửa · đã kiểm thử |  |
| 05T 06P | `#/nhan-su` | 1 2 6 | 1 2 6 | Cấp dưới trực tiếp / toàn đơn vị theo quyền | Bảng trên điện thoại mất nhãn cột. | Thẻ trên điện thoại có nhãn từng trường. Tìm theo tên/mã, ghi rõ phạm vi: đã có, giữ. | upgrade.js, upgrade.css | ảnh mobile 09, NO-HSCROLL | Đã sửa · đã kiểm thử |  |
| 09M 10P 11M | `#/nhan-su/tuyen-dung` | 1 2 6 | 1 2 6 | Ứng viên mẫu | Có nút chuyển bước, không phụ thuộc kéo thả. | Giữ. | — | req_probe recruitment | Đã kiểm tra · giữ nguyên |  |
| 12P | `#/nhan-su/thu-viec` | 1 2 6 | 1 2 6 | Nhân sự thử việc | Có ngày kết thúc đã xác nhận, nhãn dữ liệu mẫu. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| + | `#/nhan-su/cam-ket` | 2 3 | 2 3 | Hàng chờ cam kết đơn vị; ẩn nhóm Lương với HR | Không có bộ lọc theo hạn/trạng thái. | Chưa sửa (thêm bộ lọc mới cho danh sách — để đợt sau). | — | req_probe hr-commitments | Chưa sửa / chưa xác minh | P2 |
| 01P 02P 03P 04M | `#/nhan-su/du-lieu` | 2 | 2 | Lô CSV mẫu | Tách tải mẫu và nhập mẫu: có; hai nút chính. | Giữ. | — | req_probe import | Đã kiểm tra · giữ nguyên | P3 |
| + | `#/tinh-luong` | 3 6 | 3 6 | Kỳ lương theo vai trò lập/duyệt/công bố | Điều hành thấy “Xem hồ sơ lương”, “Xem chính sách” dẫn tới trang 403 và lời gợi ý “Bạn có thể xem hồ sơ và chính sách”. | Lối tắt trái quyền bị bỏ (cơ chế chung cho mọi trang); lời trống cho người duyệt: “C&B chưa tạo kỳ lương… việc duyệt sẽ xuất hiện trong Hộp yêu cầu của bạn”. C&B giữ lối tắt. | app.js, build-upgrade.cjs (payroll-internal.js) | UXV21-PRUNE-01/02, PAY-SHORTCUT, PAY-SHORTCUT-CB | Đã sửa · đã kiểm thử |  |
| + | `#/tinh-luong/ho-so-luong` | 3 | 3 | Hồ sơ lương | Không thấy lỗi trình bày chặn luồng. | Giữ; không đưa lương vào tìm kiếm chung (đã có). | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| + | `#/tinh-luong/chinh-sach` | 3 | 3 | Chính sách theo phiên bản | Phiên bản và chính sách mẫu chờ xác nhận ghi rõ. | Giữ; không đụng công thức/làm tròn. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 48T | `#/tinh-luong/doi-soat-cong` | 3 | 3 | Kỳ công | Có kiểm tra nguồn trước khi chuyển kỳ. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 24P | `#/tinh-luong/dai-ngo` | 1 3 6 | 1 | Đề xuất trong phạm vi | Tách đề xuất và trình ngân sách: có. | Giữ; không mở rộng quyền xem. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 34P | `#/quan-tri-truy-cap` | 5 | 5 | Ma trận quyền minh họa | Ghi rõ minh họa; nút chính lặp ở trạng thái trống. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên | P3 |
| 51P | `#/quan-tri-truy-cap/tuyen-duyet` | 2 5 | 2 | Tuyến duyệt có phiên bản | Có phiên bản giữ khi gửi. | Giữ. Chưa so sánh khác biệt HR/Bảo mật bằng ca riêng. | — | route_audit | Một phần | P3 |
| 35T | `#/quan-tri-truy-cap/nhat-ky` | 4 5 | 4 5 | Nhật ký mẫu | Chỉ có “Xuất toàn bộ nhật ký mẫu”, không có xuất theo bộ lọc. | Chưa sửa: phụ thuộc DEC-UPG-02 (xuất tệp) — ghi phụ thuộc, không tự thêm. | — | req_probe audit | Chưa sửa / chưa xác minh | P2 · phụ thuộc DEC-UPG-02 |
| 36T | `#/dpo/su-co` | 4 5 | 4 | Sự cố diễn tập | Đồng hồ mô phỏng tách khỏi mốc sự cố: có. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 38P | `#/dpo/quan-tri-ai` | 4 | 4 | Kịch bản kiểm toán | Ghi rõ “chưa kết nối mô hình AI”. | Giữ. | — | route_audit | Đã kiểm tra · giữ nguyên |  |
| 37M | `#/bao-cao` | 2 6 | 2 | Số liệu mẫu | Không có kỳ/phạm vi ở đầu trang. | Chưa sửa: màn minh họa, dữ liệu mẫu không có kỳ — không tạo số liệu giả. | — | req_probe analytics | Chưa sửa / chưa xác minh | P3 |
| + | `#/bao-cao/cam-ket` | 2 6 | 2 6 | Chỉ số gộp, bảo vệ nhóm dưới 5 | Nút “Xem” chung chung; bảng tràn ngang ở 390 px. | Nút “Xem kỳ”; bảng nằm trong khung cuộn riêng, trang không cuộn ngang. | upgrade.js | inventory 390 (0 tràn), ảnh 08 | Đã sửa · đã kiểm thử |  |
| 23M | `#/bao-cao/ke-nhiem` | 6 | 6 | Ma trận 9 ô minh họa | Có nhãn trục và nhãn minh họa; không có bảng thay thế cho ma trận. | Chưa sửa (bảng thay thế là cách đọc mới cho trình đọc màn hình — để đợt sau). | — | req_probe succession | Chưa sửa / chưa xác minh | P2 |

Đối chiếu: 15 + 20 + 6 + 7 = 48/48.

## 6. Bảng nghiệm thu

Một dòng cho mỗi tổ hợp đã kiểm tra. Trạng thái triển khai ở mục 5; cột Kết quả dưới đây chỉ là kết quả kiểm thử. 235 lượt mở trang không được dùng thay số ca đạt.

| Mã | Ca | Mã UI/FR | URL | Vai trò | Kích thước | Tiền điều kiện | Mong đợi | Thực tế | Kết quả | Bằng chứng | Ưu tiên |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AT-001 | SHELL-01 | S-01 | #/tong-quan | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-002 | DASH-FIRST | 25T | #/tong-quan | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-003 | NO-HSCROLL-DASH | 25T | #/tong-quan | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-004 | SHELL-01 | S-01 | #/tong-quan | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-005 | DASH-FIRST | 25T | #/tong-quan | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-006 | NO-HSCROLL-DASH | 25T | #/tong-quan | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-007 | SHELL-01 | S-01 | #/tong-quan | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-008 | DASH-FIRST | 25T | #/tong-quan | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-009 | NO-HSCROLL-DASH | 25T | #/tong-quan | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-010 | SHELL-01 | S-01 | #/tong-quan | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-011 | DASH-FIRST | 25T | #/tong-quan | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-012 | NO-HSCROLL-DASH | 25T | #/tong-quan | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-013 | SHELL-01 | S-01 | #/tong-quan | DPO | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-014 | DASH-FIRST | 25T | #/tong-quan | DPO | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-015 | NO-HSCROLL-DASH | 25T | #/tong-quan | DPO | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-016 | SHELL-01 | S-01 | #/tong-quan | Bảo mật | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-017 | DASH-FIRST | 25T | #/tong-quan | Bảo mật | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-018 | NO-HSCROLL-DASH | 25T | #/tong-quan | Bảo mật | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-019 | SHELL-01 | S-01 | #/tong-quan | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 754 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-020 | DASH-FIRST | 25T | #/tong-quan | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 768 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-021 | NO-HSCROLL-DASH | 25T | #/tong-quan | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-022 | SHELL-01 | S-01 | #/tong-quan | Nhân viên | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-023 | DASH-FIRST | 25T | #/tong-quan | Nhân viên | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-024 | NO-HSCROLL-DASH | 25T | #/tong-quan | Nhân viên | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-025 | SHELL-01 | S-01 | #/tong-quan | Quản lý | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-026 | DASH-FIRST | 25T | #/tong-quan | Quản lý | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-027 | NO-HSCROLL-DASH | 25T | #/tong-quan | Quản lý | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-028 | SHELL-01 | S-01 | #/tong-quan | HR Admin | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-029 | DASH-FIRST | 25T | #/tong-quan | HR Admin | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-030 | NO-HSCROLL-DASH | 25T | #/tong-quan | HR Admin | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-031 | SHELL-01 | S-01 | #/tong-quan | C&B | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-032 | DASH-FIRST | 25T | #/tong-quan | C&B | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-033 | NO-HSCROLL-DASH | 25T | #/tong-quan | C&B | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-034 | SHELL-01 | S-01 | #/tong-quan | DPO | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-035 | DASH-FIRST | 25T | #/tong-quan | DPO | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-036 | NO-HSCROLL-DASH | 25T | #/tong-quan | DPO | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-037 | SHELL-01 | S-01 | #/tong-quan | Bảo mật | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-038 | DASH-FIRST | 25T | #/tong-quan | Bảo mật | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-039 | NO-HSCROLL-DASH | 25T | #/tong-quan | Bảo mật | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-040 | SHELL-01 | S-01 | #/tong-quan | Điều hành | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thanh demo ≤40px; menu bắt đầu dưới thanh; logo, Tổng quan, tài khoản nằm trong màn hình | thanh demo cao 40px; menu trái top 40; logo top 54; Tổng quan bottom 188; tài khoản bottom 886 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-041 | DASH-FIRST | 25T | #/tong-quan | Điều hành | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 269; giới hạn 900 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-042 | NO-HSCROLL-DASH | 25T | #/tong-quan | Điều hành | 1440×900 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-043 | DASH-FIRST | 25T | #/tong-quan | Nhân viên | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 334; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-044 | NO-HSCROLL-DASH | 25T | #/tong-quan | Nhân viên | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-045 | DASH-FIRST | 25T | #/tong-quan | Quản lý | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 302; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-046 | NO-HSCROLL-DASH | 25T | #/tong-quan | Quản lý | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-047 | DASH-FIRST | 25T | #/tong-quan | HR Admin | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 302; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-048 | NO-HSCROLL-DASH | 25T | #/tong-quan | HR Admin | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-049 | DASH-FIRST | 25T | #/tong-quan | C&B | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 334; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-050 | NO-HSCROLL-DASH | 25T | #/tong-quan | C&B | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-051 | DASH-FIRST | 25T | #/tong-quan | DPO | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 334; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-052 | NO-HSCROLL-DASH | 25T | #/tong-quan | DPO | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-053 | DASH-FIRST | 25T | #/tong-quan | Bảo mật | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 334; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-054 | NO-HSCROLL-DASH | 25T | #/tong-quan | Bảo mật | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-055 | DASH-FIRST | 25T | #/tong-quan | Điều hành | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thấy tiêu đề và thẻ việc đầu tiên (hoặc trạng thái trống) không cần cuộn | h1 bottom 166; thẻ việc đầu top 302; giới hạn 785 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-056 | NO-HSCROLL-DASH | 25T | #/tong-quan | Điều hành | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-057 | LEGACY-dashboard | Mục 3.2 | #/dashboard | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/dashboard → #/tong-quan, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/tong-quan (khóa=False); tải lại #/tong-quan (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-058 | LEGACY-approvals | Mục 3.2 | #/approvals | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/approvals → #/hop-yeu-cau, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/hop-yeu-cau (khóa=False); tải lại #/hop-yeu-cau (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-059 | LEGACY-shifts | Mục 3.2 | #/shifts | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/shifts → #/lich-lam-viec, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/lich-lam-viec (khóa=False); tải lại #/lich-lam-viec (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-060 | LEGACY-leave | Mục 3.2 | #/leave | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/leave → #/lich-lam-viec?bang=nghi-phep, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/lich-lam-viec?bang=nghi-phep (khóa=False); tải lại #/lich-lam-viec?bang=nghi-phep (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-061 | LEGACY-profile | Mục 3.2 | #/profile | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/profile → #/ca-nhan/ho-so, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/ca-nhan/ho-so (khóa=False); tải lại #/ca-nhan/ho-so (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-062 | LEGACY-employees | Mục 3.2 | #/employees | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/employees → #/nhan-su, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/nhan-su (khóa=True); tải lại #/nhan-su (khóa=True); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-063 | LEGACY-idp | Mục 3.2 | #/idp | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/idp → #/phat-trien/idp, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/phat-trien/idp (khóa=False); tải lại #/phat-trien/idp (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-064 | LEGACY-payroll-internal | Mục 3.2 | #/payroll-internal | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/payroll-internal → #/tinh-luong, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/tinh-luong (khóa=True); tải lại #/tinh-luong (khóa=True); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-065 | LEGACY-salary-profiles | Mục 3.2 | #/salary-profiles | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/salary-profiles → #/tinh-luong/ho-so-luong, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/tinh-luong/ho-so-luong (khóa=True); tải lại #/tinh-luong/ho-so-luong (khóa=True); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-066 | LEGACY-dashboard | Mục 3.2 | #/dashboard | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/dashboard → #/tong-quan, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/tong-quan (khóa=False); tải lại #/tong-quan (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-067 | LEGACY-approvals | Mục 3.2 | #/approvals | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/approvals → #/hop-yeu-cau, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/hop-yeu-cau (khóa=False); tải lại #/hop-yeu-cau (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-068 | LEGACY-shifts | Mục 3.2 | #/shifts | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/shifts → #/lich-lam-viec, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/lich-lam-viec (khóa=False); tải lại #/lich-lam-viec (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-069 | LEGACY-leave | Mục 3.2 | #/leave | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/leave → #/lich-lam-viec?bang=nghi-phep, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/lich-lam-viec?bang=nghi-phep (khóa=False); tải lại #/lich-lam-viec?bang=nghi-phep (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-070 | LEGACY-profile | Mục 3.2 | #/profile | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/profile → #/ca-nhan/ho-so, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/ca-nhan/ho-so (khóa=False); tải lại #/ca-nhan/ho-so (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-071 | LEGACY-employees | Mục 3.2 | #/employees | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/employees → #/nhan-su, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/nhan-su (khóa=True); tải lại #/nhan-su (khóa=True); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-072 | LEGACY-idp | Mục 3.2 | #/idp | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/idp → #/phat-trien/idp, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/phat-trien/idp (khóa=False); tải lại #/phat-trien/idp (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-073 | LEGACY-payroll-internal | Mục 3.2 | #/payroll-internal | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/payroll-internal → #/tinh-luong, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/tinh-luong (khóa=False); tải lại #/tinh-luong (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-074 | LEGACY-salary-profiles | Mục 3.2 | #/salary-profiles | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | #/salary-profiles → #/tinh-luong/ho-so-luong, giữ khi tải lại, không lặp, quyền kiểm tra lại | mở #/tinh-luong/ho-so-luong (khóa=False); tải lại #/tinh-luong/ho-so-luong (khóa=False); quay lại #/tong-quan | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-075 | LEGACY-PARAMS | Mục 3.2 | #/leave?tab=x&foo=1 | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Giữ tham số được phép (bang, tab, v), bỏ tham số lạ | #/lich-lam-viec?bang=nghi-phep&tab=x | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-076 | DEMO-PANEL | S-01 | #/tong-quan | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Mở bảng, focus vào chọn người dùng mẫu, Esc đóng và trả focus về nút | mở: {'exp': 'true', 'hidden': False, 'focus': 'role-switch'}; sau Esc: {'hidden': True, 'focus': 'upg-demo-toggle', 'exp': 'false'} | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-077 | DEMO-RESET-CONFIRM | S-01 | #/tong-quan | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Đặt lại mở hộp xác nhận, không xóa ngay | Đặt lại dữ liệu mẫuCác thao tác trải nghiệm trong trình duyệt này sẽ được đưa về dữ liệu b | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-078 | SEARCH-CTRLK | S-06 | #/tong-quan | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Ctrl+K mở tìm kiếm; Esc đóng; focus trở lại nút tìm kiếm | mở=True; sau Esc {'open': False, 'focus': 'search-trigger'} | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-079 | NAV-GROUPS | S-03 | #/tong-quan, #/muc-tieu | Quản lý/Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Chỉ nhóm đang dùng mở sẵn; lựa chọn mở giữ theo từng tài khoản | ban đầu []; quản lý mở Phát triển rồi tải lại ['grow']; nhân viên []; nhân viên ở Mục tiêu ['grow'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-080 | NAV-ACTIVE-HISTORY | S-03 | #/hop-yeu-cau → #/phat-trien/idp | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Mục đang chọn theo URL khi Back/Forward | sau Back approvals; sau Forward idp | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-081 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-082 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Ủy quyền', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-083 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Ủy quyền', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-084 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-085 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | DPO | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-086 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | Bảo mật | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Ủy quyền', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-087 | NAV-NO-DUP | S-03 | #/ca-nhan/ho-so | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không trùng liên kết menu và thẻ; còn lối vào Nghỉ việc (và Ủy quyền theo quyền) | trùng []; thẻ ['Hồ sơ', 'Cam kết với tôi', 'Phiếu lương', 'Quyền riêng tư', 'Ủy quyền', 'Nghỉ việc'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-088 | DPO-PRIVACY-ENTRY | 32P | #/ca-nhan/quyen-rieng-tu(?tab=register) | DPO | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Cá nhân mở Yêu cầu của tôi; cổng DPO mở Sổ yêu cầu; nút chuyển trong trang vẫn hoạt động | từ Cá nhân: {'tab': 'Yêu cầu của tôi', 'hub': 'Hồ sơ,Cam kết với tôi,Phiếu lương,Quyền riêng tư,Nghỉ việc'}; từ cổng DPO: {'tab': 'Sổ yêu cầu · DPO', 'hub': 'Vụ việc,Sự cố dữ liệu,Quản trị AI,Nhật ký', 'hash': '#/ca-nhan/quyen-rieng-tu?tab=register'}; bấm chuyển: Yêu cầu của tôi | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-089 | SCOPE-hom-nay | 39T/41T/47T | #/lich-lam-viec?bang=hom-nay | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không có dải phạm vi với dữ liệu của chính mình | (không có) | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-090 | SCOPE-nghi-phep | 39T/41T/47T | #/lich-lam-viec?bang=nghi-phep | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không có dải phạm vi với dữ liệu của chính mình | (không có) | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-091 | SCOPE-ghi-thoi-gian | 39T/41T/47T | #/cong-viec/ghi-thoi-gian | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không có dải phạm vi với dữ liệu của chính mình | (không có) | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-092 | SCOPE-hom-nay | 39T/41T/47T | #/lich-lam-viec?bang=hom-nay | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-093 | SCOPE-nghi-phep | 39T/41T/47T | #/lich-lam-viec?bang=nghi-phep | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-094 | SCOPE-ghi-thoi-gian | 39T/41T/47T | #/cong-viec/ghi-thoi-gian | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-095 | SCOPE-hom-nay | 39T/41T/47T | #/lich-lam-viec?bang=hom-nay | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-096 | SCOPE-nghi-phep | 39T/41T/47T | #/lich-lam-viec?bang=nghi-phep | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-097 | SCOPE-ghi-thoi-gian | 39T/41T/47T | #/cong-viec/ghi-thoi-gian | HR Admin | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-098 | SCOPE-hom-nay | 39T/41T/47T | #/lich-lam-viec?bang=hom-nay | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-099 | SCOPE-nghi-phep | 39T/41T/47T | #/lich-lam-viec?bang=nghi-phep | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-100 | SCOPE-ghi-thoi-gian | 39T/41T/47T | #/cong-viec/ghi-thoi-gian | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Có dải "Đang xem: …" khi xem dữ liệu người khác | Đang xem: Nguyễn Minh Anh (E001) · dữ liệu của nhân viên, không phải của bạn. Qu | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-101 | PAY-SHORTCUT | S-04 | #/tinh-luong | Điều hành | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không hiện lối tắt dẫn tới trang 403; giải thích khi chưa có kỳ | lối tắt ẩn; lời nhắn: có | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-102 | PAY-SHORTCUT-CB | S-04 | #/tinh-luong | C&B | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | C&B giữ lối tắt hợp lệ | C&B vẫn thấy lối tắt | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-103 | INBOX-CREATE-MGR | 50T | #/hop-yeu-cau | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không mời quản lý tạo đơn nghỉ mà hệ thống sẽ từ chối | [] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-104 | INBOX-CREATE-EMP | 50T | #/hop-yeu-cau?tab=mine | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Nhân viên có nhóm Tạo yêu cầu ở thẻ Tôi gửi | ['Tạo yêu cầu'] | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-105 | PAYSLIP-SWITCH | 49T | #/ca-nhan/phieu-luong | Nhân viên → Quản lý → Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Đổi tài khoản xóa phiên xem phiếu lương | đã mở khóa=True; sau đổi tài khoản yêu cầu xác thực lại=True | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-106 | DOUBLE-SUBMIT-LEAVE | S-08/41T | #/lich-lam-viec?bang=nghi-phep | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Nhấn đúp nút gửi chỉ tạo một đơn | số đơn trước 3, sau 4 | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-107 | LEAVE-CODE | 41T | #/lich-lam-viec?bang=nghi-phep | Nhân viên | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Thông báo gửi có mã yêu cầu | Đã đăng nhập người dùng mẫu Nguyễn Minh Anh (Nhân viên). \| Đã gửi yêu cầu và giữ chỗ 1 ngày phép. Mã | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-108 | ZOOM200-tong-quan | Mục 6 (200%) | #/tong-quan | Nhân viên | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-109 | ZOOM200-hop-yeu-cau | Mục 6 (200%) | #/hop-yeu-cau | Nhân viên | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-110 | ZOOM200-phat-trien/idp | Mục 6 (200%) | #/phat-trien/idp | Nhân viên | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-111 | ZOOM200-lich-lam-viec | Mục 6 (200%) | #/lich-lam-viec | Nhân viên | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-112 | ZOOM200-ca-nhan/ho-so | Mục 6 (200%) | #/ca-nhan/ho-so | Nhân viên | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-113 | ZOOM200-cong-viec | Mục 6 (200%) | #/cong-viec | Nhân viên | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-114 | ZOOM200-tong-quan | Mục 6 (200%) | #/tong-quan | Quản lý | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-115 | ZOOM200-hop-yeu-cau | Mục 6 (200%) | #/hop-yeu-cau | Quản lý | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-116 | ZOOM200-phat-trien/idp | Mục 6 (200%) | #/phat-trien/idp | Quản lý | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-117 | ZOOM200-lich-lam-viec | Mục 6 (200%) | #/lich-lam-viec | Quản lý | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-118 | ZOOM200-ca-nhan/ho-so | Mục 6 (200%) | #/ca-nhan/ho-so | Quản lý | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-119 | ZOOM200-cong-viec | Mục 6 (200%) | #/cong-viec | Quản lý | 683×384 (≈1366 @200%) | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Không cuộn ngang khi phóng to 200% | tràn ngang=False | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-120 | M390-MODAL-SUBMIT | 41T | #/lich-lam-viec?bang=nghi-phep | Nhân viên | 390×844 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Nút gửi trong hộp thoại thấy được, không bị thanh dưới hay lớp khác che | {'bottom': 816, 'h': 844, 'hit': True} | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-121 | INBOX-KEEP-FILTER | 50T | #/hop-yeu-cau | Quản lý | 1366×768 | Dữ liệu mẫu ban đầu, máy chủ cục bộ | Giữ từ khóa và kết quả lọc khi quay lại | trước 4 dòng; sau khi mở chi tiết rồi quay lại: {'q': 'IDP', 'n': 4} | Đạt | tests/browser/e2e_checks.py → e2e_results.json | — |
| AT-122 | UXV21-SHELL-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | thanh demo một hàng — nhãn Dữ liệu mẫu, nút Công cụ demo; công cụ nằm trong bảng riêng, đặt lại tách khỏi công cụ khác | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-123 | UXV21-SHELL-02 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | đặt lại dữ liệu mẫu luôn qua hộp xác nhận | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-124 | UXV21-NAV-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | Cá nhân là một điểm vào; không trùng liên kết menu và thẻ; giữ Nghỉ việc và Ủy quyền theo vai trò | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-125 | UXV21-NAV-02 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | chỉ nhóm menu đang dùng mở sẵn; lựa chọn mở/thu gọn giữ theo từng tài khoản | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-126 | UXV21-PRUNE-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | không còn nút hoặc liên kết trong trang dẫn tới màn người dùng không được mở (mọi vai trò × mọi màn) | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-127 | UXV21-PRUNE-02 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | Điều hành ở Tính lương không thấy lối tắt hồ sơ/chính sách lương và được giải thích bước tiếp; C&B vẫn thấy | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-128 | UXV21-LABEL-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | không còn nút "Mở" / "Mở việc" chung chung; Tổng quan dùng tên đối tượng làm liên kết và mở đúng bản ghi | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-129 | UXV21-INBOX-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | Hộp yêu cầu không mời tạo đơn sai vai trò; nhóm Tạo yêu cầu chỉ ở thẻ Tôi gửi; ba thẻ có số đếm | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-130 | UXV21-INBOX-02 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | bộ lọc phụ thu gọn, hiện số bộ lọc đang dùng; ô hạn không xuống dòng | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-131 | UXV21-SCOPE-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | người xử lý mở công, nghỉ, bảng giờ thấy rõ đang xem dữ liệu của ai; nhân viên không có dải phạm vi | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-132 | UXV21-PROFILE-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | hồ sơ hiện trạng thái và ngày gia nhập một lần; một thao tác chính theo dữ liệu; giải thích khi chỉ gửi được hỗ trợ | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-133 | UXV21-IDP-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | IDP giải thích tên đầy đủ, hiện mức dạng 3/5 và đọc đúng “3 trên 5” | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-134 | UXV21-PRIV-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | đổi tài khoản mẫu bắt xác thực lại trước khi xem phiếu lương | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-135 | UXV21-PRIV-02 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | URL trong mọi màn chỉ mang mã bản ghi và tham số được phép (bang, tab, v) — không mang lương, điểm, lý do | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-136 | UXV21-DPO-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | cổng DPO mở Sổ yêu cầu; thẻ Quyền riêng tư cá nhân mở Yêu cầu của tôi; hai điểm vào khác nhau | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-137 | UXV21-FORM-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | biểu mẫu đang xử lý không nhận lần gửi thứ hai; nhãn trường không gắn "Không bắt buộc" cho ô lọc/ô chọn | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-138 | UXV21-COUNT-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | số màn mở được theo vai trò giữ mốc 28, 33, 38, 34, 31, 33, 38 (không thêm/bớt quyền) | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-139 | UXV21-CAL-01 | v2.1 | nhiều | theo ca | DOM giả (không có kích thước) | Dữ liệu mẫu ban đầu | lịch tháng có chú giải và nhãn thứ/ngày cho dạng danh sách trên điện thoại; ngày vẫn đọc được bằng trình đọc màn hình | Như mong đợi | Đạt | npm test · tests/ux-v21.test.cjs | — |
| AT-140 | INV-360 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 360 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |
| AT-141 | INV-390 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 390 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |
| AT-142 | INV-768 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 768 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |
| AT-143 | INV-1024 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 1024 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |
| AT-144 | INV-1280 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 1280 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |
| AT-145 | INV-1366 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 1366 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |
| AT-146 | INV-1440 | Mục 3.1, 6 | 48 đường dẫn | 7 vai trò | 1440 px | Dữ liệu mẫu | Không cuộn ngang trang; số màn mở được giữ mốc | tràn ngang 0/336; màn mở được [28, 33, 38, 34, 31, 33, 38]; nút “Mở” trơn 0 | Đạt | tests/browser/inventory.py | — |

Các tổ hợp chưa chạy hoặc chưa đo:

| Hạng mục | Trạng thái | Lý do |
|---|---|---|
| Safari, Firefox, Edge, trình duyệt di động thật (NFR-UPG-12) | Chưa chạy | Môi trường chỉ có Chrome for Testing 158 (headless). |
| Trình đọc màn hình (NVDA/VoiceOver/TalkBack) | Chưa chạy | Chỉ kiểm tra thuộc tính aria bằng mã; chưa nghe thử. |
| Bàn phím ảo che trường lỗi ở 390 px | Chưa chạy | Cần thiết bị thật; Chrome headless không mô phỏng bàn phím ảo. |
| Phím mũi tên trong thẻ | Không áp dụng | Thẻ là liên kết điều hướng (aria-current), không phải role="tablist"; Tab/Enter dùng được. |
| Chế độ giảm chuyển động | Đã có sẵn, chưa đo | CSS nền có @media (prefers-reduced-motion) tắt animation/transition; bản vá không thêm chuyển động mới. |
| Đếm bước SRS §2.4 (xin nghỉ 5, duyệt 3/2, gửi IDP 2, cam kết 4) | Chưa đo | Chưa ghi lại thao tác bằng người thử; bản vá không thêm bước vào các luồng này. DEC-UPG-04/05 chưa duyệt nên giữ quy tắc hiện tại. |
| UIX-02..04 (4/5 người thử, SUS ≥ 75, WCAG A/AA) | Chưa đo | Không suy ra từ kiểm thử tự động. |
| p95 ≤ 2 s ở 2.000 người dùng; 500 việc chờ trong 2 s | Chưa đo | Không có môi trường tải chuyên dụng được phép; bản demo không có API. |
| Số yêu cầu mạng khi mở màn trước/sau | Chưa đo | Ứng dụng là một tệp HTML tự chứa, không gọi API; không có số liệu mạng để so. |
| Lỗi mạng và đổi quyền giữa phiên với nút chính | Một phần | Đổi tài khoản giữa phiên: đã thử (PAYSLIP-SWITCH, test v1.1 FR-UPG-011). Lỗi mạng: không có mạng trong bản demo. |

Đo nhanh (cùng dữ liệu giả, Chrome 158):

| Chỉ số | Trước | Sau |
|---|---|---|
| Chiều cao thanh demo | 106 px ở 1366 px (hai hàng); 188 px ở 390 px | 40 px ở mọi kích thước |
| Vị trí đầu menu trái ở 1366 × 768 | −190 đến −425 px tùy vai trò (che logo, Tổng quan, Hộp yêu cầu) | 40 px |
| Lượt có menu trái cuộn ngang (336 lượt) | 336 | 0 |
| Nút “Mở”/“Mở việc” trơn (336 lượt, 1366 px) | 33 | 0 |
| Trang cuộn ngang ở 360/390/768/1024/1280/1366/1440 | 2 lượt ở 390 px (Chỉ số cam kết) | 0 |
| Phần tử chữ < 14 px ở 390 px (48 màn) | 880 | 345 |
| Thẻ việc đầu tiên thấy không cần cuộn (7 vai trò × 1366/1440/390) | 21/21 | 21/21 (giữ được dù thêm nhãn nhóm) |

## 7. Vấn đề còn lại

| Mã | Ưu tiên | Mô tả | Bằng chứng / cách tái hiện | Hướng xử lý (không làm trong bản vá) |
|---|---|---|---|---|
| VĐ-01 | P0 — cần xác minh | HR Admin (E003), C&B (E008) và Điều hành (E006) mở `#/lich-lam-viec?bang=hom-nay`, `?bang=nghi-phep`, `#/cong-viec/ghi-thoi-gian` thấy dữ liệu công, đơn nghỉ và bảng giờ của Nguyễn Minh Anh (E001). Mô-đun ops coi mọi vai trò `manager/hr/executive` là “người xem đội”, không theo quan hệ quản lý trực tiếp. | Chọn Nhân sự (C&B) trong Công cụ demo → mở Lịch làm việc › Nghỉ phép → bảng “Yêu cầu của Minh Anh”. Ca SCOPE-* ghi lại. | Giữ nguyên giới hạn truy cập hiện có, không mở rộng. Chủ nghiệp vụ xác nhận phạm vi xem cho HR/C&B/Điều hành; kiểm soát thật phải ở phía máy chủ. Bản vá chỉ thêm dải “Đang xem …” để người dùng biết đang xem dữ liệu của ai. |
| VĐ-02 | P2 | Hộp yêu cầu: IDP và cam kết mở trang đầy đủ thay vì khung cạnh danh sách. | Quản lý › Hộp yêu cầu › “Kế hoạch quá kỳ · Bùi Quốc Bảo” › Xử lý. | Dựng khu quyết định trong khung, dùng chung với trang IDP/cam kết. |
| VĐ-03 | P2 | Check-in chưa tách SBI; Đánh giá chưa báo mục còn thiếu; Cam kết (Nhân sự) chưa có bộ lọc hạn/trạng thái; Kế nhiệm chưa có bảng thay thế ma trận. | req_probe.json | Cần quy tắc/mô hình dữ liệu từ nghiệp vụ hoặc đợt giao diện sau. |
| VĐ-04 | P2 | Nhật ký: chưa có xuất theo bộ lọc. | req_probe audit | Phụ thuộc DEC-UPG-02. |
| VĐ-05 | P2 | Còn 345 phần tử chữ < 14 px ở 390 px (số trong vòng tròn bước, chữ cái avatar, số đếm, chữ lồng trong khối lịch cũ). | font_audit.py | Rà từng thành phần nền. |
| VĐ-06 | P3 | Ô ngày dùng ô `date` của trình duyệt: hiển thị theo ngôn ngữ trình duyệt (mm/dd/yyyy trên trình duyệt tiếng Anh). Ngày trong nội dung đã là dd/mm/yyyy. | Ảnh Hộp yêu cầu, Công cụ demo | Bộ chọn ngày riêng hoặc đặt ngôn ngữ trình duyệt; ngoài phạm vi. |
| VĐ-07 | P3 | Báo cáo tổng quan không có kỳ/phạm vi ở đầu; Khảo sát không có hạn/mức riêng tư cạnh khảo sát. | req_probe | Cần dữ liệu kỳ thật; không tạo số liệu giả cho màn minh họa. |
| VĐ-08 | — | Chống gửi trùng mới ở phía giao diện; bản demo xử lý đồng bộ và không có API, nên chống trùng thật cần khóa idempotency ở máy chủ. | UXV21-FORM-01 | Khi có API: khóa theo mã yêu cầu. |

Không phát hiện lỗi phụ thuộc phía máy chủ khác ngoài VĐ-01 và VĐ-08 (bản demo không có máy chủ).

## 8. Tệp đã thay đổi

| Tệp | Thay đổi |
|---|---|
| `src/upgrade/app.js` | Thanh dữ liệu mẫu + bảng Công cụ demo; cây menu sáu điểm, nhóm menu lưu theo tài khoản; bỏ lối tắt trái quyền; dải “Đang xem”; Esc nhiều lớp; chặn gửi lặp; mẫu thông báo lỗi; đổi tài khoản xóa phiên phiếu lương; lối vào DPO riêng; nhãn Trợ giúp |
| `src/upgrade/upgrade.js` | Tổng quan, Hộp yêu cầu (tạo yêu cầu, bộ lọc thu gọn, nhãn thẻ trên điện thoại), IDP (3/5, tên đầy đủ), lịch (chú giải, nhãn thứ), Chỉ số cam kết, Nhân sự (nhãn thẻ) |
| `src/upgrade/upgrade.css` | Thanh demo, menu trái, dải phạm vi, hạn, bộ lọc, lịch danh sách trên điện thoại, sàn chữ 14 px dưới 768 px, bảng thành thẻ |
| `scripts/build-upgrade.cjs` | Vá trình bày mô-đun nền: Hồ sơ (core.js), Tính lương (payroll-internal.js), nhãn trường (ux.js), nhãn nút (ops.js, core.js) |
| `dist/index.html` | Đầu ra build |
| `tests/ux-v21.test.cjs` | 18 ca mới |
| `tests/ux-shell.test.cjs`, `tests/workflows.test.cjs` | Theo đúng href có tham số; nhãn thanh demo mới |
| `tests/browser/*.py` | Kiểm tra trình duyệt thật, kiểm kê, đo chữ, dò yêu cầu theo màn |
| `docs/ux-v2.1-audit.md`, `docs/ux-v2.1/anh/*.jpg` | Biên bản này; 16 ảnh trước/sau (8 desktop 1366 × 768, 8 mobile 390 × 844) |

## 9. Ảnh trước/sau

Mỗi ảnh ghép bản đang chạy (trái) và bản vá (phải), cùng dữ liệu mẫu.

| Kiểu màn | Desktop 1366 × 768 | Mobile 390 × 844 |
|---|---|---|
| Tổng quan · Nhân viên | `anh/desktop_01_tong-quan_nhan-vien.jpg` | `anh/mobile_01_tong-quan_nhan-vien.jpg` |
| Danh sách — Hộp yêu cầu · Quản lý | `anh/desktop_02_hop-yeu-cau_quan-ly.jpg` | `anh/mobile_02_hop-yeu-cau_quan-ly.jpg` |
| Biểu mẫu/phạm vi — Nghỉ phép · Quản lý | `anh/desktop_03_nghi-phep_quan-ly.jpg` | `anh/mobile_03_nghi-phep_quan-ly.jpg` |
| Chi tiết — IDP · Nhân viên | `anh/desktop_04_idp_nhan-vien.jpg` | `anh/mobile_04_idp_nhan-vien.jpg` |
| Hồ sơ · Nhân viên | `anh/desktop_05_ho-so_nhan-vien.jpg` | `anh/mobile_05_ho-so_nhan-vien.jpg` |
| Hồ sơ · HR (không có hồ sơ mẫu) | `anh/desktop_06_ho-so_hr.jpg` | `anh/mobile_06_ho-so_hr.jpg` |
| Trạng thái trống — Tính lương · Điều hành | `anh/desktop_07_tinh-luong_dieu-hanh.jpg` | `anh/mobile_07_tinh-luong_dieu-hanh.jpg` |
| Báo cáo — Chỉ số cam kết · HR | `anh/desktop_08_bao-cao-cam-ket_hr.jpg` | `anh/mobile_08_bao-cao-cam-ket_hr.jpg` |

## 10. Chạy lại kiểm thử

```bash
node scripts/build-upgrade.cjs && npm test && npm run check
node scripts/serve.cjs &            # http://127.0.0.1:5173
pip install playwright && python -m playwright install chromium
OUT=./ux-v21-out python tests/browser/e2e_checks.py
for s in "360 740" "390 844" "768 1024" "1024 768" "1280 800" "1366 768" "1440 900"; do OUT=./ux-v21-out python tests/browser/inventory.py $s; done
OUT=./ux-v21-out python tests/browser/font_audit.py; OUT=./ux-v21-out python tests/browser/req_probe.py
```

## 11. Hoàn tác

Các nhóm commit trên nhánh `ux-v2.1-patch` (theo thứ tự): (1) shell & điều hướng — `src/upgrade/app.js` + điều chỉnh test cũ; (2) giao diện dùng chung — `src/upgrade/upgrade.css`; (3) mô-đun nâng cấp — `src/upgrade/upgrade.js`; (4) vá trình bày mô-đun nền — `scripts/build-upgrade.cjs`; (5) build — `dist/index.html`; (6) kiểm thử v2.1; (7) tài liệu.

- Hoàn tác toàn bộ: không gộp nhánh, hoặc `git revert` các commit của nhánh; bản đang chạy `2384e68` không bị đổi.
- Hoàn tác một nhóm: `git revert <commit nhóm>` (kèm phần test tương ứng trong `tests/ux-v21.test.cjs`), rồi dựng lại dist từ bản gốc: `git show 2384e68:dist/index.html > dist/index.html && node scripts/build-upgrade.cjs && npm test`. Build chỉ thay khối nâng cấp và vá chuỗi có kiểm tra, nên dựng lại từ bản gốc cho kết quả xác định.
- Dữ liệu trình duyệt: bản vá thêm `upg.navPrefs` (lựa chọn mở nhóm menu) vào khóa `peopleos-upg11-v1`; bản cũ bỏ qua trường này, không cần chuyển đổi.

## 12. Kết luận phát hành

Chưa sẵn sàng phát hành. Điều kiện còn thiếu: xác minh VĐ-01 (P0) với chủ nghiệp vụ; chạy trên các trình duyệt theo NFR-UPG-12 và thử trình đọc màn hình; đo theo §2.4 và UIX-02..04 với người thử; đo tải trong môi trường được phép. Bản vá không tự phê duyệt phát hành và không tự gộp vào nhánh chính.
