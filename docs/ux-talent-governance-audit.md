# UX audit — Nhân tài và quản trị

Ngày review: 03/12/2026. Điểm bắt đầu: `c03aa46`. Phạm vi sở hữu: `dist/talent.js`, `dist/governance.js`; kiểm thử riêng và báo cáo này. Đây là audit từ mã giao diện và handler; chưa có kiểm thử trình duyệt trong nhánh công việc này.

## Bằng chứng trước sửa

Mức độ dưới đây đánh giá trở ngại thao tác trong prototype, không phải kết luận vi phạm pháp luật hoặc phê duyệt nghiệp vụ.

| Mã | Mức độ | Tệp / view hoặc handler tại baseline | Vai trò | Bằng chứng quan sát từ mã | Tác động và hướng sửa |
|---|---|---|---|---|---|
| UX-TG-01 | High | `governance.js`, `gov-import-rollback`, dòng 50 | HR | Click trực tiếp khôi phục `importedRecords` bằng `x.before` rồi đổi trạng thái lô. | Thay dữ liệu ngay khi bấm. Thêm hộp xác nhận có số dòng và phạm vi, kiểm lại lô và cửa sổ 1 giờ khi xác nhận. |
| UX-TG-02 | High | `governance.js`, `views.import`, dòng 33 | HR | Kết quả kiểm tra dùng `x.rows.slice(0,60)` trong khi parser hỗ trợ tối đa 300 dòng. | Người dùng không thể xem lỗi nằm sau dòng thứ 60. Thêm lọc dòng hợp lệ/lỗi, tìm kiếm và phân trang thật trên dữ liệu lô. |
| UX-TG-03 | Medium | `governance.js`, `views.security`, dòng 35; `gov-access-self`, dòng 56 | Bảo mật | CTA “Thử tự xác nhận” luôn trả lỗi phân tách nhiệm vụ. | CTA vận hành dẫn tới lỗi đã biết. Thay bằng trạng thái chờ Điều hành; giữ bài kiểm tra quyền trong phần kiểm tra kỹ thuật mở rộng. |
| UX-TG-04 | Medium | `governance.js`, `gov-dsr-detail`, dòng 54; `gov-dsr-review`, dòng 74 | DPO | Form xử lý vẫn hiển thị cho `completed/rejected`; handler sau đó chặn ghi đè. | DPO nhập lý do rồi mới biết hồ sơ đã đóng. Đổi thành trạng thái kết thúc và lịch sử; chỉ hiện form khi còn xử lý. |
| UX-TG-05 | Medium | `governance.js`, `views.privacy`, dòng 34 | DPO, nhân viên | Sổ yêu cầu không có bộ lọc/tìm kiếm; nhãn “DSR Register” là nhãn kỹ thuật. | Khó tìm yêu cầu và xác định bước tiếp theo. Lọc trong đúng phạm vi quyền, thêm trạng thái cần làm và dùng nhãn tiếng Việt. |
| UX-TG-06 | Medium | `talent.js`, `defaults.talentUi`, dòng 52; `views.recruitment`, dòng 97–102 | HR, quản lý, Điều hành | `recruitmentRole` tồn tại nhưng không được dùng; tất cả hồ sơ luôn xuất hiện trong bảng bước tuyển dụng. | Thêm lọc vị trí/tìm tên, kinh nghiệm, kỹ năng trên chính dữ liệu ứng viên hiện có; không tạo hồ sơ giả mới. |
| UX-TG-07 | Medium | `talent.js`, `views.rolemaps/goals/idp/rewards/results`, dòng 90–96, 109–115, 144–164, 183–189 | Nhiều vai trò | Nút sửa/công bố/thêm/gửi hiện cả khi handler chỉ chấp nhận một số vai trò hoặc trạng thái. | Người dùng gặp lỗi quyền sau khi chọn thao tác. Hiển thị CTA theo đúng các điều kiện handler sẵn có; bổ sung hướng dẫn ai thực hiện bước tiếp theo. |
| UX-TG-08 | Medium | `talent.js`, `goalModal`, dòng 255–258; `talent-checkin-new`, dòng 228; `governance.js`, `gov-access-new/gov-workflow-new`, dòng 55, 62 | Nhân viên, quản lý, HR, Bảo mật | Các trường dài xếp liền nhau; talent `formEnd` chỉ có nút lưu, không có nút Hủy trong nội dung. | Nhóm thành phần mục đích, kết quả, thời hạn/căn cứ; thêm nút Hủy rõ ràng, giữ nguyên trường và validation. |
| UX-TG-09 | Medium | `talent.js`, `talent-calibration-open`, dòng 231 | HR, Điều hành | Điểm mở form luôn mặc định `4`, dù bảng đang hiển thị điều chỉnh lưu gần nhất. | Mở form từ giá trị gần nhất trong state, tránh vô tình ghi đè điểm khi chỉ muốn bổ sung giải trình. Không đổi thang điểm. |
| UX-TG-10 | Medium | `talent.js`, `talent-feedback/talent-calibration/talent-survey`, dòng 272–282 | Người gửi biểu mẫu | Điểm ngoài khoảng trả về im lặng; người dùng không biết trường cần sửa. | Báo lỗi theo tên trường và thang 1–5 đã có; giữ dữ liệu biểu mẫu cho người dùng chỉnh. |
| UX-TG-11 | Medium | `governance.js`, `gov-import-commit`, dòng 49; `views.import/privacy/ai`, dòng 33–39 | HR, nhân viên, DPO | `ERR_DATA_QUALITY_LOW`, mã FR, SRS và thuật ngữ kỹ thuật xuất hiện trong thao tác thông thường. | Dùng thông báo nguyên nhân/cách xử lý. Chuyển mã và kiểm tra kỹ thuật vào disclosure; giữ căn cứ/ngưỡng hiện có. |
| UX-TG-12 | Medium | `talent.js`, `views.goals/checkins/learning/recognition`, dòng 109–121, 165–170, 190–193 | Nhân viên, quản lý | Một số mảng rỗng tạo vùng trắng hoặc bảng chỉ có header. | Thêm trạng thái rỗng nêu điều kiện để có dữ liệu và CTA phù hợp quyền. |

## Ràng buộc giữ nguyên

- Không đổi dữ liệu mẫu ban đầu, quy tắc 3–5 mục tiêu, 100% trọng số, 8–12 năng lực, các ngưỡng công bố khảo sát/360°, thời hạn, tiêu chí quyền hay công thức.
- Bộ lọc chỉ thay cách hiển thị; không sửa bản ghi nguồn và không mở rộng phạm vi theo vai trò.
- Giữ cơ chế kiểm tra quyền trong handler. Ẩn CTA sai quyền không thay thế kiểm soát quyền.
- Không nối backend, gửi thông báo ra ngoài, ghi dữ liệu thật, deploy hay tạo commit trong nhánh công việc này.

## Kết quả triển khai và kiểm thử

`dist/talent.js` và `dist/governance.js` đã hoàn tất, đang giữ nguyên để root kiểm thử trình duyệt toàn ứng dụng.

| Phát hiện | Thay đổi đã thực hiện | Bằng chứng sau sửa |
|---|---|---|
| UX-TG-01 | Khôi phục lô mở hộp xác nhận; nút giữ dữ liệu hủy thao tác. Khi xác nhận kiểm lại ID lô, trạng thái, vai trò HR và cửa sổ 1 giờ. | `gov-import-rollback`, `gov-import-rollback-confirm`; hai kiểm thử rollback riêng gồm stale/role/timeout/repeat. |
| UX-TG-02 | Bộ lọc trạng thái, tìm kiếm và phân trang 20 dòng trên toàn bộ lô đã kiểm; email và lỗi từng dòng cùng hiển thị. | `views.import`, `gov-list-filter`, `gov-page`; kiểm thử lô 80 dòng tìm được dòng lỗi thứ 80. |
| UX-TG-03 | Đề xuất quyền hiển thị người xử lý bước tiếp theo. Bài thử tự duyệt chuyển vào disclosure kỹ thuật, không còn là CTA vận hành của mỗi đề xuất. | `views.security`, disclosure “Kiểm tra kỹ thuật và phân tách nhiệm vụ”; handler `gov-access-self` được giữ. |
| UX-TG-04 | Yêu cầu đã đóng chỉ xem trạng thái và lịch sử. Form đang xử lý chọn đúng trạng thái hiện tại, không tự trở lại bước xác minh khi mở. | `gov-dsr-detail`; kiểm thử `processing` được chọn và `completed` không có form; thời hạn giữ nguyên. |
| UX-TG-05 | Nhãn “Sổ yêu cầu · DPO”, lọc theo trạng thái/mã/chủ thể/loại quyền; hiển thị việc tiếp theo tại từng dòng. | `views.privacy`, `dsrRows`, `dsrNext`; kiểm thử lọc không vượt phạm vi employee, DPO vẫn xem sổ được giao. |
| UX-TG-06 | Tìm kiếm không phân biệt dấu tiếng Việt và lọc vị trí thực sự áp vào bảng ứng viên; tìm kiếm năng lực kết hợp với tab nhóm. | `talent-list-filter`, `talent-filter-clear`, `views.recruitment/competencies`; dữ liệu nguồn trước/sau lọc bằng nhau. |
| UX-TG-07 | CTA thêm/sửa/gửi/công bố theo đúng vai trò và trạng thái đã có; thêm tiến trình mục tiêu, đánh giá và IDP; chuẩn vị trí hiển thị đúng dự thảo/đã công bố. Phúc khảo với quản lý trực tiếp đồng bộ điều kiện từ chối xem sẵn có của handler. | `views.rolemaps/goals/idp/reviews/results/rewards/career/appeals`; kiểm thử visibility và 12 workflow hồi quy. |
| UX-TG-08 | Nhóm trường bằng fieldset/legend cho mục tiêu, check-in, hồ sơ ứng viên, đề xuất quyền, phiên bản tuyến và bước xử lý yêu cầu dữ liệu; talent modal có nút Hủy. | `section`, `goalModal`, `talent-checkin-new`, `talent-candidate-new`, `gov-access-new`, `gov-workflow-new`; kiểm thử vẫn đủ tên trường nghiệp vụ. |
| UX-TG-09 | Form hiệu chuẩn lấy điểm lưu gần nhất hoặc điểm gốc đang hiển thị của nhân viên. | `talent-calibration-open`; kiểm thử điểm 2 đã lưu và điểm gốc 3 không bị đổi thành 4. |
| UX-TG-10 | Phản hồi, hiệu chuẩn, khảo sát báo cụ thể câu/trường cần chọn mức 1–5; chặn giá trị không phải một lựa chọn nguyên trong thang đã có. | `talent-feedback`, `talent-calibration`, `talent-survey`; kiểm thử dữ liệu không thay đổi khi lỗi. |
| UX-TG-11 | Nhập CSV báo tỷ lệ hiện tại, ngưỡng và cách sửa; lỗi trùng mã nêu tối đa năm mã cần kiểm tra. Căn cứ FR và giới hạn kỹ thuật nằm trong disclosure; quản trị AI giải thích tạm dừng bằng tiếng Việt. | `views.import`, `gov-import-commit`, `views.ai`; không đổi ngưỡng hoặc điều kiện quyền. |
| UX-TG-12 | Trạng thái rỗng cho mục tiêu, check-in, chứng chỉ, ghi nhận, kết quả tìm kiếm, lô dữ liệu, lịch sử và đề xuất quyền có hướng dẫn/CTA phù hợp. | Kiểm thử các mảng talent rỗng; các view quản trị dùng `emptyState`. |

Bổ sung có cùng nguyên nhân với UX-TG-02: nhật ký trước đây dừng ở 100 dòng. Bản sửa phân trang toàn bộ nhật ký, giữ bộ lọc và ghi rõ nút xuất lấy **toàn bộ nhật ký mẫu**. Kiểm thử truy cập bản ghi thứ 125 và xác nhận lọc không xóa lịch sử.

| Kiểm tra đã chạy | Kết quả | Phạm vi chứng minh |
|---|---|---|
| `node --check dist/talent.js` và `dist/governance.js` | Đạt | Cú pháp JavaScript. |
| `node --test tests/ux-talent-governance.test.cjs tests/workflows.test.cjs` | 24/24 đạt | 12 tình huống UX mới trên module thật và 12 workflow hồi quy chạy dispatcher thật; có kiểm tra vai trò, trạng thái, bảo toàn dữ liệu, thời hạn và xác nhận khôi phục. |
| `npm run check` | Đạt 630 kiểm tra tại thời điểm thực hiện | Kiểm tra cấu trúc hiện có của repository; không khẳng định toàn bộ FR đã triển khai. |
| `git diff --check` trên các tệp sở hữu | Đạt | Không phát sinh lỗi whitespace của diff. |

Chưa thực hiện browser QA, screen-reader QA hoặc kiểm thử mobile trong nhánh công việc này; root thực hiện phần tích hợp và kiểm thử trình duyệt. Bộ lọc là phía client trong prototype, không thay kiểm soát truy cập backend khi triển khai thật.

## Thay đổi cần đưa vào hướng dẫn khách hàng

| Màn hình | Thao tác mới hoặc được làm rõ | Điều cần nói với người dùng |
|---|---|---|
| Khung năng lực | Nhập “Tìm tên hoặc mô tả năng lực”, chọn nhóm, bấm “Áp dụng bộ lọc”. “Xóa bộ lọc” trả cả nhóm và từ khóa về tất cả. | Có thể tìm không dấu; kết quả lấy từ thư viện đang có, không sinh năng lực mới. |
| Tuyển dụng | Tìm tên/kỹ năng và chọn vị trí; bấm “Áp dụng bộ lọc”. Mở thẻ bằng “Xem hồ sơ & bước tiếp theo”. | Số hồ sơ trên từng cột thay theo bộ lọc. Đề nghị tuyển dụng/tiếp nhận vẫn cần CHRO qua vai trò Điều hành trong demo. |
| Chuẩn năng lực theo vị trí | HR/Điều hành “Kiểm tra và lưu bản nháp”; Điều hành “Phê duyệt & công bố bản đã lưu”. | Công bố dùng các trọng số đã lưu; người chỉ xem không có CTA ghi dữ liệu. |
| Mục tiêu | Xem tiến trình và hướng dẫn số mục tiêu/trọng số còn thiếu. Form chia Kết quả muốn đạt, Cách đo kết quả, Trọng số và thời hạn. | “Gửi quản lý duyệt” chỉ sẵn sàng khi đạt đúng quy tắc đã có. Xóa mục tiêu hiển thị số mục tiêu và trọng số còn lại trước xác nhận. |
| Check-in | Form chia Cuộc trao đổi, Quan sát cụ thể và Cam kết tiếp theo. | Ghi nhận sau khi trao đổi; nhân viên tiếp tục xác nhận nội dung như trước. |
| Đánh giá / IDP | Bước hiện tại và người thực hiện bước tiếp theo hiển thị theo trạng thái. | Bản đã gửi không có CTA thêm/sửa trái trạng thái; các quyền cập nhật tiến độ/minh chứng vẫn giữ theo handler. |
| Hiệu chuẩn | Mở “Xem & điều chỉnh” thấy đúng điểm đang hiển thị. | Lưu vẫn tạo lịch sử và yêu cầu giải trình; không mặc định lại điểm 4. |
| Dữ liệu & đồng bộ | Lọc “Có lỗi”/“Hợp lệ”, tìm mã/tên/đơn vị/lỗi; dùng “Trang trước”/“Trang sau” cho lô dài. | Xem được toàn bộ tối đa 300 dòng parser hỗ trợ. Tỷ lệ chất lượng vẫn tính trên toàn lô, không theo bộ lọc. |
| Khôi phục lô | “Khôi phục trạng thái trước lô” → xem tác động → “Xác nhận khôi phục”; hoặc “Giữ dữ liệu hiện tại”. | Chưa thay dữ liệu khi mới mở hộp thoại. Khi xác nhận hệ thống kiểm lại cửa sổ 1 giờ và lô hiện tại. |
| Quyền riêng tư | DPO dùng tab “Sổ yêu cầu · DPO”; tìm/lọc rồi chọn “Xem yêu cầu”. | Người khác vẫn chỉ thấy yêu cầu của mình. Hồ sơ đã đóng chỉ xem quyết định và lịch sử, không hiện form ghi đè. |
| Phân quyền | Theo dõi trạng thái và bước “Điều hành kiểm tra trong Hộp phê duyệt”. | “Thử tự xác nhận” còn trong phần “Kiểm tra kỹ thuật và phân tách nhiệm vụ”, phục vụ kiểm chứng demo, không phải bước cấp quyền. |
| Nhật ký hoạt động | Tìm/lọc, chuyển trang; “Xuất toàn bộ nhật ký mẫu”. | Tệp xuất gồm toàn bộ lịch sử, không chỉ các dòng đang lọc. Không có thao tác xóa từng bản ghi. |
| Tuyến duyệt | Nếu đã có phiên bản chờ, màn hình chỉ rõ phiên bản đó trước khi nhập một đề xuất mới. | Yêu cầu đang xử lý tiếp tục dùng phiên bản cũ; không đổi cơ chế xác nhận độc lập. |

Các mẫu pháp lý, công thức, ngưỡng và dữ liệu ban đầu không được thay trong đợt UX này. Các số liệu chỉ là dữ liệu prototype hiện có, chưa phải dữ liệu production hay bằng chứng nghiệm thu.
