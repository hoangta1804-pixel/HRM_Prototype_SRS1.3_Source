# Rà soát UX: công, nghỉ, công việc và lương

Ngày rà soát: 03/12/2026. Mã gốc: c03aa46. Phạm vi: `dist/ops.js`, `dist/payroll-internal.js`, `dist/payroll-internal.css`. Rà soát mã trước khi sửa; kiểm thử trình duyệt do root phụ trách.

## Phát hiện trước sửa

| Mã | Mức độ | Vị trí gốc | Bằng chứng | Ảnh hưởng | Hướng sửa |
|---|---|---|---|---|---|
| UX-OP-01 | High | ops.js: views.attendance, leave, shifts, timesheet | CTA tạo/ghi công hiển thị không điều kiện, trong khi action/form chỉ cho employee. | Người dùng thử nút mới biết không có quyền. | CTA theo quyền và trạng thái; thông báo người phụ trách bước tiếp theo. |
| UX-OP-02 | Medium | payroll-internal.js: views.payroll-internal empty | Hai nút “Tạo kỳ lương” ở heading và empty. | Lặp CTA chính, thiếu thứ tự chuẩn bị. | Một CTA chính trong trạng thái trống, chuẩn bị hồ sơ/chính sách là liên kết phụ. |
| UX-OP-03 | High | payroll-internal.js: views.payroll-internal | Các nút sinh theo status nhưng không có hướng dẫn cho persona đang chờ; nút duyệt chưa ẩn cho creator cùng id. | Dễ bấm thử vai trò hoặc suy diễn quyền duyệt. | Banner bước tiếp theo và owner; chỉ hiện hành động hợp lệ cả theo id. Giữ handler guards. |
| UX-OP-04 | Medium | payroll-internal.js: breakdown, view run | Bảng kê 17 dòng, 4 KPI, metadata/lịch sử đồng thời mở. | Khó nhận ra kết quả chính và lỗi cần xử lý. | Tóm tắt thực nhận/thu nhập/khấu trừ; nhóm chi tiết có thể mở, trạng thái kiểm tra rõ. |
| UX-OP-05 | High | ops.js: views.payroll | “Chuẩn bị & gửi lô mẫu” hiện cho HR tạo lô, handler lại cấm tự duyệt. | Luồng tưởng hoàn tất nhưng bị chặn muộn. | Hướng dẫn bàn giao người kiểm soát; ẩn CTA gửi cho người tạo. |
| UX-OP-06 | Medium | ops.js: showTask, ops-task-submit-modal, ops-task-return-modal | Mở modal nghiệp vụ từ modal chi tiết, chỉ có Hủy/Đóng. | Mất vị trí và ngữ cảnh công việc khi chuyển bước. | Một modal tại một thời điểm; bước nhập có Quay lại công việc, bản tóm tắt và chủ sở hữu. |
| UX-OP-07 | High | ops.js: actions.ops-time-delete | Dòng nháp bị xóa ngay sau click. | Sai thao tác làm mất dữ liệu nhập. | Hộp xác nhận nêu ngày, công việc, khoảng giờ; kiểm tra lại quyền/trạng thái tại xác nhận. |
| UX-OP-08 | High | ops.js: views.projects | Đọc p.id khi projects rỗng. | Màn hình lỗi thay vì trạng thái trống. | Empty state có bước tiếp theo phù hợp, giữ nguyên dữ liệu. |
| UX-OP-09 | Medium | ops.js: tasks filter/board | Không có reset filter; các cột trống chỉ nói Chưa có công việc. | Không phân biệt chưa có dữ liệu với lọc không ra kết quả. | Empty theo ngữ cảnh, nút Xóa bộ lọc, số kết quả. |
| UX-OP-10 | Medium | payroll-internal.js: payslip | Phiếu nguồn cũ nhúng cả trang/heading; eyebrow M26 nằm trong trải nghiệm nhân viên. | Lẫn kỳ hiện hành và lịch sử, lộ chi tiết triển khai không cần thiết. | Phiếu cá nhân gọn, lịch sử riêng, bỏ mã module khỏi heading. |
| UX-OP-11 | Medium | payroll-internal.js: actions.pay-calculate + finish | Kết quả lỗi vẫn gọi finish toast success. | Phản hồi màu thành công trái trạng thái lỗi. | Thông báo lỗi có thể hành động; giữ nguyên lỗi engine và chặn gửi/công bố. |

## Ràng buộc thực hiện

Không đổi seed, số tiền, tham số pháp lý, API, engine hoặc snapshot. Không biến trạng thái chính sách thành Approved. Không thêm tác vụ mạng hoặc hiệu ứng chờ giả; thao tác đồng bộ báo kết quả ngay. Giữ phép kiểm tra quyền ở handler dù CTA đã ẩn.

## Kết quả sau sửa

| Mã | Kết quả triển khai | Căn cứ kiểm tra |
|---|---|---|
| UX-OP-01 | CTA công, sửa công, đổi ca, nghỉ phép và bảng giờ chỉ hiện cho nhân viên thực hiện. Vai trò khác thấy rõ đang xem dữ liệu Minh Anh. DPO/Bảo mật không được tạo công việc bằng cả nút lẫn form giả lập. | UX-OP-01; các handler vẫn kiểm tra quyền, không chỉ ẩn nút. |
| UX-OP-02 | Trạng thái chưa có kỳ chỉ có một nút chính Tạo kỳ lương. Hồ sơ và chính sách là điều hướng phụ. | UX-PAY-01 đếm CTA trên HTML thực tế. |
| UX-OP-03 | Thanh 5 bước Chuẩn bị / Tính lương / Kiểm tra / Duyệt / Công bố; banner xác định người phụ trách theo trạng thái. Người lập/gửi không thấy nút duyệt, kể cả khi mang vai trò Điều hành cùng mã. | UX-PAY-01 và PAY-WF-06 kiểm tra cả affordance và guard danh tính. |
| UX-OP-04 | Kỳ lương ưu tiên 3 chỉ số: số nhân viên, tổng thu nhập, thực nhận. Bảng sau tính chỉ còn nhân viên, thực nhận, kết quả, Chi tiết. Chi phí, khấu trừ và dữ liệu đối soát nằm trong phần mở rộng. Phiếu cá nhân ưu tiên thực nhận và các khoản chính; phép tính, bảo hiểm, bậc thuế có thể mở. | UX-PAY-03; PAY-WF-02 xác nhận số mẫu không đổi. |
| UX-OP-05 | Nguồn chưa đủ hiện Kiểm tra dữ liệu nguồn; đủ hiện Khóa kỳ công; khóa xong chỉ người độc lập thấy gửi. Bước chờ nêu rõ Nhân sự / Điều hành. Bộ đếm thiếu đã tính cả trường thiếu mã nhân viên. | UX-OP-05; legacy test 8 vẫn giữ nguyên assertion và kiểm soát một lô duy nhất. |
| UX-OP-06 | Chi tiết công việc nêu đầu ra, owner, reviewer, bước tiếp theo và lịch sử mở rộng. Bước nhập thay nội dung dialog hiện có, có Quay lại công việc. Nút này dùng cơ chế bảo vệ dữ liệu chưa lưu: Tiếp tục nhập giữ form; Bỏ thay đổi mới quay lại chi tiết. Form chưa thay đổi quay lại ngay. Người không được phân công không mở được form trả lại. | UX-OP-03 xác nhận một dialog và quyền đúng; UX-OP-06 thực thi dispatcher và cơ chế chuyển tiếp thật, kiểm tra cả form sạch, form chưa lưu và fallback tương thích. |
| UX-OP-07 | Xóa dòng mở hộp xác nhận có công việc, ngày, khoảng giờ và thời lượng. Giữ lại không thay dữ liệu; Xác nhận xóa kiểm tra lại quyền và trạng thái nháp. | UX-OP-02: hủy, xóa thật, và bảng giờ vừa được gửi đều có kiểm tra. |
| UX-OP-08 | Dự án rỗng có lời giải thích và liên kết Xem công việc, không đọc thuộc tính của đối tượng không tồn tại. | UX-OP-04. |
| UX-OP-09 | Có số kết quả và Xóa bộ lọc. Phân biệt chưa có dữ liệu với không có kết quả lọc. Trạng thái Cần bổ sung hiển thị trên card thay vì bị lẫn trong cột Đang làm. | UX-OP-04 và kiểm tra render mọi route/role trong hồi quy. |
| UX-OP-10 | Phiếu nguồn ngoài mở riêng, có Quay lại phiếu lương nội bộ. Không nhúng trang đầy đủ thứ hai trong phiếu hiện tại. Nhãn module, mã FR/API và tên biến tính toán không hiện trong nội dung phiếu cá nhân. Khi công bố bản mới, lựa chọn lịch sử ngoài được xóa để ưu tiên bản hiện hành. | UX-PAY-03 và PAY-WF-18. |
| UX-OP-11 | Tính lỗi dùng phản hồi danger, banner Chưa thể gửi duyệt và CTA Tạo bản điều chỉnh. Không còn nút gửi duyệt vô dụng ở bản lỗi. Toàn bộ tổng lô vẫn null khi có lỗi. | UX-PAY-02; PAY-WF-07/20 giữ điều kiện chặn. |


## Thiết kế hành động và trạng thái

| Luồng | Trạng thái / hoàn cảnh | Hành động chính | Người xử lý tiếp |
|---|---|---|---|
| Chấm công | Chưa vào / đang trong ca | Vào ca / Ra ca | Nhân viên |
| Chấm công | Đã ra ca hoặc nguồn chỉ đọc | Theo dõi, gửi sửa công khi cần | Quản lý / nguồn công xác nhận |
| Nghỉ phép | Có số dư hoặc yêu cầu đang chờ | Tạo yêu cầu nghỉ; rút/hủy là thao tác phụ theo trạng thái | Quản lý quyết định |
| Công việc | Người thực hiện có việc cần bổ sung | Bổ sung công việc, sau đó Nộp nghiệm thu | Người nghiệm thu được giao |
| Công việc | Bản chờ đúng reviewer | Xem bản chờ nghiệm thu, sau đó Nghiệm thu | Reviewer độc lập |
| Bảng giờ | Chưa có dòng / có dòng nháp | Thêm thời gian / Gửi bảng giờ để duyệt | Nhân viên / quản lý |
| Bảng giờ | Đã gửi | Xem yêu cầu chờ duyệt đối với quản lý; nhân viên chờ | Quản lý |
| Lương ngoài | Chưa đủ nguồn / đủ nguồn | Kiểm tra dữ liệu nguồn / Khóa kỳ công | Nhân sự |
| Lương ngoài | Kỳ đã khóa | Chuẩn bị & gửi lô mẫu | Người kiểm soát khác người tạo |
| Lương nội bộ | Chưa có kỳ | Tạo kỳ lương | Nhân sự |
| Lương nội bộ | Nháp | Tính lương | Nhân sự |
| Lương nội bộ | Có lỗi | Tạo bản điều chỉnh | Nhân sự bổ sung và tính lại |
| Lương nội bộ | Đã tính hợp lệ | Gửi duyệt | Điều hành |
| Lương nội bộ | Chờ duyệt | Duyệt kỳ lương; trả lại là phương án phụ | Điều hành độc lập |
| Lương nội bộ | Đã duyệt | Công bố phiếu lương | Nhân sự |
| Lương nội bộ | Đã công bố | Theo dõi thắc mắc; điều chỉnh chỉ khi cần | C&B / Nhân viên |
| Lương nội bộ | Bản đã thay thế | Mở phiên bản đang xử lý | Người có quyền xem kỳ |

CTA được kiểm tra theo danh tính và trạng thái ở cả giao diện lẫn handler. Các trạng thái chờ có thể không có nút chính: việc tiếp theo thuộc người khác, không cần tạo hành động giả. Không tự chuyển vai trò hoặc bỏ qua bước duyệt.

## Những nội dung giữ nguyên

- So sánh `HRMOps.defaults` với commit `c03aa46` bằng cách thực thi hai module trong VM: dữ liệu seed bằng nhau toàn bộ.
- `dist/payroll-engine.js` khớp nguyên văn với commit gốc. SHA-256: `f640add84dbd42db058bc02506282629610095903e6274f76ca9bf70c38854e6`.
- Tất cả tên view, action, form của OPS và M26 cũ còn tồn tại. Chỉ bổ sung điều hướng/reset và action xác nhận xóa.
- Không thay công thức, số tiền, tỷ lệ, ngưỡng, ngày hiệu lực, cách làm tròn hay giả định pháp lý. Kết quả lô mẫu vẫn có thực nhận 117.101.900 đồng.
- Snapshot đầu vào/chính sách/kết quả, chữ ký đối chiếu nội bộ, guard tự duyệt, guard lỗi toàn lô, xung đột nguồn INTERNAL/EXTERNAL, phiên bản điều chỉnh và lịch sử phiếu vẫn giữ.
- Chính sách luôn chờ xác nhận; phê duyệt kỳ không đổi trạng thái chính sách thành Approved.
- Thắc mắc vẫn gắn đúng nhân viên, kỳ, revision và publication; phản hồi không sửa tiền. CSV vẫn kiểm tra quyền và chống formula injection.

Bằng chứng máy: `/workspace/scratch/6d88ef9371fb/ux_redesign/ops-payroll-preservation.json`.

## Hướng dẫn khách hàng cần cập nhật

### Công, công việc và thời gian

1. Trong Ngày làm việc của tôi, đọc Bước tiếp theo rồi chọn Vào ca hoặc Ra ca. Lịch sử công nằm trong Lịch sử công và cách đối soát. Nguồn ngoài chỉ cho xem; yêu cầu sửa công không ghi đè sự kiện gốc.
2. Trong Nghỉ phép của tôi, ưu tiên số Có thể đăng ký. Yêu cầu đang chờ giữ chỗ số ngày; số dư chỉ thay theo quyết định. Vai trò quản lý được dẫn đến Hộp yêu cầu.
3. Trong Công việc, banner đưa đến việc cần bổ sung hoặc bản đang chờ bạn nghiệm thu. Tạo công việc vẫn có ở đầu trang. Có thể chuyển Bảng / Danh sách, lọc và Xóa bộ lọc.
4. Mở chi tiết để xem đầu ra, người thực hiện và người nghiệm thu. Quay lại công việc đưa về đúng bản đang xem. Nếu đã nhập nhưng chưa lưu, chọn Tiếp tục nhập để giữ nội dung hoặc Bỏ thay đổi để quay lại chi tiết; hệ thống không tự bỏ dữ liệu đang nhập.
5. Trong Nhật ký thời gian của tôi, Thêm thời gian là bước chuẩn bị; Gửi bảng giờ để duyệt là bước hoàn tất bản nháp. Xóa dòng mở xác nhận: Giữ lại giữ nguyên, Xác nhận xóa mới xóa dòng nháp.

### Tính lương và phiếu cá nhân

1. Vào Tính lương nội bộ, kiểm tra Hồ sơ lương / Chính sách tính lương rồi chọn Tạo kỳ lương. Màn hình trống chỉ có một nút tạo kỳ.
2. Form Sửa hồ sơ chia bốn nhóm: Lương và dữ liệu công; Thu nhập và khấu trừ; Bảo hiểm và thuế; Thời gian làm thêm. Các trường bắt buộc không bị giấu trong phần mở rộng.
3. Ở kỳ nháp, kiểm tra từng người rồi chọn Tính lương. Nếu lỗi, banner nêu chưa thể gửi duyệt và hướng sang Tạo bản điều chỉnh; không bỏ qua dòng lỗi để dùng tổng các dòng còn lại.
4. Ở bản tính hợp lệ, mở Chi tiết để kiểm tra rồi Gửi duyệt. Người Điều hành độc lập chọn Duyệt kỳ lương hoặc Trả lại để điều chỉnh. Nhân sự công bố bản đã duyệt bằng Công bố phiếu lương.
5. Điều chỉnh và xuất dữ liệu là phần mở rộng chứa Tạo bản điều chỉnh và Xuất CSV mẫu. Nếu đã có bản điều chỉnh chưa xong, nút chuyển thành Mở bản điều chỉnh đang xử lý.
6. Kiểm soát phiên bản và lịch sử chứa người lập, người duyệt, lý do, nguồn công và các lần xử lý. Không cần đọc phần này để mở phiếu cá nhân.
7. Nhân viên mở Phiếu lương của tôi, chọn kỳ và xác thực mô phỏng. Thực nhận được đặt trước; mở Thu nhập, giảm trừ và cơ sở tính thuế, Giải thích cách tính, Chi tiết bảo hiểm hoặc Các bậc thuế đã áp dụng khi muốn kiểm tra sâu.
8. Phiếu từ nguồn tính lương ngoài có nút Xem phiếu từ nguồn ngoài; màn hình này có Quay lại phiếu lương nội bộ. Không còn hai trang phiếu đầy đủ lồng vào nhau.
9. Gửi thắc mắc vẫn từ phiếu đã mở. C&B phản hồi hoặc dẫn đến bản điều chỉnh; số tiền trên phiếu cũ được giữ nguyên đến khi bản mới công bố.

## Kiểm thử đã thực hiện

| Nhóm | Số ca | Kết quả | Phạm vi chứng minh |
|---|---:|---|---|
| UX OPS / M26 mới | 9 | PASS | CTA theo persona/trạng thái, nguồn từng sự kiện công không đổi khi cấu hình đổi, xóa có xác nhận và recheck, một dialog có back bảo vệ dữ liệu chưa lưu, empty/reset, nguồn ngoài đúng người gửi, lỗi có tone phù hợp, phiếu lịch sử có đường về. |
| Workflow payroll hiện hữu | 24 | PASS | Tính thật, snapshot, approval, publication, correction, quyền xem/xuất, CSV injection, thắc mắc và các lỗi chặn. |
| Workflow nền tảng hiện hữu | 12 | PASS | Công, phép, nghiệm thu, bằng chứng, bảng giờ, đối soát payroll, mục tiêu, nghỉ việc, DSR. |
| Bảo toàn seed / API / engine | 1 kiểm tra cấu trúc | PASS | Seed bằng nhau, tên API cũ còn nguyên, engine bằng nguyên văn commit gốc. |

Kết quả phase 2: 45/45 ca PASS, không bỏ qua ca nào. Lệnh chạy: `node --test tests/ux-ops-payroll.test.cjs tests/payroll-workflow.test.cjs tests/workflows.test.cjs`. Các ca thực thi module và dispatcher thật qua DOM shim. Đây không phải bằng chứng kiểm thử bố cục hoặc tính dễ sử dụng trên trình duyệt thật. Root thực hiện browser QA tích hợp sau khi các file dist được freeze.

## Giới hạn và việc tiếp tục

- Tác vụ hiện chạy đồng bộ tại trình duyệt; báo kết quả ngay. Không dựng độ trễ hoặc tiến trình mạng giả. Initial loader và thông báo dữ liệu chưa lưu thuộc lớp giao diện chung.
- Vẫn là web responsive dùng dữ liệu giả định, chưa phải ứng dụng native và chưa có backend xác thực/quyền hay đa người dùng.
- Một vai trò demo tương ứng một nhân vật mẫu. Bản giờ và dữ liệu công của Minh Anh được ghi rõ khi người khác xem. Không suy diễn đây là toàn bộ cơ chế phân quyền vận hành thật.
- Source switch chỉ dùng để kiểm tra nguồn có thẩm quyền trong dữ liệu mẫu. Phase 2 đã sửa nhãn timeline dùng nguồn từng sự kiện; sự kiện seed không khai báo nguồn được hiển thị HRM trực tiếp đúng theo nguồn ban đầu. Đổi cấu hình chỉ đọc không đổi nguồn hoặc dữ liệu sự kiện đã ghi; UX-OP-01 xác nhận điều này.
- Chính sách doanh nghiệp, tham số pháp lý, tích hợp, ngoại lệ chưa hỗ trợ và UAT vẫn cần các bước xác nhận đã nêu trong bộ Payroll; redesign không thay thế các điều kiện đó.


Kiểm tra cấu trúc phase 2: `node scripts/check.cjs` PASS 632 checks. Phần đầu ra 56 UI / 25 modules là trace nền được script giữ lại, không đại diện toàn bộ phạm vi overlay M26 hay số route runtime sau redesign.
