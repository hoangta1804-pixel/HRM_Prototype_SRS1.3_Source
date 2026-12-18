# PeopleOS · giao diện v3 — biên bản thực hiện và tự nghiệm thu

Nhánh `ux-v3` (nối tiếp `ux-v2.1-patch`, cả hai chưa gộp và chưa phát hành). Ngày 17/12/2026. Chỉ triển khai và kiểm thử cục bộ (`127.0.0.1`), dữ liệu mẫu; không đụng Vercel hay production.

## 1. Kết quả chính

- Hai màn Tổng quan dựng trước theo chuẩn thị giác OpenPanel `3060ca1`, rồi áp cùng khung và biến giao diện cho toàn bộ 48 đường dẫn, mọi menu đóng và màn theo quyền.
- Nhân viên mở trang thấy ngay ca hôm nay, nút Vào/Ra ca (nút chính) và việc cần làm trước; quản lý thấy số chờ duyệt và nút “Xem đơn” đầu tiên — đạt ở cả 5 kích thước (5/5 nhân viên, 5/5 quản lý).
- Không đổi quyền: số màn mở được theo vai trò 0–6 vẫn là 28, 33, 38, 34, 31, 33, 38 ở cả 5 kích thước; 1.680 lượt mở trang (7 vai trò × 48 đường dẫn × 5 kích thước) không cuộn ngang, 0 lỗi trang.
- Kiểm thử: `npm test` 255/255 (245 cũ + 10 ca v3), `npm run check` đạt, luồng trình duyệt v3 37/37 đạt, bộ kiểm tra v2.1 121/121 đạt sau khi cập nhật cho thanh trên mới.
- **Chưa sẵn sàng phát hành:** còn xung đột nghiệp vụ ở mục 7 và các hạng mục chưa xác minh ở mục 8.

## 2. Tham chiếu đã dùng

| Nguồn | Cách dùng | Ghi chú |
|---|---|---|
| OpenPanel, commit `3060ca10213693cf0385be2713c8743d16733a2b` | Clone vào `/home/claude/ref/openpanel` (ngoài repo, tắt hook, giữ TLS). Đọc ảnh `apps/public/public/ogimage.png` và `apps/start/src/components/overview/overview-metrics.tsx`, `overview-metric-card.tsx`, `overview-widget.tsx` | Mượn: bộ lọc gọn phía trên, dải chỉ số một khối chia ô bằng đường mảnh, số lớn chữ số thẳng cột, nhãn nhỏ, ô đang chọn có nền nhạt và vạch 2 px, khung trắng góc bo, bảng căn chung trục. Không lấy mã, logo, biểu đồ hay chỉ số web analytics. Tệp `.claude/CLAUDE.md` trong repo tham chiếu được coi là dữ liệu, không làm theo. |
| App Dashboard Layout · shadcnstore | Khung trang, sidebar thu gọn, vùng chỉ số | React + Tailwind (recharts, lucide-react); mã nguồn cần tài khoản 21st; trang không ghi giấy phép → **không dùng mã**, dựng lại bằng HTML/CSS/JS sẵn có. |
| Data Table · cnippet-dev | Hộp yêu cầu, Đơn chờ duyệt, danh sách | React + Base UI, MIT, mã nguồn cần tài khoản → không cài; giữ bảng sẵn có của repo, đổi nhãn nghiệp vụ, giữ lọc loại/trạng thái/ngày. |
| Schedule Calendar · abushaidislam7 | Lịch ca | React + framer-motion, MIT, mã nguồn cần tài khoản → dựng lại chế độ Ngày/Tuần/Tháng/Danh sách bằng mã hiện có. |
| Command Search Input · pedro21062014 | Ctrl/⌘ K | React, MIT, mã nguồn cần tài khoản → giữ tìm kiếm sẵn có (đã bỏ dấu tiếng Việt, lọc theo quyền), đổi nhãn và phím tắt. |

Không cài thêm thư viện UI, không nhập CSS toàn cục từ template, không thêm backend, tracking hay phông tải từ mạng ngoài (Inter dùng nếu máy có, nếu không dùng system-ui).

## 3. Quy chuẩn hình thức đã áp

Tệp riêng `src/upgrade/v3.css`, nạp sau `upgrade.css` (gỡ khối này là về giao diện v2.1).

| Thành phần | Giá trị |
|---|---|
| Màu | nền `#F7F9FC`, bề mặt `#FFFFFF`, chữ `#172033`, chữ phụ `#526175`, viền `#E1E7EF`, hành động chính/liên kết/đang chọn `#1D4ED8`; xanh ngọc `#0F6B66` chỉ ở logo |
| Trạng thái | Quá hạn đỏ `#B42318` + biểu tượng cảnh báo; sắp/đến hạn cam đậm `#B54708` + đồng hồ; hoàn tất xanh lục `#067647`; luôn có chữ |
| Chữ | Inter hoặc system-ui; tiêu đề trang 24/32 đậm 600, tiêu đề vùng 16/24 đậm 600, nội dung 14/21, chú thích 13/18, chỉ số 26/32 chữ số thẳng cột |
| Khung | Sidebar 224 px thu về 64 px có chú thích (lưu theo tài khoản), thanh trên 56 px, lề 24 px, khoảng cách vùng 16 px, khung trắng viền 1 px góc 10 px, bóng chỉ ở lớp nổi |
| Menu | Mục đang chọn: một nền nhạt + chữ xanh đậm; nhóm và liên kết cùng cỡ 14 px, biểu tượng 18 px |
| Demo | Dải dữ liệu mẫu thành nhãn “Bản demo” trên thanh trên; đổi vai trò, đồng hồ, chạy nhắc, đặt lại nằm trong menu demo; chỉ render khi `ENV === 'demo'` |
| Màn hẹp | < 1024 px sidebar thành ngăn kéo; dải chỉ số 2 × 2 (ô ca chiếm cả hàng; dưới 768 px ba ô phụ một hàng gọn), dưới 340 px một cột; vùng chạm 44 × 44; bảng thành danh sách gọn có nhãn |

Tương phản đo thực tế:

| Cặp | Màu | Tỉ lệ |
|---|---|---|
| Chữ chính / nền trang | `#172033` / `#F7F9FC` | 15.42 |
| Chữ phụ / nền trang | `#526175` / `#F7F9FC` | 5.99 |
| Chữ trắng / nút chính | `#FFFFFF` / `#1D4ED8` | 6.70 |
| Mục đang chọn | `#1D4ED8` / `#EFF4FF` | 6.08 |
| Quá hạn | `#B42318` / `#FEF3F2` | 6.05 |
| Sắp đến hạn | `#B54708` / `#FFFAEB` | 5.20 |
| Hoàn tất | `#067647` / `#ECFDF3` | 5.40 |
| Nhãn Bản demo | `#93370D` / `#FFFAEB` | 7.21 |
| Viền ô nhập (≥ 3:1) | `#7C8798` / `#FFFFFF` | 3.64 |

## 4. Hai màn Tổng quan

| Yêu cầu | Đã làm | Kiểm thử |
|---|---|---|
| Hai phạm vi, chỉ hiện “Nhóm của tôi” khi có quyền; một phạm vi thì bỏ bộ chọn | `#/tong-quan?tab=toi` / `?tab=nhom`; bộ chọn chỉ khi có quyền quản lý trực tiếp và có người báo cáo; quản lý mặc định “Nhóm của tôi” | V3-DASH-01/03/05 |
| Hiện rõ phạm vi, đặt lại bộ lọc không hợp lệ | Dòng phụ “Phạm vi: …”; liên kết nhóm của người không có quyền → thông báo + “Của tôi”; đổi tài khoản đặt lại bộ lọc công việc | V3-DASH-05, V3-QUYEN-NHOM |
| NV: “Chào Minh Anh”, ngày làm việc, “Tạo yêu cầu” | Tên ngắn và ngày theo đồng hồ mẫu (`Thứ Năm, 03/12/2026`); “Tạo yêu cầu” chỉ chứa biểu mẫu vai trò được dùng | V3-DASH-01 |
| Dải “Ca hôm nay \| Phép còn lại \| Đơn tôi gửi đang chờ \| Việc đến hạn”, ô ca rộng nhất, nút Vào/Ra ca theo trạng thái | Ô ca chiếm 1,6 phần; giờ ca, giờ vào thực tế; nút chính đổi theo bản ghi công; ô Phép bỏ khi không có nguồn; thiếu dữ liệu hiện “—” kèm lý do | V3-DASH-01/04, V3-NV-RACA, V3-NV-VAOCA |
| “Cần làm trước” ≤ 5, quá hạn → hôm nay → hạn gần → chưa có hạn; không lặp tên; mở đúng chi tiết; “Xem tất cả” | Gộp việc cần tôi xử lý + việc của tôi + kế hoạch nháp, mỗi đối tượng một dòng; việc quá hạn đứng trước cam kết còn 12 ngày; liên kết riêng “Cần tôi xử lý (n)”, “Công việc của tôi (m)” | V3-DASH-02, V3-NV-VIECTRE |
| “Lịch hôm nay” + “Xem tuần”; “Thông báo nội bộ”; trạng thái rỗng | Ca, giờ vào/ra, nghỉ, hạn việc và cam kết theo giờ; tài liệu cần xác nhận và ghi nhận 7 ngày; “Bạn đã xử lý hết việc hôm nay” + xem lịch | V3-BIEN-RONG |
| Cùng quy tắc đếm, không tính trùng | Hộp yêu cầu gộp theo đối tượng (đơn, kế hoạch, cam kết — kể cả nhắc hạn) và giữ hạn sớm nhất; menu, dải chỉ số, thẻ và danh sách dùng cùng hàm | V3-COUNT-01, V3-QL-DUYET |
| QL: tên nhóm, ngày, “Xem đơn chờ duyệt”; chỉ nhóm được quản lý; mốc thời gian | “Nhóm Sản phẩm” từ người báo cáo trực tiếp; mỗi ô ghi mốc (“mọi thời điểm”, “tính đến 03/12/2026”) và độ phủ dữ liệu | V3-DASH-03 |
| Dải “Đang làm việc \| Nghỉ hôm nay \| Chờ tôi duyệt \| Việc quá hạn”, bấm mở danh sách lọc | Mở Hôm nay / Nghỉ phép / Hộp yêu cầu › Cần tôi xử lý / Công việc lọc “Quá hạn” | V3-DASH-03, V3-TASK-01 |
| “Đơn chờ duyệt” + ngăn chi tiết, tác động lịch nhóm, bước và lý do theo quy tắc, chặn gửi trùng, đọc lại trạng thái, giữ bộ lọc | Người gửi, loại, thời gian áp dụng, trạng thái, “Xem đơn” → ngăn chi tiết sẵn có + “Tác động tới lịch nhóm” (chỉ tên, không lý do); từ chối vẫn bắt buộc lý do; nhấn đúp chỉ ghi một quyết định; phiên khác vừa xử lý → đọc lại, không ghi lần hai | V3-QL-NGAN, V3-QL-TUCHOI-LYDO, V3-QL-DUYET, V3-QL-PHIENKHAC, V3-STALE-01 |
| Lịch vắng mặt, việc sắp trễ, ẩn lý do, không vẽ xu hướng giả | 7 ngày làm việc tới chỉ tên + “vắng/chờ duyệt”; việc quá hạn hoặc hạn ≤ 2 ngày kèm người phụ trách; không có biểu đồ | V3-DASH-03 |
| Không tự cấp quyền | Không thêm quyền xem lương, hồ sơ nhạy cảm, tự duyệt, duyệt hàng loạt; quyền tìm kiếm/URL/xuất giữ nguyên (đây là mô phỏng phía trình duyệt) | V3-TIMKIEM, kiểm kê 5 kích thước |

## 5. Áp dụng cho toàn hệ thống

| Khu vực | Trạng thái | Chi tiết |
|---|---|---|
| Hộp yêu cầu | Đã sửa | Tách “Cần tôi xử lý” (đầu tiên) và “Đơn tôi gửi”; lọc loại/trạng thái/ngày giữ nguyên; ngăn chi tiết dùng biểu mẫu duyệt sẵn có. Tiến trình duyệt và tệp đính kèm trong ngăn: giữ nguyên cách hiển thị cũ, **chưa kiểm từng loại đơn**. |
| Công việc | Đã sửa | Mặc định việc của tôi (phụ trách hoặc nghiệm thu); “Tất cả việc tôi được xem” chỉ khi có; thẻ hiện “Phụ trách: …” khi không phải tôi; mã kỹ thuật vẫn chỉ ở chi tiết; thêm lọc “Quá hạn”. |
| Chấm công và nghỉ phép | Một phần | Lịch và ô Ca hôm nay dùng chung dữ liệu và cùng quy tắc ca mặc định của ops.js; liên kết “Điều chỉnh chấm công” sẵn có. Thiếu lượt chấm, ca qua đêm, nghỉ nửa ngày: dữ liệu mẫu không hỗ trợ → không hiển thị (không tự thêm nghiệp vụ). |
| Phát triển | Một phần | “Kế hoạch phát triển cá nhân (IDP)” ở lần đầu; mức 3/5 (từ v2.1). Check-in đã tách Bối cảnh / Hành vi / Tác động sẵn từ trước — **đính chính** biên bản v2.1 ghi nhầm là chưa tách. Mục tiêu: tiến độ, hạn, nút gửi duyệt giữ như cũ; chưa thêm “bước tiếp theo” riêng từng mục tiêu. |
| Nội bộ | Giữ | Tài liệu cần xác nhận đưa lên Tổng quan; trang Nội bộ/Sổ tay giữ cấu trúc cũ (dữ liệu mẫu không có khái niệm “tin ghim”, không tự thêm). |
| Cá nhân | Giữ | Hồ sơ đã gom thông tin lặp ở v2.1; biểu mẫu sửa mở trong hộp thoại có cảnh báo khi đóng lúc còn thay đổi. Chưa thêm cảnh báo khi rời trang bằng menu (không có biểu mẫu sửa trực tiếp trên trang). |
| Nhân sự, báo cáo, quản trị | Theo khung | Bảng, lọc, chi tiết sẵn có nhận token v3; nút xuất giữ theo quyền hiện hành (DEC-UPG-02 chưa duyệt). |
| Biểu mẫu | Giữ + kiểm | Lỗi cạnh trường, giữ dữ liệu khi lỗi, Tab/Enter/Escape, trả focus (v2.1). Nhãn nút trong “Tạo yêu cầu”: “Đơn nghỉ phép”, “Đổi ca”, “Điều chỉnh chấm công”. Nút gửi trong biểu mẫu cũ vẫn là “Gửi”/“Xác nhận” ở một số hộp thoại — chưa đổi hết. |

## 6. Bảng trước và sau theo đường dẫn

Vai trò: 0 Nhân viên, 1 Quản lý, 2 HR Admin, 3 C&B, 4 DPO, 5 Bảo mật, 6 Điều hành. Kiểm thử mỗi dòng: mọi vai trò mở được × 5 kích thước (1440×900, 1366×768, 768×1024, 390×844, 360×800).

| Đường dẫn | Màn | Vai trò mở được | Thay đổi | Chi tiết | Kiểm thử | Thành phần chung |
|---|---|---|---|---|---|---|
| `#/bao-cao` | Tổng quan nhân sự | 2 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/bao-cao/cam-ket` | Chỉ số cam kết | 2 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/bao-cao/ke-nhiem` | Kế nhiệm & 9-Box | 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/ca-nhan/cam-ket` | Cam kết với tôi | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/ca-nhan/ho-so` | Hồ sơ của tôi | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/ca-nhan/nghi-viec` | Nghỉ việc và bàn giao | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/ca-nhan/phieu-luong` | Phiếu lương của tôi | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/ca-nhan/quyen-rieng-tu` | Trung tâm quyền riêng tư | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/ca-nhan/uy-quyen` | Ủy quyền | 1 2 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 20/20 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/cong-viec` | Công việc & nghiệm thu | 0 1 2 3 4 5 6 | Sửa | Mặc định “Của tôi”; “Tất cả việc tôi được xem” khi có; thẻ hiện người phụ trách; bộ lọc “Quá hạn” | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/cong-viec/du-an` | Dự án đang tham gia | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/cong-viec/ghi-thoi-gian` | Bảng giờ · Minh Anh | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/danh-gia` | Đánh giá theo phạm vi được phân công | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/danh-gia/360` | Phản hồi 360° | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/danh-gia/hieu-chuan` | Hiệu chuẩn kết quả | 2 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/danh-gia/ket-qua` | Công bố kết quả | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/danh-gia/phuc-khao` | Phúc khảo kết quả | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/dpo/quan-tri-ai` | Kiểm toán công bằng | 4 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/dpo/su-co` | Theo dõi sự cố dữ liệu | 4 5 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/hop-yeu-cau` | Hộp yêu cầu | 0 1 2 3 4 5 6 | Sửa | Thẻ “Cần tôi xử lý” đứng đầu, “Đơn tôi gửi”; mỗi đối tượng một dòng, đếm một lần; ngăn chi tiết đơn nghỉ có “Tác động tới lịch nhóm”; đọc lại trạng thái khi phiên khác vừa xử lý | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/lich-lam-viec` | Lịch làm việc · Minh Anh | 0 1 2 3 4 5 6 | Sửa | Lịch Ngày (điện thoại) / Tuần (máy tính) / Tháng / Danh sách; ca và giờ bằng chữ; một lịch mỗi trang (bỏ lưới tuần trùng) | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/lich-lam-viec?bang=hom-nay` | Ngày làm việc · Minh Anh | 0 1 2 3 4 5 6 | Giữ, theo khung | Chấm công dùng chung dữ liệu với ô Ca hôm nay | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/lich-lam-viec?bang=nghi-phep` | Yêu cầu nghỉ · Minh Anh | 0 1 2 3 4 5 6 | Giữ, theo khung | Số phép dùng chung hàm tính với ô Phép còn lại | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/muc-tieu` | Mục tiêu · Nguyễn Minh Anh | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/muc-tieu/check-in` | Theo dõi check-in | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/nhan-su` | Hồ sơ nhân sự | 1 2 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 15/15 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/nhan-su/cam-ket` | Cam kết | 2 3 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/nhan-su/du-lieu` | Nhập dữ liệu có kiểm soát | 2 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/nhan-su/thu-viec` | Theo dõi thử việc | 1 2 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 15/15 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/nhan-su/tuyen-dung` | Tuyển dụng | 1 2 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 15/15 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/noi-bo` | Ghi nhận đồng nghiệp | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/noi-bo/ho-tro` | Trung tâm hỗ trợ | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/noi-bo/khao-sat` | Khảo sát gắn kết | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/noi-bo/so-tay` | Sổ tay và tài liệu | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/phat-trien/dao-tao` | Đào tạo & chứng chỉ | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/phat-trien/idp` | Kế hoạch phát triển cá nhân (IDP) | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/phat-trien/nang-luc` | Khung năng lực | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/phat-trien/nghe-nghiep` | Cơ hội tiếp theo của bạn | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/phat-trien/yeu-cau-vi-tri` | Chuẩn năng lực theo vị trí | 0 1 2 3 4 5 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/quan-tri-truy-cap` | Phân quyền có kiểm soát | 5 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/quan-tri-truy-cap/nhat-ky` | Nhật ký hoạt động | 4 5 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/quan-tri-truy-cap/tuyen-duyet` | Tuyến duyệt & ủy quyền | 2 5 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/tinh-luong` | Tính lương nội bộ | 3 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 10/10 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/tinh-luong/chinh-sach` | Chính sách tính lương | 3 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/tinh-luong/dai-ngo` | Đề xuất điều chỉnh đãi ngộ | 1 3 6 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 15/15 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/tinh-luong/doi-soat-cong` | Đối soát kỳ công | 3 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/tinh-luong/ho-so-luong` | Hồ sơ lương | 3 | Giữ chức năng, áp khung v3 | Biến màu/chữ/khoảng cách v3, nút chính xanh lam, khung trắng viền 1 px, bảng tiêu đề nhạt | 5/5 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |
| `#/tong-quan` | Nhóm báo cáo trực tiếp | 0 1 2 3 4 5 6 | Dựng lại | Hai phạm vi “Của tôi” / “Nhóm của tôi”; dải chỉ số liền khối; Cần làm trước (≤5, theo hạn); Lịch hôm nay; Thông báo nội bộ; Đơn chờ duyệt có ngăn chi tiết; vắng mặt 7 ngày; việc sắp trễ | 35/35 lượt không cuộn ngang, 0 lỗi trang | Shell v3, token, thẻ, bảng |

## 7. Kết quả từng luồng (trình duyệt thật)

| Mã | Ca | Vai trò | Kích thước | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|---|---|---|
| V3-001 | V3-FOLD-NV | Nhân viên | 1440×900 | Thấy trạng thái ca, nút chấm công và ít nhất 3 việc ưu tiên mà không cuộn | nút ca {'top': 274, 'bottom': 310, 'limit': 900, 'onTop': True}; số việc thấy không cuộn 5 | Đạt |
| V3-002 | V3-FOLD-QL | Quản lý | 1440×900 | Thấy số chờ duyệt và lối mở đơn đầu tiên mà không cuộn | số chờ duyệt {'top': 198, 'bottom': 230, 'limit': 900, 'onTop': True}; nút Xem đơn đầu tiên {'top': 421, 'bottom': 457, 'limit': 900, 'onTop': True} | Đạt |
| V3-003 | V3-NOHSCROLL | Nhân viên | 1440×900 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-004 | V3-NOHSCROLL | Quản lý | 1440×900 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-005 | V3-FOLD-NV | Nhân viên | 1366×768 | Thấy trạng thái ca, nút chấm công và ít nhất 3 việc ưu tiên mà không cuộn | nút ca {'top': 274, 'bottom': 310, 'limit': 768, 'onTop': True}; số việc thấy không cuộn 5 | Đạt |
| V3-006 | V3-FOLD-QL | Quản lý | 1366×768 | Thấy số chờ duyệt và lối mở đơn đầu tiên mà không cuộn | số chờ duyệt {'top': 198, 'bottom': 230, 'limit': 768, 'onTop': True}; nút Xem đơn đầu tiên {'top': 421, 'bottom': 457, 'limit': 768, 'onTop': True} | Đạt |
| V3-007 | V3-NOHSCROLL | Nhân viên | 1366×768 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-008 | V3-NOHSCROLL | Quản lý | 1366×768 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-009 | V3-FOLD-NV | Nhân viên | 768×1024 | Thấy trạng thái ca, nút chấm công và ít nhất 1 việc ưu tiên mà không cuộn | nút ca {'top': 274, 'bottom': 310, 'limit': 1024, 'onTop': True}; số việc thấy không cuộn 5 | Đạt |
| V3-010 | V3-FOLD-QL | Quản lý | 768×1024 | Thấy số chờ duyệt và lối mở đơn đầu tiên mà không cuộn | số chờ duyệt {'top': 371, 'bottom': 403, 'limit': 1024, 'onTop': True}; nút Xem đơn đầu tiên {'top': 567, 'bottom': 603, 'limit': 1024, 'onTop': True} | Đạt |
| V3-011 | V3-NOHSCROLL | Nhân viên | 768×1024 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-012 | V3-NOHSCROLL | Quản lý | 768×1024 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-013 | V3-FOLD-NV | Nhân viên | 390×844 | Thấy trạng thái ca, nút chấm công và ít nhất 1 việc ưu tiên mà không cuộn | nút ca {'top': 277, 'bottom': 321, 'limit': 784, 'onTop': True}; số việc thấy không cuộn 2 | Đạt |
| V3-014 | V3-FOLD-QL | Quản lý | 390×844 | Thấy số chờ duyệt và lối mở đơn đầu tiên mà không cuộn | số chờ duyệt {'top': 458, 'bottom': 486, 'limit': 784, 'onTop': True}; nút Xem đơn đầu tiên {'top': 649, 'bottom': 693, 'limit': 784, 'onTop': True} | Đạt |
| V3-015 | V3-NOHSCROLL | Nhân viên | 390×844 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-016 | V3-NOHSCROLL | Quản lý | 390×844 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-017 | V3-FOLD-NV | Nhân viên | 360×800 | Thấy trạng thái ca, nút chấm công và ít nhất 1 việc ưu tiên mà không cuộn | nút ca {'top': 309, 'bottom': 353, 'limit': 740, 'onTop': True}; số việc thấy không cuộn 1 | Đạt |
| V3-018 | V3-FOLD-QL | Quản lý | 360×800 | Thấy số chờ duyệt và lối mở đơn đầu tiên mà không cuộn | số chờ duyệt {'top': 476, 'bottom': 504, 'limit': 740, 'onTop': True}; nút Xem đơn đầu tiên {'top': 694, 'bottom': 738, 'limit': 740, 'onTop': True} | Đạt |
| V3-019 | V3-NOHSCROLL | Nhân viên | 360×800 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-020 | V3-NOHSCROLL | Quản lý | 360×800 | Không cuộn ngang toàn trang | tràn ngang=False | Đạt |
| V3-021 | V3-NV-RACA | Nhân viên | 1366×768 | Bấm Ra ca → ô ca ghi “Đã ra ca”, không còn nút chấm công | Ca hôm nay08:30–17:30Ca Hành chính · Đã ra ca 17:30 | Đạt |
| V3-022 | V3-NV-VAOCA | Nhân viên | 1366×768 | Dữ liệu kiểm thử chưa vào ca → Vào ca → ô ca ghi giờ vào, nút đổi thành Ra ca | Ca hôm nay08:30–17:30Ca Hành chính · Đã vào ca lúc 08:30Ra ca · nút Ra ca | Đạt |
| V3-023 | V3-NV-GUIDON | Nhân viên | 1366×768 | Gửi đơn (nhấn đúp) → một đơn, có mã RQ; ô “Đơn tôi gửi đang chờ” tăng đúng 1 | thông báo: Đã ghi sự kiện vào ca mẫu. \| Đã gửi yêu cầu và giữ chỗ 1 ngày phép. Mã yêu cầu RQ-2026-00004.Xem; Đơn tôi gửi đang chờ 3 → 4 | Đạt |
| V3-024 | V3-NV-TRANGTHAI | Nhân viên | 1366×768 | Xem trạng thái đơn vừa gửi trong Đơn tôi gửi | thẻ Đơn tôi gửi có đơn mới | Đạt |
| V3-025 | V3-NV-VIECTRE | Nhân viên | 1366×768 | Mở việc quá hạn từ Cần làm trước → đúng chi tiết việc đó | dòng đầu “Cập nhật mẫu hướng dẫn check-in” → Cập nhật mẫu hướng dẫn check-inCần bổ sungTiếp nhận · Đã qua bước này2Thực hiện · Bước hiệ | Đạt |
| V3-026 | V3-QL-NGAN | Quản lý | 1366×768 | Ngăn chi tiết có tác động tới lịch nhóm, không lộ lý do nghỉ của người khác | Tác động tới lịch nhóm10/12/2026–11/12/2026 · 2 ngày làm việc.Chưa có dữ liệu nghỉ của các thành viên khác trong nhóm, nên chưa đánh giá được trùng lịch.Mở tran | Đạt |
| V3-027 | V3-QL-TUCHOI-LYDO | Quản lý | 1366×768 | Từ chối không có lý do bị chặn, dữ liệu giữ nguyên | hộp thoại còn mở=True; trạng thái pending | Đạt |
| V3-028 | V3-QL-DUYET | Quản lý | 1366×768 | Duyệt (nhấn đúp) → một quyết định; số ở dải chỉ số và menu giảm đúng 1 | trạng thái approved; Chờ tôi duyệt 6 → 5; số ở menu 5 | Đạt |
| V3-029 | V3-QL-CUATOI | Quản lý | 1366×768 | Quay về “Của tôi”; dữ liệu chấm công thiếu hiện “—” kèm lý do, không tạo nút chấm công giả | Chào Anh Thư · Ca hôm nay—Bộ dữ liệu mẫu chưa có lịch ca và chấm công cho tài khoản này; chấm công mẫu chỉ có ở vai trò Nhân  | Đạt |
| V3-030 | V3-QL-PHIENKHAC | Quản lý ×2 thẻ | 1366×768 | Thẻ thứ hai đọc lại trạng thái “đã duyệt”, không ghi quyết định thứ hai | trạng thái approved; Đã đăng nhập người dùng mẫu Trần Anh Thư (Quản lý). \| RQ-2026-00001 · Đơn này vừa được xử lý ở phiên khác (đã duyệt). Trạng thái đã được đọc | Đạt |
| V3-031 | V3-QUYEN-NHOM | Nhân viên | 1366×768 | Không thấy dữ liệu nhóm; có thông báo rõ | Tài khoản này không quản lý nhóm nào nên không xem được phạm vi “Nhóm của tôi”. Đang hiển thị “Của tôi”.Chào Minh AnhThứ | Đạt |
| V3-032 | V3-QUYEN-BACK | Quản lý → Nhân viên | 1366×768 | Sau đổi tài khoản và Back không còn dữ liệu của người trước | Tài khoản này không quản lý nhóm nào nên không xem được phạm vi “Nhóm của tôi”. Đang hiển thị “Của t | Đạt |
| V3-033 | V3-TIMKIEM | Nhân viên | 1366×768 | Tìm không dấu ra kết quả có dấu; không gợi ý màn không được phép | “nghi phep” → ['Nghỉ phépLịch làm việc', 'Nghỉ phép năm · 10–11/12Yêu cầu · RQ-2026-00001 · RQ-LV001']; “tinh luong” → [] | Đạt |
| V3-034 | V3-BIEN-NHIEUDON | Quản lý | 360×800 | Nhiều đơn và tên dài không làm vỡ bố cục | 14 dòng; tràn ngang=False | Đạt |
| V3-035 | V3-BIEN-RONG | C&B | 360×800 | Danh sách rỗng hiện “Bạn đã xử lý hết việc hôm nay” và đường dẫn xem lịch | Cần làm trướcBạn đã xử lý hết việc hôm nayXem lịch làm việc | Đạt |
| V3-036 | V3-BIEN-MATMANG | Nhân viên | 360×800 | Mất mạng: bản demo không gọi máy chủ nên vẫn chạy; luồng lỗi mạng thật cần API (ghi ở phần chưa xác minh) | trang vẫn hiển thị từ dữ liệu cục bộ | Đạt |
| V3-037 | V3-MENU-THUGON | Nhân viên | 1440×900 | Thu về 64 px, có chú thích, giữ sau tải lại | rộng 64px; chú thích "Hộp yêu cầu"; sau tải lại 64px | Đạt |

Kiểm thử đơn vị v3 (`tests/ux-v3.test.cjs`, DOM giả, tất cả đạt): V3-DASH-01; V3-DASH-02; V3-DASH-03; V3-DASH-04; V3-DASH-05; V3-COUNT-01; V3-SHELL-01; V3-CAL-01; V3-TASK-01; V3-STALE-01.

## 8. Xung đột, giới hạn và phần chưa xác minh

| Mã | Loại | Nội dung | Cách xử lý |
|---|---|---|---|
| XĐ-01 | Xung đột nghiệp vụ | Prompt yêu cầu quản lý chấm công và gửi đơn cá nhân qua “Của tôi”, nhưng ops.js chỉ cho vai trò Nhân viên (E001) chấm công/gửi đơn và dữ liệu công, ca, phép chỉ có của E001. | Giữ quy tắc hiện hành; ô Ca hôm nay của quản lý hiện “—” và lý do, không tạo nút giả. Cần chủ nghiệp vụ quyết định. |
| XĐ-02 | Đồng hồ mẫu | ops.js tính theo ngày cố định 03/12/2026, lớp nâng cấp theo đồng hồ mô phỏng. Tổng quan tính mọi hạn theo đồng hồ mẫu; khi đồng hồ khác 03/12/2026, nút chấm công được thay bằng ghi chú. | Không đổi ngày gốc của ops.js để tránh đổi quy tắc tính. |
| XĐ-03 | Phạm vi dữ liệu (từ v2.1, VĐ-01 P0) | HR Admin, C&B, Điều hành vẫn xem được công/nghỉ/bảng giờ của E001 trong mô-đun ops. | Giữ giới hạn hiện hành, chờ xác minh. |
| GH-01 | Kiểm thử quyền | Kiểm tra quyền ở “API” là mô phỏng phía trình duyệt; repo không có máy chủ. | Ghi rõ mức mô phỏng. |
| GH-02 | Mất mạng | Bản demo không gọi mạng, nên “mất mạng” chỉ xác nhận trang vẫn chạy; thông báo lỗi mạng thật và thử lại cần API. | Chưa xác minh. |
| GH-03 | Trình duyệt | Chỉ chạy Chrome 158 headless; chưa thử Safari/Firefox/Edge, máy thật, trình đọc màn hình, bàn phím ảo. | Chưa xác minh. |
| GH-04 | Đo lường | Chưa đo thời gian hoàn thành việc với người thử, SUS, p95 tải. | Chưa đo. |
| GH-05 | Phông | Không tải Inter từ mạng ngoài; máy không cài Inter sẽ dùng system-ui. | Cần quyết định có nhúng phông không. |
| GH-06 | Sót | Một số nút gửi trong biểu mẫu cũ chưa đổi sang động từ cụ thể; bước duyệt/tệp trong ngăn chi tiết chưa kiểm từng loại; mục tiêu chưa có “bước tiếp theo” riêng; bộ đếm tiến trình kỳ lương còn màu tím cũ. | Để đợt sau. |

## 9. Tệp thay đổi, commit và hoàn tác

| Tệp | Thay đổi |
|---|---|
| `src/upgrade/v3.css` (mới) | Toàn bộ quy chuẩn hình thức v3, khung, thành phần Tổng quan, lịch, màn hẹp |
| `src/upgrade/app.js` | Nhãn “Bản demo” và menu demo trên thanh trên; sidebar thu gọn 64 px lưu theo tài khoản; ô tìm kiếm Ctrl/⌘ K; đọc lại trạng thái từ phiên khác (sự kiện `storage` và trước khi ghi quyết định); đặt lại phạm vi công việc khi đổi tài khoản |
| `src/upgrade/upgrade.js` | Hai màn Tổng quan; Hộp yêu cầu gộp theo đối tượng, đổi thứ tự/nhãn thẻ; tác động lịch nhóm trong ngăn chi tiết; lịch Ngày/Tuần/Tháng/Danh sách; hành động lọc quá hạn, phạm vi công việc |
| `scripts/build-upgrade.cjs` | Nạp `v3.css`; vá ops.js: lọc “Quá hạn”, phạm vi “Của tôi”, người phụ trách trên thẻ |
| `dist/index.html` | Dựng lại từ `2384e68` |
| `tests/ux-v3.test.cjs` (mới), `tests/ux-v21.test.cjs`, `tests/redesign-ia.test.cjs` | 10 ca v3; cập nhật ca cũ cho thay đổi có chủ đích (thanh demo, nhãn thẻ, lịch) |
| `tests/browser/v3_flows.py` (mới), `tests/browser/e2e_checks.py` | Luồng trình duyệt v3; cập nhật kiểm tra thanh trên |
| `docs/ux-v3-audit.md`, `docs/ux-v3/anh/` | Biên bản này; ảnh trước/sau cùng kích thước cho hai vai trò ở 5 kích thước và ảnh các màn khác |

Hoàn tác: không gộp nhánh `ux-v3`; hoặc `git revert` từng commit nhóm rồi dựng lại `git show 2384e68:dist/index.html > dist/index.html && node scripts/build-upgrade.cjs && npm test`. Riêng giao diện: bỏ dòng nạp `v3.css` trong `scripts/build-upgrade.cjs` là quay về hình thức v2.1 (chức năng v3 vẫn còn).

## 10. Ảnh trước/sau

`docs/ux-v3/anh/`: `nv_tong-quan_<kích thước>.jpg` và `ql_tong-quan_<kích thước>.jpg` cho 1440×900, 1366×768, 768×1024, 390×844, 360×800 (trái: bản đang chạy `2384e68`; phải: v3). Thêm ảnh sau cho Hộp yêu cầu, Công việc, IDP, Tính lương, Lịch trên điện thoại, menu thu gọn và nhiều đơn tên dài ở 360 px.
