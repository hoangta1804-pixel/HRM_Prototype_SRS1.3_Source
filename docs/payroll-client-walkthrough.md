# Hướng dẫn khách hàng — Tính lương nội bộ trên HRM Workspace

**Phiên bản:** Bản vá M26 — In Review, 03/12/2026.  
**Đối tượng:** khách hàng review sản phẩm, nhân viên, C&B / Nhân sự và người duyệt kỳ lương.  
**Phạm vi:** hướng dẫn hành vi đã triển khai trong prototype web responsive; trên điện thoại dùng cùng website. Chưa có bản ứng dụng iOS / Android riêng.

## 1. Bạn có thể thực hiện điều gì?

Bản vá bổ sung một luồng tính lương thật từ dữ liệu mẫu: nhập hồ sơ lương và dữ liệu công → tính lương, bảo hiểm, thuế và thực nhận → kiểm tra bảng kê → gửi người khác duyệt → công bố phiếu cá nhân. Khi thay đổi dữ liệu đã tính, hệ thống tạo bản điều chỉnh để giữ lại lịch sử.

Kết quả được tính từ dữ liệu và phiên bản chính sách đã chụp cho từng kỳ. Đây là prototype lưu trong trình duyệt: các thao tác không chuyển tiền, không gửi email, không cập nhật Payroll / ngân hàng / hệ thống HRM thật. Tính năng “Mô phỏng xác thực thành công” và bộ chọn vai trò dùng để trình diễn, chưa phải đăng nhập, phân quyền máy chủ hoặc MFA thật.

| Nội dung | Cách sử dụng trong bản này |
|---|---|
| Desktop / laptop | Mở prototype bằng máy chủ local theo README hoặc bản preview được bàn giao; điều hướng ở thanh bên trái. |
| Điện thoại / tablet | Mở cùng địa chỉ bằng trình duyệt; dùng nút **Mở điều hướng** trên thanh trên để mở menu. Bảng lương rộng có thể cuộn ngang. |
| Vai trò | Bộ chọn **Xem với vai trò** trên thanh trên có Nhân viên, Quản lý, Nhân sự, DPO, Bảo mật, Điều hành. |
| Dữ liệu | Toàn bộ nhân viên, công, chứng từ và khoản lương là dữ liệu mẫu. Thay đổi được lưu tại trình duyệt hiện tại. |
| Khôi phục | Nút **Khôi phục dữ liệu mẫu** ở cuối trang → **Khôi phục** đưa toàn bộ prototype về mẫu ban đầu, gồm các kỳ M26 đã tạo. |
| Đồng bộ giữa thiết bị | Chưa có. Thao tác trên laptop không tự xuất hiện trên điện thoại hay trình duyệt khác. |

## 2. Điều hướng và người thực hiện

Trong nhóm **Vận hành & quản trị**, chọn **Tính lương nội bộ**. Dãy tab liên quan gồm **Tính lương nội bộ**, **Hồ sơ lương**, **Chính sách tính lương**, **Đối soát kỳ công** và **Phiếu lương của tôi**. Tab hiển thị theo vai trò. **Phiếu lương của tôi** cũng có lối vào trực tiếp trong thanh điều hướng.

| Màn hình / đường dẫn | Mục đích | Vai trò |
|---|---|---|
| **Hồ sơ lương** — `#/salary-profiles` | Chuẩn bị lương tháng, công, OT, phụ cấp, thưởng, hoàn chi, bảo hiểm, người phụ thuộc, hoàn tạm ứng cho các kỳ mới. | Nhân sự sửa; Điều hành xem. |
| **Chính sách tính lương** — `#/payroll-policy` | Xem hiệu lực, tỷ lệ, ngưỡng thuế và lịch sử chính sách; tạo phiên bản giả định mới. | Nhân sự tạo phiên bản; Điều hành xem. |
| **Tính lương nội bộ** — `#/payroll-internal` | Lập kỳ, tính, kiểm tra, gửi duyệt, duyệt và công bố. | Nhân sự lập và công bố; Điều hành duyệt độc lập. |
| **Phiếu lương của tôi** — `#/payslip` | Xem / tải phiếu đã công bố thuộc mã nhân viên đang trải nghiệm; xem lịch sử phiên bản. | Cá nhân có phiếu thuộc mã của mình. |
| **Đối soát kỳ công** — `#/payroll` | Luồng M25 cũ: xác nhận nguồn công, khóa bản công và mô phỏng gửi sang Payroll ngoài. | Nhân sự / Điều hành theo luồng cũ. |

### Tài khoản mô phỏng dùng trong hành trình

| Vai trò trên thanh trên | Người đang thao tác | Nhiệm vụ trong M26 |
|---|---|---|
| **Nhân sự** | Lê Hoàng Lan — E003 | Chuẩn bị, tính, gửi duyệt, công bố, tạo điều chỉnh. |
| **Điều hành** | Đỗ Gia Huy — E006 | Kiểm tra chi tiết; duyệt độc lập hoặc trả lại có lý do. |
| **Nhân viên** | Nguyễn Minh Anh — E001 | Mở và tải phiếu của chính mình sau công bố. |

Người lập hoặc người gửi kỳ không được tự duyệt theo mã người dùng. Đổi nhãn vai trò không làm mất điều kiện tách người lập và người duyệt. Ở bản triển khai thật, điều kiện này phải được kiểm tra tại máy chủ.

## 3. Hiểu dữ liệu và chính sách trước khi tính

### 3.1 Hồ sơ và dữ liệu riêng của kỳ

Tại **Hồ sơ lương**, nhấn **Sửa hồ sơ**. Nhập số tiền VND nguyên, không có dấu chấm / dấu phẩy phân cách; ví dụ `30000000`. Công và OT nhập bằng phút nguyên; 480 phút tương đương 8 giờ. Tỷ lệ trong trình chỉnh chính sách nhập bằng phần trăm; ví dụ `8` là 8%, `1.5` là 1,5%.

| Trường hiển thị | Ý nghĩa và lưu ý |
|---|---|
| **Lương tháng (VND)** | Lương gross theo tháng trong phạm vi hợp đồng lao động cư trú được hỗ trợ. |
| **Căn cứ lương làm thêm (VND)** | Căn cứ riêng cho tính làm thêm; có thể khác lương tháng theo khoản được tính. Demo dùng chứng cứ giả định. |
| **Phút theo lịch đầy đủ của kỳ** | Mẫu số để phân bổ lương theo công; cần lớn hơn 0. |
| **Phút được hưởng lương** | Phút công được nguồn xác nhận, trong phạm vi lịch kỳ. |
| **Làm thêm ngày thường / ngày nghỉ / ngày lễ (phút)** | Ba loại làm thêm ban ngày được engine tính bằng tỷ lệ trong chính sách. |
| **Làm thêm ban đêm (phút)** | Nếu lớn hơn 0, mẫu chặn tính vì chưa triển khai đầy đủ chế độ này. |
| **Phụ cấp chịu thuế / Thưởng chịu thuế** | Khoản thu nhập chịu thuế trong giả định dữ liệu mẫu. Chưa tự phân loại mọi loại phụ cấp doanh nghiệp. |
| **Hoàn chi có chứng từ** | Khoản hoàn chi công việc; cần căn cứ mẫu tương ứng. |
| **Căn cứ đóng bảo hiểm / Vùng đóng BHTN** | Dùng để xác định các mức đóng và trần theo phiên bản chính sách. Không được suy ra từ lương khi hồ sơ chưa rõ. |
| **Người phụ thuộc đã xác nhận** | Số người phụ thuộc của hồ sơ mẫu. |
| **Hoàn tạm ứng đã xác nhận** | Khoản thu hồi tạm ứng có căn cứ; phải kiểm tra riêng trước dùng thật. |
| **Mã bản công được xác nhận** và ô xác nhận nguồn | Chứng cứ truy vết mẫu. Không có kết nối tự động để xác nhận dữ liệu thật. |

**Lưu hồ sơ mẫu** chỉ ảnh hưởng dữ liệu dùng khi tạo kỳ mới. Kỳ đã tạo giữ bản chụp riêng. Muốn thay dữ liệu trong kỳ đang ở **Nháp**, mở **Tính lương nội bộ** và nhấn **Sửa** tại dòng nhân viên; lưu bằng **Lưu dữ liệu nháp**.

### 3.2 Chính sách có phiên bản

Tại **Chính sách tính lương**, xem ngày hiệu lực, giảm trừ, các bậc thuế, phần bảo hiểm người lao động / doanh nghiệp, trần bảo hiểm và tỷ lệ OT. **Phiên bản dùng cho kỳ mới** chọn chính sách mặc định cho lần lập kỳ tiếp theo.

Nhấn **Tạo phiên bản giả định**, nhập lý do và các giá trị cần thử, rồi **Lưu phiên bản giả định**. Phiên bản cũ vẫn giữ nguyên. Mọi phiên bản mới luôn ở trạng thái chờ C&B / Pháp chế xác nhận; duyệt một kỳ lương không biến chính sách thành văn bản pháp lý đã được duyệt.

Kỳ và ngày trả tiền là hai trường riêng. Engine kiểm tra hiệu lực thuế theo ngày trả tiền và bảo hiểm theo tháng đóng của hồ sơ. Đổi ngày trả sang tháng / năm ngoài hiệu lực không được âm thầm dùng chính sách cũ.

## 4. Hành trình 1 — Tính và công bố kỳ lương mẫu

**Mục tiêu:** trình bày trọn luồng từ Nhân sự đến người duyệt và nhân viên. Có thể thực hiện sau **Khôi phục dữ liệu mẫu** để các con số khớp bảng dưới.

| Bước | Người thực hiện | Thao tác chính xác | Kết quả mong đợi |
|---|---|---|---|
| 1 | Nhân sự | Chọn **Tính lương nội bộ** → **Tạo kỳ lương**. | Mở biểu mẫu kỳ. |
| 2 | Nhân sự | Giữ kỳ `2026-12`, ngày trả `2026-12-25`, chính sách mẫu V1 và nguồn công mẫu. Nhấn **Tạo bản nháp**. | Kỳ V1 ở **Nháp**, gồm 3 nhân viên mẫu. |
| 3 | Nhân sự | Kiểm tra từng dòng; có thể nhấn **Sửa** để xem dữ liệu rồi hủy. Nhấn **Tính lương**. | Chuyển **Đã tính**; hiện tổng thu nhập, thực nhận, chi phí doanh nghiệp và kết quả từng người. |
| 4 | Nhân sự | Nhấn **Chi tiết** tại một dòng. | Xem lương theo công, OT, bảo hiểm, thuế, giảm trừ, tạm ứng và thực nhận; mở **Giải thích cách tính**, **Chi tiết bảo hiểm**, **Các bậc thuế đã áp dụng**. |
| 5 | Nhân sự | Nhấn **Gửi duyệt**. | **Chờ duyệt**; chưa có phiếu nội bộ cho nhân viên. |
| 6 | Điều hành | Đổi vai trò thành **Điều hành**, mở lại kỳ, kiểm tra **Chi tiết**, nhấn **Duyệt kỳ lương**. | **Đã duyệt**; phần kiểm soát ghi người duyệt E006. |
| 7 | Nhân sự | Đổi về **Nhân sự** → **Công bố phiếu lương**. | **Đã công bố**; chưa chuyển tiền. |
| 8 | Nhân viên | Đổi thành **Nhân viên** → **Phiếu lương của tôi** → **Mô phỏng xác thực thành công**. | Chỉ mở phiếu E001. |
| 9 | Nhân viên | Nhấn **Tải phiếu mẫu** hoặc **Ẩn số tiền**. | Tải tệp TXT mẫu của cá nhân hoặc đóng phần số tiền. |

### Kết quả mẫu để đối chiếu

Các giá trị sau là kết quả của bộ dữ liệu mặc định V1 đang bàn giao, không phải bảng lương thật hoặc mức lương được khuyến nghị. Căn cứ thực thi: `dist/payroll-engine.js`, `createSampleRun()` / `createSamplePolicy()`; đối chiếu bằng `PAY-WF-02` và bộ golden vector của engine.

| Nhân viên mẫu | Tổng thu nhập | BH người lao động | Thuế TNCN tạm khấu trừ | Thực nhận |
|---|---:|---:|---:|---:|
| E001 — Nguyễn Minh Anh | 33.511.364 | 3.150.000 | 407.500 | 29.453.864 |
| E002 — Trần Anh Thư | 16.863.636 | 1.890.000 | 0 | 14.973.636 |
| E005 — Vũ Đức Minh | 85.000.000 | 5.507.000 | 6.818.600 | 72.674.400 |
| **Tổng** | **135.375.000** | **10.547.000** | **7.226.100** | **117.101.900** |

E001 có hoàn chi 500.000 và hoàn tạm ứng 1.000.000, nên thực nhận không chỉ là tổng thu nhập trừ bảo hiểm và thuế. Với mẫu này: `33.511.364 + 500.000 − 3.150.000 − 407.500 − 1.000.000 = 29.453.864 VND`. Phần bảo hiểm doanh nghiệp được trình bày riêng; không trừ vào thực nhận của nhân viên.

## 5. Hành trình 2 — Sửa thưởng sau khi đã công bố

**Mục tiêu:** chứng minh dữ liệu lịch sử không bị ghi đè và bản điều chỉnh phải duyệt lại.

| Bước | Thao tác | Kết quả |
|---|---|---|
| 1 | Sau hành trình 1, chọn **Nhân sự**, mở kỳ V1, nhấn **Tạo bản điều chỉnh**. | Mở biểu mẫu lý do và chính sách. |
| 2 | Nhập “Bổ sung thưởng đã được xác nhận”, giữ chính sách V1, nhấn **Tạo bản nháp điều chỉnh**. | Tạo kỳ V2 ở **Nháp**, chưa có kết quả và chưa có phê duyệt. V1 tiếp tục công bố. |
| 3 | Tại E001, chọn **Sửa**, đổi **Thưởng chịu thuế (VND)** từ `2000000` thành `3000000`, nhấn **Lưu dữ liệu nháp**. | Chỉ dữ liệu V2 thay đổi; V1 giữ số cũ. |
| 4 | Nhấn **Tính lương**, xem **Chi tiết** và thẻ **Đối chiếu bản điều chỉnh**. | Tổng và thuế tính lại; bảng ghi bản cũ / bản mới / chênh lệch cho tổng thu nhập, BH người lao động, PIT và thực nhận. Có thể mở từng nhân viên để xem chênh lệch cá nhân. |
| 5 | **Gửi duyệt** → chuyển **Điều hành** → **Duyệt kỳ lương** → chuyển **Nhân sự** → **Công bố phiếu lương**. | V2 thành bản công bố; V1 đổi sang **Đã thay thế**. |
| 6 | Chọn **Nhân viên** → **Phiếu lương của tôi**, dùng **Kỳ và lịch sử phiên bản**. | Chọn được V1 và V2; V1 có nhãn phiếu lịch sử. Mỗi lần đổi phiên bản cần mở lại phần số tiền. |

Nếu bản đang **Chờ duyệt**, Điều hành có thể dùng **Trả lại để điều chỉnh**, nhập nội dung cần bổ sung và chọn **Trả lại**. Kỳ về **Đã tính**, ghi lý do vào lịch sử. Nhân sự tạo bản điều chỉnh để sửa; không sửa trực tiếp bản đã tính. Nhấn **Gửi duyệt** nhiều lần không tạo nhiều yêu cầu hay nhiều bản tính.

Sau khi công bố bản mới, **Phiếu lương của tôi** mặc định chọn bản mới và yêu cầu mở lại số tiền. Bản cũ vẫn có trong **Kỳ và lịch sử phiên bản**. Bảng chênh lệch giúp đối chiếu, chưa có ngưỡng biến động được khách phê duyệt hoặc lệnh thanh toán riêng phần chênh lệch.

### Gửi và giải quyết thắc mắc lương

| Bước | Người thực hiện | Thao tác | Kết quả |
|---|---|---|---|
| 1 | Nhân viên | Mở phiếu cá nhân đã công bố → **Gửi thắc mắc**. | Mở biểu mẫu gắn sẵn kỳ, bản công bố và mã nhân viên hiện tại. |
| 2 | Nhân viên | Nhập **Chủ đề**, **Nội dung cần giải đáp** → **Gửi thắc mắc**. | Tạo mã PQ, trạng thái **Chờ phản hồi**; chưa gửi email hay thông báo ngoài app. |
| 3 | Nhân sự | Mở kỳ ở **Tính lương nội bộ**, tìm thẻ **Thắc mắc lương** → **Phản hồi**. | Xem đúng người hỏi và revision, nhập **Phản hồi của C&B**. |
| 4 | Nhân sự | Nếu chỉ cần giải thích, chọn **Lưu phản hồi**. | Trạng thái **Đã phản hồi**; số tiền phiếu không đổi. |
| 5 | Nhân sự | Nếu cần sửa số tiền, chọn **Tạo bản điều chỉnh** ngay trên thắc mắc, nhập lý do và tạo nháp. | Gắn bản nháp điều chỉnh vào thắc mắc; trạng thái **Đang điều chỉnh**. |
| 6 | Nhân sự / Điều hành | Thực hiện luồng tính, đối chiếu, duyệt và công bố bản mới như trên. | Phiếu cũ chỉ được thay khi bản mới công bố. |
| 7 | Nhân viên | Mở lại phiếu đã gửi câu hỏi, xem thẻ **Thắc mắc về phiếu này**. | Xem phản hồi và mã bản điều chỉnh liên quan. |

Nếu đã có bản điều chỉnh đang xử lý, dùng **Phản hồi** và trường **Bản điều chỉnh liên quan** để liên kết đúng bản; hệ thống chặn tạo nhiều bản điều chỉnh cùng lúc. Không sửa tiền trực tiếp qua câu trả lời. Mẫu hiện cho phép Nhân sự trả lời và liên kết revision, chưa có SLA, phân công hàng đợi, tệp đính kèm hoặc quy trình khiếu nại nhiều cấp.

## 6. Hành trình 3 — Trình diễn lỗi được chặn

**Mục tiêu:** giúp khách thấy điều kiện thiếu hoặc chưa hỗ trợ được phát hiện trước công bố.

| Tình huống | Cách thử | Điều phải quan sát |
|---|---|---|
| Làm thêm ban đêm | Tạo bản nháp; **Sửa** E001; nhập 60 tại **Làm thêm ban đêm (phút)** → lưu → **Tính lương**. | Có lỗi chặn, không tổng hợp thành kỳ thành công, **Gửi duyệt** bị vô hiệu. |
| Công chưa xác nhận | Bỏ ô nguồn công mẫu đã xác nhận khi tạo kỳ hoặc sửa dòng nhân viên; tính lương. | Thông báo yêu cầu bổ sung; chưa được gửi duyệt. |
| Chính sách hết hiệu lực | Tạo kỳ mẫu với ngày trả `2027-01-10` trong khi vẫn chọn chính sách 2026; tính. | Lỗi hiệu lực; không tự chuyển sang một bộ tỷ lệ giả định. |
| Trùng Payroll ngoài | Tạo kỳ `2026-11` cho pháp nhân / nhóm lương mẫu đang do M25 quản lý. | Không tạo kỳ nội bộ trùng phạm vi. |
| Tự duyệt | Ở vai trò Nhân sự, chưa có phê duyệt của Điều hành. | Không có quyền duyệt; không thể công bố khi chưa được duyệt. Kiểm thử tự động còn kiểm tra trường hợp cùng mã người dùng nhưng đổi vai trò. |
| Đã có khoản lương ở kỳ khác trong cùng tháng trả | Sau khi một kỳ công bố, thử tạo kỳ khác cho cùng người với cùng tháng trả tiền. | Chặn vì MVP chưa hỗ trợ cộng dồn thuế nhiều kỳ trong một tháng. |

Khi sửa tình huống lỗi đã tính, dùng **Tạo bản điều chỉnh**. Không sửa trực tiếp các con số đã chụp hoặc bỏ qua một dòng sai để công bố tổng của các dòng còn lại.

## 7. Xuất dữ liệu và đọc trạng thái

### 7.1 Tệp xuất

| Nút | Được phép | Nội dung |
|---|---|---|
| **Xuất CSV mẫu** | Nhân sự / Điều hành; bản tính hợp lệ | Bảng lương đầy đủ của kỳ, có nhãn DEMO, mã kỳ, phiên bản và trạng thái. Chưa phải lệnh chi ngân hàng. Các trường văn bản được bảo vệ khỏi cách nhập thành công thức khi mở bằng bảng tính. |
| **Tải phiếu mẫu** | Chủ phiếu đã công bố sau khi mở phiếu | Tệp TXT một nhân viên, đúng kỳ / phiên bản. Chưa có PDF phiếu lương ký số. |

### 7.2 Trạng thái và thao tác tiếp theo

| Trạng thái | Ý nghĩa | Thao tác tiếp |
|---|---|---|
| **Nháp** | Chưa có kết quả chính thức của bản này. | Sửa dữ liệu kỳ; **Tính lương**. |
| **Đã tính** | Có kết quả hoặc lỗi kiểm tra; dữ liệu bản tính được giữ riêng. | Xem lỗi / chi tiết; nếu hợp lệ **Gửi duyệt**; nếu cần sửa **Tạo bản điều chỉnh**. |
| **Chờ duyệt** | Chờ người duyệt độc lập. | Điều hành kiểm tra rồi duyệt hoặc trả lại. |
| **Đã duyệt** | Người độc lập đã duyệt đúng bản chụp. | Nhân sự **Công bố phiếu lương**. |
| **Đã công bố** | Nhân viên mở được phiếu riêng. | Theo dõi / đối chiếu; điều chỉnh bằng phiên bản mới khi cần. |
| **Đã thay thế** | Bản lịch sử đã có phiên bản mới. | Xem đối chiếu; không sửa trực tiếp. |

Luồng trạng thái nằm tại màn hình **Tính lương nội bộ**. Bản này chưa đưa yêu cầu duyệt M26 vào **Hộp phê duyệt** chung. Khi trình diễn, người duyệt vào thẳng **Tính lương nội bộ**.

## 8. Những việc cần thống nhất trước khi dùng thật

| Chủ đề | Tình trạng trong bản bàn giao | Việc triển khai thật cần hoàn tất |
|---|---|---|
| Phạm vi tính lương | Lương gross VND theo tháng cho lao động Việt Nam cư trú, hợp đồng từ 3 tháng; công và căn cứ đã xác nhận. | C&B xác nhận tất cả loại hợp đồng, phụ cấp, ca, đối tượng, nguyên tắc phân bổ và ngoại lệ. |
| Hồ sơ có hiệu lực | Màn hình chỉnh hồ sơ hiện tại và chụp riêng vào kỳ; chưa có biểu mẫu lịch hiệu lực và phát hiện chồng ngày cho từng phiên bản hồ sơ. | Dev triển khai hồ sơ theo ngày hiệu lực, kiểm tra chồng khoảng và nguồn phê duyệt. |
| Phân đoạn / bồi thường | Engine có đầu vào phân đoạn lương, căn cứ bảo hiểm riêng từng quỹ và kiểm tra bồi thường; màn hình hiện chưa có form cho các đầu vào này. | Dùng test / hợp đồng engine để phát triển form, luồng phê duyệt và kiểm thử nghiệp vụ trước mở cho khách. |
| Thuế / bảo hiểm | Engine có phiên bản hiệu lực và guard; chính sách vẫn chờ xác nhận. | Pháp chế / Thuế / C&B xác nhận căn cứ, hiệu lực và các tình huống thực tế; không dùng nhãn “Approved” của kỳ để thay bước này. |
| Phạm vi chưa hỗ trợ | Net-to-gross, quyết toán năm, không cư trú / chế độ lao động nước ngoài, làm đêm, khoản sau nghỉ việc, cộng dồn nhiều kỳ trả trong tháng. | Thiết kế bổ sung và kiểm thử riêng; chưa dùng số 0 hoặc tỷ lệ tạm để chạy qua. |
| Nguồn dữ liệu | Chứng cứ và công là mẫu nhập local. | Tích hợp công, HR master và hồ sơ bảo hiểm; khóa bản nguồn, kiểm tra dữ liệu thiếu / trùng và đối soát. |
| Ngân hàng | Không có chuyển tiền hay kết nối ngân hàng. | Luồng lệnh chi, tách người tạo / duyệt, đối soát và kiểm soát tài khoản nếu được bổ sung phạm vi. |
| Bảo mật | Đổi vai trò / xác thực demo; mã và dữ liệu ở phía trình duyệt. | Backend RBAC, truy cập theo bản ghi, MFA / SSO, kiểm toán máy chủ, bảo vệ dữ liệu và phân loại thông tin. |
| Lịch sử | Bản tính, chính sách và lịch sử lưu trong browser. | Cơ sở dữ liệu, phiên bản bất biến, chống tranh chấp cập nhật, sao lưu / phục hồi và thời hạn lưu trữ. |
| Thiết bị | Web responsive; chưa có ứng dụng native. | Kiểm tra trình duyệt desktop/mobile thật, khả năng truy cập, mạng chậm, phiên đăng nhập và in/xuất nếu cần. |
| Nghiệm thu | Có kiểm thử engine và workflow tự động; chưa phải biên bản UAT khách hàng. | UAT dữ liệu đã ẩn danh do khách cung cấp, đối chiếu bảng lương độc lập và ký chấp thuận theo vai trò. |

**Căn cứ của hướng dẫn:** các nhãn nút và hành vi trong `dist/payroll-internal.js`, `dist/payroll-internal.css`, `dist/app.js`; hợp đồng engine trong `docs/payroll-engine-contract.json`; các kịch bản `tests/payroll-workflow.test.cjs`. Tài liệu mô tả đúng prototype tại thời điểm bàn giao, không chứng nhận một hệ thống lương đã sẵn sàng vận hành thật.
