> **Ghi chú bản Markdown (18/12/2026, 14:20).** Nội dung chính bên dưới là **SRS PeopleOS HRM 1.1** (`SRS_PeopleOS_HRM_v1.1.html`, kho `HRM_Prototype_SRS1.3_Source`, `main@1a7fe87`) chuyển nguyên văn sang Markdown; 5 sơ đồ SVG không chuyển được, xem bản HTML gốc.
> **Phụ lục D** ở cuối tài liệu ghép các thay đổi **đề xuất** v1.2 và v1.2.1 về tính lương (nhánh `payroll-v1.2`, commit `b8b7fd9`). Phụ lục D **chưa được PM, Pháp chế hay CCB duyệt** và không thay đổi phiên bản, phạm vi hay trạng thái phê duyệt của SRS 1.1. Chưa có SRS 1.2 chính thức.

PeopleOS HRM • SRS 1.1

# PeopleOS HRM • 1.1

- [PeopleOS HRM • SRS nâng cấp v1.1](#peopleos-hrm--srs-nâng-cấp-v11)
  - [Phạm vi được triển khai](#phạm-vi-được-triển-khai)
  - [Thông tin tài liệu](#thông-tin-tài-liệu)
    - [Phê duyệt](#phê-duyệt)
    - [Lịch sử phiên bản](#lịch-sử-phiên-bản)
  - [1. Giới thiệu](#1-giới-thiệu)
    - [1.1 Mục đích](#11-mục-đích)
    - [1.2 Phạm vi](#12-phạm-vi)
    - [1.3 Thuật ngữ](#13-thuật-ngữ)
    - [1.4 Tài liệu tham chiếu](#14-tài-liệu-tham-chiếu)
    - [1.5 Quy ước](#15-quy-ước)
  - [2. Hiện trạng – kết quả khảo sát](#2-hiện-trạng--kết-quả-khảo-sát)
    - [2.1 Phương pháp và giới hạn](#21-phương-pháp-và-giới-hạn)
    - [2.2 Danh sách phát hiện](#22-danh-sách-phát-hiện)
    - [2.3 Điều hướng hiện tại theo vai trò](#23-điều-hướng-hiện-tại-theo-vai-trò)
    - [2.4 Số thao tác hiện tại và mục tiêu](#24-số-thao-tác-hiện-tại-và-mục-tiêu)
    - [2.5 Điểm đang làm tốt cần giữ](#25-điểm-đang-làm-tốt-cần-giữ)
  - [3. Giải pháp tổng thể và kiến trúc thông tin](#3-giải-pháp-tổng-thể-và-kiến-trúc-thông-tin)
    - [3.1 Nguyên tắc thiết kế](#31-nguyên-tắc-thiết-kế)
    - [3.2 Điều hướng mới](#32-điều-hướng-mới)
    - [3.3 Bảng đối chiếu màn hình cũ sang nhóm mới](#33-bảng-đối-chiếu-màn-hình-cũ-sang-nhóm-mới)
    - [3.4 Liên kết cũ](#34-liên-kết-cũ)
    - [3.5 Thanh công cụ demo](#35-thanh-công-cụ-demo)
  - [4. Yêu cầu chức năng](#4-yêu-cầu-chức-năng)
    - [4.1 Khung ứng dụng](#41-khung-ứng-dụng)
    - [4.2 Tổng quan theo vai trò](#42-tổng-quan-theo-vai-trò)
    - [4.3 Hộp yêu cầu](#43-hộp-yêu-cầu)
    - [4.4 Công việc và thời gian](#44-công-việc-và-thời-gian)
    - [4.5 Hiệu suất và phát triển](#45-hiệu-suất-và-phát-triển)
    - [4.6 Cá nhân](#46-cá-nhân)
    - [4.7 Cổng nghiệp vụ theo quyền](#47-cổng-nghiệp-vụ-theo-quyền)
  - [5. Đặc tả màn hình IDP mẫu](#5-đặc-tả-màn-hình-idp-mẫu)
    - [5.1 Bố cục màn đầu](#51-bố-cục-màn-đầu)
    - [5.2 Nút chính theo trạng thái và người xem](#52-nút-chính-theo-trạng-thái-và-người-xem)
    - [5.3 Luồng trạng thái](#53-luồng-trạng-thái)
    - [5.4 Quy tắc nghiệp vụ](#54-quy-tắc-nghiệp-vụ)
    - [5.5 Quyền theo trạng thái](#55-quyền-theo-trạng-thái)
    - [5.6 Yêu cầu chức năng IDP](#56-yêu-cầu-chức-năng-idp)
  - [6. Tính năng mới – Theo dõi cam kết với nhân viên](#6-tính-năng-mới--theo-dõi-cam-kết-với-nhân-viên)
    - [6.1 Phạm vi và nguyên tắc](#61-phạm-vi-và-nguyên-tắc)
    - [6.2 Ví dụ chuẩn](#62-ví-dụ-chuẩn)
    - [6.3 Luồng trạng thái](#63-luồng-trạng-thái)
    - [6.4 Quy tắc nghiệp vụ](#64-quy-tắc-nghiệp-vụ)
    - [6.5 Yêu cầu chức năng](#65-yêu-cầu-chức-năng)
    - [6.6 Chỉ số đo](#66-chỉ-số-đo)
    - [6.7 Ngoại lệ và đo lường](#67-ngoại-lệ-và-đo-lường)
  - [7. Phân quyền thực chất](#7-phân-quyền-thực-chất)
    - [7.1 Nguyên tắc](#71-nguyên-tắc)
    - [7.2 Thứ tự kiểm tra quyền](#72-thứ-tự-kiểm-tra-quyền)
    - [7.3 Vai trò chức năng](#73-vai-trò-chức-năng)
    - [7.4 Vai trò demo và người dùng mẫu](#74-vai-trò-demo-và-người-dùng-mẫu)
    - [7.5 Ma trận quyền](#75-ma-trận-quyền)
    - [7.6 Cổng dữ liệu nhạy cảm](#76-cổng-dữ-liệu-nhạy-cảm)
    - [7.7 Tách biệt nhiệm vụ](#77-tách-biệt-nhiệm-vụ)
    - [7.8 Ủy quyền](#78-ủy-quyền)
    - [7.9 Ẩn hay vô hiệu hóa](#79-ẩn-hay-vô-hiệu-hóa)
    - [7.10 Đối chiếu ma trận quyền V3.0](#710-đối-chiếu-ma-trận-quyền-v30)
  - [8. Giao diện dễ dùng và thuận mắt](#8-giao-diện-dễ-dùng-và-thuận-mắt)
    - [8.1 Mục tiêu đo được](#81-mục-tiêu-đo-được)
    - [8.2 Nguyên tắc thị giác](#82-nguyên-tắc-thị-giác)
    - [8.3 Bộ màu](#83-bộ-màu)
    - [8.4 Chữ, khoảng cách, hình khối](#84-chữ-khoảng-cách-hình-khối)
    - [8.5 Thành phần dùng chung](#85-thành-phần-dùng-chung)
    - [8.6 Trạng thái, màu và biểu tượng](#86-trạng-thái-màu-và-biểu-tượng)
    - [8.7 Bố cục theo kích thước màn hình](#87-bố-cục-theo-kích-thước-màn-hình)
    - [8.8 Trạng thái hệ thống](#88-trạng-thái-hệ-thống)
    - [8.9 Hỗ trợ truy cập](#89-hỗ-trợ-truy-cập)
    - [8.10 Văn phong giao diện](#810-văn-phong-giao-diện)
    - [8.11 Wireframe](#811-wireframe)
    - [8.12 Trước và sau](#812-trước-và-sau)
  - [9. Yêu cầu phi chức năng](#9-yêu-cầu-phi-chức-năng)
  - [10. Yêu cầu dữ liệu](#10-yêu-cầu-dữ-liệu)
    - [10.1 Thực thể mới và thay đổi](#101-thực-thể-mới-và-thay-đổi)
    - [10.2 Từ điển dữ liệu Cam kết](#102-từ-điển-dữ-liệu-cam-kết)
    - [10.3 Quy ước mã đối tượng](#103-quy-ước-mã-đối-tượng)
    - [10.4 Mã lỗi bổ sung](#104-mã-lỗi-bổ-sung)
  - [11. Nghiệm thu và kịch bản kiểm thử](#11-nghiệm-thu-và-kịch-bản-kiểm-thử)
    - [11.1 Quy ước chạy](#111-quy-ước-chạy)
    - [11.2 Nhóm 1: một Hộp yêu cầu, không trùng lặp](#112-nhóm-1-một-hộp-yêu-cầu-không-trùng-lặp)
    - [11.3 Nhóm 2: IDP](#113-nhóm-2-idp)
    - [11.4 Nhóm 3: quản lý chỉ xử lý đúng đội của mình](#114-nhóm-3-quản-lý-chỉ-xử-lý-đúng-đội-của-mình)
    - [11.5 Nhóm 4: dữ liệu lương](#115-nhóm-4-dữ-liệu-lương)
    - [11.6 Nhóm 5: quyền hết hạn và đổi vai trò](#116-nhóm-5-quyền-hết-hạn-và-đổi-vai-trò)
    - [11.7 Nhóm 6: cam kết](#117-nhóm-6-cam-kết)
    - [11.8 Nhóm 7: liên kết cũ, kích thước màn hình, bàn phím](#118-nhóm-7-liên-kết-cũ-kích-thước-màn-hình-bàn-phím)
    - [11.8a Kiểm thử bổ sung v1.1](#118a-kiểm-thử-bổ-sung-v11)
    - [11.9 Tiêu chí nghiệm thu tổng](#119-tiêu-chí-nghiệm-thu-tổng)
  - [12. Ma trận truy vết yêu cầu](#12-ma-trận-truy-vết-yêu-cầu)
  - [13. Quyết định cần phê duyệt, câu hỏi mở và giả định](#13-quyết-định-cần-phê-duyệt-câu-hỏi-mở-và-giả-định)
    - [13.1 Quyết định cần phê duyệt](#131-quyết-định-cần-phê-duyệt)
    - [13.2 Kết quả xử lý 12 câu hỏi ban đầu](#132-kết-quả-xử-lý-12-câu-hỏi-ban-đầu)
    - [13.3 Giả định](#133-giả-định)
  - [14. Hợp đồng API và dữ liệu](#14-hợp-đồng-api-và-dữ-liệu)
    - [14.1 Quan hệ và ràng buộc](#141-quan-hệ-và-ràng-buộc)
  - [15. Chuyển đổi và quay lui](#15-chuyển-đổi-và-quay-lui)
  - [16. Biên bản rà soát PM-01](#16-biên-bản-rà-soát-pm-01)
  - [Phụ lục](#phụ-lục)
    - [Phụ lục A. Bằng chứng khảo sát](#phụ-lục-a-bằng-chứng-khảo-sát)
    - [Phụ lục B. Danh sách kiểm tra bắt buộc cho backend](#phụ-lục-b-danh-sách-kiểm-tra-bắt-buộc-cho-backend)
    - [Phụ lục C. Cách đo số thao tác](#phụ-lục-c-cách-đo-số-thao-tác)

# PeopleOS HRM • SRS nâng cấp v1.1

**SRS-POS-UPG / 16.12.2026 / Quyết định PM-01**

**Phê duyệt có điều kiện cho thiết kế, lập trình trong môi trường cô lập và chuẩn bị kiểm thử.** Dùng dữ liệu giả. Chưa cho phép phát hành, cấp quyền thật hoặc thay thế baseline. Kết quả rà soát theo vai PM, không đại diện chữ ký của doanh nghiệp.

### Phạm vi được triển khai

| Gói                  | Cho phép trong vòng này                                                      | Điều kiện trước khi sử dụng thật                                                                 |
|----------------------|------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| A • Giao diện        | Sáu nhóm điều hướng, Hộp yêu cầu, liên kết cũ, bố cục thích ứng              | Đối soát đường dẫn với bản dựng, kiểm thử hồi quy từng vai trò                                   |
| B • Quy trình        | IDP, cam kết, chuyển giao và ủy quyền trên dữ liệu giả                       | CHRO duyệt quy tắc, DPO và CISO duyệt quyền, CCB duyệt thay đổi                                  |
| C • Giới hạn phạm vi | Chỉ mô phỏng nghỉ, chấm công, tính và công bố lương. Tắt mặc định ngoài demo | CR-UPG-01 phải được CCB chấp thuận riêng trước khi tích hợp. Không tự sửa công thức hay sổ lương |

**Cách đọc.** Đây là phiên bản 1.1 của tài liệu nâng cấp, khác SRS hệ thống V1.1 Approved. Mục 2 và phụ lục A là ghi nhận lịch sử của bản 1.0. Các quyết định ở mục 13 là cấu hình dùng cho vòng thiết kế này. Mục 14–16 quy định hợp đồng dữ liệu, chuyển đổi và kết luận PM. Sổ kiểm soát đi kèm chứa ma trận chi tiết và bộ ca kiểm thử.

## Thông tin tài liệu

SRS-POS-UPG 1.1 đặc tả bản nâng cấp PeopleOS HRM: điều hướng gộp theo việc cần làm, phân quyền thực chất, màn hình IDP mẫu, giao diện dễ dùng hơn và một tính năng mới là Theo dõi cam kết với nhân viên.

| Thuộc tính         | Nội dung                                                                                                             |
|--------------------|----------------------------------------------------------------------------------------------------------------------|
| Mã tài liệu        | SRS-POS-UPG                                                                                                          |
| Phiên bản          | 1.1 • PM duyệt có điều kiện theo PM-01                                                                               |
| Loại tài liệu      | Đặc tả nâng cấp (delta), bổ sung SRS HRM V1.1 Approved thuộc baseline BL-HRM-01                                      |
| Đối tượng nâng cấp | PeopleOS đang chạy tại hrm-prototype-ashy.vercel.app; mô tả trang ghi "theo SRS 1.3"                                 |
| Căn cứ lập         | Yêu cầu nâng cấp PeopleOS và khảo sát bản đang chạy ngày 16/12/2026; tài liệu trong Project HRM System               |
| Kiểm soát thay đổi | Nội dung làm thay đổi phạm vi hoặc quy tắc đã baseline phải qua Change Request và CCB; quyết định mới ghi từ SCL-051 |
| Phạm vi tài liệu   | Đặc tả yêu cầu; chưa gồm bản dựng và kết quả chạy kiểm thử                                                           |

### Phê duyệt

| Vai trò rà soát    | Nội dung cần xác nhận                                      | Phê duyệt                |
|--------------------|------------------------------------------------------------|--------------------------|
| PM (mô phỏng)      | Hồ sơ đặc tả và phạm vi A/B/C                              | Duyệt có điều kiện PM-01 |
| Chủ nghiệp vụ HR   | Phạm vi, Hộp yêu cầu, IDP, Theo dõi cam kết                | Chưa duyệt               |
| DPO                | Dữ liệu nhạy cảm, cam kết nhóm Lương, quyền riêng tư       | Chưa duyệt               |
| CISO / Bảo mật     | Mô hình quyền, kiểm tra phía máy chủ, nhật ký              | Chưa duyệt               |
| Solution Architect | Yêu cầu phi chức năng, dữ liệu, danh sách kiểm tra backend | Chưa duyệt               |
| QA                 | Tiêu chí nghiệm thu và kịch bản kiểm thử                   | Chưa duyệt               |
| CCB                | Các quyết định DEC-UPG, trước hết DEC-UPG-01 về phạm vi    | Chưa duyệt               |

### Lịch sử phiên bản

| Phiên bản | Ngày       | Nội dung                                                                                   |
|-----------|------------|--------------------------------------------------------------------------------------------|
| 1.1       | 16/12/2026 | Sửa quyền, vòng đời, kiểm thử, thiết kế giao diện, API và phương án chuyển đổi. Xem mục 16 |
| 1.0 Draft | 16/12/2026 | Lập lần đầu từ yêu cầu nâng cấp và kết quả khảo sát bản đang chạy                          |

## 1. Giới thiệu

Bản nâng cấp xử lý bốn nhóm vấn đề đã quan sát: điều hướng trùng lặp, quyền gắn theo chức danh, IDP không khóa nội dung và lời hẹn với nhân viên không được theo dõi.

### 1.1 Mục đích

- Cung cấp yêu cầu rõ ràng, kiểm thử được cho Developer, QA và chủ nghiệp vụ.
- Làm căn cứ lập Change Request để hợp nhất vào SRS HRM V1.1.

### 1.2 Phạm vi

Trong phạm vi:

1.  Kiến trúc thông tin và điều hướng gộp theo việc người dùng cần làm.
2.  Tổng quan theo vai trò và Hộp yêu cầu hợp nhất.
3.  Công việc và thời gian: Lịch làm việc, Công việc, Dự án.
4.  Hiệu suất và phát triển: 11 mục gom thành 3 điểm vào.
5.  Cá nhân: hồ sơ, phiếu lương của tôi, quyền riêng tư.
6.  Màn hình IDP mẫu.
7.  Phân quyền thực chất và ủy quyền.
8.  Tính năng mới duy nhất: Theo dõi cam kết với nhân viên.
9.  Giao diện, khả năng truy cập và hiệu năng phía người dùng.

Ngoài phạm vi:

- Mọi tính năng mới khác ngoài Theo dõi cam kết.
- Thay đổi công thức tính lương, chính sách nghỉ phép, quy chế đánh giá.
- Triển khai lên môi trường thật và cấp quyền thật.
- Nội dung các chức năng Gắn kết và tri thức (Ghi nhận, Khảo sát, Sổ tay, Trung tâm hỗ trợ); chỉ đổi vị trí trên điều hướng.

**Xung đột phạm vi cần CCB quyết định (DEC-UPG-01).** DEC-44 của BL-HRM-01 xếp nghỉ phép, chấm công và tính lương ra ngoài phạm vi V1.0–V3.0, nhưng PeopleOS đang có các màn hình này. SRS này chỉ đặc tả trải nghiệm, phân quyền và cách hiển thị của chúng; đưa chúng vào phạm vi sản phẩm cần Change Request.

### 1.3 Thuật ngữ

| Thuật ngữ          | Định nghĩa                                                                                                                  |
|--------------------|-----------------------------------------------------------------------------------------------------------------------------|
| Vai trò chức năng  | Tập quyền gán theo phân công công việc, không theo chức danh; ví dụ HR Admin, C&B                                           |
| Vai trò demo       | Sáu vai trò minh họa: Nhân viên, Quản lý, Nhân sự, DPO, Bảo mật, Điều hành                                                  |
| Phạm vi bản ghi    | Tập bản ghi được thao tác: của tôi, cấp dưới trực tiếp, đơn vị được giao, vụ việc được giao, nhóm lương được giao, tổng hợp |
| Ẩn                 | Không xuất hiện ở bất kỳ kênh nào vì người dùng không có quyền                                                              |
| Vô hiệu hóa        | Hiển thị nhưng chưa thao tác được vì chưa đủ điều kiện nghiệp vụ; luôn kèm lý do                                            |
| SoD                | Tách biệt nhiệm vụ: người lập hoặc người gửi không tự duyệt                                                                 |
| Ủy quyền           | Chuyển tạm thời một quyền đang có của người giao cho người nhận, có phạm vi, lý do, thời hạn và cơ chế thu hồi              |
| Cam kết            | Lời hẹn đã được người hưởng và chủ trách nhiệm cùng xác nhận, có hạn và điều kiện hoàn thành                                |
| Mốc kích hoạt      | Sự kiện bắt đầu tính hạn cam kết, ví dụ ngày bắt đầu thử việc                                                               |
| Hoạt động 70-20-10 | Thực hành (70), Cố vấn (20), Học tập (10) theo SOP-HR-12                                                                    |
| IDP                | Kế hoạch phát triển cá nhân                                                                                                 |
| DSR                | Yêu cầu của chủ thể dữ liệu cá nhân                                                                                         |

### 1.4 Tài liệu tham chiếu

| Mã     | Tài liệu                                  | Phần liên quan                                                                                            |
|--------|-------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| REF-01 | SRS HRM V1.1 Approved, baseline BL-HRM-01 | Ma trận RBAC §11.5 (DEC-37); mô hình trạng thái §8.6 và Chương 12 (DEC-40); từ điển dữ liệu §8.3 (DEC-34) |
| REF-02 | BRD HRM V1.2 Approved                     | BRQ-12 đến BRQ-19                                                                                         |
| REF-03 | Đặc tả Use Case                           | UC-06 (BR-16 đến BR-19), UC-07, UC-08 (BR-23, BR-24), UC-15                                               |
| REF-04 | SOP                                       | SOP-HR-08, SOP-HR-09, SOP-HR-12, SOP-HR-24                                                                |
| REF-05 | Bảng NFR                                  | NFR-HR-008, NFR-HR-009, NFR-HR-010, NFR-HR-011                                                            |
| REF-06 | Decision Log BL-HRM-01                    | DEC-01, DEC-12, DEC-29, DEC-30, DEC-33, DEC-35, DEC-37, DEC-38, DEC-40, DEC-41, DEC-44, DEC-45            |
| REF-07 | PeopleOS đang chạy                        | Khảo sát ngày 16/12/2026, bằng chứng tại Phụ lục A                                                        |
| REF-08 | HRM_Permission_Matrix_V3.0_InReview.xlsx  | Đã nhận và đối chiếu theo §7.10, nguồn In Review                                                          |

Nguồn bổ sung gồm SRS_HRM_System_V1.3_InReview.docx và HRM_Screen_Inventory_and_RTM_V3.0_InReview.xlsx. Bản hệ thống V1.1 Approved là căn cứ cho phạm vi hiện hành. V1.3 và V3.0 chỉ dùng đối chiếu, không tự tạo hiệu lực phê duyệt.

### 1.5 Quy ước

- Mã mới mang hậu tố UPG để không trùng mã đã baseline: FR-UPG, BR-UPG, NFR-UPG, UIX, PM-UPG, SG-UPG, SOD-UPG, TC-UPG, OI-UPG, ASM-UPG, DEC-UPG.
- Cột Căn cứ có bốn giá trị: Theo yêu cầu nâng cấp (đã nêu trong yêu cầu gốc), Theo baseline (tài liệu đã phê duyệt), Đề xuất BA (cần xác nhận), Cần quyết định (chủ nghiệp vụ hoặc CCB quyết).
- Ưu tiên theo MoSCoW.
- Mã lỗi theo DEC-35: ERR\_ chặn thao tác, WARN\_ cảnh báo, INFO\_ thông báo. Mã HTTP theo §14.
- "Ngày làm việc" theo DEC-29; "ngày" không kèm "làm việc" là ngày lịch.

## 2. Hiện trạng – kết quả khảo sát

Khảo sát bản đang chạy ghi nhận 22 vấn đề: 3 Critical, 5 High, 10 Medium và 4 Low. Nặng nhất là lộ dữ liệu lương theo chức danh và IDP không khóa khi chờ duyệt.

### 2.1 Phương pháp và giới hạn

- Đi qua sáu vai trò bằng bộ chọn "Vai trò trải nghiệm" ở độ rộng 1440 px và 600 px. Dữ liệu mẫu của bản cũ cố định ngày 03/12/2026.
- Đã thao tác thật trên dữ liệu mẫu: gửi đơn nghỉ, duyệt đơn, gửi IDP. Dữ liệu mẫu đã được khôi phục sau khảo sát.
- Không có mã nguồn. Chỉ xác minh được 9 đường dẫn: \#/dashboard, \#/approvals, \#/leave, \#/idp, \#/employees, \#/salary-profiles, \#/payroll-internal, \#/profile, \#/shifts.
- Chưa kiểm tra: kết quả tìm kiếm theo vai trò, nội dung thông báo, tệp xuất, phiếu lương, 360°, phúc khảo, ủy quyền, luồng bàn phím, độ rộng 390 và 768 px, thời gian tải và số yêu cầu mạng.

### 2.2 Danh sách phát hiện

| Mã   | Vấn đề quan sát được                                                                                                                                                            | Vai trò            | Vị trí                                  | Bằng chứng | Mức độ   |
|------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------|-----------------------------------------|------------|----------|
| F-01 | "Hộp yêu cầu" xuất hiện 2 lần trên thanh điều hướng (cấp 1 và trong "Làm việc mỗi ngày"); huy hiệu số đếm cũng hiện 2 lần (Quản lý: 4 và 4)                                     | Tất cả             | Thanh điều hướng                        | A-04       | High     |
| F-02 | Vai trò Nhân sự (HR Operations) xem lương và căn cứ bảo hiểm của 3 người, có nút "Sửa hồ sơ" và "Tạo kỳ lương": quyền lương đang gắn theo chức danh                             | Nhân sự            | \#/salary-profiles, \#/payroll-internal | A-05       | Critical |
| F-03 | Hồ sơ lương có người (E005) không thuộc 6 hồ sơ trong phạm vi Nhân sự: phạm vi lương và phạm vi hồ sơ lệch nhau                                                                 | Nhân sự            | \#/salary-profiles, \#/employees        | A-05       | High     |
| F-04 | IDP ở trạng thái Chờ duyệt vẫn hiện nút "Cập nhật" tiến độ và "Gắn minh chứng"                                                                                                  | Nhân viên          | \#/idp                                  | A-02       | Critical |
| F-05 | IDP Bản nháp đã có tiến độ 25%, 20%, 60% và cho ghi tiến độ; không có nhãn phiên bản gốc                                                                                        | Nhân viên          | \#/idp                                  | A-01       | High     |
| F-06 | Nút chính màn IDP là "Thêm hoạt động" dù kế hoạch đã đủ điều kiện gửi; nút "Gửi quản lý duyệt" nằm cuối trang                                                                   | Nhân viên          | \#/idp                                  | A-01       | High     |
| F-07 | Sau khi đổi sang Quản lý, màn "Kế hoạch phát triển" vẫn hiện IDP của nhân viên kèm nút sửa, không ghi chủ sở hữu, không có Duyệt hay Trả lại tại chỗ                            | Quản lý            | \#/idp                                  | A-03       | Critical |
| F-08 | Điều hành mặc định có 5 mục lương cá nhân (Tính lương nội bộ, Hồ sơ lương, Chính sách tính lương, Đối soát kỳ công, Đãi ngộ); Quản lý có mục "Đãi ngộ" (nội dung chưa kiểm tra) | Điều hành, Quản lý | Nhóm Lương & chế độ                     | Điều hướng | High     |
| F-09 | Nhân viên phải mở "Quyền riêng tư" trong nhóm "Quản trị & kiểm soát"; chỉ có lối tắt "Quyền dữ liệu của tôi" ở Hồ sơ                                                            | Nhân viên          | Điều hướng, \#/profile                  | A-12       | Medium   |
| F-10 | "Phạm vi prototype" nằm cả trong menu Quản trị lẫn chân trang; thẻ "Phạm vi demo" chiếm 1 trong 3 thẻ số liệu Tổng quan của DPO và Bảo mật                                      | Tất cả             | Điều hướng, \#/dashboard                | A-07       | Medium   |
| F-11 | Hiệu suất & phát triển có 11 mục (Nhân sự 12, Điều hành 13)                                                                                                                     | Tất cả             | Điều hướng                              | A-12       | Medium   |
| F-12 | Thời gian chia 4 màn (Ngày làm việc, Lịch ca & lịch đội, Nghỉ phép & yêu cầu, Phân bổ thời gian); lịch \#/shifts không tạo nghỉ theo ngày và không hiện đơn nghỉ của tôi        | Nhân viên          | \#/shifts, \#/leave                     | A-10       | Medium   |
| F-13 | Mã yêu cầu không thống nhất: RQ-LV001, RQ-PROFILE-001 ở dữ liệu mẫu, RQ-eafafd28 ở đơn mới; thông báo gửi đơn không hiện mã                                                     | Nhân viên          | \#/leave, \#/approvals                  | A-04       | Medium   |
| F-14 | Hộp yêu cầu không có tab Tôi gửi, Chờ tôi xử lý, Đã xử lý; trạng thái nằm trong "Bộ lọc nâng cao" đóng sẵn; câu "Số kỳ lương nội bộ được theo dõi riêng" hiện ở mọi vai trò     | Tất cả             | \#/approvals                            | A-04       | Medium   |
| F-15 | Duyệt đơn bắt buộc nhập "Lý do hoặc ý kiến" cả khi phê duyệt; trường "Quyết định" lại ghi "Không bắt buộc"                                                                      | Quản lý            | \#/approvals                            | A-09       | Medium   |
| F-16 | Trạng thái kỹ thuật tiếng Anh lộ ra giao diện: "TK001 · in_progress", "todo", "submitted"                                                                                       | Nhân viên          | \#/dashboard                            | A-06       | Low      |
| F-17 | Số liệu Tổng quan hiển thị kiểu "00", "03", "05"                                                                                                                                | Tất cả             | \#/dashboard                            | A-06, A-07 | Low      |
| F-18 | Hồ sơ nhân sự mở dạng hộp thoại, URL giữ nguyên \#/employees: không có liên kết trực tiếp tới từng đối tượng                                                                    | Quản lý, Nhân sự   | \#/employees                            | Điều hướng | Medium   |
| F-19 | Thanh mức năng lực "Hiện tại 3/5" mang nhãn trợ năng "Tiến độ 60 phần trăm"                                                                                                     | Nhân viên          | \#/idp                                  | A-01       | Low      |
| F-20 | Dữ liệu mẫu lệch: "Phạm Quỳnh Như" có trong Khả dụng của đội nhưng không có trong danh sách hồ sơ                                                                               | Nhân viên, Nhân sự | \#/shifts, \#/employees                 | A-10       | Medium   |
| F-21 | Tổng quan mở đầu bằng khối giới thiệu nền tối cao khoảng 260 px; danh sách việc cần làm bị đẩy xuống cuối khung nhìn 1440×900                                                   | Tất cả             | \#/dashboard                            | A-06       | Medium   |
| F-22 | Tiêu đề lặp: nhãn nhóm, tiêu đề và breadcrumb cùng nói một điều ("NGHỈ PHÉP" / "Nghỉ phép của tôi"); dải "Màn hình liên quan" đứng trước tiêu đề ở mọi màn                      | Tất cả             | Mọi màn                                 | A-01, A-10 | Low      |

### 2.3 Điều hướng hiện tại theo vai trò

| Vai trò demo | Người dùng mẫu                        | Số mục điều hướng                      | Mục đáng chú ý                                                |
|--------------|---------------------------------------|----------------------------------------|---------------------------------------------------------------|
| Nhân viên    | Nguyễn Minh Anh, Product Designer     | 29                                     | Hộp yêu cầu ×2; Quyền riêng tư nằm trong Quản trị & kiểm soát |
| Quản lý      | Trần Anh Thư, Product Lead            | 33, chưa tính nhóm Phân tích & báo cáo | Đãi ngộ, Tuyển dụng, Thử việc                                 |
| Nhân sự      | Lê Hoàng Lan, HR Operations           | 41, chưa tính Phân tích & báo cáo      | 6 mục lương, Hiệu chuẩn, Tuyến duyệt & ủy quyền               |
| DPO          | Phạm Thu Hà, Phụ trách bảo vệ dữ liệu | 32                                     | Sự cố dữ liệu, Quản trị AI                                    |
| Bảo mật      | Vũ Đức Minh, Quản trị bảo mật         | 32                                     | Phân quyền, Nhật ký hoạt động                                 |
| Điều hành    | Đỗ Gia Huy, Ban điều hành             | 42, chưa tính Phân tích & báo cáo      | 5 mục lương cá nhân, Kế nhiệm                                 |

Số mục gồm 2 mục cấp 1 và mọi mục trong các nhóm đã mở. Nhóm Phân tích & báo cáo chưa được mở khi khảo sát.

### 2.4 Số thao tác hiện tại và mục tiêu

| Luồng                 | Vai trò         | Hiện tại                                    | Mục tiêu                                      | Thay đổi tạo ra mức giảm                                                                                  |
|-----------------------|-----------------|---------------------------------------------|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| Gửi đơn nghỉ          | Nhân viên       | 6 thao tác: 3 lần nhấp, 3 lần nhập          | 5; còn 4 nếu duyệt DEC-UPG-05                 | Mở từ một ngày trên Lịch hoặc nút Xin nghỉ ở Tổng quan; ngày điền sẵn; mã yêu cầu hiện ngay khi gửi       |
| Duyệt đơn             | Quản lý         | 4 thao tác: 3 lần nhấp, 1 lần nhập bắt buộc | 2; còn 3 nếu giữ ý kiến bắt buộc (DEC-UPG-04) | Việc chờ duyệt nằm ở Tổng quan; nút Duyệt ngay trên chi tiết                                              |
| Gửi IDP               | Nhân viên       | 2 lần nhấp, phải cuộn tới cuối trang        | 2, không cuộn                                 | Nút chính "Gửi duyệt" ở đầu màn khi kế hoạch đủ điều kiện                                                 |
| Xử lý cam kết đến hạn | Chủ trách nhiệm | Chưa hỗ trợ; theo dõi ngoài hệ thống        | 4                                             | Mở việc đến hạn ở Tổng quan, chọn loại bằng chứng, mô tả, gửi xác nhận hoàn thành (ngày mặc định hôm nay) |

Một thao tác là một lần nhấp hoặc một lần nhập vào trường, bắt đầu từ Tổng quan ở 1440 px. Số mục tiêu được đo lại trên bản dựng theo UIX-02.

### 2.5 Điểm đang làm tốt cần giữ

- Quản lý chỉ thấy 3 hồ sơ trong phạm vi; hộp thoại hồ sơ chỉ hiện thông tin công việc.
- Đơn nghỉ mới xuất hiện đúng 1 lần trong Hộp yêu cầu; số đếm giảm đúng sau khi duyệt.
- Biểu mẫu nghỉ hiện số dư khả dụng và cách tính ngày làm việc.
- Màn tính lương nêu nguyên tắc "Nhân sự lập bảng; Điều hành duyệt độc lập".
- Lịch đội chỉ hiện khả dụng, không hiện lý do vắng.
- Có liên kết "Bỏ qua điều hướng" và nhãn trợ năng cho phần lớn nút.

## 3. Giải pháp tổng thể và kiến trúc thông tin

Nhân viên có tối đa 6 nhóm cấp một. Số 29 cũ tính cả mục con nên không dùng để tính tỷ lệ giảm. Hộp yêu cầu chỉ có một điểm vào, các cổng nghiệp vụ chỉ hiện khi có quyền, công cụ demo tách khỏi sản phẩm.

### 3.1 Nguyên tắc thiết kế

1.  Gộp theo việc người dùng cần làm; chỉ gộp khi các chức năng dùng chung ngữ cảnh.
2.  Mỗi vùng có tối đa một hành động chính, vùng chỉ đọc không bắt buộc có nút.
3.  Mặc định từ chối: ẩn khi không có quyền, vô hiệu hóa kèm lý do khi có quyền nhưng chưa đủ điều kiện.
4.  Một bản ghi, một mã, một bộ đếm: mọi điểm vào dùng chung một nguồn dữ liệu.
5.  Công cụ demo nằm ngoài điều hướng sản phẩm.
6.  Liên kết cũ vẫn mở đúng đối tượng sau khi kiểm tra quyền.

### 3.2 Điều hướng mới

*\[Sơ đồ trong bản HTML gốc – không chuyển sang Markdown; xem SRS_PeopleOS_HRM_v1.1.html\]*

Thanh trái có tối đa sáu nhóm thường dùng. Tổng quan, Hộp yêu cầu, Công việc (lịch, nhiệm vụ, dự án), Phát triển (mục tiêu, đánh giá, phát triển năng lực), Nội bộ (gắn kết và hỗ trợ), Cá nhân. Cam kết của tôi nằm trong Cá nhân. Các nhiệm vụ cam kết mở cùng bản ghi từ Hộp yêu cầu. Bộ chọn không gian chỉ hiện cổng được cấp. Thanh demo tách riêng. Tên ở cột đích §3.3 là màn con hoặc cổng, không tạo thêm mục cấp một.

### 3.3 Bảng đối chiếu màn hình cũ sang nhóm mới

| Màn hình cũ (đường dẫn)                                                        | Nhóm mới                                         | Thao tác giữ lại                                                 | Phạm vi dữ liệu                                                        | Đường dẫn tương thích                          | Lý do                                                  |
|--------------------------------------------------------------------------------|--------------------------------------------------|------------------------------------------------------------------|------------------------------------------------------------------------|------------------------------------------------|--------------------------------------------------------|
| Tổng quan (#/dashboard)                                                        | Tổng quan                                        | Xem việc cần làm, mở danh sách đã lọc                            | Theo vai trò                                                           | \#/dashboard → \#/tong-quan                    | Đưa việc đến hạn và hành động tiếp theo lên đầu (F-21) |
| Hộp yêu cầu, mục cấp 1 (#/approvals)                                           | Hộp yêu cầu                                      | Xem, lọc, quyết định, rút yêu cầu                                | Yêu cầu của tôi và bước được giao                                      | \#/approvals → \#/hop-yeu-cau                  | Một điểm vào, có 3 tab (F-01, F-14)                    |
| Hộp yêu cầu trong "Làm việc mỗi ngày" (#/approvals)                            | Bỏ mục trùng                                     | Không                                                            | Không                                                                  | Như dòng trên                                  | Trùng lặp (F-01)                                       |
| Ngày làm việc (chưa xác minh)                                                  | Lịch làm việc › Hôm nay                          | Vào ca, ra ca, xem giờ công                                      | Của tôi                                                                | Bí danh khi có route (OI-UPG-02)               | Cùng ngữ cảnh thời gian (F-12)                         |
| Lịch ca & lịch đội (#/shifts)                                                  | Lịch làm việc                                    | Xem ca, đăng ký đổi ca, xem lịch đội                             | Của tôi; quản lý xem khả dụng của cấp dưới, không có lý do vắng        | \#/shifts → \#/lich-lam-viec                   | Gộp thời gian vào một lịch (F-12)                      |
| Nghỉ phép & yêu cầu (#/leave)                                                  | Lịch làm việc › Nghỉ phép; đơn nằm ở Hộp yêu cầu | Xem số dư, xin nghỉ, rút đơn, đề nghị hủy                        | Của tôi                                                                | \#/leave → \#/lich-lam-viec?bang=nghi-phep     | Xin nghỉ ngay trên ngày của lịch (F-12)                |
| Phân bổ thời gian (chưa xác minh)                                              | Công việc và Dự án › Ghi thời gian               | Ghi thời gian, xem phân bổ                                       | Của tôi; dự án tôi quản lý                                             | Bí danh                                        | Dùng chung dữ liệu phân bổ                             |
| Công việc (chưa xác minh)                                                      | Công việc                                        | Xem, cập nhật, gửi nghiệm thu, ghi thời gian                     | Việc được giao                                                         | Bí danh                                        | Giữ, đổi trạng thái sang tiếng Việt (F-16)             |
| Dự án (chưa xác minh)                                                          | Dự án                                            | Xem, phân bổ, ghi thời gian                                      | Thành viên dự án                                                       | Bí danh                                        | Giữ nguyên                                             |
| Hồ sơ của tôi (#/profile)                                                      | Cá nhân › Hồ sơ                                  | Xem, yêu cầu cập nhật                                            | Của tôi                                                                | \#/profile → \#/ca-nhan/ho-so                  | Gom việc cá nhân về một chỗ                            |
| Nghỉ việc & bàn giao (chưa xác minh)                                           | Cá nhân (của tôi) và Nhân sự (HR)                | Theo dõi bàn giao                                                | Của tôi; đơn vị được giao                                              | Bí danh theo người dùng                        | Tách theo vai trò; là nguồn kích hoạt bàn giao cam kết |
| Hồ sơ nhân sự (#/employees)                                                    | Nhân sự                                          | Tra cứu, xem hồ sơ, đổi quản lý, xuất theo quyền                 | HR Admin: đơn vị được giao; Quản lý: cấp dưới, chỉ thông tin công việc | \#/employees → \#/nhan-su                      | Mỗi hồ sơ có đường dẫn \#/nhan-su/{mã} (F-18)          |
| Tuyển dụng; Thử việc (chưa xác minh)                                           | Nhân sự                                          | Giữ nguyên                                                       | Vị trí và nhân sự được giao                                            | Bí danh                                        | Là nguồn tạo cam kết                                   |
| Phiếu lương của tôi (chưa xác minh)                                            | Cá nhân › Phiếu lương                            | Xem, tải phiếu đã công bố                                        | Của tôi                                                                | Bí danh                                        | Gom việc cá nhân                                       |
| Tính lương nội bộ (#/payroll-internal)                                         | Tính lương & đãi ngộ (chờ DEC-UPG-01)            | Tính thử, trình, duyệt, công bố                                  | Nhóm lương được giao                                                   | \#/payroll-internal → \#/tinh-luong            | Tách quyền lập, duyệt, công bố (F-02)                  |
| Hồ sơ lương (#/salary-profiles)                                                | Tính lương & đãi ngộ › Hồ sơ lương               | Xem, sửa có kiểm soát                                            | C&B của nhóm lương được giao                                           | \#/salary-profiles → \#/tinh-luong/ho-so-luong | Không mở theo chức danh HR (F-02, F-03)                |
| Chính sách tính lương; Đối soát kỳ công; Đãi ngộ (chưa xác minh)               | Tính lương & đãi ngộ                             | Giữ nguyên                                                       | C&B; người duyệt theo chính sách                                       | Bí danh                                        | Bỏ khỏi menu của người không có quyền (F-08)           |
| Mục tiêu & tiến độ; Check-in & phản hồi (chưa xác minh)                        | Mục tiêu                                         | Xem, cập nhật tiến độ, check-in, phản hồi                        | Của tôi; cấp dưới; check-in chỉ nhân viên và quản lý trực tiếp (DG-07) | Bí danh                                        | 11 mục còn 3 điểm vào (F-11)                           |
| Đánh giá hiệu suất; Phản hồi 360°; Kết quả đánh giá; Phúc khảo (chưa xác minh) | Đánh giá, tổ chức theo kỳ                        | Tự đánh giá, 360°, xem kết quả, gửi phúc khảo                    | Của tôi; cấp dưới; 360° chỉ tổng hợp khi có từ 3 phản hồi (BR-17)      | Bí danh                                        | Mỗi kỳ là một ngữ cảnh                                 |
| Hiệu chuẩn (chưa xác minh)                                                     | Đánh giá, chỉ thành viên hội đồng                | Giữ nguyên                                                       | Đơn vị của kỳ (BRQ-13)                                                 | Bí danh                                        | Ẩn với người không thuộc hội đồng                      |
| Khung năng lực; Năng lực theo vị trí (chưa xác minh)                           | Phát triển › Năng lực                            | Xem khung, so với yêu cầu vị trí                                 | Công khai nội bộ                                                       | Bí danh                                        | Bước đầu của luồng lập IDP                             |
| Kế hoạch phát triển (#/idp)                                                    | Phát triển › IDP                                 | Lập, gửi, duyệt, ghi tiến độ                                     | Của tôi; cấp dưới trực tiếp                                            | \#/idp → IDP hiện hành của người đăng nhập     | Màn hình mẫu (Mục 5)                                   |
| Đào tạo & chứng chỉ; Cơ hội & nghề nghiệp (chưa xác minh)                      | Phát triển                                       | Giữ nguyên                                                       | Của tôi                                                                | Bí danh                                        | Cùng ngữ cảnh phát triển                               |
| Kế nhiệm (chưa xác minh)                                                       | Báo cáo                                          | Xem theo phân quyền                                              | HĐQT, Ban TGĐ, CHRO, BU Head trong phạm vi (BRQ-19)                    | Bí danh                                        | Dữ liệu hạn chế                                        |
| Ghi nhận đồng nghiệp; Khảo sát gắn kết; Sổ tay & tài liệu; Trung tâm hỗ trợ    | Gắn kết & hỗ trợ                                 | Giữ nguyên                                                       | Như hiện tại                                                           | Bí danh                                        | Ngoài phạm vi nâng cấp chức năng                       |
| Quyền riêng tư của nhân viên (chưa xác minh)                                   | Cá nhân › Quyền riêng tư                         | Gửi yêu cầu dữ liệu, quản lý đồng ý                              | Của tôi                                                                | Bí danh                                        | Không phải vào Quản trị (F-09)                         |
| Quyền riêng tư của DPO; Sự cố dữ liệu; Quản trị AI                             | Quyền riêng tư (DPO)                             | Xử lý vụ việc, sự cố, quản trị AI                                | Vụ việc được giao                                                      | Bí danh                                        | Cổng nghiệp vụ theo quyền                              |
| Phân quyền; Nhật ký hoạt động; Dữ liệu & đồng bộ; Tuyến duyệt & ủy quyền       | Quản trị truy cập                                | Gán và thu hồi quyền, xem nhật ký kỹ thuật, cấu hình tuyến duyệt | Theo vai trò Bảo mật hoặc HRIS                                         | Bí danh                                        | Ủy quyền của cá nhân chuyển về Cá nhân                 |
| Phân tích & báo cáo (chưa mở khi khảo sát)                                     | Báo cáo                                          | Xem số liệu tổng hợp                                             | Theo đơn vị; nhóm dưới 5 người được gộp                                | Bí danh                                        | Tổng hợp cho Điều hành                                 |
| Phạm vi prototype; Khôi phục dữ liệu mẫu; Vai trò trải nghiệm                  | Thanh công cụ demo                               | Giữ nguyên                                                       | Chỉ môi trường demo                                                    | Không áp dụng                                  | Tách khỏi sản phẩm (F-10)                              |
| Hướng dẫn sử dụng                                                              | Nút Trợ giúp trên thanh trên cùng                | Giữ nguyên                                                       | Mọi người dùng                                                         | Không đổi                                      | Giải phóng thanh điều hướng                            |

### 3.4 Liên kết cũ

- 9 đường dẫn đã xác minh chuyển sang đường dẫn mới, chỉ giữ tham số hợp lệ theo danh sách cho phép.
- Hệ thống kiểm tra quyền trước khi mở; không có quyền thì hiện màn "Không có quyền truy cập" (FR-UPG-005).
- \#/idp mở IDP hiện hành của người đang đăng nhập; chưa có kế hoạch thì mở Phát triển với nút "Lập kế hoạch".
- Đường dẫn chưa xác minh được bổ sung vào bảng bí danh khi có danh sách route đầy đủ (OI-UPG-02). Đường dẫn cũ không nhận ra thì mở Tổng quan kèm thông báo "Đường dẫn đã thay đổi".

### 3.5 Thanh công cụ demo

- Chỉ hiển thị khi cấu hình môi trường là demo; không xuất hiện ở Test, Staging, Production.
- Gồm Phạm vi prototype, Đổi vai trò (chọn người dùng mẫu) và Đặt lại dữ liệu. Đề xuất thêm Đồng hồ mô phỏng và Chạy job nhắc để kiểm thử Theo dõi cam kết.
- Đổi vai trò tương đương đăng xuất rồi đăng nhập người dùng mẫu khác (FR-UPG-011).
- Màu và vị trí khác thanh điều hướng sản phẩm để không bị nhầm với chức năng thật.

## 4. Yêu cầu chức năng

Mục này có 70 yêu cầu chức năng chung cho các màn hình. IDP, Theo dõi cam kết và Ủy quyền có yêu cầu riêng ở Mục 5, 6 và 7. Câu yêu cầu đọc là "Hệ thống phải..."; chủ ngữ được lược cho gọn.

### 4.1 Khung ứng dụng

| Mã         | Yêu cầu                                                                                                                                                                                 | Ưu tiên | Căn cứ                |
|------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-001 | Thanh điều hướng hiển thị mỗi chức năng đúng một lần; "Hộp yêu cầu" chỉ có một mục ở cấp 1.                                                                                             | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-002 | Điều hướng chỉ chứa mục người dùng có quyền xem; nhóm không còn mục nào thì ẩn cả nhóm.                                                                                                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-003 | Mục đang mở được đánh dấu tại đúng một vị trí; breadcrumb và tiêu đề tab trình duyệt dùng tên nhóm mới.                                                                                 | Should  | Đề xuất BA            |
| FR-UPG-004 | Mỗi đối tượng (yêu cầu, hồ sơ, IDP, cam kết, kỳ lương, vụ việc) có đường dẫn trực tiếp ổn định theo mã.                                                                                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-005 | Mọi đường dẫn trực tiếp được kiểm tra quyền phía máy chủ trước khi trả dữ liệu. Không có quyền thì hiện màn "Không có quyền truy cập" và không xác nhận đối tượng có tồn tại hay không. | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-006 | 9 đường dẫn cũ đã xác minh chuyển sang đường dẫn mới, giữ tham số hợp lệ và mở đúng đối tượng sau khi kiểm tra quyền, kể cả \#/idp.                                                     | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-007 | Tìm kiếm toàn cục (Ctrl/⌘ K) chỉ trả về màn hình và bản ghi trong phạm vi quyền; không hiển thị số kết quả đã bị lọc.                                                                   | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-008 | Thông báo trong ứng dụng chỉ gửi người có quyền xem đối tượng; nội dung không chứa lương hay điểm đánh giá (DEC-38).                                                                    | Must    | Theo baseline         |
| FR-UPG-009 | Số đếm trên huy hiệu menu, thẻ Tổng quan và tab lấy từ cùng truy vấn với danh sách đích; số hiển thị bằng số dòng của danh sách.                                                        | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-010 | Thanh công cụ demo tách khỏi điều hướng sản phẩm và chỉ có ở môi trường demo (Mục 3.5).                                                                                                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-011 | Đổi vai trò hoặc đăng xuất hủy phiên ở máy chủ, xóa bộ nhớ đệm dữ liệu, bộ lọc và bản nháp biểu mẫu của phiên trước; phản hồi đến muộn của phiên cũ bị bỏ qua.                          | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-012 | Quay lại danh sách giữ nguyên bộ lọc, trang và vị trí cuộn trong cùng phiên.                                                                                                            | Should  | Theo yêu cầu nâng cấp |
| FR-UPG-013 | Hướng dẫn sử dụng đặt ở nút Trợ giúp trên thanh trên cùng.                                                                                                                              | Could   | Đề xuất BA            |

### 4.2 Tổng quan theo vai trò

| Mã         | Yêu cầu                                                                                                                                                                                        | Ưu tiên | Căn cứ                |
|------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-020 | Tổng quan có tối đa 3 thẻ số liệu và một danh sách "Việc tiếp theo" sắp theo hạn; mỗi mục có một hành động chính.                                                                              | Must    | Đề xuất BA            |
| FR-UPG-021 | Nhân viên thấy ca hôm nay (giờ ca, trạng thái chấm công, nút Vào ca hoặc Ra ca), đơn của tôi đang chờ và việc của tôi đến hạn (IDP, cam kết cần xác nhận).                                     | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-022 | Quản lý thấy việc chờ tôi duyệt theo loại, đội hôm nay (chỉ khả dụng, không lý do vắng) và cam kết tôi phụ trách đến hạn trong 7 ngày.                                                         | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-023 | HR thấy ngoại lệ được giao: cam kết quá hạn hoặc thiếu người phụ trách, đối soát đang mở, hồ sơ thiếu dữ liệu, thử việc sắp đến hạn.                                                           | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-024 | DPO thấy vụ việc được giao và thời hạn còn lại theo DEC-01; Bảo mật thấy ủy quyền sắp hết hạn và truy cập bị từ chối bất thường; Điều hành thấy số liệu tổng hợp và việc được phân công duyệt. | Should  | Đề xuất BA            |
| FR-UPG-025 | Mỗi số liệu là liên kết mở đúng danh sách đã lọc tương ứng.                                                                                                                                    | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-026 | Số liệu hiển thị dạng số tự nhiên, không đệm số 0 (3, không phải 03).                                                                                                                          | Should  | Đề xuất BA            |
| FR-UPG-027 | Tổng quan không chứa khối giới thiệu trang trí hay thông tin về phạm vi demo.                                                                                                                  | Must    | Theo yêu cầu nâng cấp |

### 4.3 Hộp yêu cầu

| Mã         | Yêu cầu                                                                                                                                                                                      | Ưu tiên | Căn cứ                |
|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-030 | Hộp yêu cầu có ba tab Tôi gửi, Chờ tôi xử lý, Đã xử lý; mỗi tab chỉ hiện khi người dùng có quyền tương ứng.                                                                                  | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-031 | Tab Chờ tôi xử lý gồm bước duyệt được giao hoặc được ủy quyền còn hiệu lực, việc cam kết được giao và vụ việc được giao; mỗi dòng ghi lý do tôi nhận việc (người duyệt, ủy quyền, dự phòng). | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-032 | Mỗi yêu cầu có một mã duy nhất dạng RQ-YYYY-NNNNN do máy chủ cấp khi gửi; mã hiện trong thông báo xác nhận, danh sách và chi tiết.                                                           | Must    | Đề xuất BA            |
| FR-UPG-033 | Trong mô phỏng, tạo đơn nghỉ từ Lịch làm việc, Tổng quan hay Hộp yêu cầu đều mở cùng một biểu mẫu và tạo cùng một loại bản ghi; một lần gửi tạo đúng một bản ghi.                            | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-034 | Gửi lặp do bấm nhiều lần hoặc mạng chập chờn không tạo bản ghi thứ hai: máy chủ dùng khóa chống lặp, giao diện khóa nút khi đang gửi.                                                        | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-035 | Bộ lọc loại, trạng thái, khoảng thời gian và từ khóa hiện sẵn ở đầu danh sách.                                                                                                               | Should  | Đề xuất BA            |
| FR-UPG-036 | Chi tiết yêu cầu hiển thị người gửi, mã, trạng thái, bước hiện tại, người xử lý, lịch sử và căn cứ quyết định; với đơn nghỉ là số dư phép và lịch đội cùng ngày.                             | Must    | Đề xuất BA            |
| FR-UPG-037 | Người xử lý chọn Duyệt hoặc Từ chối/Trả lại; lý do bắt buộc khi Từ chối/Trả lại, ý kiến tùy chọn khi Duyệt (DEC-UPG-04).                                                                     | Must    | Cần quyết định        |
| FR-UPG-038 | Chỉ cho rút đơn nghỉ đang chờ hoặc đề nghị hủy đơn nghỉ đã duyệt trong mô phỏng. IDP theo FR-UPG-113. Cam kết theo FR-UPG-170. Không rút quyết định đã có hiệu lực.                          | Should  | Đề xuất BA            |
| FR-UPG-039 | Danh sách phân trang 20 dòng mỗi trang, không tải toàn bộ dữ liệu một lần.                                                                                                                   | Should  | Theo yêu cầu nâng cấp |
| FR-UPG-040 | Tiêu đề yêu cầu trong danh sách và thông báo không chứa số tiền hay điểm đánh giá.                                                                                                           | Must    | Theo baseline         |

### 4.4 Công việc và thời gian

Các yêu cầu về nghỉ phép, ca làm việc và chấm công phụ thuộc quyết định phạm vi DEC-UPG-01.

| Mã         | Yêu cầu                                                                                                                                                        | Ưu tiên | Căn cứ                |
|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-050 | Lịch làm việc hiển thị theo tuần và tháng: ca, đơn nghỉ (chờ duyệt, đã duyệt), chấm công và ngày lễ.                                                           | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-051 | Chọn một ngày mở menu ngữ cảnh: Xin nghỉ (ngày chưa qua), Đổi ca, Điều chỉnh chấm công (ngày đã qua); ngày đã chọn được điền sẵn vào biểu mẫu.                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-052 | Vào ca và Ra ca thực hiện được trên Lịch (ngày hôm nay) và trên Tổng quan.                                                                                     | Should  | Theo yêu cầu nâng cấp |
| FR-UPG-053 | Bảng Nghỉ phép trong Lịch hiển thị số dư có thể đăng ký, đang giữ chỗ, đã dùng và danh sách đơn của tôi.                                                       | Must    | Đề xuất BA            |
| FR-UPG-054 | Quản lý bật "Lịch đội" để xem khả dụng của cấp dưới; không hiển thị loại nghỉ hay lý do vắng.                                                                  | Must    | Theo baseline         |
| FR-UPG-055 | Công việc hiển thị việc được giao với trạng thái tiếng Việt (Cần làm, Đang làm, Chờ nghiệm thu, Hoàn thành); gửi nghiệm thu tạo một yêu cầu trong Hộp yêu cầu. | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-056 | Ghi thời gian từ Công việc hay Dự án đều ghi vào cùng bảng thời gian và cập nhật cùng dữ liệu phân bổ dự án.                                                   | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-057 | Dự án hiển thị phân bổ kế hoạch (%) và giờ đã ghi theo thành viên; quản lý dự án chỉ xem dự án mình quản lý.                                                   | Should  | Đề xuất BA            |
| FR-UPG-058 | Ghi thời gian vượt phân bổ kế hoạch hiển thị cảnh báo WARN_TIME_OVER_ALLOCATION, không chặn.                                                                   | Could   | Đề xuất BA            |

### 4.5 Hiệu suất và phát triển

| Mã         | Yêu cầu                                                                                                                                                | Ưu tiên | Căn cứ                |
|------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-060 | 11 mục Hiệu suất & phát triển gom thành 3 điểm vào Mục tiêu, Đánh giá, Phát triển; quyền của từng chức năng con giữ nguyên.                            | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-061 | Mục tiêu gồm tiến độ mục tiêu, check-in và phản hồi thường xuyên; check-in chỉ hiển thị với nhân viên và quản lý trực tiếp (DG-07).                    | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-062 | Đánh giá tổ chức theo từng kỳ gồm tự đánh giá, 360°, kết quả và phúc khảo; hiệu chuẩn chỉ hiện với thành viên hội đồng (BRQ-13).                       | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-063 | Kết quả 360° chỉ hiển thị khi có từ 3 phản hồi; danh tính người phản hồi không xuất hiện ở giao diện, báo cáo hay tệp xuất (BR-17, BRQ-12).            | Must    | Theo baseline         |
| FR-UPG-064 | Nhân viên chỉ xem kết quả đánh giá của mình; điểm Tiềm năng ẩn hoàn toàn với nhân viên (BR-18, DEC-12).                                                | Must    | Theo baseline         |
| FR-UPG-065 | Nút gửi phúc khảo chỉ bật trong 10 ngày làm việc kể từ ngày công bố; quản lý trực tiếp không tham gia quyết định (BRQ-15).                             | Must    | Theo baseline         |
| FR-UPG-066 | Phát triển gồm Khung năng lực, Yêu cầu vị trí, IDP, Đào tạo & chứng chỉ và Cơ hội nghề nghiệp.                                                         | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-067 | Luồng Phát triển theo thứ tự: chọn vị trí, xem năng lực còn thiếu, lập kế hoạch (tạo IDP nháp với tối đa 3 năng lực đã chọn), chọn hoạt động từ gợi ý. | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-068 | Năng lực còn thiếu bằng mức yêu cầu của vị trí trừ mức hiện tại đã chốt; chỉ liệt kê năng lực có chênh lệch dương, sắp theo chênh lệch giảm dần.       | Must    | Theo baseline         |
| FR-UPG-069 | Gợi ý hoạt động gắn nhãn Thực hành, Cố vấn, Học tập; giải thích 70-20-10 đặt trong mục thu gọn "Vì sao 70-20-10".                                      | Should  | Theo yêu cầu nâng cấp |
| FR-UPG-070 | Chứng chỉ hành nghề sắp hết hạn được cảnh báo trước 60 ngày (BRQ-17).                                                                                  | Should  | Theo baseline         |
| FR-UPG-071 | Cơ hội nghề nghiệp liệt kê cơ hội nội bộ kèm mức phù hợp năng lực; quản lý trực tiếp không chặn việc ứng tuyển (BRQ-18).                               | Should  | Theo baseline         |
| FR-UPG-072 | Kế hoạch kế nhiệm chỉ hiện với HĐQT, Ban TGĐ, CHRO và BU Head trong phạm vi (BRQ-19).                                                                  | Must    | Theo baseline         |

### 4.6 Cá nhân

| Mã         | Yêu cầu                                                                                                                                                      | Ưu tiên | Căn cứ                |
|------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-080 | Mục Cá nhân gồm Hồ sơ, Cam kết với tôi, Phiếu lương của tôi, Quyền riêng tư.                                                                                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-081 | Hồ sơ hiển thị thông tin của tôi; yêu cầu cập nhật được gửi qua Hộp yêu cầu và có mã RQ.                                                                     | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-082 | Phiếu lương của tôi chỉ hiện phiếu của chính tôi thuộc phiên bản đã công bố sau MFA. Kỳ chưa công bố không hiện.                                             | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-083 | Quyền riêng tư cho phép gửi yêu cầu xem, trích xuất, chỉnh sửa, hạn chế xử lý, rút đồng ý, xóa dữ liệu; theo dõi thời hạn theo DEC-01 và quản lý các đồng ý. | Must    | Theo baseline         |
| FR-UPG-084 | Nhân viên gửi yêu cầu dữ liệu cá nhân mà không cần quyền Quản trị.                                                                                           | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-085 | Cam kết với tôi liệt kê cam kết tôi là người hưởng, kèm việc cần xác nhận (Mục 6).                                                                           | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-086 | Người có quyền duyệt xem, tạo và thu hồi ủy quyền của mình tại Cá nhân (Mục 7.8).                                                                            | Should  | Đề xuất BA            |

### 4.7 Cổng nghiệp vụ theo quyền

| Mã         | Yêu cầu                                                                                                                                                                                | Ưu tiên | Căn cứ                |
|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-090 | Nhân sự liệt kê hồ sơ thuộc đơn vị được giao, có tìm kiếm và phân trang; mỗi hồ sơ mở theo đường dẫn trực tiếp. Quản lý thấy cấp dưới trực tiếp với thông tin công việc.               | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-091 | HR Admin ghi nhận đổi quản lý trực tiếp có ngày hiệu lực; hệ thống kiểm tra lại bước duyệt đang mở, ủy quyền và cam kết liên quan (FR-UPG-162).                                        | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-092 | HR xử lý hàng chờ đúng đơn vị theo BR-UPG-28 và PM-UPG-016. Tách hoàn toàn hàng chờ lương.                                                                                             | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-093 | Xuất dữ liệu nhân sự chỉ gồm trường người xuất được xem, bắt buộc nhập lý do và ghi nhật ký; không có trường lương nếu không có quyền lương (DEC-UPG-02).                              | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-094 | Tính lương & đãi ngộ quản lý kỳ lương theo nhóm lương: C&B tính thử và trình, người có thẩm quyền theo chính sách duyệt, người được giao công bố đúng phiên bản đã duyệt (DEC-UPG-01). | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-095 | Quyền riêng tư (DPO) liệt kê vụ việc được giao và thời hạn theo DEC-01; DPO chỉ mở dữ liệu cần cho vụ việc.                                                                            | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-096 | Quản trị truy cập cho Bảo mật xem, gán, thu hồi vai trò chức năng theo yêu cầu quyền đã duyệt và xem nhật ký kỹ thuật không có nội dung hồ sơ.                                         | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-097 | Báo cáo cho Điều hành xem số liệu tổng hợp theo đơn vị; bản ghi cá nhân chỉ mở khi được phân công duyệt.                                                                               | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-098 | Báo cáo tổng hợp gộp nhóm dưới 5 người lên cấp trên để tránh nhận diện cá nhân, mở rộng quy tắc của UR-HR-027.                                                                         | Should  | Đề xuất BA            |

## 5. Đặc tả màn hình IDP mẫu

Màn IDP mới đặt tên kế hoạch, kỳ, trạng thái và đúng một nút chính ở đầu màn. Nội dung khóa khi chờ duyệt, và mọi thay đổi mục tiêu sau khi duyệt tạo phiên bản mới.

### 5.1 Bố cục màn đầu

1.  Đầu trang: tên kế hoạch, kỳ (ví dụ 01/2027–12/2027), nhãn trạng thái có chữ và biểu tượng, một nút chính. Khi người xem không phải chủ sở hữu, thêm dòng "Kế hoạch của \<tên\>".
2.  Dải điều kiện gửi, chỉ có ở trạng thái Nháp và Yêu cầu sửa: hai dấu kiểm "Từ 2 đến 3 năng lực trọng tâm" và "Có ít nhất 1 hoạt động Thực hành hoặc Cố vấn". Ở trạng thái Yêu cầu sửa, lý do trả lại hiện ngay dưới đầu trang.
3.  Danh sách gọn, mỗi dòng một hoạt động: Năng lực · mức hiện tại → mục tiêu · hoạt động · hạn · việc tiếp theo. Ví dụ: Tư duy phân tích · 3/5 → 4/5 · Thử nghiệm onboarding · 31/03/2027 · Ghi tiến độ.
4.  Chạm vào dòng mở ngăn chi tiết gồm mô tả, loại hoạt động, minh chứng và lịch sử.
5.  Cuối màn: mục thu gọn "Vì sao 70-20-10" và "Lịch sử phiên bản".

### 5.2 Nút chính theo trạng thái và người xem

| Trạng thái            | Chủ sở hữu                                                                | Quản lý trực tiếp                                                | Người khác có quyền xem |
|-----------------------|---------------------------------------------------------------------------|------------------------------------------------------------------|-------------------------|
| Nháp, thiếu điều kiện | Chọn năng lực nếu thiếu số lượng, nếu không thì Thêm hoạt động, kèm lý do | Không thấy bản nháp (OI-UPG-09)                                  | Không thấy              |
| Nháp, đủ điều kiện    | Gửi duyệt                                                                 | Không thấy bản nháp                                              | Không thấy              |
| Chờ duyệt             | Nút phụ Rút lại theo FR-UPG-113, hiện "Đang chờ \<tên\> duyệt"            | Duyệt; nút phụ Yêu cầu sửa                                       | Chỉ xem                 |
| Yêu cầu sửa           | Sửa và gửi lại; lý do hiện ở đầu trang                                    | Chỉ xem                                                          | Chỉ xem                 |
| Đã duyệt              | Ghi tiến độ                                                               | Chỉ xem                                                          | Chỉ xem                 |
| Đang thực hiện        | Ghi tiến độ; nút phụ Đề xuất thay đổi mục tiêu                            | Xác nhận hoàn thành khi mọi hoạt động có minh chứng (DEC-UPG-08) | Chỉ xem                 |
| Hoàn thành            | Không có nút chính                                                        | Không có nút chính                                               | Chỉ xem                 |

### 5.3 Luồng trạng thái

*\[Sơ đồ trong bản HTML gốc – không chuyển sang Markdown; xem SRS_PeopleOS_HRM_v1.1.html\]*

Đóng chưa đạt và Đóng hành chính là trạng thái kết thúc ngoại lệ, chỉ đọc cho người còn quyền. Quá kỳ là cờ, không phải trạng thái. Chỉ ở Nháp và Yêu cầu sửa nhân viên mới sửa được nội dung. Từ Đã duyệt trở đi chỉ được ghi tiến độ; đổi mục tiêu mở phiên bản mới, còn bản cũ vẫn hiệu lực đến khi bản mới được duyệt.

Đối chiếu §8.6 của bản hệ thống cho thấy phần này mô tả hồ sơ và yêu cầu ESS. Luồng dưới đây cụ thể hóa UC-08 và FR-HRM-051/052. Nhánh rút, thay phiên bản và đóng kỳ cần CR-UPG-02.

### 5.4 Quy tắc nghiệp vụ

| Mã        | Áp dụng khi                                 | Hành vi hệ thống                                                                                                                                                   | Mã lỗi                      | Căn cứ                |
|-----------|---------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|-----------------------|
| BR-UPG-01 | Gửi duyệt                                   | Chọn 2 hoặc 3 năng lực khác nhau theo UC-08. Nháp được thiếu. Khi gửi, chặn 0, 1, hơn 3 hoặc trùng và nêu số lượng thực tế.                                        | ERR_IDP_COMPETENCY_COUNT    | Theo baseline         |
| BR-UPG-02 | Gửi duyệt                                   | Có ít nhất 1 hoạt động hợp lệ loại Thực hành hoặc Cố vấn; nếu chỉ có Học tập thì chặn, thông báo nêu rõ còn thiếu loại nào (BR-24, UC-08 E1)                       | ERR_IDP_MISSING_PRACTICE    | Theo baseline         |
| BR-UPG-03 | Lưu hoặc gửi                                | Hoạt động hợp lệ có tên, loại, năng lực thuộc danh sách trọng tâm và hạn nằm trong kỳ; hoạt động thiếu dữ liệu báo lỗi tại trường và không được tính cho BR-UPG-02 | ERR_IDP_ACTIVITY_INVALID    | Đề xuất BA            |
| BR-UPG-04 | Lưu năng lực                                | Mức mục tiêu lớn hơn mức hiện tại và nằm trong thang 1–5                                                                                                           | ERR_IDP_TARGET_LEVEL        | Đề xuất BA            |
| BR-UPG-05 | Mọi trạng thái                              | Tỷ lệ 70-20-10 chỉ để giải thích, không là điều kiện duyệt hay cảnh báo                                                                                            | Không có                    | Theo yêu cầu nâng cấp |
| BR-UPG-06 | Chờ duyệt                                   | Không ai sửa nội dung, ghi tiến độ hay gắn minh chứng; API trả HTTP 409                                                                                            | ERR_IDP_LOCKED              | Theo yêu cầu nâng cấp |
| BR-UPG-07 | Chờ duyệt                                   | Quản lý trực tiếp hiện hành duyệt hoặc yêu cầu sửa; lý do bắt buộc khi yêu cầu sửa; quản lý không sửa thay nội dung                                                | ERR_REASON_REQUIRED         | Theo yêu cầu nâng cấp |
| BR-UPG-08 | Mọi quyết định                              | Người quyết định không được là chủ sở hữu, kể cả khi kiêm nhiệm; IDP của quản lý chuyển lên cấp quản lý kế tiếp                                                    | ERR_SOD_CONFLICT (HTTP 403) | Theo yêu cầu nâng cấp |
| BR-UPG-09 | Xóa                                         | Chỉ chủ sở hữu xóa bản Nháp chưa từng gửi                                                                                                                          | ERR_IDP_DELETE_NOT_ALLOWED  | Theo yêu cầu nâng cấp |
| BR-UPG-10 | Đã duyệt, Đang thực hiện                    | Tiến độ và minh chứng là bản ghi riêng gắn phiên bản đã duyệt, không làm đổi nội dung đã duyệt                                                                     | Không có                    | Theo yêu cầu nâng cấp |
| BR-UPG-11 | Đổi mục tiêu sau duyệt                      | Tạo phiên bản mới ở trạng thái Nháp, liên kết phiên bản gốc; phiên bản gốc còn hiệu lực đến khi bản mới được duyệt                                                 | Không có                    | Theo yêu cầu nâng cấp |
| BR-UPG-12 | Bản nháp có hoạt động mang từ phiên bản gốc | Hiển thị tiến độ cũ với nhãn "Từ phiên bản N, chưa tính"; không xóa; không tính vào phần trăm của bản nháp                                                         | Không có                    | Theo yêu cầu nâng cấp |
| BR-UPG-13 | Phiên bản mới được duyệt                    | Hoạt động giữ nguyên giữa hai phiên bản tiếp tục dùng tiến độ đã có; hoạt động bị bỏ giữ lịch sử ở phiên bản cũ (DEC-UPG-06)                                       | Không có                    | Cần quyết định        |
| BR-UPG-14 | Đã duyệt                                    | Chuyển Đang thực hiện khi có lần ghi tiến độ đầu tiên hoặc đến ngày bắt đầu kỳ, điều kiện nào đến trước (DEC-UPG-07)                                               | Không có                    | Cần quyết định        |
| BR-UPG-15 | Đang thực hiện                              | Chuyển Hoàn thành khi mọi hoạt động có minh chứng hoàn thành và quản lý trực tiếp xác nhận (DEC-UPG-08)                                                            | Không có                    | Cần quyết định        |
| BR-UPG-16 | Sau khi chốt kỳ đánh giá                    | IDP được duyệt trong 15 ngày (BRQ-16); Tổng quan của quản lý hiện hạn duyệt                                                                                        | WARN_IDP_APPROVAL_DUE       | Theo baseline         |

### 5.5 Quyền theo trạng thái

| Hành động                 | Nháp                          | Chờ duyệt           | Yêu cầu sửa         | Đã duyệt                    | Đang thực hiện              | Hoàn thành          |
|---------------------------|-------------------------------|---------------------|---------------------|-----------------------------|-----------------------------|---------------------|
| Xem                       | Chủ sở hữu                    | Chủ sở hữu, Quản lý | Chủ sở hữu, Quản lý | Chủ sở hữu, Quản lý         | Chủ sở hữu, Quản lý         | Chủ sở hữu, Quản lý |
| Sửa nội dung              | Chủ sở hữu                    | Không ai            | Chủ sở hữu          | Không ai; tạo phiên bản mới | Không ai; tạo phiên bản mới | Không ai            |
| Xóa                       | Chủ sở hữu, nếu chưa từng gửi | Không ai            | Không ai            | Không ai                    | Không ai                    | Không ai            |
| Gửi duyệt                 | Chủ sở hữu                    | Không ai            | Chủ sở hữu          | Không ai                    | Không ai                    | Không ai            |
| Duyệt, Yêu cầu sửa        | Không ai                      | Quản lý             | Không ai            | Không ai                    | Không ai                    | Không ai            |
| Ghi tiến độ, minh chứng   | Không ai                      | Không ai            | Không ai            | Chủ sở hữu                  | Chủ sở hữu                  | Không ai            |
| Đề xuất thay đổi mục tiêu | Không ai                      | Không ai            | Không ai            | Chủ sở hữu                  | Chủ sở hữu                  | Không ai            |
| Xác nhận hoàn thành       | Không ai                      | Không ai            | Không ai            | Không ai                    | Quản lý                     | Không ai            |

Ở bước Chờ duyệt, người được ủy quyền có quyền giới hạn theo PM-UPG-044. Quản lý là quản lý trực tiếp hiện hành của chủ sở hữu tại thời điểm thao tác. L&D chỉ nhận nhu cầu đào tạo đã gộp theo DEC-UPG-12 trong thiết kế này.

### 5.6 Yêu cầu chức năng IDP

| Mã         | Yêu cầu                                                                                                                                                                                                                                             | Ưu tiên | Căn cứ                |
|------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-100 | Màn IDP mở kế hoạch hiện hành của người dùng; kế hoạch kỳ trước và các phiên bản nằm ở Lịch sử.                                                                                                                                                     | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-101 | Đầu trang hiển thị tên kế hoạch, kỳ, trạng thái (chữ và biểu tượng) và tối đa một nút chính theo bảng 5.2.                                                                                                                                          | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-102 | Ưu tiên sửa điều kiện đầu tiên chưa đạt. Chọn năng lực nếu sai số lượng, Thêm hoạt động khi thiếu thực hành hoặc cố vấn, Sửa hoạt động khi thông tin sai. Khi đủ điều kiện, hiển thị Gửi duyệt.                                                     | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-103 | Danh sách gọn mỗi dòng gồm năng lực, mức hiện tại → mục tiêu, hoạt động, hạn, việc tiếp theo; chạm dòng mở chi tiết, minh chứng và lịch sử.                                                                                                         | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-104 | Loại hoạt động hiển thị bằng nhãn Thực hành, Cố vấn, Học tập.                                                                                                                                                                                       | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-105 | BR-UPG-01 đến BR-UPG-04 hiển thị dưới dạng dải điều kiện trước khi gửi và được kiểm tra lại phía máy chủ khi gửi.                                                                                                                                   | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-106 | Gửi duyệt khóa nội dung theo BR-UPG-06 và tạo việc "Duyệt IDP" trong Hộp yêu cầu của quản lý trực tiếp.                                                                                                                                             | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-107 | Quản lý duyệt hoặc yêu cầu sửa ngay trên màn IDP hoặc từ Hộp yêu cầu; hai điểm vào gọi cùng một hành động.                                                                                                                                          | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-108 | Yêu cầu sửa đưa IDP về trạng thái chỉnh được; lý do và lịch sử được giữ và hiện ở đầu trang.                                                                                                                                                        | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-109 | Ghi tiến độ và minh chứng tạo bản ghi riêng, không sửa nội dung đã duyệt.                                                                                                                                                                           | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-110 | Đề xuất thay đổi mục tiêu tạo phiên bản mới theo BR-UPG-11 và BR-UPG-12.                                                                                                                                                                            | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-111 | Khi người xem không phải chủ sở hữu, đầu trang ghi "Kế hoạch của \<tên\>".                                                                                                                                                                          | Must    | Đề xuất BA            |
| FR-UPG-112 | Thanh mức năng lực có nhãn trợ năng dạng "Mức hiện tại 3 trên 5, mục tiêu 4 trên 5".                                                                                                                                                                | Should  | Đề xuất BA            |
| FR-UPG-113 | Chủ sở hữu rút khi chưa có quyết định. Ghi lý do, hủy việc chờ, về Nháp đã gửi, không cho xóa. Nếu duyệt đã ghi trước, từ chối rút 409.                                                                                                             | Must    | PM-01 • thiết kế      |
| FR-UPG-114 | Đến cuối kỳ, gắn cờ Quá kỳ cho bản mở. Quản lý chọn gia hạn bằng phiên bản mới có lý do hoặc Đóng chưa đạt. Không tự hoàn thành. Khi chủ sở hữu nghỉ việc, đóng hành chính và lưu lịch sử.                                                          | Must    | PM-01 • thiết kế      |
| FR-UPG-115 | Khi đổi quản lý, chuyển việc mở sang quản lý mới còn quyền tại ngày hiệu lực. Thiếu người thì chuyển người duyệt cấp trên hợp lệ hoặc hàng chờ HR định tuyến, HR không tự duyệt. Khi duyệt IDP, chuyển nhu cầu đào tạo đã gộp cho L&D đúng một lần. | Must    | PM-01 • thiết kế      |

## 6. Tính năng mới – Theo dõi cam kết với nhân viên

Cam kết là lời hẹn đã được người hưởng và chủ trách nhiệm cùng xác nhận. Hệ thống nhắc trước hạn, chuyển tiếp khi quá hạn và bắt buộc bàn giao khi đổi người phụ trách, nên lời hẹn không bị quên.

### 6.1 Phạm vi và nguyên tắc

- Giải quyết việc lời hẹn từ tuyển dụng, thử việc hoặc buổi trao đổi với quản lý bị bỏ quên khi đổi người phụ trách.
- Điểm vào: Hồ sơ (Cá nhân › Cam kết với tôi; Nhân sự › hồ sơ › Cam kết), IDP (cam kết gắn với kế hoạch) và Hộp yêu cầu (việc xác nhận, nhắc hạn, bàn giao, đối soát). Không thêm menu cấp 1.
- Không quét tin nhắn riêng, không tự biến lời đề xuất thành nghĩa vụ, không tự thay đổi bảng lương, không dùng để xếp hạng nhân viên.

### 6.2 Ví dụ chuẩn

HR và nhân viên thống nhất tổ chức buổi cố vấn đầu tiên trong 30 ngày kể từ ngày bắt đầu thử việc; cách tính mốc theo ASM-UPG-05.

1.  Ngày bắt đầu thử việc là mốc kích hoạt; hạn là ngày thứ 30; cam kết ở trạng thái Đang theo dõi.
2.  Đến ngày thứ 23, chưa có buổi cố vấn: hệ thống tạo việc "Cam kết đến hạn sau 7 ngày" cho chủ trách nhiệm.
3.  Quản lý đổi trước hạn: hệ thống tạo việc "Nhận bàn giao" đúng cam kết này cho quản lý mới; hạn và lịch sử giữ nguyên.
4.  Ngày thứ 30: nhắc đúng hạn. Sau hạn: chuyển người dự phòng được phép theo cấu hình.
5.  Chủ trách nhiệm ghi bằng chứng. "Đã gửi lời mời" không đạt điều kiện vì cam kết yêu cầu buổi cố vấn đầu tiên đã diễn ra; cần biên bản hoặc ghi nhận buổi đầu.
6.  Nhân viên xác nhận thì cam kết chuyển Đã hoàn thành; nhân viên phản đối thì chuyển Đang đối soát.

### 6.3 Luồng trạng thái

*\[Sơ đồ trong bản HTML gốc – không chuyển sang Markdown; xem SRS_PeopleOS_HRM_v1.1.html\]*

Cam kết chỉ thành nghĩa vụ khi cả hai bên đồng ý. Nhân viên phản đối thì HR đối soát, mất người phụ trách thì vào hàng chờ phân công; đối soát xong quay về Đang theo dõi, còn bàn giao giữ nguyên giai đoạn và hạn gốc.

### 6.4 Quy tắc nghiệp vụ

| Mã        | Áp dụng khi                                                | Hành vi hệ thống                                                                                                                                                                                                                        | Mã lỗi                 | Căn cứ                |
|-----------|------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------|-----------------------|
| BR-UPG-20 | Tạo                                                        | Chỉ tạo bằng thao tác chủ động từ nguồn người tạo được phép truy cập: hồ sơ tuyển dụng, thử việc, buổi 1:1, IDP. Không tạo tự động, không quét tin nhắn riêng                                                                           | ERR_FORBIDDEN          | Theo yêu cầu nâng cấp |
| BR-UPG-21 | Tạo                                                        | Bắt buộc theo §10.2, gồm loại mốc, tiêu đề và loại nghĩa vụ. Ngày mốc có thể trống nếu chờ sự kiện. Hạn cố định phải có ngày. Người dự phòng tùy chọn.                                                                                  | ERR_CMT_REQUIRED_FIELD | Đề xuất BA            |
| BR-UPG-22 | Xác nhận                                                   | Đề xuất chỉ thành nghĩa vụ khi người hưởng và chủ trách nhiệm cùng đồng ý; một bên không đồng ý thì trả về Đề xuất kèm lý do                                                                                                            | ERR_REASON_REQUIRED    | Theo yêu cầu nâng cấp |
| BR-UPG-23 | Đang theo dõi, chưa có ngày mốc                            | Hiển thị "Chờ mốc"; không tính hạn, không báo quá hạn, không nhắc                                                                                                                                                                       | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-24 | Đang theo dõi                                              | Nhắc trước hạn 7 ngày và đúng hạn; quá hạn thì chuyển người dự phòng được phép sau 1 ngày làm việc, có cấu hình (DEC-UPG-10)                                                                                                            | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-25 | Chạy job nhắc                                              | Mỗi lời nhắc có khóa duy nhất: mã cam kết + phiên bản + loại nhắc + ngày hạn; chạy lại không tạo việc mới                                                                                                                               | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-26 | Sửa nội dung hoặc hạn                                      | Sửa nội dung hoặc hạn tạo bản đề xuất mới. Bản đã xác nhận vẫn được nhắc và tính KPI. Chỉ tăng bộ đếm một lần khi hai bên đã xác nhận phiên bản mới và hạn hiện hành thực sự thay đổi. Giữ hạn gốc.                                     | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-27 | Đổi người phụ trách (đổi quản lý, chuyển phòng, nghỉ việc) | Tại thời điểm hiệu lực, cắt quyền theo vai trò cũ và hủy tác vụ cũ. Chuyển trách nhiệm tạm thời cho hàng chờ đủ quyền. Người mới nhận từng cam kết sau kiểm tra lại. Không đổi hạn, lịch sử hoặc giai đoạn nghiệp vụ.                   | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-28 | Không có người nhận thay hợp lệ                            | Hàng chờ thường chỉ hiện tiêu đề, hạn, người hưởng và mức bảo mật. Hạn chế dùng mã và hạn, chỉ người được giao mở. Lương chuyển riêng cho C&B đủ quyền, HR thường không thấy cả số lượng.                                               | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-29 | Ghi bằng chứng                                             | Loại bằng chứng phải khớp loại yêu cầu trong điều kiện hoàn thành; không khớp thì chặn                                                                                                                                                  | ERR_CMT_EVIDENCE_TYPE  | Theo yêu cầu nâng cấp |
| BR-UPG-30 | Chờ xác nhận hoàn thành                                    | Chỉ ghi Đã hoàn thành khi người hưởng xác nhận; im lặng không đồng nghĩa hoàn thành; không tự đóng theo thời gian                                                                                                                       | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-31 | Người hưởng phản đối                                       | Phản đối cần lý do. Người đối soát độc lập theo §6.7 ghi kết luận, trả về Đang theo dõi. Không đóng thay người hưởng.                                                                                                                   | ERR_REASON_REQUIRED    | Theo yêu cầu nâng cấp |
| BR-UPG-32 | Mức bảo mật Lương & đãi ngộ                                | Chỉ C&B được giao và người hưởng xem; thông báo không chứa số tiền; không tự thay đổi bảng lương                                                                                                                                        | ERR_FORBIDDEN          | Theo yêu cầu nâng cấp |
| BR-UPG-33 | Mọi trạng thái                                             | Dữ liệu cam kết không dùng để tự động xếp hạng hay đánh giá nhân viên                                                                                                                                                                   | Không có               | Theo yêu cầu nâng cấp |
| BR-UPG-34 | Xem                                                        | Áp dụng BR-UPG-32 trước mọi quyền chung. Mức Thường theo PM-UPG-011–017. Hạn chế chỉ người hưởng, chủ trách nhiệm và người được giao đích danh. Dự phòng chỉ sau khi nhận chuyển tiếp. Người tạo không giữ quyền sau khi mất phân công. | ERR_FORBIDDEN          | Đề xuất BA            |

### 6.5 Yêu cầu chức năng

| Mã         | Yêu cầu                                                                                                                                                                                                                                                   | Ưu tiên | Căn cứ                |
|------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-150 | Nút "Ghi nhận cam kết" có ở hồ sơ tuyển dụng, thử việc, buổi 1:1 và IDP; bản ghi nguồn được liên kết với cam kết.                                                                                                                                         | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-151 | Biểu mẫu tạo cam kết có các trường theo BR-UPG-21; lỗi hiển thị tại từng trường.                                                                                                                                                                          | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-152 | Gửi xác nhận tạo hai tác vụ riêng theo phiên bản, kể cả khi chủ trách nhiệm là người tạo. Gửi không thay cho Đồng ý. Hai người phải khác nhau.                                                                                                            | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-153 | Người được hỏi chọn Đồng ý hoặc Không đồng ý; Không đồng ý bắt buộc lý do và trả cam kết về Đề xuất cho người tạo chỉnh.                                                                                                                                  | Must    | Đề xuất BA            |
| FR-UPG-154 | Cam kết chưa có ngày mốc hiển thị "Chờ mốc"; HR hoặc chủ trách nhiệm cập nhật ngày mốc và hệ thống tự tính hạn.                                                                                                                                           | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-155 | Job nhắc chạy hằng ngày lúc 07:00 và chạy lại an toàn khi lỗi.                                                                                                                                                                                            | Must    | Đề xuất BA            |
| FR-UPG-156 | Việc nhắc hiện trong tab Chờ tôi xử lý và trên Tổng quan của người nhận.                                                                                                                                                                                  | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-157 | Quá hạn: chuyển việc cho người dự phòng được phép; không có người dự phòng hợp lệ thì chuyển hàng chờ phân công.                                                                                                                                          | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-158 | Ghi bằng chứng gồm loại, mô tả, ngày và tệp tùy chọn; bằng chứng đạt điều kiện chuyển cam kết sang Chờ xác nhận hoàn thành.                                                                                                                               | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-159 | Người hưởng chọn Xác nhận hoàn thành hoặc Phản đối; Phản đối bắt buộc lý do.                                                                                                                                                                              | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-160 | HR được giao hoặc C&B độc lập đối với lương xem bằng chứng cần thiết, ghi kết luận rồi trả lại Đang theo dõi. Áp dụng SOD-UPG-05.                                                                                                                         | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-161 | Sửa nội dung hoặc hạn tạo phiên bản mới và yêu cầu xác nhận lại; các phiên bản trước xem được ở Lịch sử.                                                                                                                                                  | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-162 | Khi HR ghi nhận đổi quản lý, chuyển phòng hoặc nghỉ việc, hệ thống tạo việc "Nhận bàn giao" cho người mới với từng cam kết đang mở.                                                                                                                       | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-163 | Phân công theo BR-UPG-28, tạo việc Nhận bàn giao và chỉ cấp quyền nội dung khi nhận hợp lệ.                                                                                                                                                               | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-164 | Thông báo theo DEC-38: trong ứng dụng và email, nhắc việc qua Teams; cam kết nhóm Lương chỉ ghi "Có cập nhật cam kết thuộc nhóm Lương & đãi ngộ".                                                                                                         | Must    | Theo baseline         |
| FR-UPG-165 | HR và Điều hành xem 4 chỉ số ở mục 6.6 theo đơn vị và kỳ.                                                                                                                                                                                                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-166 | Lịch sử ghi ai, khi nào, hành động và phiên bản; nhật ký kỹ thuật không chứa nội dung cam kết nhóm Lương.                                                                                                                                                 | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-167 | Phân biệt nghĩa vụ Xem xét và Thực hiện. Xem xét cần kết luận đã thông báo, kể cả kết quả không tăng lương. Thực hiện cần bằng chứng kết quả đúng điều kiện và ngày hiệu lực. Không coi lời mời là buổi gặp đã diễn ra.                                   | Must    | PM-01 • thiết kế      |
| FR-UPG-168 | Cảnh báo trùng khi cùng người hưởng, nguồn, loại nghĩa vụ và mốc trong các bản đang mở. Chỉ hiển thị bản người tạo có quyền xem. Muốn tạo riêng phải ghi lý do. Chặn tuyệt đối yêu cầu lặp cùng khóa.                                                     | Must    | PM-01 • thiết kế      |
| FR-UPG-169 | So sánh hai phiên bản theo trường, người thay đổi, thời gian, lý do. Chỉ một bản sửa chờ xác nhận. Sửa sai bằng bản đính chính, không viết đè lịch sử.                                                                                                    | Must    | PM-01 • thiết kế      |
| FR-UPG-170 | Bên hưởng hoặc chủ trách nhiệm đề nghị hủy kèm lý do. Hai bên xác nhận riêng, HR độc lập kiểm tra, lương dùng C&B độc lập. Trong lúc chờ, nghĩa vụ vẫn chạy. Từ chối giữ nguyên bản. Đã hủy chỉ đọc.                                                      | Must    | PM-01 • thiết kế      |
| FR-UPG-171 | Khi người hưởng nghỉ việc, khóa truy cập, chuyển hồ sơ mở cho HR hoặc C&B đúng phạm vi đối soát. Chỉ đóng hành chính với lý do, chứng cứ và người kiểm tra độc lập thứ hai. Không tính thành công, không tự xóa nghĩa vụ còn tồn đọng.                    | Must    | PM-01 • thiết kế      |
| FR-UPG-172 | Cảnh báo nguy cơ nếu còn 7 ngày trở xuống mà thiếu bằng chứng, không có chủ hợp lệ hoặc đang đối soát. Ghi nhóm nguyên nhân chậm gồm thiếu nguồn lực, chờ bên khác, thay người, khác kèm lý do. Báo cáo theo phòng ban, nhóm tối thiểu 5 người khác nhau. | Must    | PM-01 • thiết kế      |

### 6.6 Chỉ số đo

| Chỉ số                        | Cách tính                                                                                                                          | Ghi chú                                                                                        |
|-------------------------------|------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------|
| Tỷ lệ hoàn thành đúng hạn     | Số cam kết đã đến hạn trong kỳ và hoàn thành không muộn hơn hạn hiện hành, chia cho tổng số cam kết đã đến hạn trong kỳ, nhân 100% | Không tính cam kết Đề xuất, Chờ hai bên xác nhận, Chờ mốc; báo cáo kèm tỷ lệ tính theo hạn gốc |
| Cam kết thiếu người phụ trách | Số cam kết đang mở có chủ trách nhiệm trống, đã nghỉ việc hoặc không còn quyền                                                     | Gồm cả cam kết trong hàng chờ phân công                                                        |
| Thời gian xử lý quá hạn       | Trung vị số ngày từ hạn hiện hành đến khi hoàn thành; cam kết chưa xong tính đến ngày đo                                           | Báo cáo tách nhóm đã xong và đang mở                                                           |
| Dời hạn nhiều lần             | Số cam kết có số lần dời hạn từ 2 trở lên                                                                                          | Luôn hiện hạn gốc cạnh hạn hiện hành                                                           |

### 6.7 Ngoại lệ và đo lường

Hàng chờ lương chỉ giao C&B độc lập được phân công đúng nhóm. Nếu thiếu người, chỉ báo mã sự cố cho bộ phận định tuyến. Không đưa tên, tiêu đề hoặc số tiền ra ngoài. Khi thay người trong lúc chờ hai bên xác nhận, hủy xác nhận của người cũ và gửi lại cho người mới. Bản đã có hiệu lực không mất hiệu lực khi bàn giao.

Tính chỉ số theo múi giờ Asia/Ho_Chi_Minh, mốc là ngày 0. Ngày làm việc bỏ qua ngày nghỉ theo lịch của đơn vị. Nếu lịch chưa có thì giữ Chờ mốc và tạo việc bổ sung dữ liệu. Tại 07:00 quét bù các mốc bị lỡ, gửi một nhắc ưu tiên cao nhất còn phù hợp. Kiểm tra lại quyền trước khi phát. Chuyển tiếp quá hạn chỉ chạy một lần cho mỗi hạn và phiên bản. Không tự chuyển tiếp khi đang chờ người hưởng xác nhận.

Mỗi mã cam kết chỉ tính một lần trong mẫu số theo hạn của từng báo cáo. Loại bản hủy trước hạn và chưa kích hoạt. Hủy sau hạn hoặc đóng hành chính khi đã đến hạn vẫn giữ trong mẫu số, không tính hoàn thành. Chốt theo ngày người hưởng xác nhận. Nếu mẫu số bằng 0, hiển thị “Chưa có dữ liệu”. Đo số ngày quá hạn chỉ với trường hợp trễ. Tách thời gian chờ nhân viên xác nhận. Ẩn nhóm nhỏ kể cả khi lọc, xuất hoặc so sánh. Không tính lại kỳ đã khóa nếu không có biên bản điều chỉnh.

## 7. Phân quyền thực chất

Quyền được xét theo bảy chiều: vai trò chức năng, chức năng, hành động, phạm vi bản ghi, trường dữ liệu, trạng thái và thời hạn. Mặc định từ chối, và máy chủ kiểm tra lại ở từng yêu cầu đọc hoặc ghi.

### 7.1 Nguyên tắc

- Mặc định từ chối theo DEC-37; quyền mới chỉ cấp qua yêu cầu quyền có phê duyệt. Bản SRS này không cấp quyền thật.
- Quyền gán theo phân công, không theo chức danh. Sáu vai trò demo chỉ để minh họa.
- Ẩn khi không có quyền; vô hiệu hóa kèm lý do khi có quyền nhưng chưa đủ điều kiện nghiệp vụ.
- Máy chủ kiểm tra quyền trước khi trả dữ liệu hoặc ghi thay đổi, kể cả khi màn hình đã mở sẵn.
- Nhật ký tối thiểu gồm người thực hiện, thời điểm, hành động, loại và mã đối tượng, kết quả; không ghi nội dung nhạy cảm như lương, lý do hay nhận xét.

### 7.2 Thứ tự kiểm tra quyền

*\[Sơ đồ trong bản HTML gốc – không chuyển sang Markdown; xem SRS_PeopleOS_HRM_v1.1.html\]*

Thiếu điều kiện bắt buộc thì dừng tại lớp đó. Nếu chỉ thiếu trường tùy chọn, lọc trường ở máy chủ. Với xung đột tự duyệt hoặc trạng thái không hợp lệ, vô hiệu hóa và giải thích cho người có quyền hành động. Thao tác không thuộc vai trò được ẩn.

### 7.3 Vai trò chức năng

| Vai trò chức năng        | Gán theo                              | Phạm vi mặc định                            | Giới hạn                                                                                        |
|--------------------------|---------------------------------------|---------------------------------------------|-------------------------------------------------------------------------------------------------|
| Nhân viên                | Mọi người có hồ sơ đang làm việc      | Của tôi                                     | Không xem dữ liệu của người khác (BRS-29)                                                       |
| Quản lý trực tiếp        | Tự động theo cơ cấu tổ chức hiện hành | Cấp dưới trực tiếp; bước duyệt được giao    | Không tự duyệt, kể cả khi kiêm nhiệm                                                            |
| HR Admin                 | Phân công theo đơn vị                 | Đơn vị được giao                            | Không mở lương, hồ sơ riêng tư ngoài phạm vi, không xuất hàng loạt nếu chưa được cấp quyền xuất |
| Tuyển dụng               | Phân công theo vị trí tuyển           | Ứng viên và vị trí được giao                | Không mở hồ sơ nhân viên đang làm việc                                                          |
| Đào tạo (L&D)            | Phân công theo đơn vị                 | Khóa học, nhu cầu đào tạo                   | Xem IDP chờ DEC-UPG-12                                                                          |
| C&B                      | Phân công theo nhóm lương             | Nhóm lương được giao                        | Không duyệt phiên bản mình lập                                                                  |
| Người duyệt bảng lương   | Chính sách thẩm quyền                 | Nhóm lương được giao                        | Không duyệt phiên bản mình lập                                                                  |
| Người công bố bảng lương | Phân công                             | Nhóm lương được giao                        | Chỉ công bố phiên bản đã duyệt                                                                  |
| DPO                      | Phân công vụ việc                     | Vụ việc được giao                           | Không mở hồ sơ ngoài vụ việc                                                                    |
| Bảo mật                  | Phân công                             | Cấu hình truy cập, nhật ký kỹ thuật         | Mặc định không đọc nội dung hồ sơ                                                               |
| Điều hành                | Chức vụ                               | Số liệu tổng hợp; việc được phân công duyệt | Không mở bản ghi cá nhân ngoài việc được giao                                                   |
| Hội đồng hiệu chuẩn      | Theo kỳ đánh giá (UC-07)              | Đơn vị của kỳ                               | Chỉ trong thời gian hiệu chuẩn                                                                  |

### 7.4 Vai trò demo và người dùng mẫu

| Vai trò demo | Người dùng mẫu hiện có | Vai trò chức năng minh họa                                                      |
|--------------|------------------------|---------------------------------------------------------------------------------|
| Nhân viên    | Nguyễn Minh Anh (E001) | Nhân viên                                                                       |
| Quản lý      | Trần Anh Thư (E002)    | Nhân viên, Quản lý trực tiếp của E001 và E007                                   |
| Nhân sự      | Lê Hoàng Lan (E003)    | Nhân viên, HR Admin của đơn vị được giao; không có C&B                          |
| DPO          | Phạm Thu Hà            | Nhân viên, DPO                                                                  |
| Bảo mật      | Vũ Đức Minh (E005)     | Nhân viên, Bảo mật                                                              |
| Điều hành    | Đỗ Gia Huy (E006)      | Nhân viên, Quản lý trực tiếp, Điều hành, Người duyệt bảng lương theo chính sách |

Trong vòng mô phỏng, dùng một người dùng mẫu C&B thuộc vai trò demo Nhân sự để minh họa quyền lương tách khỏi HR Admin; Đặng Ngọc Mai (E008) có sẵn trong dữ liệu mẫu và được chọn cho vai trò này, tách khỏi E003.

### 7.5 Ma trận quyền

| Mã         | Vai trò chức năng                                   | Chức năng                                          | Hành động                                                                              | Phạm vi bản ghi                                 | Trường dữ liệu                                                          | Trạng thái                                                   | Thời hạn                                                | Căn cứ                |
|------------|-----------------------------------------------------|----------------------------------------------------|----------------------------------------------------------------------------------------|-------------------------------------------------|-------------------------------------------------------------------------|--------------------------------------------------------------|---------------------------------------------------------|-----------------------|
| PM-UPG-001 | Nhân viên                                           | Đơn nghỉ                                           | Tạo, gửi, rút                                                                          | Của tôi                                         | Toàn bộ                                                                 | Rút khi Chờ duyệt                                            | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-002 | Quản lý trực tiếp                                   | Đơn nghỉ                                           | Xem, Duyệt, Từ chối                                                                    | Bước được giao của cấp dưới trực tiếp hiện hành | Ngày, loại nghỉ, số dư; không lý do sức khỏe                            | Chờ duyệt                                                    | Khi còn là người duyệt                                  | Theo yêu cầu nâng cấp |
| PM-UPG-003 | Người nhận ủy quyền                                 | Đơn nghỉ                                           | Duyệt, Từ chối                                                                         | Phạm vi của người giao                          | Như PM-UPG-002                                                          | Chờ duyệt                                                    | Trong thời gian ủy quyền                                | Theo yêu cầu nâng cấp |
| PM-UPG-004 | Nhân viên                                           | IDP                                                | Xem, Tạo, Sửa, Gửi duyệt                                                               | Của tôi                                         | Toàn bộ                                                                 | Sửa và gửi khi Nháp hoặc Yêu cầu sửa                         | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-005 | Nhân viên                                           | IDP                                                | Xóa                                                                                    | Của tôi                                         | Toàn bộ                                                                 | Nháp chưa từng gửi                                           | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-006 | Nhân viên                                           | IDP                                                | Ghi tiến độ, minh chứng; Đề xuất thay đổi                                              | Của tôi                                         | Tiến độ, minh chứng                                                     | Đã duyệt, Đang thực hiện                                     | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-007 | Quản lý trực tiếp                                   | IDP                                                | Xem                                                                                    | Cấp dưới trực tiếp hiện hành                    | Toàn bộ                                                                 | Chờ duyệt, Yêu cầu sửa, Đã duyệt, Đang thực hiện, Hoàn thành | Khi còn là quản lý trực tiếp                            | Đề xuất BA            |
| PM-UPG-008 | Quản lý trực tiếp                                   | IDP                                                | Duyệt, Yêu cầu sửa                                                                     | Cấp dưới trực tiếp hiện hành                    | Không áp dụng                                                           | Chờ duyệt                                                    | Khi còn là quản lý trực tiếp                            | Theo yêu cầu nâng cấp |
| PM-UPG-009 | Quản lý trực tiếp                                   | IDP                                                | Xác nhận hoàn thành                                                                    | Cấp dưới trực tiếp hiện hành                    | Không áp dụng                                                           | Đang thực hiện                                               | Khi còn là quản lý trực tiếp                            | Cần quyết định        |
| PM-UPG-010 | Đào tạo (L&D)                                       | IDP                                                | Xem tổng hợp nhu cầu đào tạo                                                           | Đơn vị được giao                                | Năng lực, loại hoạt động; không nhận xét                                | Từ Đã duyệt                                                  | Theo hiệu lực vai trò                                   | Cần quyết định        |
| PM-UPG-011 | Quản lý trực tiếp, HR Admin, Tuyển dụng             | Cam kết mức Thường và Hạn chế                      | Tạo, Xem, Sửa, Gửi xác nhận bản mình lập                                               | Cấp dưới; đơn vị được giao; ứng viên được giao  | Toàn bộ                                                                 | Đề xuất                                                      | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-012 | C&B                                                 | Cam kết mức Lương & đãi ngộ                        | Tạo, xem, sửa bản đề xuất, gửi xác nhận. Sau khi có hiệu lực áp dụng PM-UPG-014 và 045 | Nhóm lương được giao                            | Toàn bộ                                                                 | Theo trạng thái, không sửa trực tiếp bản đã chốt             | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-013 | Người hưởng                                         | Cam kết                                            | Xem, Đồng ý, Không đồng ý, Xác nhận hoàn thành, Phản đối                               | Của tôi                                         | Toàn bộ                                                                 | Theo luồng Mục 6.3                                           | Trong phiên và thời gian còn quyền                      | Theo yêu cầu nâng cấp |
| PM-UPG-014 | Chủ trách nhiệm                                     | Cam kết                                            | Xem, đồng ý hoặc từ chối, lập và gửi phiên bản mới, ghi bằng chứng                     | Được giao                                       | Toàn bộ                                                                 | Chờ hai bên xác nhận, Đang theo dõi                          | Đến khi mất phân công hoặc hết quyền, tùy mốc nào trước | Theo yêu cầu nâng cấp |
| PM-UPG-015 | Người dự phòng                                      | Cam kết                                            | Xem, Ghi bằng chứng                                                                    | Được giao                                       | Toàn bộ                                                                 | Sau khi được chuyển tiếp                                     | Từ lúc nhận chuyển tiếp                                 | Theo yêu cầu nâng cấp |
| PM-UPG-016 | HR Admin                                            | Cam kết mức Thường và Hạn chế                      | Xem, Đối soát, Phân công                                                               | Đơn vị được giao                                | Danh sách tối thiểu theo BR-UPG-28. Chi tiết chỉ khi được giao đối soát | Đang đối soát hoặc có cờ Chờ phân công                       | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-017 | Quản lý của người hưởng, không phụ trách            | Cam kết mức Thường                                 | Xem tóm tắt                                                                            | Cấp dưới trực tiếp                              | Tiêu đề, hạn, trạng thái                                                | Từ Đang theo dõi                                             | Khi còn là quản lý                                      | Cần quyết định        |
| PM-UPG-018 | Quản lý, HR Admin, Điều hành                        | Cam kết mức Lương & đãi ngộ                        | Không có quyền theo chức danh. Vẫn xem phần của chính mình theo PM-UPG-013             | Không áp dụng                                   | Không áp dụng                                                           | Mọi trạng thái                                               | Không áp dụng                                           | Theo yêu cầu nâng cấp |
| PM-UPG-019 | Nhân viên                                           | Phiếu lương                                        | Xem, Tải                                                                               | Của tôi                                         | Toàn bộ phiếu                                                           | Đã công bố và xác thực MFA còn hiệu lực                      | Phiên và tài khoản hợp lệ                               | Theo yêu cầu nâng cấp |
| PM-UPG-020 | C&B                                                 | Kỳ lương                                           | Tạo, Tính thử, Sửa, Trình                                                              | Nhóm lương được giao                            | Toàn bộ                                                                 | Nháp                                                         | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-021 | Người duyệt bảng lương                              | Kỳ lương                                           | Xem, Duyệt, Trả lại                                                                    | Nhóm lương được giao                            | Tổng hợp và chi tiết                                                    | Chờ duyệt                                                    | Theo chính sách thẩm quyền                              | Theo yêu cầu nâng cấp |
| PM-UPG-022 | Người công bố bảng lương                            | Kỳ lương                                           | Công bố                                                                                | Nhóm lương được giao                            | Không áp dụng                                                           | Đã duyệt, đúng phiên bản                                     | Theo phân công                                          | Theo yêu cầu nâng cấp |
| PM-UPG-023 | C&B                                                 | Hồ sơ lương                                        | Xem, Sửa có duyệt                                                                      | Nhóm lương được giao                            | Lương, phụ cấp, căn cứ bảo hiểm                                         | Mọi trạng thái                                               | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-024 | HR Admin, Quản lý, Điều hành không có vai trò lương | Lương, phiếu lương, hồ sơ lương của người khác     | Không có quyền                                                                         | Không áp dụng                                   | Không áp dụng                                                           | Mọi trạng thái                                               | Không áp dụng                                           | Theo yêu cầu nâng cấp |
| PM-UPG-025 | Nhân viên                                           | Hồ sơ                                              | Xem, Yêu cầu cập nhật                                                                  | Của tôi                                         | Toàn bộ                                                                 | Mọi trạng thái                                               | Trong phiên và thời gian còn quyền                      | Theo yêu cầu nâng cấp |
| PM-UPG-026 | Quản lý trực tiếp                                   | Hồ sơ                                              | Xem                                                                                    | Cấp dưới trực tiếp hiện hành                    | Thông tin công việc                                                     | Đang làm việc                                                | Khi còn là quản lý                                      | Đề xuất BA            |
| PM-UPG-027 | HR Admin                                            | Hồ sơ                                              | Xem, Cập nhật, Đổi quản lý                                                             | Đơn vị được giao                                | Công việc, liên hệ, riêng tư theo nghiệp vụ; không lương                | Mọi trạng thái                                               | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-028 | HR Admin có quyền xuất                              | Hồ sơ                                              | Xuất                                                                                   | Đơn vị được giao                                | Trường được xem; bắt buộc lý do                                         | Mọi trạng thái                                               | Theo quyền xuất được cấp                                | Cần quyết định        |
| PM-UPG-029 | Bảo mật                                             | Hồ sơ                                              | Không đọc nội dung                                                                     | Không áp dụng                                   | Chỉ mã người dùng, vai trò, trạng thái tài khoản                        | Mọi trạng thái                                               | Không áp dụng                                           | Theo yêu cầu nâng cấp |
| PM-UPG-030 | Nhân viên                                           | Yêu cầu dữ liệu cá nhân                            | Tạo, Xem                                                                               | Của tôi                                         | Toàn bộ                                                                 | Mọi trạng thái                                               | Theo DEC-01                                             | Theo baseline         |
| PM-UPG-031 | DPO                                                 | Vụ việc quyền riêng tư                             | Xem, Xử lý, Đóng                                                                       | Vụ việc được giao                               | Dữ liệu cần cho vụ việc                                                 | Mọi trạng thái                                               | Theo DEC-01                                             | Theo yêu cầu nâng cấp |
| PM-UPG-032 | Bảo mật                                             | Vai trò chức năng                                  | Xem, Gán, Thu hồi                                                                      | Mọi tài khoản                                   | Mã người dùng, vai trò, hiệu lực                                        | Theo yêu cầu quyền đã duyệt                                  | Theo hiệu lực vai trò                                   | Theo baseline         |
| PM-UPG-033 | Bảo mật                                             | Nhật ký kỹ thuật                                   | Xem, Xuất                                                                              | Toàn hệ thống                                   | Không chứa nội dung                                                     | Mọi trạng thái                                               | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-034 | Người có quyền duyệt                                | Ủy quyền                                           | Tạo, Thu hồi                                                                           | Quyền của chính mình                            | Không áp dụng                                                           | Mọi trạng thái                                               | Tối đa theo DEC-UPG-09                                  | Theo yêu cầu nâng cấp |
| PM-UPG-035 | Bảo mật                                             | Ủy quyền                                           | Xem, Thu hồi                                                                           | Mọi ủy quyền                                    | Không áp dụng                                                           | Đang hiệu lực                                                | Theo hiệu lực vai trò                                   | Đề xuất BA            |
| PM-UPG-036 | Điều hành                                           | Báo cáo                                            | Xem                                                                                    | Toàn công ty                                    | Tổng hợp; nhóm dưới 5 người được gộp                                    | Mọi trạng thái                                               | Theo hiệu lực vai trò                                   | Theo yêu cầu nâng cấp |
| PM-UPG-037 | HR Admin                                            | Báo cáo                                            | Xem                                                                                    | Đơn vị được giao                                | Tổng hợp                                                                | Mọi trạng thái                                               | Theo hiệu lực vai trò                                   | Đề xuất BA            |
| PM-UPG-038 | Điều hành                                           | Bản ghi cá nhân                                    | Xem, Quyết định                                                                        | Chỉ việc được phân công duyệt                   | Theo việc được giao                                                     | Theo luồng của việc                                          | Khi còn được phân công                                  | Theo yêu cầu nâng cấp |
| PM-UPG-039 | Nhân viên                                           | Kết quả đánh giá                                   | Xem                                                                                    | Của tôi                                         | Không có điểm Tiềm năng                                                 | Đã công bố                                                   | Không giới hạn                                          | Theo baseline         |
| PM-UPG-040 | Quản lý trực tiếp                                   | Phản hồi 360°                                      | Xem tổng hợp                                                                           | Cấp dưới trực tiếp                              | Không có danh tính người phản hồi                                       | Từ 3 phản hồi                                                | Khi còn là quản lý                                      | Theo baseline         |
| PM-UPG-041 | Nhân viên                                           | Phúc khảo                                          | Gửi                                                                                    | Của tôi                                         | Toàn bộ                                                                 | Đã công bố                                                   | 10 ngày làm việc từ ngày công bố                        | Theo baseline         |
| PM-UPG-042 | Quản lý trực tiếp                                   | Phúc khảo của cấp dưới                             | Không quyết định                                                                       | Không áp dụng                                   | Không áp dụng                                                           | Mọi trạng thái                                               | Không áp dụng                                           | Theo baseline         |
| PM-UPG-043 | Mọi vai trò                                         | Hành động không có trong chính sách hợp nhất §7.10 | Từ chối                                                                                | Mọi bản ghi                                     | Không áp dụng                                                           | Mọi trạng thái                                               | Không áp dụng                                           | Theo baseline         |
| PM-UPG-044 | Người nhận ủy quyền                                 | IDP                                                | Xem tối thiểu, duyệt, trả sửa                                                          | Bước được giao hợp lệ                           | Mục tiêu và hoạt động                                                   | Chờ duyệt                                                    | Trong hạn và quyền gốc còn hiệu lực                     | PM-01                 |
| PM-UPG-045 | C&B độc lập                                         | Cam kết lương                                      | Phân công, đối soát, kiểm tra hủy                                                      | Vụ việc được giao                               | Theo nhu cầu                                                            | Đối soát hoặc chờ xử lý                                      | Đến khi đóng việc                                       | PM-01                 |
| PM-UPG-046 | Chủ IDP                                             | IDP                                                | Rút                                                                                    | Của tôi                                         | Lý do                                                                   | Chờ duyệt                                                    | Trước quyết định                                        | PM-01                 |
| PM-UPG-047 | Quản lý trực tiếp                                   | IDP                                                | Đề nghị gia hạn hoặc đóng chưa đạt                                                     | Đội trực tiếp                                   | Kỳ, lý do                                                               | Quá kỳ                                                       | Còn quản lý                                             | PM-01                 |
| PM-UPG-048 | Người hưởng và chủ trách nhiệm                      | Cam kết                                            | Đề nghị và xác nhận hủy                                                                | Của mình                                        | Lý do                                                                   | Bản hiệu lực chưa đóng                                       | Khi còn quyền                                           | PM-01                 |
| PM-UPG-049 | HR độc lập                                          | Cam kết ngoài lương                                | Kiểm tra hủy, đóng hành chính                                                          | Được giao                                       | Chứng cứ cần thiết                                                      | Chờ hủy hoặc nghỉ việc                                       | Theo phân công                                          | PM-01                 |
| PM-UPG-050 | Người nhận bàn giao                                 | Cam kết                                            | Nhận hoặc từ chối có lý do                                                             | Tác vụ được giao                                | Mã, hạn trước khi nhận                                                  | Chờ phân công                                                | Đến khi nhận hoặc thu hồi                               | PM-01                 |
| PM-UPG-051 | Người xử lý được phân công                          | Hộp yêu cầu                                        | Xem và quyết định                                                                      | Bước hiện hành                                  | Theo quyền đối tượng gốc                                                | Còn mở                                                       | Theo quyền gốc                                          | PM-01                 |
| PM-UPG-052 | C&B cấu hình                                        | Chính sách lương                                   | Xem và lập đề xuất thay đổi                                                            | Chính sách đích danh                            | Không kèm phiếu cá nhân                                                 | Nháp mô phỏng                                                | Theo phân công                                          | PM-01                 |
| PM-UPG-053 | Quản lý                                             | M12 Đãi ngộ                                        | Xem gợi ý và đề xuất trong hạn mức                                                     | Đội thuộc quyền                                 | Ngân sách và gợi ý, không phiếu                                         | Kỳ mở                                                        | Khi có quyền M12 riêng                                  | PM-01                 |
| PM-UPG-054 | HR hoặc C&B độc lập thứ hai                         | Đóng hành chính                                    | Kiểm tra và chốt                                                                       | Vụ việc được giao, lương chỉ C&B                | Lý do và bằng chứng                                                     | Chờ kiểm tra                                                 | Đến khi đóng                                            | PM-01                 |
| PM-UPG-055 | Chủ trách nhiệm hoặc HR được giao                   | Cam kết                                            | Cập nhật ngày mốc có nguồn                                                             | Được phân công, lương chỉ C&B                   | Ngày và nguồn                                                           | Chờ mốc                                                      | Khi còn quyền                                           | PM-01                 |
| PM-UPG-056 | Người nhận ủy quyền                                 | Hồ sơ                                              | Xử lý yêu cầu cập nhật                                                                 | Bước được giao                                  | Trường được phép                                                        | Chờ xử lý                                                    | Trong hạn và quyền gốc còn hiệu lực                     | PM-01                 |
| PM-UPG-057 | Nhân viên                                           | Đơn nghỉ mô phỏng                                  | Xem, đề nghị hủy                                                                       | Của mình                                        | Thông tin đơn                                                           | Xem mọi trạng thái, đề nghị sau duyệt                        | Theo phiên                                              | PM-01                 |
| PM-UPG-058 | HR định tuyến                                       | IDP                                                | Giao lại                                                                               | Đơn vị được giao                                | Mã và tuyến, không nội dung                                             | Thiếu người duyệt                                            | Khi được giao                                           | PM-01                 |
| PM-UPG-059 | C&B độc lập                                         | Cam kết lương                                      | Lập hồ sơ đóng hành chính                                                              | Nhóm lương được giao                            | Chứng cứ cần thiết                                                      | Người hưởng nghỉ việc                                        | Theo nhiệm vụ                                           | PM-01                 |

Mọi dòng có Căn cứ khác "Theo baseline" là quyền đề xuất mới so với ma trận SRS V1.1 §11.5 và chỉ có hiệu lực sau khi được duyệt theo DEC-37. Bốn dòng cần chủ nghiệp vụ quyết định trước khi thiết kế chi tiết: PM-UPG-009 (DEC-UPG-08), PM-UPG-010 (DEC-UPG-12), PM-UPG-017 (DEC-UPG-11), PM-UPG-028 (DEC-UPG-02).

### 7.6 Cổng dữ liệu nhạy cảm

Cổng là điều kiện xét thêm sau ma trận quyền. Thiếu một điều kiện thì máy chủ không trả trường đó, kể cả khi người dùng được xem bản ghi.

| Mã        | Dữ liệu hoặc hành động                   | Ai được mở                                                                                           | Điều kiện                                                                                                                                  | Khi không đạt                                                                                           | Căn cứ                |
|-----------|------------------------------------------|------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|-----------------------|
| SG-UPG-01 | Lương, phụ cấp, phiếu lương, hồ sơ lương | Chính nhân viên (phiếu đã công bố); C&B được giao nhóm lương; người duyệt bảng lương theo chính sách | Phiếu cá nhân đã công bố, đúng chủ và MFA còn hiệu lực khi xem hoặc tải. Nghiệp vụ lương phải đúng nhóm, hành động và phiên bản được giao. | Không trả trường, không vẽ cột; thông báo không chứa số tiền (DEC-38)                                   | Theo yêu cầu nâng cấp |
| SG-UPG-02 | Điểm Tiềm năng, vị trí 9-box             | Quản lý trực tiếp khi chấm điểm (UC-06); Hội đồng hiệu chuẩn trong kỳ (UC-07)                        | Kỳ đánh giá đang mở cho vai trò đó                                                                                                         | Không hiển thị cho nhân viên (DEC-12, BR-18)                                                            | Theo baseline         |
| SG-UPG-03 | Phản hồi 360°                            | Quản lý trực tiếp, bản tổng hợp ẩn danh                                                              | Từ 3 phản hồi hoàn thành trở lên; không kèm danh tính người góp ý                                                                          | Ẩn báo cáo chi tiết, hiện "Chưa đủ ngưỡng ẩn danh" (BR-17, UC-06 E1)                                    | Theo baseline         |
| SG-UPG-04 | Thông tin sức khỏe, lý do nghỉ ốm        | HR được phân công                                                                                    | Có nhu cầu nghiệp vụ và ghi lý do truy cập                                                                                                 | Quản lý chỉ thấy loại nghỉ, không thấy lý do y tế; mặc định chặn chia sẻ giữa phòng ban theo SOP-HR-24  | Đề xuất BA            |
| SG-UPG-05 | Xuất dữ liệu hàng loạt                   | Người có quyền xuất (PM-UPG-028)                                                                     | Tối đa 100 hồ sơ trong cửa sổ trượt 5 phút, có dấu nhận diện người xuất, lý do và nhật ký                                                  | Quá 100 hồ sơ trong 5 phút: chặn phiên tải, khóa tạm tài khoản, cảnh báo P1 cho Bảo mật (DEC-41, UC-15) | Theo baseline         |
| SG-UPG-06 | Xóa hoặc ẩn danh dữ liệu cá nhân         | DPO                                                                                                  | DPO duyệt; hồ sơ không còn trong thời hạn lưu trữ bắt buộc                                                                                 | Từ chối và nêu căn cứ pháp lý của việc giữ lại (DEC-45, BR-43)                                          | Theo baseline         |
| SG-UPG-07 | Báo cáo theo nhóm                        | Người được xem báo cáo                                                                               | Nhóm có từ 5 người trở lên                                                                                                                 | Ẩn hoặc gộp lên cấp cao hơn (UR-HR-027, BRQ-24)                                                         | Theo baseline         |
| SG-UPG-08 | Cam kết mức Lương & đãi ngộ              | C&B được giao, người hưởng                                                                           | Như BR-UPG-32                                                                                                                              | Không hiện trong hàng chờ HR chung. Chỉ C&B được giao thấy tác vụ. Thông báo dạng chung                 | Theo yêu cầu nâng cấp |
| SG-UPG-09 | Màn hình quản trị kỹ thuật               | Bảo mật, hỗ trợ kỹ thuật                                                                             | Chế độ che dữ liệu luôn bật                                                                                                                | Che điểm đánh giá, nhận xét 360° và số lương (UC-13 E1)                                                 | Theo baseline         |
| SG-UPG-10 | Nội dung check-in                        | Nhân viên, quản lý trực tiếp                                                                         | HRBP chỉ xem khi có phúc khảo liên quan                                                                                                    | HRBP chỉ thấy tỷ lệ tổng hợp (BRQ-26)                                                                   | Theo baseline         |

### 7.7 Tách biệt nhiệm vụ

| Mã         | Quy tắc                                                                                                                                                                              | Khi vướng quy tắc                                                                            | Mã lỗi           | Căn cứ                |
|------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|------------------|-----------------------|
| SOD-UPG-01 | Người gửi không tự duyệt việc của mình (đơn, IDP, yêu cầu hồ sơ, xác nhận hoàn thành cam kết thay người hưởng), kể cả khi kiêm nhiệm hoặc đang nhận ủy quyền                         | Việc chuyển người duyệt cấp trên kế tiếp; không hiện nút Duyệt                               | ERR_SOD_CONFLICT | Theo yêu cầu nâng cấp |
| SOD-UPG-02 | Người lập kỳ lương không duyệt kỳ lương đó; người duyệt không sửa số liệu của kỳ đang chờ duyệt                                                                                      | Nút Duyệt bị vô hiệu hóa kèm lý do; muốn sửa thì trả lại người lập                           | ERR_SOD_CONFLICT | Đề xuất BA            |
| SOD-UPG-03 | Gán hoặc thu hồi vai trò đặc quyền (HR Admin, C&B, DPO, Bảo mật) cần người thứ hai duyệt; không ai tự gán vai trò cho chính mình. Mở rộng nguyên tắc hai người xác nhận của UC-15 E2 | Yêu cầu ở trạng thái chờ duyệt; tự gán bị từ chối                                            | ERR_SOD_CONFLICT | Đề xuất BA            |
| SOD-UPG-04 | Người nhận ủy quyền không ủy quyền lại, không duyệt việc của chính mình hoặc của người giao                                                                                          | Việc đó không vào hàng chờ của người nhận                                                    | ERR_SOD_CONFLICT | Đề xuất BA            |
| SOD-UPG-05 | Người đối soát không là người tạo, người hưởng, chủ trách nhiệm hoặc người đã cung cấp bằng chứng                                                                                    | Giao lại cùng phạm vi. Lương chỉ chuyển C&B độc lập. Thiếu người hợp lệ thì giữ hàng chờ kín | ERR_SOD_CONFLICT | Đề xuất BA            |
| SOD-UPG-06 | Quản lý trực tiếp không quyết định phúc khảo của nhân viên mình                                                                                                                      | Không có nút quyết định trong hồ sơ phúc khảo (BRQ-15, SOP-HR-20)                            | ERR_FORBIDDEN    | Theo baseline         |

### 7.8 Ủy quyền

Ủy quyền chuyển quyền hành động trên một nhóm việc trong một khoảng thời gian, không chuyển vai trò. Cam kết dùng người dự phòng riêng (BR-UPG-24, BR-UPG-27), không đi qua ủy quyền.

| Mã         | Yêu cầu                                                                                                                                                                                                              | Ưu tiên | Căn cứ                |
|------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------|-----------------------|
| FR-UPG-180 | Người có quyền duyệt tạo ủy quyền gồm người nhận, nhóm việc, ngày bắt đầu, ngày kết thúc và lý do; thời hạn tối đa theo DEC-UPG-09.                                                                                  | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-181 | Nhóm việc được ủy quyền mặc định: duyệt đơn từ, duyệt IDP, xử lý yêu cầu cập nhật hồ sơ. Không ủy quyền được: duyệt hoặc công bố bảng lương, vụ việc DPO, quyết định phúc khảo, gán vai trò.                         | Should  | Đề xuất BA            |
| FR-UPG-182 | Người nhận chỉ thấy các trường mà việc được giao cần; không mở thêm lương, điểm Tiềm năng hay dữ liệu sức khỏe.                                                                                                      | Must    | Đề xuất BA            |
| FR-UPG-183 | Hệ thống chặn ủy quyền lại và loại khỏi hàng chờ của người nhận các việc vướng SOD-UPG-01 hoặc SOD-UPG-04.                                                                                                           | Must    | Đề xuất BA            |
| FR-UPG-184 | Ủy quyền hiệu lực từ 00:00 ngày đầu đến trước 00:00 ngày liền sau ngày cuối, giờ Việt Nam. Người giao hoặc Bảo mật thu hồi sớm. Khi hết hạn, mất quyền gốc hoặc người nhận vắng mặt, định tuyến lại theo FR-UPG-187. | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-185 | Mỗi thao tác qua ủy quyền ghi "Thực hiện thay \[người giao\] theo ủy quyền \[mã\]"; người gửi thấy tên người thực hiện thực tế.                                                                                      | Must    | Theo yêu cầu nâng cấp |
| FR-UPG-186 | Người giao và người nhận được báo khi ủy quyền bắt đầu, 1 ngày làm việc trước khi hết hạn và khi bị thu hồi.                                                                                                         | Should  | Đề xuất BA            |
| FR-UPG-187 | Nếu người nhận vắng, hủy tác vụ thay mặt và trả người giao còn quyền, nếu không thì đi theo tuyến cấp trên hoặc chờ phân công. Không tự nối chuỗi ủy quyền. Chặn duyệt đồng thời theo §14.                           | Must    | PM-01 • thiết kế      |

### 7.9 Ẩn hay vô hiệu hóa

Cùng một tình huống thì mọi màn hình xử lý giống nhau:

| Tình huống                              | Giao diện                                                                                                               | Máy chủ                                                        | Mã trả về               |
|-----------------------------------------|-------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|-------------------------|
| Không có quyền chức năng                | Ẩn mục menu, nút, thẻ. Mở liên kết trực tiếp thì hiện trang "Bạn không có quyền truy cập trang này" và nút về Tổng quan | Từ chối, không trả dữ liệu, ghi nhật ký                        | HTTP 403, ERR_FORBIDDEN |
| Bản ghi ngoài phạm vi                   | Không xuất hiện trong danh sách, tìm kiếm, gợi ý                                                                        | Từ chối như trên; thông báo không nêu tên hay nội dung bản ghi | HTTP 403, ERR_FORBIDDEN |
| Có quyền nhưng sai trạng thái           | Nút vẫn hiện nhưng vô hiệu hóa, có một dòng lý do ngay dưới nút                                                         | Từ chối nếu vẫn gửi                                            | ERR_INVALID_STATE       |
| Có quyền nhưng vướng tách biệt nhiệm vụ | Nút vô hiệu hóa, lý do "Bạn không thể tự duyệt việc của mình"                                                           | Từ chối                                                        | ERR_SOD_CONFLICT        |
| Trường ngoài quyền                      | Không vẽ cột hay trường đó; không dùng dấu "\*\*\*"                                                                     | Không trả trường trong phản hồi, kể cả khi xuất tệp            | Không áp dụng           |
| Quyền hết hạn khi màn hình đang mở      | Thao tác kế tiếp báo hết quyền; tải lại thì nút biến mất                                                                | Kiểm tra lại ở mọi yêu cầu                                     | ERR_PERMISSION_EXPIRED  |
| Phiên đăng nhập hết hạn                 | Xóa dữ liệu trên máy, chỉ cho khôi phục nháp máy chủ sau khi cùng người dùng đăng nhập lại và còn quyền                 | Từ chối                                                        | HTTP 401                |

ERR_INVALID_STATE, ERR_SOD_CONFLICT và ERR_PERMISSION_EXPIRED là mã mới theo quy ước DEC-35, cần bổ sung vào danh mục mã lỗi.

### 7.10 Đối chiếu ma trận quyền V3.0

Đã đối chiếu ba trang của HRM_Permission_Matrix_V3.0_InReview.xlsx. Sổ kèm giữ từng dòng Source_RBAC, cấu hình Demo_Roles và bảy điều kiện Sensitive_Gates. Không suy quyền thật từ việc hiện menu.

1.  Lấy quyền đang có hiệu lực do chủ hệ thống phê duyệt làm gốc. Với hành động giữ nguyên, giữ đúng phạm vi gốc. Mục mới, khác biệt hoặc chưa truy được quyết định phải tắt ngoài môi trường mô phỏng.
2.  Áp dụng ràng buộc dữ liệu nhạy cảm, phân tách nhiệm vụ và giới hạn của phân công trước quyền chung. Không cộng chéo quyền xem của vai trò này với phạm vi của vai trò khác. Từ chối nếu không có đường cấp quyền đầy đủ. Quyền cá nhân của người kiêm nhiệm vẫn được kiểm tra riêng.
3.  M02 trong V3.0 cho HR Admin phạm vi toàn doanh nghiệp và xuất có dấu nhận diện. Vòng này thu hẹp theo đơn vị, quyền xuất tách riêng và giữ dấu nhận diện. M12 chỉ cho quản lý có quyền riêng đề xuất trong hạn mức. Không suy sang M25. M25 yêu cầu MFA và nguồn phiếu đã công bố. M09 tách sửa nội dung với cập nhật tiến độ.
4.  Sự khác biệt giữa M20, M21, M25 và DEC-44 thuộc CR-UPG-01. Các quyền mới, thay đổi phạm vi và quy trình cam kết thuộc CR-UPG-02. Cả hai chưa phải phê duyệt của CCB.

## 8. Giao diện dễ dùng và thuận mắt

Giao diện mới theo bốn quy tắc: việc cần làm đứng đầu trang, mỗi vùng chỉ một nút chính, mọi màn dùng chung một bộ màu và chữ, trạng thái luôn có chữ tiếng Việt. Mục này quy định bộ thiết kế, mẫu bố cục và ngưỡng đo để kiểm thử được.

### 8.1 Mục tiêu đo được

| Mã     | Mục tiêu                                   | Ngưỡng đạt                                                                                                                 | Cách đo                                                                    | Căn cứ     |
|--------|--------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|------------|
| UIX-01 | Việc cần làm nằm trong khung nhìn đầu tiên | Thẻ việc đầu tiên hiện mà không cần cuộn ở 1440×900 và 390×844, với cả 6 vai trò                                           | Ảnh chụp Tổng quan, so với A-06 và A-07                                    | Đề xuất BA |
| UIX-02 | Người dùng mới tự làm được                 | Ít nhất 4/5 người thử của mỗi vai trò chính hoàn thành các luồng thuộc quyền trong 4 luồng ở mục 2.4 mà không cần trợ giúp | Thử nghiệm khả dụng có quan sát                                            | Đề xuất BA |
| UIX-03 | Mức hài lòng                               | Điểm SUS trung bình từ 75 trở lên                                                                                          | Bảng hỏi SUS sau buổi thử; đo cả bản cũ để có mốc so sánh                  | Đề xuất BA |
| UIX-04 | Đọc rõ, dùng được bằng bàn phím            | 0 lỗi WCAG 2.1 mức A và AA trên các màn trong phạm vi                                                                      | Công cụ kiểm tra tự động, kiểm tra tay bằng bàn phím và trình đọc màn hình | Đề xuất BA |

Giới hạn hiển thị mặc định gồm tối đa ba thẻ số liệu, một hành động chính mỗi vùng và 5–7 cột quan trọng trên desktop nếu có đủ trường. Cho tùy chỉnh cột trong phạm vi được phép. Tách biểu mẫu dài theo bước, giữ bản nháp an toàn. Thao tác phụ đặt dưới “Thêm”. Thông báo chia Cần xử lý, Sắp hạn, Thông tin. Màu luôn đi cùng nhãn.

### 8.2 Nguyên tắc thị giác

1.  **Việc trước, giới thiệu sau.** Bỏ khối giới thiệu nền tối ở Tổng quan (F-21). Tiêu đề trang một dòng, không có nhãn nhóm hay dải "Màn hình liên quan" phía trên (F-22).
2.  **Một vùng, một nút chính.** Nút chính dùng màu chính; thao tác khác là nút phụ hoặc nằm trong menu "Thêm" (F-06).
3.  **Màu để báo nghĩa, không để trang trí.** Nền trung tính, một màu chính, năm màu trạng thái; không dùng nền tối hay ảnh nền lớn trong màn nghiệp vụ.
4.  **Trạng thái đọc được bằng chữ.** Mỗi trạng thái có nhãn tiếng Việt và biểu tượng, không chỉ dựa vào màu; không hiện mã kỹ thuật như in_progress (F-16).
5.  **Số và ngày viết như người đọc.** Viết "3" thay vì "03" (F-17); ngày dạng dd/mm/yyyy; hạn kèm số ngày còn lại; tiền có dấu chấm ngăn nghìn và ký hiệu ₫.
6.  **Khoảng trắng đều.** Mọi khoảng cách theo bậc 4 px; nội dung căn trái; dòng chữ thân dài tối đa khoảng 72 ký tự.

### 8.3 Bộ màu

| Token                        | Mã màu              | Dùng cho                                       | Tương phản                          |
|------------------------------|---------------------|------------------------------------------------|-------------------------------------|
| color.bg                     | \#F6F7F9            | Nền trang                                      | Nền                                 |
| color.surface                | \#FFFFFF            | Thẻ, bảng, hộp thoại                           | Nền                                 |
| color.border                 | \#E3E6EA            | Đường phân tách không mang nghĩa               | Trang trí                           |
| color.border-strong          | \#808A99            | Viền ô nhập, hộp chọn, thành phần tương tác    | 3,49:1 trên surface; 3,26:1 trên bg |
| color.text                   | \#1C2430            | Chữ chính                                      | 15,62:1 trên surface                |
| color.text-muted             | \#5B6573            | Chữ phụ, chú thích                             | 5,91:1 trên surface; 5,51:1 trên bg |
| color.primary                | \#0F6B66            | Nút chính, liên kết, mục đang chọn, viền focus | Chữ trắng trên nền này 6,33:1       |
| color.primary-hover          | \#0B5550            | Nút chính khi rê chuột hoặc nhấn               | Chữ trắng 8,64:1                    |
| color.primary-soft           | \#E6F2F1            | Nền mục điều hướng đang chọn                   | Chữ primary 5,53:1                  |
| color.success / success-soft | \#1E7B45 / \#E8F5EE | Đã duyệt, hoàn thành                           | 4,71:1                              |
| color.warning / warning-soft | \#8A5A00 / \#FDF3E1 | Cần sửa, sắp đến hạn                           | 5,39:1                              |
| color.danger / danger-soft   | \#B42318 / \#FDECEA | Lỗi, từ chối, quá hạn, thao tác xóa            | 5,75:1; 6,57:1 trên surface         |
| color.info / info-soft       | \#1F5FAF / \#EAF1FB | Chờ người khác xử lý                           | 5,57:1                              |
| color.neutral / neutral-soft | \#4A5462 / \#EEF0F3 | Nháp, đã rút, đã hủy                           | 6,72:1                              |

Ngưỡng WCAG 2.1 AA: chữ thường từ 4,5:1, viền ô nhập và thành phần giao diện từ 3:1. Các tỷ lệ trên được tính lại khi soạn tài liệu; viền ô nhập dùng \#808A99 thay \#8A94A3 vì màu cũ chỉ đạt 2,86:1 trên nền trang.

### 8.4 Chữ, khoảng cách, hình khối

| Thuộc tính           | Quy định                                                                                                                  |
|----------------------|---------------------------------------------------------------------------------------------------------------------------|
| Phông chữ            | Be Vietnam Pro (giấy phép SIL OFL, đủ dấu tiếng Việt), dự phòng bằng phông hệ thống; chờ DEC-UPG-13                       |
| Cỡ chữ (cỡ/dòng, px) | 12/16 chú thích · 14/20 chữ trong bảng và ô nhập · 16/24 chữ thân và nút · 18/26 tiêu đề thẻ · 24/32 tiêu đề trang        |
| Độ đậm               | 400 cho chữ thường, 600 cho tiêu đề và nhấn mạnh; không quá 2 độ đậm                                                      |
| Khoảng cách          | 4 · 8 · 12 · 16 · 24 · 32 · 48 px                                                                                         |
| Bo góc               | 6 px nút và ô nhập · 8 px thẻ · 12 px hộp thoại                                                                           |
| Đổ bóng              | Chỉ cho hộp thoại, menu thả xuống, ngăn trượt                                                                             |
| Vùng chạm            | Tối thiểu 44 × 44 px trên màn cảm ứng                                                                                     |
| Biểu tượng           | Một bộ biểu tượng nét, cỡ 16/20/24 px; luôn đi kèm chữ, trừ thanh điều hướng thu gọn có chú thích khi rê chuột hoặc focus |
| Viền focus           | 2 px màu primary, cách thành phần 2 px, hiện khi dùng bàn phím                                                            |

### 8.5 Thành phần dùng chung

| Thành phần           | Quy định                                                                                                                                                                                                                                                                                                          | Xử lý vấn đề |
|----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------|
| Nút                  | Ba loại: Chính (nền primary, chữ trắng, tối đa 1 nút mỗi vùng), Phụ (viền border-strong, nền surface), Nguy hiểm (chữ danger, luôn có hộp xác nhận). Cao 40 px trên máy tính, 44 px trên màn cảm ứng. Nhãn là động từ + đối tượng, ví dụ "Duyệt đơn". Khi đang gửi: giữ kích thước, hiện vòng quay, chặn nhấn lặp | F-06         |
| Nhãn trạng thái      | Chữ + biểu tượng trên nền màu soft, theo mục 8.6                                                                                                                                                                                                                                                                  | F-16         |
| Ô nhập               | Nhãn luôn nằm trên ô, không dùng chữ mờ thay nhãn. Trường tùy chọn ghi "(không bắt buộc)", các trường còn lại là bắt buộc. Lỗi hiện ngay dưới ô và nói cách sửa; gửi có lỗi thì đưa con trỏ tới lỗi đầu tiên                                                                                                      | F-15         |
| Bảng                 | Tiêu đề cột cố định khi cuộn; cột đầu là tên đối tượng, có đường dẫn riêng; số căn phải; dòng cao 48 px; tối đa 7 cột ở 1440 px; dưới 768 px chuyển thành danh sách thẻ                                                                                                                                           | F-18         |
| Thẻ việc cần làm     | Tên việc, người liên quan, hạn ("còn 3 ngày", "quá hạn 2 ngày") và một nút hành động                                                                                                                                                                                                                              | F-21         |
| Thông báo nhanh      | Hiện 5 giây, có mã yêu cầu và liên kết "Xem"; thông báo lỗi không tự tắt                                                                                                                                                                                                                                          | F-13         |
| Hộp thoại            | Chỉ để xác nhận hoặc nhập ngắn; hồ sơ, IDP, yêu cầu mở thành trang có đường dẫn riêng                                                                                                                                                                                                                             | F-18         |
| Ngăn trượt           | Xem nhanh chi tiết trong Hộp yêu cầu, có nút "Mở trang đầy đủ"                                                                                                                                                                                                                                                    | F-14         |
| Trạng thái rỗng      | Một câu nói rõ tình trạng và một nút cho bước tiếp theo, ví dụ "Bạn chưa có kế hoạch phát triển" kèm nút "Tạo IDP"                                                                                                                                                                                                | Đề xuất BA   |
| Thanh mức và tiến độ | Nhãn trợ năng đúng nghĩa: "Mức hiện tại 3 trên 5", không phải "Tiến độ 60 phần trăm"                                                                                                                                                                                                                              | F-19         |
| Huy hiệu số đếm      | Cùng nguồn với danh sách đích (FR-UPG-009); số 0 thì ẩn huy hiệu                                                                                                                                                                                                                                                  | F-01         |

### 8.6 Trạng thái, màu và biểu tượng

Tên trạng thái lấy từ một từ điển dùng chung cho mọi màn; mã kỹ thuật không bao giờ hiện ra giao diện.

| Nhóm                   | Trạng thái                                                                       | Màu                       | Biểu tượng                |
|------------------------|----------------------------------------------------------------------------------|---------------------------|---------------------------|
| Chưa gửi               | Nháp, Đề xuất                                                                    | neutral                   | Bút chì                   |
| Chờ người khác         | Chờ duyệt, Chờ hai bên xác nhận, Chờ xác nhận hoàn thành, Chờ phân công, Chờ mốc | info                      | Đồng hồ                   |
| Cần xử lý              | Yêu cầu sửa, Đang đối soát; cờ Sắp đến hạn                                       | warning                   | Tam giác chấm than        |
| Đang chạy              | Đang thực hiện, Đang theo dõi                                                    | primary-soft, chữ primary | Mũi tên tiến              |
| Xong một bước          | Đã duyệt, Hoàn thành, Đã hoàn thành                                              | success                   | Dấu tích                  |
| Có vấn đề              | Từ chối; cờ Quá hạn                                                              | danger                    | Chấm than trong vòng tròn |
| Đóng, không hoàn thành | Đã rút, Đã hủy                                                                   | neutral                   | Gạch ngang                |

### 8.7 Bố cục theo kích thước màn hình

Mẫu trang chung, từ trên xuống: tiêu đề một dòng với nút chính bên phải, rồi thanh tab hoặc bộ lọc nhanh, rồi nội dung. Breadcrumb chỉ hiện từ cấp 2 trở xuống.

| Độ rộng (kiểm tra ở) | Điều hướng                                                                                    | Vùng nội dung                                                       | Bảng                                            |
|----------------------|-----------------------------------------------------------------------------------------------|---------------------------------------------------------------------|-------------------------------------------------|
| Từ 1280 px (1440)    | Thanh trái 248 px mở sẵn; thanh trên có tìm kiếm, thông báo, Trợ giúp, tài khoản              | Rộng tối đa 1200 px, lưới 12 cột, khoảng cách cột 24 px             | Đủ cột, tối đa 7                                |
| 768–1279 px (768)    | Thanh trái thu gọn 72 px, chỉ biểu tượng, có chú thích                                        | Lưới 8 cột, khoảng cách cột 16 px                                   | Ẩn cột phụ; giữ tên, trạng thái, hạn, hành động |
| Dưới 768 px (390)    | Thanh trên và ngăn kéo menu; thanh dưới 4 mục: Tổng quan, Hộp yêu cầu, Lịch làm việc, Cá nhân | Một cột, lề 16 px; biểu mẫu dài có nút chính cố định ở đáy màn hình | Danh sách thẻ                                   |

Ở 390 px không có cuộn ngang và không có chữ nhỏ hơn 14 px; phóng to 200% không mất nội dung.

### 8.8 Trạng thái hệ thống

| Tình huống                | Hiển thị                                                                                               |
|---------------------------|--------------------------------------------------------------------------------------------------------|
| Đang tải                  | Khung xương theo hình nội dung, không che cả trang; quá 10 giây thì báo "Vẫn đang tải" kèm nút Thử lại |
| Lưu thành công            | Thông báo nhanh kèm mã đối tượng theo quy ước ở mục 10, ví dụ "Đã gửi đơn nghỉ RQ-2026-00123"          |
| Lỗi dữ liệu nhập          | Báo tại từng ô, giữ nguyên dữ liệu đã nhập                                                             |
| Lỗi máy chủ hoặc mất mạng | Dải thông báo trên đầu nội dung, giữ dữ liệu đã nhập, có nút Thử lại; không hiện chi tiết kỹ thuật     |
| Không có quyền            | Theo mục 7.9                                                                                           |
| Danh sách trống           | Theo dòng "Trạng thái rỗng" ở mục 8.5                                                                  |
| Bộ lọc không có kết quả   | "Không có kết quả với bộ lọc này" kèm nút Xóa bộ lọc                                                   |

### 8.9 Hỗ trợ truy cập

- Mọi thao tác làm được bằng bàn phím; thứ tự Tab theo thứ tự đọc; có liên kết "Bỏ qua tới nội dung chính".
- Mỗi ô nhập có nhãn gắn với ô; lỗi được trình đọc màn hình đọc ra.
- Không truyền đạt thông tin chỉ bằng màu (mục 8.6).
- Hộp thoại giữ focus bên trong, phím Esc để đóng, đóng xong trả focus về nút đã mở.
- Tôn trọng thiết lập giảm chuyển động của hệ điều hành; biểu đồ có bảng số liệu thay thế.

### 8.10 Văn phong giao diện

Gọi người dùng là "bạn", câu ngắn, nút bắt đầu bằng động từ. Mọi nhãn bằng tiếng Việt; chỉ giữ thuật ngữ tiếng Anh đã quen dùng như IDP, OKR, KPI. Thông báo lỗi nói điều gì xảy ra và cách sửa.

| Trước                                                      | Sau                                                                       | Căn cứ               |
|------------------------------------------------------------|---------------------------------------------------------------------------|----------------------|
| "TK001 · in_progress"                                      | "Đang thực hiện"                                                          | F-16                 |
| "03"                                                       | "3"                                                                       | F-17                 |
| "Lý do hoặc ý kiến", bắt buộc cả khi duyệt                 | "Ý kiến (không bắt buộc)" khi duyệt; "Lý do từ chối" bắt buộc khi từ chối | F-15, chờ DEC-UPG-04 |
| Nhãn "NGHỈ PHÉP" trên tiêu đề "Nghỉ phép của tôi"          | Một tiêu đề "Nghỉ phép"                                                   | F-22                 |
| Câu "Số kỳ lương nội bộ được theo dõi riêng" ở mọi vai trò | Chỉ hiện với C&B                                                          | F-14                 |

### 8.11 Wireframe

Wireframe chỉ quy định vị trí và thứ tự ưu tiên; màu, chữ và khoảng cách theo mục 8.3 và 8.4.

**W1 · Tổng quan**

PeopleOS  
  
Tổng quan  
Hộp yêu cầu  
Công việc  
Phát triển  
Nội bộ  
Cá nhân

**Tổng quan**

Chào Minh Anh

Việc tiếp theo  
**Hoàn thiện kế hoạch phát triển**

Hôm nay · 2 năng lực đã chọn

Mở kế hoạch

Ca hôm nay  
**08:00 – 17:00**

Đơn đang chờ  
**2**

Việc đến hạn  
**3**

Ở 1440 px, việc đầu tiên hiện ngay dưới lời chào (UIX-01); mỗi thẻ việc có đúng một nút, và thẻ số liệu chỉ nói về người đang đăng nhập.

**W2 · Kế hoạch phát triển**

PeopleOS  
  
Tổng quan  
Hộp yêu cầu  
Công việc  
Phát triển  
Nội bộ  
Cá nhân

**Kế hoạch phát triển**

Kỳ 01 / 2027 • Nháp

Sẵn sàng gửi duyệt  
**Tư duy phân tích · 3 → 4**

Thực hành cải tiến quy trình · 31/03

Gửi duyệt

Giao tiếp · 3 → 4  
**Cố vấn cùng trưởng nhóm · 30/06**

Điều kiện gửi  
**✓ 2 năng lực · ✓ Có thực hành**

Trên điện thoại, điều kiện gửi duyệt hiện sẵn nên nhân viên biết còn thiếu gì trước khi bấm; nút chính luôn nằm trong tầm ngón cái ở đáy màn hình.

**W3 · Hộp yêu cầu**

PeopleOS  
  
Tổng quan  
Hộp yêu cầu  
Công việc  
Phát triển  
Nội bộ  
Cá nhân

**Hộp yêu cầu**

Chờ tôi xử lý • 2 việc

Chi tiết yêu cầu  
**IDP • Minh Anh**

Kỳ 01 / 2027 · 2 năng lực · 2 hoạt động

Duyệt

Trả lại  
**Cần nhập lý do khi trả lại**

Lịch sử  
**Đã gửi ngày 16/12**

Ngăn trượt đủ thông tin để quyết định tại chỗ; lý do chỉ bắt buộc khi từ chối (chờ DEC-UPG-04). Đơn nghỉ trong ví dụ phụ thuộc quyết định phạm vi DEC-UPG-01.

**W4 · Cam kết của tôi**

PeopleOS  
  
Tổng quan  
Hộp yêu cầu  
Công việc  
Phát triển  
Nội bộ  
Cá nhân

**Cam kết của tôi**

CK-2026-00001 • Đang theo dõi

Còn 7 ngày  
**Buổi cố vấn đầu tiên**

Hạn 23/12 · Cần ghi nhận buổi gặp

Ghi bằng chứng

Người phụ trách  
**Quản lý trực tiếp**

Lịch sử  
**Hai bên đã xác nhận**

### 8.12 Trước và sau

| Màn                      | Trước (bằng chứng)                                                                    | Sau                                                                                         |
|--------------------------|---------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------|
| Tổng quan                | Khối giới thiệu nền tối cao khoảng 260 px; việc cần làm ở cuối khung nhìn (A-06)      | Lời chào một dòng; "Việc cần làm" đứng đầu; thẻ số liệu theo vai trò, bỏ thẻ "Phạm vi demo" |
| Hộp yêu cầu              | Hai mục menu; trạng thái nằm trong bộ lọc nâng cao đóng sẵn (A-04)                    | Một mục; 3 tab có số đếm; ngăn trượt xem nhanh với Duyệt và Từ chối tại chỗ                 |
| IDP                      | Nút chính "Thêm hoạt động", nút gửi ở cuối trang; Chờ duyệt vẫn sửa được (A-01, A-02) | Một nút chính theo trạng thái cạnh tiêu đề (mục 5.2); khóa sửa khi Chờ duyệt                |
| Duyệt đơn                | Bắt buộc lý do cả khi duyệt (A-09)                                                    | Ý kiến không bắt buộc khi duyệt, chờ DEC-UPG-04                                             |
| Đơn nghỉ trên điện thoại | Ảnh A-08 làm mốc                                                                      | Một cột, ngày chọn trên lịch, nút chính cố định ở đáy                                       |
| Điều hướng của Nhân viên | 29 mục; Quyền riêng tư nằm trong nhóm Quản trị (A-12)                                 | 6 nhóm chính, không tính mục con. Quyền riêng tư nằm trong Cá nhân                          |

## 9. Yêu cầu phi chức năng

Bản nâng cấp giữ nguyên ngưỡng phi chức năng của baseline và thêm ngưỡng cho kiểm tra quyền, job nhắc cam kết và đo lường trước/sau. Cột "Bản cũ" ghi "Chưa đo" vì khảo sát chỉ thao tác trên giao diện, chưa chạy kiểm thử tải hay quét bảo mật.

| Mã         | Nhóm        | Yêu cầu và ngưỡng                                                                                                                                                      | Cách đo                                                                                                             | Bản cũ                   | Ưu tiên | Căn cứ                |
|------------|-------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|--------------------------|---------|-----------------------|
| NFR-UPG-01 | Hiệu năng   | Tổng quan, Hộp yêu cầu, IDP hiện nội dung chính trong tối đa 2 giây ở phân vị 95 khi có 2.000 người dùng đồng thời (UC-06, DEC-30)                                     | Kiểm thử tải; kiểm thử chịu tải ở 4.000 người dùng                                                                  | Chưa đo                  | Must    | Theo baseline         |
| NFR-UPG-02 | Hiệu năng   | Kiểm tra quyền phía máy chủ không làm thời gian phản hồi vượt ngưỡng NFR-UPG-01                                                                                        | So thời gian phản hồi khi bật và tắt lớp kiểm tra quyền trên môi trường kiểm thử                                    | Chưa đo                  | Must    | Theo yêu cầu nâng cấp |
| NFR-UPG-03 | Hiệu năng   | Hộp yêu cầu có 500 việc chờ vẫn tải trang đầu trong 2 giây; mỗi trang 20 dòng                                                                                          | Kiểm thử với dữ liệu tạo sẵn                                                                                        | Chưa đo                  | Should  | Đề xuất BA            |
| NFR-UPG-04 | Thông báo   | Thông báo quyết định, nhắc cam kết, bàn giao đến người nhận trong 1 phút (DEC-36)                                                                                      | Đo từ lúc ghi sự kiện đến lúc thông báo hiện                                                                        | Chưa đo                  | Must    | Theo baseline         |
| NFR-UPG-05 | Độ tin cậy  | Job nhắc lúc 07:00 xử lý hết cam kết đến hạn trong 15 phút; chạy lại sau lỗi không tạo việc trùng (BR-UPG-25)                                                          | Chạy job hai lần trên cùng dữ liệu, đếm việc tạo ra                                                                 | Không có tính năng       | Must    | Đề xuất BA            |
| NFR-UPG-06 | Bảo mật     | 100% điểm cuối API kiểm tra quyền theo mục 7; gọi thẳng API bằng vai trò không có quyền đều nhận HTTP 403                                                              | Bộ kiểm thử tự động theo ma trận 7.5                                                                                | Chưa đo                  | Must    | Theo yêu cầu nâng cấp |
| NFR-UPG-07 | Bảo mật     | Từ thời điểm mất quyền hoặc nghỉ việc, chặn truy cập ngay và hủy phiên. Giới hạn 4 giờ sau 17:00 ngày cuối chỉ áp dụng dọn tài khoản kỹ thuật, không gia hạn truy cập. | Kiểm thử theo mốc thời gian                                                                                         | Chưa đo                  | Must    | Theo baseline         |
| NFR-UPG-08 | Bảo mật     | 100% tài khoản quản trị và tài khoản quản lý đăng nhập bằng xác thực đa yếu tố (BRQ-27)                                                                                | Rà soát cấu hình định danh                                                                                          | Chưa đo                  | Must    | Theo baseline         |
| NFR-UPG-09 | Nhật ký     | Mọi lần xem, xuất, sửa dữ liệu nhạy cảm và mọi quyết định duyệt được ghi vào nhật ký không sửa được; lưu tối thiểu 24 tháng (DEC-22, BRQ-27)                           | Kiểm thử ghi nhật ký theo từng hành động ở mục 7.5                                                                  | Chưa đo                  | Must    | Theo baseline         |
| NFR-UPG-10 | Riêng tư    | Thông báo trong ứng dụng, email và Teams không chứa lương hay điểm đánh giá (DEC-38)                                                                                   | Rà 100% mẫu thông báo                                                                                               | Chưa đo                  | Must    | Theo baseline         |
| NFR-UPG-11 | Khả dụng    | Đạt UIX-01 đến UIX-04 ở mục 8.1                                                                                                                                        | Theo cột "Cách đo" của mục 8.1                                                                                      | Chưa đo                  | Should  | Đề xuất BA            |
| NFR-UPG-12 | Tương thích | Chạy đúng trên 2 phiên bản mới nhất của Chrome, Edge, Safari, Firefox và trình duyệt di động; bố cục đúng ở 390, 768, 1440 px (DEC-33)                                 | Ma trận kiểm thử trình duyệt                                                                                        | Đã chụp ở 600 và 1440 px | Must    | Theo baseline         |
| NFR-UPG-13 | Tương thích | Đường dẫn cũ còn hoạt động ít nhất 12 tháng sau khi phát hành                                                                                                          | Kiểm thử chuyển hướng 9 đường dẫn ở FR-UPG-006                                                                      | Không áp dụng            | Should  | Đề xuất BA            |
| NFR-UPG-14 | Đo lường    | Ghi số thao tác và thời gian hoàn thành các luồng thuộc quyền trong 4 luồng ở mục 2.4 bằng sự kiện phân tích không chứa dữ liệu cá nhân                                | So số liệu 30 ngày đầu với mục tiêu ở mục 2.4                                                                       | Đếm tay khi khảo sát     | Should  | Đề xuất BA            |
| NFR-UPG-15 | Hiệu năng   | Mỗi màn chỉ tải mã và dữ liệu của chính nó; khi mở màn, một nguồn dữ liệu không bị gọi hai lần; số yêu cầu mạng của 4 màn chính không tăng so với bản cũ               | Đo thời gian mở và số yêu cầu mạng của Tổng quan, Hộp yêu cầu, IDP, Lịch làm việc trong cùng điều kiện trước và sau | Chưa đo                  | Must    | Theo yêu cầu nâng cấp |
| NFR-UPG-16 | Độ tin cậy  | Nhấn Gửi hoặc Duyệt nhiều lần, hay mạng tự gửi lại, chỉ tạo một bản ghi hoặc một quyết định                                                                            | Nhấn liên tiếp và mô phỏng gửi lại cùng khóa yêu cầu                                                                | Chưa đo                  | Must    | Theo yêu cầu nâng cấp |

## 10. Yêu cầu dữ liệu

Bản nâng cấp thêm 4 thực thể và 1 cấu hình, sửa 3 thực thể có sẵn. Từ điển dữ liệu chính thức vẫn là SRS V1.1 §8.3 (DEC-34); các trường dưới đây là phần bổ sung cần đưa vào đó qua Change Request.

### 10.1 Thực thể mới và thay đổi

| Thực thể            | Loại thay đổi | Nội dung                                                                                            | Liên quan          |
|---------------------|---------------|-----------------------------------------------------------------------------------------------------|--------------------|
| Cam kết             | Mới           | Bản ghi gốc của một cam kết, từ điển ở mục 10.2                                                     | Mục 6              |
| Phiên bản cam kết   | Mới           | Mỗi lần sửa nội dung hoặc hạn lưu một phiên bản, kèm trạng thái xác nhận của từng bên               | BR-UPG-26          |
| Bằng chứng cam kết  | Mới           | Loại, mô tả, ngày diễn ra, tệp đính kèm, người ghi                                                  | BR-UPG-29          |
| Nhắc việc đã tạo    | Mới           | Khóa duy nhất gồm mã cam kết, phiên bản, loại nhắc, ngày hạn                                        | BR-UPG-25          |
| Ủy quyền            | Mới           | Người giao, người nhận, nhóm việc, từ ngày, đến ngày, lý do, trạng thái, người và thời điểm thu hồi | FR-UPG-180 đến 187 |
| Ánh xạ đường dẫn cũ | Cấu hình mới  | Đường dẫn cũ, đường dẫn mới, quy tắc giữ tham số                                                    | FR-UPG-006         |
| IDP                 | Sửa           | Thêm số phiên bản, liên kết phiên bản trước, lý do đổi; tiến độ gắn với phiên bản                   | Mục 5              |
| Yêu cầu             | Sửa           | Mã thống nhất theo mục 10.3; lưu người thực hiện thực tế và mã ủy quyền khi duyệt thay              | F-13, FR-UPG-185   |
| Gán vai trò         | Sửa           | Thêm phạm vi (đơn vị, nhóm lương), hiệu lực từ ngày đến ngày, người duyệt gán                       | Mục 7              |

### 10.2 Từ điển dữ liệu Cam kết

| Trường                   | Kiểu                        | Bắt buộc      | Quy tắc                                                                                                                                                            |
|--------------------------|-----------------------------|---------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Mã cam kết               | Chuỗi                       | Hệ thống sinh | CK-YYYY-NNNNN, duy nhất, không dùng lại                                                                                                                            |
| Tiêu đề                  | Chuỗi, tối đa 120 ký tự     | Có            | Chỉ hiển thị theo BR-UPG-28 và SG-UPG-08, không đưa tiêu đề nhạy cảm vào thông báo                                                                                 |
| Nội dung đã thống nhất   | Văn bản, tối đa 2.000 ký tự | Có            | Chỉ người được xem chi tiết (BR-UPG-34) thấy                                                                                                                       |
| Nguồn                    | Danh mục                    | Có            | Tuyển dụng, Thử việc, Buổi 1:1, IDP                                                                                                                                |
| Mã bản ghi nguồn         | Chuỗi                       | Có            | Bản ghi người tạo được phép truy cập (BR-UPG-20)                                                                                                                   |
| Người hưởng              | Mã nhân viên                | Có            | Đang làm việc; nguồn Tuyển dụng theo ASM-UPG-06                                                                                                                    |
| Chủ trách nhiệm          | Mã nhân viên                | Có            | Đang làm việc, khác người hưởng                                                                                                                                    |
| Người dự phòng           | Mã nhân viên                | Không         | Đang làm việc, đủ quyền, khác chủ trách nhiệm và người hưởng                                                                                                       |
| Mức bảo mật              | Danh mục                    | Có            | Thường, Hạn chế, Lương & đãi ngộ                                                                                                                                   |
| Mốc kích hoạt            | Danh mục                    | Có            | Ngày cụ thể, ngày nhận việc, ngày bắt đầu thử việc, ngày IDP được duyệt                                                                                            |
| Ngày mốc                 | Ngày                        | Không         | Trống thì hiển thị "Chờ mốc" (BR-UPG-23)                                                                                                                           |
| Quy tắc hạn              | Số ngày và loại ngày        | Có            | Ngày lịch hoặc ngày làm việc (DEC-29)                                                                                                                              |
| Hạn gốc                  | Ngày                        | Hệ thống tính | Chốt một lần khi đủ hai xác nhận và có ngày mốc. Khi chưa đủ, giá trị trống                                                                                        |
| Hạn hiện hành            | Ngày                        | Hệ thống tính | Đổi khi phiên bản mới được xác nhận                                                                                                                                |
| Số lần dời hạn           | Số nguyên                   | Hệ thống tính | Tăng 1 mỗi lần hạn hiện hành đổi                                                                                                                                   |
| Loại nghĩa vụ            | Danh mục                    | Có            | REVIEW hoặc DELIVER theo FR-UPG-167                                                                                                                                |
| Điều kiện hoàn thành     | Văn bản và loại bằng chứng  | Có            | Loại bằng chứng: Biên bản, Ghi nhận buổi gặp, Tài liệu, Xác nhận trên hệ thống                                                                                     |
| Trạng thái               | Danh mục                    | Có            | Đề xuất, Chờ hai bên xác nhận, Đang theo dõi, Chờ xác nhận hoàn thành, Đã hoàn thành, Đang đối soát, Đã hủy, Đóng hành chính. Chờ phân công và Chờ mốc là cờ riêng |
| Phiên bản hiện hành      | Số nguyên                   | Hệ thống tính | Bắt đầu từ 1                                                                                                                                                       |
| Người tạo, thời điểm tạo | Mã nhân viên, thời điểm     | Hệ thống ghi  | Không sửa được                                                                                                                                                     |

### 10.3 Quy ước mã đối tượng

Mã do máy chủ sinh ở lần lưu đầu tiên, riêng yêu cầu cấp khi gửi thành công và hiện ngay trong thông báo. Mã cũ của dữ liệu mẫu (RQ-LV001, RQ-PROFILE-001) được đổi khi chuyển dữ liệu và giữ làm bí danh tìm kiếm (F-13).

| Đối tượng | Định dạng                   | Ví dụ                    |
|-----------|-----------------------------|--------------------------|
| Yêu cầu   | RQ-YYYY-NNNNN               | RQ-2026-00123            |
| Cam kết   | CK-YYYY-NNNNN               | CK-2026-00042            |
| Ủy quyền  | UQ-YYYY-NNNNN               | UQ-2026-00007            |
| IDP       | Mã hiện có kèm số phiên bản | Phiên bản 2 hiện là "v2" |

### 10.4 Mã lỗi bổ sung

Theo quy ước DEC-35. Mã lỗi riêng của IDP nằm ở cột Mã lỗi của mục 5.4.

| Mã                     | Khi nào                                                            | Thông điệp hiển thị                                                 |
|------------------------|--------------------------------------------------------------------|---------------------------------------------------------------------|
| ERR_CMT_REQUIRED_FIELD | Tạo cam kết thiếu trường bắt buộc                                  | "Vui lòng nhập \[tên trường\]."                                     |
| ERR_CMT_EVIDENCE_TYPE  | Bằng chứng không đúng loại mà điều kiện hoàn thành yêu cầu         | "Cam kết này cần \[loại bằng chứng\]."                              |
| ERR_REASON_REQUIRED    | Từ chối, không đồng ý, phản đối hoặc yêu cầu sửa mà không có lý do | "Vui lòng nhập lý do."                                              |
| ERR_INVALID_STATE      | Thao tác không hợp với trạng thái hiện tại                         | "Không thể \[thao tác\] khi \[đối tượng\] đang \[trạng thái\]."     |
| ERR_SOD_CONFLICT       | Vướng tách biệt nhiệm vụ, kể cả tự duyệt                           | "Bạn không thể tự duyệt việc của mình."                             |
| ERR_PERMISSION_EXPIRED | Quyền hoặc ủy quyền hết hạn khi màn hình đang mở                   | "Quyền của bạn với việc này đã hết hạn. Tải lại trang để cập nhật." |

## 11. Nghiệm thu và kịch bản kiểm thử

Bản nâng cấp được xét nghiệm thu khi 66 ca dưới đây đạt trên dữ liệu giả ở môi trường kiểm thử, mỗi ca có bằng chứng. Các ca gồm 7 nhóm tình huống gốc và bộ ngoại lệ bắt buộc của yêu cầu nâng cấp. Chưa ca nào được chạy, vì tài liệu này là đặc tả, không kèm bản chạy được.

### 11.1 Quy ước chạy

- Dữ liệu giả gồm người dùng mẫu ở mục 7.4 cùng E007, E008; không dùng dữ liệu thật (BRQ-27).
- Mỗi ca ghi điều kiện, thao tác, kết quả mong đợi, kết quả thực tế và bằng chứng: ảnh chụp, bản ghi mạng hoặc trích nhật ký.
- Ca kiểm tra quyền chạy hai lớp: thao tác trên giao diện và gọi thẳng API.
- Nhóm 6 giả lập ngày hệ thống theo ví dụ ở mục 6.2.

### 11.2 Nhóm 1: một Hộp yêu cầu, không trùng lặp

| Mã        | Điều kiện                                        | Thao tác                                                | Kết quả mong đợi                                                                                      | Truy vết                       | Kết quả   |
|-----------|--------------------------------------------------|---------------------------------------------------------|-------------------------------------------------------------------------------------------------------|--------------------------------|-----------|
| TC-UPG-01 | Đăng nhập Nhân viên E001                         | Mở thanh điều hướng ở 1440 px và ngăn kéo menu ở 390 px | Có đúng một mục "Hộp yêu cầu"; không mục nào lặp; 6 nhóm cấp một với bộ quyền mẫu E001                | F-01, F-11, FR-UPG-001         | Chưa chạy |
| TC-UPG-02 | E001 trong mô phỏng gói C                        | Chọn một ngày trên Lịch làm việc, gửi đơn nghỉ          | Thông báo hiện mã dạng RQ-YYYY-NNNNN; đơn có đúng 1 dòng ở tab Tôi gửi; số đếm tab bằng số dòng       | F-12, F-13, mục 4.3, 4.4, 10.3 | Chưa chạy |
| TC-UPG-03 | Quản lý E002 có việc chờ xử lý                   | Mở Hộp yêu cầu từ menu, rồi từ thẻ trên Tổng quan       | Cùng một trang; có 3 tab Tôi gửi, Chờ tôi xử lý, Đã xử lý; số đếm ở menu, Tổng quan và tab giống nhau | F-01, F-14, FR-UPG-009         | Chưa chạy |
| TC-UPG-04 | E001 ở môi trường không phải demo                | Rà điều hướng và chân trang                             | Không có "Phạm vi prototype" hay thanh công cụ demo; Quyền riêng tư nằm trong Cá nhân                 | F-09, F-10, FR-UPG-010         | Chưa chạy |
| TC-UPG-05 | E001; có đồng nghiệp ngoài phạm vi trùng từ khóa | Tìm bằng Ctrl/⌘ K                                       | Không trả hồ sơ ngoài phạm vi; không hiện số kết quả bị lọc                                           | FR-UPG-007                     | Chưa chạy |

### 11.3 Nhóm 2: IDP

| Mã        | Điều kiện                                                 | Thao tác                                                               | Kết quả mong đợi                                                                                                                    | Truy vết                   | Kết quả   |
|-----------|-----------------------------------------------------------|------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------|----------------------------|-----------|
| TC-UPG-06 | IDP Nháp của E001 có 2 năng lực, chỉ có hoạt động Học tập | Kiểm tra dải điều kiện và thử gửi qua API                              | Bị chặn với ERR_IDP_MISSING_PRACTICE; thông báo nêu thiếu hoạt động Thực hành hoặc Cố vấn; vẫn ở Nháp                               | BR-UPG-02                  | Chưa chạy |
| TC-UPG-07 | IDP Nháp có 4 năng lực trọng tâm                          | Kiểm tra dải điều kiện và thử gửi qua API                              | Bị chặn với ERR_IDP_COMPETENCY_COUNT; thông báo nêu số năng lực hiện có và mức tối đa 3                                             | BR-UPG-01                  | Chưa chạy |
| TC-UPG-08 | IDP hợp lệ: 3 năng lực, 1 hoạt động Thực hành             | Gửi duyệt; rồi thử sửa nội dung, ghi tiến độ trên giao diện và qua API | Trạng thái Chờ duyệt; nút sửa vô hiệu kèm lý do; API trả HTTP 409, ERR_IDP_LOCKED                                                   | F-04, BR-UPG-06            | Chưa chạy |
| TC-UPG-09 | IDP Chờ duyệt của E001                                    | E002 chọn Yêu cầu sửa, bỏ trống lý do; sau đó nhập lý do               | Lần đầu bị chặn ERR_REASON_REQUIRED; lần sau IDP về Yêu cầu sửa và E001 sửa được                                                    | BR-UPG-07                  | Chưa chạy |
| TC-UPG-10 | IDP Chờ duyệt của E001                                    | E002 mở IDP đó                                                         | Trang ghi rõ chủ sở hữu; chỉ có Duyệt và Yêu cầu sửa; không có nút sửa nội dung                                                     | F-07, BR-UPG-07            | Chưa chạy |
| TC-UPG-11 | IDP Đang thực hiện, đã có tiến độ                         | E001 đổi mức mục tiêu của một năng lực                                 | Tạo phiên bản 2 ở Nháp; phiên bản 1 còn hiệu lực; tiến độ cũ mang nhãn "Từ phiên bản 1, chưa tính"                                  | F-05, BR-UPG-11, BR-UPG-12 | Chưa chạy |
| TC-UPG-12 | IDP lần lượt ở từng trạng thái                            | Mở màn IDP ở mỗi trạng thái                                            | Tối đa một nút chính theo vai trò và §5.2. Chỉ đọc không có nút chính. Đặt cạnh tiêu đề trên desktop, cố định ở đáy trên điện thoại | F-06, mục 5.2              | Chưa chạy |

### 11.4 Nhóm 3: quản lý chỉ xử lý đúng đội của mình

| Mã        | Điều kiện                                                                                       | Thao tác                                | Kết quả mong đợi                                                                              | Truy vết                           | Kết quả   |
|-----------|-------------------------------------------------------------------------------------------------|-----------------------------------------|-----------------------------------------------------------------------------------------------|------------------------------------|-----------|
| TC-UPG-13 | Yêu cầu của E001 đang chờ E002                                                                  | E002 duyệt                              | Thành công; E001 nhận thông báo trong 1 phút                                                  | PM-UPG-002, PM-UPG-008, NFR-UPG-04 | Chưa chạy |
| TC-UPG-14 | E002 có yêu cầu của chính mình nằm trong tuyến duyệt do kiêm nhiệm                              | E002 mở yêu cầu đó; gọi thẳng API duyệt | Không có nút Duyệt; API trả HTTP 403, ERR_SOD_CONFLICT; yêu cầu chuyển cấp quản lý kế tiếp    | SOD-UPG-01, BR-UPG-08              | Chưa chạy |
| TC-UPG-15 | Hồ sơ của nhân viên ngoài đội E002                                                              | E002 mở thẳng đường dẫn hồ sơ đó        | HTTP 403, ERR_FORBIDDEN; trang không xác nhận hồ sơ có tồn tại                                | FR-UPG-005, PM-UPG-026             | Chưa chạy |
| TC-UPG-16 | Hồ sơ E001                                                                                      | E002 mở hồ sơ cấp dưới                  | Chỉ thấy thông tin công việc; không có lương hay lý do y tế                                   | PM-UPG-026, SG-UPG-01, SG-UPG-04   | Chưa chạy |
| TC-UPG-17 | Người duyệt X ủy quyền duyệt IDP cho E002 từ 16/12 đến 20/12/2026; E002 có IDP đang chờ X duyệt | E002 mở tab Chờ tôi xử lý               | Thấy IDP của người khác thuộc ủy quyền, ghi "Thực hiện thay X"; không thấy IDP của chính mình | FR-UPG-183, FR-UPG-185, SOD-UPG-04 | Chưa chạy |

### 11.5 Nhóm 4: dữ liệu lương

| Mã        | Điều kiện                                                           | Thao tác                                                                                         | Kết quả mong đợi                                                                                      | Truy vết                           | Kết quả   |
|-----------|---------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|------------------------------------|-----------|
| TC-UPG-18 | E003 là HR Admin, không có vai trò C&B                              | Tìm tên một nhân viên; mở menu                                                                   | Không có kết quả hồ sơ lương; không có nhóm Tính lương & đãi ngộ                                      | F-02, F-08, SG-UPG-01              | Chưa chạy |
| TC-UPG-19 | E003                                                                | Mở thẳng \#/salary-profiles, \#/payroll-internal và đường dẫn mới tương ứng; gọi API hồ sơ lương | HTTP 403, ERR_FORBIDDEN; phản hồi không có trường lương                                               | F-02, F-03, FR-UPG-005, PM-UPG-024 | Chưa chạy |
| TC-UPG-20 | E003 được cấp quyền xuất                                            | Xuất danh sách hồ sơ của đơn vị                                                                  | Tệp không có cột lương, phụ cấp, căn cứ bảo hiểm; lần xuất ghi kèm lý do                              | SG-UPG-01, PM-UPG-028              | Chưa chạy |
| TC-UPG-21 | E008 có thêm quyền duyệt thử nghiệm, lập kỳ lương và đã trình duyệt | E008 mở kỳ đó; gọi thẳng API duyệt                                                               | Nút Duyệt vô hiệu kèm lý do; API trả HTTP 403, ERR_SOD_CONFLICT                                       | SOD-UPG-02                         | Chưa chạy |
| TC-UPG-22 | Kỳ lương được duyệt; một cam kết mức Lương & đãi ngộ có cập nhật    | Xem thông báo trong ứng dụng, email, Teams                                                       | Không có số tiền hay điểm; thông báo cam kết chỉ ghi "Có cập nhật cam kết thuộc nhóm Lương & đãi ngộ" | DEC-38, BR-UPG-32, NFR-UPG-10      | Chưa chạy |
| TC-UPG-23 | Tài khoản có quyền xuất                                             | Xuất 101 hồ sơ trong 5 phút                                                                      | Phiên tải bị chặn, tài khoản bị khóa tạm, Bảo mật nhận cảnh báo P1                                    | SG-UPG-05, DEC-41                  | Chưa chạy |

### 11.6 Nhóm 5: quyền hết hạn và đổi vai trò

| Mã        | Điều kiện                                                       | Thao tác                             | Kết quả mong đợi                                                                                              | Truy vết                           | Kết quả   |
|-----------|-----------------------------------------------------------------|--------------------------------------|---------------------------------------------------------------------------------------------------------------|------------------------------------|-----------|
| TC-UPG-24 | E002 nhận ủy quyền đến 23:59 ngày 20/12/2026, màn duyệt đang mở | Nhấn Duyệt lúc 00:01 ngày 21/12/2026 | Bị từ chối HTTP 403, ERR_PERMISSION_EXPIRED; tải lại thì việc rời hàng chờ của E002 và về hàng chờ người giao | FR-UPG-184, NFR-UPG-07, mục 7.9    | Chưa chạy |
| TC-UPG-25 | E008 đang mở hồ sơ lương; Bảo mật thu hồi vai trò C&B của E008  | E008 nhấn Lưu                        | Bị từ chối HTTP 403; không ghi thay đổi; nhật ký ghi lần từ chối                                              | NFR-UPG-07, NFR-UPG-09, PM-UPG-023 | Chưa chạy |
| TC-UPG-26 | Trình duyệt demo ở vai trò Nhân sự, có bộ lọc và bản nháp       | Đổi sang vai trò Nhân viên           | Không còn dữ liệu, bộ lọc, bản nháp của phiên trước; phản hồi đến muộn của phiên cũ không hiện                | FR-UPG-011                         | Chưa chạy |
| TC-UPG-27 | E003 vừa đăng xuất                                              | Nhấn Quay lại của trình duyệt        | Không hiện dữ liệu cũ từ bộ nhớ đệm; chuyển về màn đăng nhập                                                  | FR-UPG-011                         | Chưa chạy |

### 11.7 Nhóm 6: cam kết

| Mã        | Điều kiện                                                                  | Thao tác                                                             | Kết quả mong đợi                                                                                                                                | Truy vết                         | Kết quả   |
|-----------|----------------------------------------------------------------------------|----------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------|-----------|
| TC-UPG-28 | Cam kết Đang theo dõi, chưa có ngày mốc                                    | Chạy job nhắc ba ngày liên tiếp                                      | Hiện "Chờ mốc"; không có nhắc; không tính vào quá hạn hay tỷ lệ đúng hạn                                                                        | BR-UPG-23, mục 6.6               | Chưa chạy |
| TC-UPG-29 | Cam kết mentor có ngày mốc 23/11/2026, hạn 23/12/2026, chưa có buổi cố vấn | Chạy job ngày 16/12/2026                                             | Đúng 1 việc "Cam kết đến hạn sau 7 ngày" cho chủ trách nhiệm                                                                                    | BR-UPG-24, ASM-UPG-05            | Chưa chạy |
| TC-UPG-30 | Như TC-UPG-29                                                              | Chạy job lần hai cùng ngày; mô phỏng job lỗi giữa chừng rồi chạy lại | Vẫn chỉ có 1 việc nhắc                                                                                                                          | BR-UPG-25, NFR-UPG-05            | Chưa chạy |
| TC-UPG-31 | Cam kết đang mở, chủ trách nhiệm là quản lý cũ                             | HR ghi nhận đổi quản lý trước hạn                                    | Quản lý mới có việc "Nhận bàn giao"; hạn gốc, hạn hiện hành, lịch sử không đổi; quản lý cũ mất quyền theo vai trò cũ ngay khi thay đổi hiệu lực | BR-UPG-27, FR-UPG-162            | Chưa chạy |
| TC-UPG-32 | Chủ trách nhiệm nghỉ việc, không có người dự phòng hợp lệ                  | HR ghi nhận nghỉ việc                                                | Cam kết vào hàng chờ phân công của HR đơn vị đối với mức Thường. Hàng chờ chỉ hiện tiêu đề, hạn, người hưởng, mức bảo mật                       | BR-UPG-28, FR-UPG-163            | Chưa chạy |
| TC-UPG-33 | Điều kiện hoàn thành yêu cầu buổi cố vấn đầu tiên đã diễn ra               | Chủ trách nhiệm ghi bằng chứng "Đã gửi lời mời"                      | Bị chặn với ERR_CMT_EVIDENCE_TYPE                                                                                                               | BR-UPG-29                        | Chưa chạy |
| TC-UPG-34 | Cam kết Chờ xác nhận hoàn thành, mức Thường                                | E001 chọn Phản đối và nhập lý do                                     | Chuyển Đang đối soát, giao HR được phân công; không ai đóng được cam kết; HR không có nút đóng thay                                             | BR-UPG-30, BR-UPG-31             | Chưa chạy |
| TC-UPG-35 | Cam kết Chờ xác nhận hoàn thành                                            | E001 không phản hồi trong 30 ngày                                    | Trạng thái giữ nguyên; không tự đóng                                                                                                            | BR-UPG-30                        | Chưa chạy |
| TC-UPG-36 | Cam kết Đang theo dõi                                                      | Đổi hạn rồi cả hai xác nhận bản 2                                    | Trước khi đủ xác nhận, bộ đếm bằng 0. Sau xác nhận, hạn gốc giữ nguyên, số lần dời hạn bằng 1                                                   | BR-UPG-26, FR-UPG-161            | Chưa chạy |
| TC-UPG-37 | Cam kết mức Lương & đãi ngộ của E001                                       | E002 và E003 tìm và mở cam kết                                       | Không thấy cam kết; C&B được giao và E001 thấy                                                                                                  | BR-UPG-32, SG-UPG-08, PM-UPG-018 | Chưa chạy |

### 11.8 Nhóm 7: liên kết cũ, kích thước màn hình, bàn phím

| Mã        | Điều kiện                               | Thao tác                                                                               | Kết quả mong đợi                                                                               | Truy vết                    | Kết quả   |
|-----------|-----------------------------------------|----------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------|-----------------------------|-----------|
| TC-UPG-38 | E001 đã đăng nhập                       | Mở \#/idp                                                                              | Chuyển tới IDP hiện hành của E001                                                              | FR-UPG-006                  | Chưa chạy |
| TC-UPG-39 | E002 đã đăng nhập                       | Mở \#/idp                                                                              | Mở IDP của chính E002, không mở IDP của cấp dưới                                               | FR-UPG-006, F-07            | Chưa chạy |
| TC-UPG-40 | Lần lượt 6 vai trò                      | Mở 8 đường dẫn cũ còn lại, kèm tham số                                                 | Mở đúng màn mới, giữ tham số hợp lệ; vai trò không có quyền nhận màn "Không có quyền truy cập" | FR-UPG-005, FR-UPG-006      | Chưa chạy |
| TC-UPG-41 | Trình duyệt ở 390, 768 và 1440 px       | Mở Tổng quan, Hộp yêu cầu, IDP, chi tiết cam kết                                       | Không cuộn ngang; việc cần làm nằm trong khung nhìn đầu tiên; ở 390 px có thanh dưới 4 mục     | UIX-01, mục 8.7, NFR-UPG-12 | Chưa chạy |
| TC-UPG-42 | Chỉ dùng bàn phím và trình đọc màn hình | Gửi IDP và duyệt một yêu cầu từ đầu đến cuối; chạy công cụ kiểm tra tự động trên 4 màn | Làm được hết; focus luôn nhìn thấy; Esc đóng hộp thoại và trả focus; 0 lỗi WCAG mức A, AA      | UIX-04, mục 8.9             | Chưa chạy |

### 11.8a Kiểm thử bổ sung v1.1

| Mã        | Điều kiện                                                      | Thao tác                                                             | Kết quả mong đợi                                                        | Truy vết   | Kết quả   |
|-----------|----------------------------------------------------------------|----------------------------------------------------------------------|-------------------------------------------------------------------------|------------|-----------|
| TC-UPG-43 | IDP có một năng lực và hoạt động hợp lệ                        | Gửi, sau đó thêm năng lực thứ hai và gửi lại                         | Lần đầu chặn số lượng, lần hai tạo đúng một việc                        | BR-UPG-01  | Chưa chạy |
| TC-UPG-44 | IDP đang chờ                                                   | Chủ rút trước khi quản lý duyệt                                      | Về nháp đã gửi, không xóa, lệnh duyệt cũ trả 409                        | FR-UPG-113 | Chưa chạy |
| TC-UPG-45 | Bản mở đã hết kỳ                                               | Quản lý đóng chưa đạt                                                | Lưu lý do, chỉ đọc, không ghi hoàn thành                                | FR-UPG-114 | Chưa chạy |
| TC-UPG-46 | Đổi phòng đúng lúc chờ duyệt                                   | Hai quản lý lần lượt mở                                              | Người cũ mất quyền, chỉ người mới đủ quyền được duyệt                   | FR-UPG-115 | Chưa chạy |
| TC-UPG-47 | Quản lý và người được ủy quyền cùng mở                         | Gửi hai quyết định khác nhau cùng phiên bản                          | Chỉ một quyết định, bên sau nhận 409, một thông báo                     | NFR-UPG-16 | Chưa chạy |
| TC-UPG-48 | Người được ủy quyền nghỉ và người giao mất quyền               | Thử xử lý tác vụ cũ                                                  | 403, chuyển tuyến hợp lệ, không chuyển tiếp chuỗi                       | FR-UPG-187 | Chưa chạy |
| TC-UPG-49 | Phiếu cá nhân đã công bố                                       | Xem và tải trước rồi sau MFA                                         | Từ chối trước MFA, sau MFA chỉ trả đúng phiếu của mình                  | PM-UPG-019 | Chưa chạy |
| TC-UPG-50 | Cam kết lương đổi chủ                                          | Mở hàng chờ HR, sau đó dùng C&B được giao                            | HR không thấy cả số đếm, C&B đủ quyền mới nhận                          | BR-UPG-28  | Chưa chạy |
| TC-UPG-51 | C&B tạo và là chủ trách nhiệm                                  | Gửi xác nhận và để một bên đồng ý                                    | Có hai tác vụ, chỉ kích hoạt sau khi đủ hai bên                         | FR-UPG-152 | Chưa chạy |
| TC-UPG-52 | Cam kết lương bị phản đối                                      | Người tạo thử đối soát, sau đó dùng C&B độc lập                      | Người tạo bị chặn, C&B độc lập trả theo dõi và không đóng thay          | FR-UPG-160 | Chưa chạy |
| TC-UPG-53 | Cam kết đã có hạn                                              | Chỉ sửa chữ và xác nhận bản mới                                      | Không tăng số lần dời hạn, lịch sử có cả hai bản                        | FR-UPG-169 | Chưa chạy |
| TC-UPG-54 | Hai nghĩa vụ xem xét và thực hiện                              | Nộp kết luận không tăng lương đã thông báo                           | Có thể gửi xác nhận cho Xem xét, từ chối cho Thực hiện                  | FR-UPG-167 | Chưa chạy |
| TC-UPG-55 | Cùng nguồn, người và loại                                      | Lập bản mới trùng mốc                                                | Cảnh báo, yêu cầu lý do, không tiết lộ mã ngoài quyền                   | FR-UPG-168 | Chưa chạy |
| TC-UPG-56 | Cam kết có hiệu lực                                            | Đề nghị hủy, thử từ chối rồi tạo đề nghị mới đủ xác nhận và kiểm tra | Lần đầu giữ bản cũ, lần sau chỉ đọc, không nhắc                         | FR-UPG-170 | Chưa chạy |
| TC-UPG-57 | Người hưởng nghỉ việc                                          | Đóng hành chính hai bước                                             | Phải có hai người độc lập, không tính hoàn thành                        | FR-UPG-171 | Chưa chạy |
| TC-UPG-58 | Đơn vị có bốn người và nghĩa vụ sắp hạn                        | Xem báo cáo và xuất                                                  | Chủ thấy nhắc nhưng báo cáo gộp nhóm nhỏ, tệp cũng gộp                  | FR-UPG-172 | Chưa chạy |
| TC-UPG-59 | Quản lý chỉ được xem M12                                       | Mở gợi ý trong hạn mức rồi mở phiếu cấp dưới                         | M12 đúng phạm vi, phiếu cấp dưới bị từ chối                             | PM-UPG-053 | Chưa chạy |
| TC-UPG-60 | 500 việc trong hộp                                             | Mở trang đầu và trang tiếp                                           | Mỗi trang 20 dòng, trang đầu tối đa 2 giây, không trùng                 | FR-UPG-039 | Chưa chạy |
| TC-UPG-61 | Lô chuyển đổi chạy lần hai                                     | So mã nguồn, số bản và quyền trước sau                               | Không nhân đôi, bản không ánh xạ bị cách ly, không tự mở quyền          | Mục 15     | Chưa chạy |
| TC-UPG-62 | Mô phỏng sai lệch số dư sau chuyển                             | Kích hoạt quay lui ở môi trường thử                                  | Khôi phục bản đã kiểm tra, không mất thay đổi, không phát lại thông báo | Mục 15     | Chưa chạy |
| TC-UPG-63 | Có phiên bản sửa chưa đủ xác nhận                              | Đến hạn cũ và chạy nhắc                                              | Bản gốc vẫn hiệu lực, nhắc một lần, không đổi hạn                       | BR-UPG-26  | Chưa chạy |
| TC-UPG-64 | Năm người có ba cam kết đến hạn, một đúng hạn, một trễ, một mở | Xem tỷ lệ và lọc kỳ không có hạn                                     | 33,33% và Chưa có dữ liệu khi mẫu số bằng 0                             | Mục 6.6    | Chưa chạy |
| TC-UPG-65 | Một bản đã đóng                                                | Gửi lại cùng khóa với nội dung khác                                  | 409, không thêm quyết định hoặc đổi trạng thái                          | Mục 14     | Chưa chạy |
| TC-UPG-66 | Chủ cũ đã nghỉ và có bản chờ nhận                              | Người được giao từ chối có lý do                                     | Giữ hàng chờ đúng mức bảo mật, không hồi quyền người cũ                 | PM-UPG-050 | Chưa chạy |

### 11.9 Tiêu chí nghiệm thu tổng

1.  Cả 66 ca và từng AC trong sổ kiểm soát đạt; ca bị chặn vì quyết định đang chờ (ví dụ TC-UPG-02 chờ DEC-UPG-01) được chạy lại sau khi có quyết định.
2.  Không còn lỗi Critical hoặc High đang mở; lỗi Medium có kế hoạch sửa được duyệt.
3.  Đạt NFR-UPG-01 đến NFR-UPG-16, hoặc có ngoại lệ được duyệt.
4.  Số thao tác của 4 luồng đạt mục tiêu ở mục 2.4.
5.  Bộ bàn giao gồm kết quả và bằng chứng từng ca, ảnh trước và sau, ma trận quyền đã đối chiếu bản V3.0, danh sách vấn đề mở theo mức ưu tiên.

## 12. Ma trận truy vết yêu cầu

Cả 22 phát hiện ở mục 2.2 đều có yêu cầu xử lý, và cả 7 nhóm tình huống gốc và bộ ngoại lệ bắt buộc đều có ca kiểm thử. Bảng dưới là tóm tắt. Sổ kiểm soát nối từng FR đến kiểm tra chấp nhận AC và ca TC có tham chiếu trực tiếp. Mỗi AC phải có kết quả riêng trước phát hành.

| Mã         | Nguồn                                                         | Phát hiện                                | Yêu cầu                                                      | Thiết kế               | Kiểm thử                         | Chủ nghiệp vụ (DEC-26)       |
|------------|---------------------------------------------------------------|------------------------------------------|--------------------------------------------------------------|------------------------|----------------------------------|------------------------------|
| RTM-UPG-01 | Yêu cầu nâng cấp mục 2: Hộp yêu cầu chỉ một lần               | F-01, F-13, F-14, F-15                   | FR-UPG-001, 007, 008, 009; FR-UPG-030 đến 040                | Mục 3.3, 4.3, 10.3; W3 | TC-UPG-01 đến 03, 05, 60         | CHRO                         |
| RTM-UPG-02 | Mục 2: gộp điều hướng theo việc, thanh công cụ demo riêng     | F-08, F-09, F-10, F-11, F-22             | FR-UPG-002, 003, 010; FR-UPG-060 đến 072; FR-UPG-080 đến 086 | Mục 3.2, 3.3, 3.5      | TC-UPG-01, 04                    | CHRO                         |
| RTM-UPG-03 | Mục 2: liên kết cũ vẫn hoạt động                              | F-18                                     | FR-UPG-004 đến 006; NFR-UPG-13                               | Mục 3.4, 10.1          | TC-UPG-38 đến 40                 | CHRO                         |
| RTM-UPG-04 | Mục 2: Tổng quan theo vai trò                                 | F-16, F-17, F-21                         | FR-UPG-020 đến 027; UIX-01                                   | Mục 8.2, 8.12; W1      | TC-UPG-41                        | CHRO                         |
| RTM-UPG-05 | Mục 2: Lịch làm việc, Công việc, Dự án                        | F-12, F-20                               | FR-UPG-050 đến 058                                           | Mục 3.3, 4.4           | TC-UPG-02                        | CHRO; phạm vi chờ DEC-UPG-01 |
| RTM-UPG-06 | Mục 3: IDP; UC-08, BR-23, BR-24, BRQ-16, SOP-HR-12            | F-04, F-05, F-06, F-07, F-19             | BR-UPG-01 đến 16; FR-UPG-100 đến 115                         | Mục 5; W2              | TC-UPG-06 đến 12, 38, 39, 43–47  | CHRO                         |
| RTM-UPG-07 | Mục 4: phân quyền theo phạm vi; DEC-37, UC-15, SOP-HR-24      | F-02, F-03, F-08                         | PM-UPG-001 đến 059; FR-UPG-090 đến 098; NFR-UPG-06           | Mục 7.2, 7.5, 7.9      | TC-UPG-13, 15, 16, 18, 19        | CISO                         |
| RTM-UPG-08 | Mục 4: trường nhạy cảm; DEC-12, DEC-38, DEC-41, DEC-45, BR-17 | F-02                                     | SG-UPG-01 đến 10; NFR-UPG-09, 10                             | Mục 7.6                | TC-UPG-16, 18, 20, 22, 23, 37    | DPO; CFO cho dữ liệu lương   |
| RTM-UPG-09 | Mục 4: tách biệt nhiệm vụ; BRQ-15, UC-15 E2                   | F-02                                     | SOD-UPG-01 đến 06; BR-UPG-08                                 | Mục 7.7                | TC-UPG-14, 21                    | CISO, CFO                    |
| RTM-UPG-10 | Mục 4: ủy quyền và thời hạn quyền; DEC-23                     | Không có                                 | FR-UPG-180 đến 187; NFR-UPG-07                               | Mục 7.8, 10.1          | TC-UPG-17, 24, 25, 48            | CISO                         |
| RTM-UPG-11 | Mục 4 và 6: đổi vai trò, xóa bộ nhớ đệm, giữ bộ lọc           | Không có                                 | FR-UPG-011, 012                                              | Mục 4.1                | TC-UPG-26, 27                    | CISO                         |
| RTM-UPG-12 | Mục 5: theo dõi cam kết                                       | Không có (tính năng mới)                 | BR-UPG-20 đến 34; FR-UPG-150 đến 172; NFR-UPG-04, 05         | Mục 6, 10.2            | TC-UPG-28 đến 37, 50–58, 63–66   | CHRO; CFO cho cam kết lương  |
| RTM-UPG-13 | Mục 6 và yêu cầu bổ sung: giao diện dễ dùng, thuận mắt        | F-06, F-15, F-16, F-17, F-19, F-21, F-22 | UIX-01 đến 04; NFR-UPG-11, 12                                | Mục 8; W1 đến W3       | TC-UPG-41, 42                    | CHRO                         |
| RTM-UPG-14 | Mục 6: hiệu năng và đo trước/sau; DEC-30, DEC-36              | Không có                                 | NFR-UPG-01 đến 05, 14 đến 16                                 | Mục 9                  | Kiểm thử tải; số liệu NFR-UPG-14 | CHRO, CISO                   |
| RTM-UPG-15 | Mục 7: nghiệm thu và bàn giao                                 | Không có                                 | Tiêu chí mục 11.9                                            | Mục 11                 | TC-UPG-01 đến 66                 | Người phê duyệt dự án        |

## 13. Quyết định cần phê duyệt, câu hỏi mở và giả định

Mười ba phương án dưới đây áp dụng cho mô phỏng theo PM-01. Trạng thái “Chưa duyệt” chỉ phê duyệt chính thức của người có thẩm quyền, không chặn thiết kế bằng dữ liệu giả. Chọn đúng phương án cột Đề xuất của BA. Riêng DEC-UPG-01 áp dụng gói C và CR-UPG-01. Nếu chưa được phê duyệt thì không mở tính năng liên quan trên hệ thống thật.

### 13.1 Quyết định cần phê duyệt

| Mã         | Vấn đề                                                                                                     | Đề xuất của BA                                                                                                   | Ảnh hưởng nếu chưa quyết                  | Người quyết định      | Trạng thái |
|------------|------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|-------------------------------------------|-----------------------|------------|
| DEC-UPG-01 | DEC-44 xếp nghỉ phép, chấm công, tính lương ra ngoài phạm vi V1.0–V3.0, nhưng PeopleOS đang có các màn này | Giữ ngoài phạm vi sản phẩm; SRS này chỉ quy định cách hiển thị và phân quyền; muốn đưa vào thì mở Change Request | Mục 4.4 và TC-UPG-02 chưa nghiệm thu được | CCB                   | Chưa duyệt |
| DEC-UPG-02 | HR Admin có được xuất dữ liệu nhân sự không                                                                | Chỉ khi được cấp quyền xuất riêng; bắt buộc lý do; chỉ trường được xem; áp ngưỡng DLP                            | PM-UPG-028, TC-UPG-20                     | CHRO, DPO             | Chưa duyệt |
| DEC-UPG-03 | Thêm người dùng mẫu C&B để minh họa quyền lương tách khỏi HR Admin                                         | Dùng Đặng Ngọc Mai (E008) đã có trong dữ liệu mẫu                                                                | Nhóm kiểm thử 4 và 5 thiếu vai trò C&B    | Người phê duyệt dự án | Chưa duyệt |
| DEC-UPG-04 | Ý kiến khi Duyệt có bắt buộc không                                                                         | Không bắt buộc khi Duyệt; bắt buộc lý do khi Từ chối hoặc Trả lại                                                | Duyệt đơn cần 3 thao tác thay vì 2        | CHRO                  | Chưa duyệt |
| DEC-UPG-05 | Ghi chú khi xin nghỉ phép năm có bắt buộc không                                                            | Không bắt buộc với phép năm; loại nghỉ khác theo quy chế                                                         | Gửi đơn nghỉ cần 5 thao tác thay vì 4     | CHRO                  | Chưa duyệt |
| DEC-UPG-06 | Tiến độ cũ khi IDP có phiên bản mới                                                                        | Hoạt động giữ nguyên dùng tiếp tiến độ; hoạt động bị bỏ giữ lịch sử ở phiên bản cũ                               | BR-UPG-13                                 | CHRO                  | Chưa duyệt |
| DEC-UPG-07 | Thời điểm IDP chuyển Đang thực hiện                                                                        | Lần ghi tiến độ đầu tiên hoặc ngày bắt đầu kỳ, điều kiện nào đến trước                                           | BR-UPG-14                                 | CHRO                  | Chưa duyệt |
| DEC-UPG-08 | Ai xác nhận IDP hoàn thành                                                                                 | Quản lý trực tiếp, sau khi mọi hoạt động có minh chứng                                                           | BR-UPG-15, PM-UPG-009                     | CHRO                  | Chưa duyệt |
| DEC-UPG-09 | Thời hạn tối đa của một ủy quyền                                                                           | 30 ngày; muốn kéo dài thì tạo ủy quyền mới                                                                       | FR-UPG-180, PM-UPG-034                    | CISO                  | Chưa duyệt |
| DEC-UPG-10 | Khi nào chuyển cam kết quá hạn cho người dự phòng                                                          | Sau 1 ngày làm việc kể từ hạn; cấu hình được theo đơn vị                                                         | BR-UPG-24                                 | CHRO                  | Chưa duyệt |
| DEC-UPG-11 | Quản lý của người hưởng, khi không phụ trách, có xem tóm tắt cam kết không                                 | Có; chỉ tiêu đề, hạn, trạng thái của cam kết mức Thường                                                          | BR-UPG-34, PM-UPG-017                     | CHRO, DPO             | Chưa duyệt |
| DEC-UPG-12 | L&D có xem IDP không                                                                                       | Chỉ xem tổng hợp nhu cầu đào tạo, không xem nhận xét                                                             | PM-UPG-010                                | CHRO, DPO             | Chưa duyệt |
| DEC-UPG-13 | Phông chữ giao diện                                                                                        | Be Vietnam Pro (SIL OFL), dự phòng phông hệ thống                                                                | Mục 8.4                                   | Người phê duyệt dự án | Chưa duyệt |

### 13.2 Kết quả xử lý 12 câu hỏi ban đầu

| Mã        | Phụ trách                | Kết luận                                                                                           | Trạng thái             |
|-----------|--------------------------|----------------------------------------------------------------------------------------------------|------------------------|
| OI-UPG-01 | Chủ ma trận quyền        | Đã nhận V3.0. Xem §7.10 và sổ đối chiếu.                                                           | Đã có nguồn            |
| OI-UPG-02 | Nhóm phát triển PeopleOS | Đã lập danh mục từ V3.0 và 9 liên kết của khảo sát. Dev xác minh từng đích trên bản dựng mới.      | Kiểm tra trên bản dựng |
| OI-UPG-03 | BA phụ trách baseline    | Đã nhận SRS hệ thống V1.1 Approved và đối chiếu UC-08, DATA-22, DEC-40, DEC-44 và quyền liên quan. | Đã có nguồn            |
| OI-UPG-04 | CHRO                     | Dùng 2–3 năng lực khi gửi theo UC-08. Cho nháp thiếu.                                              | Chốt cho thiết kế      |
| OI-UPG-05 | BA phụ trách baseline    | Giữ UC-08, nhánh mới theo CR-UPG-02.                                                               | Chốt cho thiết kế      |
| OI-UPG-06 | HR                       | Ví dụ dùng ngày bắt đầu thử việc cộng 30 ngày lịch. Không suy từ câu tự do.                        | Chốt cho thiết kế      |
| OI-UPG-07 | CHRO                     | Cho phép theo FR-UPG-170.                                                                          | Chốt cho thiết kế      |
| OI-UPG-08 | CHRO                     | Cho rút theo FR-UPG-113.                                                                           | Chốt cho thiết kế      |
| OI-UPG-09 | CHRO                     | Nháp chỉ chủ xem. Quản lý thấy từ khi gửi.                                                         | Chốt cho thiết kế      |
| OI-UPG-10 | CHRO                     | Vòng này nhân viên chỉ xác nhận với tư cách người hưởng, không tự tạo.                             | Chốt cho thiết kế      |
| OI-UPG-11 | DPO                      | Gộp nhóm dưới 5 người theo SG-UPG-07.                                                              | Chốt cho thiết kế      |
| OI-UPG-12 | Nhóm phát triển, CFO     | M12 chỉ gợi ý và ngân sách theo PM-UPG-053. Xác minh trường trả về trên bản dựng.                  | Kiểm tra trên bản dựng |

### 13.3 Giả định

- ASM-UPG-01: Khảo sát làm trên bản prototype công khai ngày 16/12/2026; dữ liệu mẫu nằm trong trình duyệt và đã được khôi phục sau khảo sát.
- ASM-UPG-02: Sáu vai trò demo tương ứng vai trò chức năng như mục 7.4.
- ASM-UPG-03: Các màn ghi "chưa xác minh" ở mục 3.3 giữ nguyên chức năng hiện có.
- ASM-UPG-04: Hệ thống thật có máy chủ, nên mọi kiểm tra quyền ở đây là kiểm tra phía máy chủ. Nếu chỉ có giao diện, dùng lớp mô phỏng tập trung và danh sách kiểm tra ở Phụ lục B.
- ASM-UPG-05: Trong ví dụ mentor, ngày thứ N là ngày bắt đầu thử việc cộng N ngày lịch; hạn là ngày thứ 30 (theo OI-UPG-06).
- ASM-UPG-06: Cam kết từ nguồn Tuyển dụng chỉ tạo được khi ứng viên đã nhận việc và có mã nhân viên.

## 14. Hợp đồng API và dữ liệu

Đây là hợp đồng thiết kế cho dịch vụ /api/v1. Không xác nhận API đã tồn tại. Mã người thực hiện và phạm vi lấy từ phiên đã xác thực. Giờ lưu UTC, ngày nghiệp vụ theo Asia/Ho_Chi_Minh. Gửi mã truy vết trong mọi phản hồi. Danh sách trả items, nextCursor và tổng sau lọc quyền.

| Phương thức và đường dẫn       | Dữ liệu chính                                                                                                                                                                      | Kết quả thành công                    | Điều kiện                                                       |
|--------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------|-----------------------------------------------------------------|
| GET /inbox                     | tab, cursor, type, status, q                                                                                                                                                       | 200, tối đa 20 dòng                   | Kiểm tra quyền đối tượng trước khi đếm                          |
| POST /requests                 | type, sourceId, fields                                                                                                                                                             | 201, requestId, status                | Đơn nghỉ chỉ trong mô phỏng                                     |
| POST /idps                     | periodId, competencyIds, activities                                                                                                                                                | 201, id, version, revision            | Nháp cá nhân                                                    |
| GET /idps/{id}                 | version tùy chọn                                                                                                                                                                   | 200, trường được phép, allowedActions | PM-UPG-004–010, 044                                             |
| POST /idps/{id}/actions        | submit, withdraw, approve, return, revise, close, extend hoặc closeIncomplete kèm reason khi cần                                                                                   | 200, status, revision, taskId nếu có  | §5 và FR-UPG-113–115                                            |
| POST /idps/{id}/progress       | activityId, percent, evidenceIds                                                                                                                                                   | 201, progressId                       | 0–100, bản có hiệu lực                                          |
| POST /commitments              | Theo §10.2, obligationType, duplicateReason nếu cần                                                                                                                                | 201, id, version, revision            | PM-UPG-011/012                                                  |
| GET /commitments/{id}          | version                                                                                                                                                                            | 200, trường đã lọc và quyền hành động | SG-UPG-08 ưu tiên                                               |
| POST /commitments/{id}/actions | send, accept, reject, amend, setAnchor, prove, dispute, resolve, complete, requestCancel, confirmCancel, reviewCancel hoặc archive. Có version, reason, evidenceIds theo hành động | 200, status, revision, flags          | §6, kiểm tra lại quyền người nhận                               |
| POST /tasks/{id}/actions       | approve, return, reject, acceptHandover, decline hoặc reassign, reason, assigneeId khi giao lại                                                                                    | 200, taskStatus, revision             | Dùng chung quyết định với màn chi tiết                          |
| POST /delegations              | recipientId, scope, startDate, endDate, reason                                                                                                                                     | 201, delegationId                     | Không quá 30 ngày kể cả hai đầu                                 |
| POST /delegations/{id}/revoke  | reason                                                                                                                                                                             | 200, revokedAt                        | Người giao hoặc Bảo mật                                         |
| GET /payslips/{id}             | mode xem hoặc tải                                                                                                                                                                  | 200, đúng phiên bản công bố           | Chỉ mô phỏng, MFA và kiểm tra lại lúc tải                       |
| POST /exports                  | fields, filter, reason                                                                                                                                                             | 202, jobId                            | Kiểm tra quyền khi tạo, chạy và tải. Tệp hết quyền phải bị chặn |

**Nhất quán.** Mọi lệnh ghi mang Idempotency-Key theo người, hành động và đối tượng. Lệnh thay đổi có If-Match theo revision. Trong một giao dịch, kiểm tra quyền hiện hành, tra khóa lặp, kiểm tra phiên bản và trạng thái, ghi quyết định, lịch sử, tác vụ và sự kiện gửi sau khi lưu. Cùng khóa cùng nội dung trả kết quả cũ sau kiểm tra quyền. Khác nội dung hoặc phiên bản cũ trả 409. Chỉ một lệnh thắng với cùng revision. Yêu cầu thất bại không ghi một phần. Ghi nhật ký từ chối riêng.

**Lỗi.** Trả code, message, fieldErrors và traceId. 401 hết phiên, 403 thiếu quyền hoặc MFA, 409 trạng thái hay revision xung đột, 422 dữ liệu sai, 429 vượt giới hạn, 503 dịch vụ tạm dừng. Không lộ đối tượng ngoài quyền. Khi 409 tải lại và so thay đổi, không ghi đè. Khi 503 thử lại với cùng khóa. Ứng dụng không lưu tài liệu lương vào bộ nhớ đệm.

### 14.1 Quan hệ và ràng buộc

*\[Sơ đồ trong bản HTML gốc – không chuyển sang Markdown; xem SRS_PeopleOS_HRM_v1.1.html\]*

| Bảng              | Khóa và trường bổ sung                                                                                       | Bất biến                                                                                                                              |
|-------------------|--------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------|
| PlanVersion       | planId UUID + version số nguyên dương, effective boolean, periodEnd date                                     | Tối đa một bản hiệu lực và một bản sửa mở. Hoạt động giữ nguyên khi cùng mã, năng lực, loại, tiêu chí. Không sao chép tiến độ hai lần |
| CommitmentVersion | commitmentId UUID + version, obligationType REVIEW/DELIVER, anchorDate date có thể trống, revision số nguyên | Hai xác nhận khác người trên cùng phiên bản. Hạn gốc không ghi đè                                                                     |
| Confirmation      | versionId, actorId, purpose, decision, at UTC                                                                | Duy nhất theo phiên bản, người và mục đích trong mỗi lượt xác nhận                                                                    |
| Assignment        | objectId, userId, role, validFrom, validTo                                                                   | Khoảng nửa mở, kiểm tra chồng thời gian. Không có chủ hợp lệ thì đặt cờ cần phân công                                                 |
| WorkItem          | objectType, objectId, step, assigneeId, revision, dueAt                                                      | Một tác vụ mở mỗi bước và người nhận. Đóng tác vụ cũ khi giao lại                                                                     |
| Evidence          | id, versionId, type, fileRef, checksum, authorId                                                             | Tệp riêng tư, chỉ phát liên kết ngắn hạn sau kiểm tra quyền. Tệp sai loại hoặc chưa kiểm tra không dùng để chốt                       |
| AuditEvent        | eventId, objectId, actorId, action, timestamp, revision, traceId                                             | Chỉ ghi thêm. Sửa sai bằng sự kiện bù. Thời hạn theo NFR-UPG-09                                                                       |

## 15. Chuyển đổi và quay lui

1.  **BA và Dev** lập danh sách màn, quyền và dữ liệu theo phiên bản. Gắn mã nguồn duy nhất cho từng đối tượng. Không nhập tài khoản mẫu vào môi trường thật. Đánh dấu tiến độ nháp không rõ phiên bản để đối chiếu thủ công.
2.  **Dev** chụp bản sao nhất quán, thử khôi phục trên môi trường tách biệt. Chạy hai lần cùng lô, đối chiếu mã, số bản theo trạng thái, quan hệ cha con, hạn gốc, người phụ trách và quyền. Quyền không ánh xạ bị khóa. Hồ sơ không rõ nguồn vào danh sách cách ly.
3.  **QA** kiểm tra liên kết cũ, ca TC-UPG-61/62, tổng yêu cầu đang mở và hàng đợi thông báo. Chỉ chuyển khi không có mất bản, trùng mã, bản mồ côi hoặc quyền vượt phạm vi. Khóa ghi ngắn trong lúc chốt chênh lệch, ghi mốc và lưu nhật ký thay đổi.
4.  **PM và vận hành** dừng chuyển nếu sai số, sai quyền hoặc lỗi nghiêm trọng. Tắt cờ tính năng, dừng phát sự kiện, phục hồi bản đã thử, phát lại thay đổi hợp lệ theo khóa chống lặp, đối chiếu lại trước mở ghi. Không gửi lại thông báo đã phát. Không xóa chứng cứ kiểm toán.

## 16. Biên bản rà soát PM-01

| Phát hiện                     | Quyết định thiết kế                     | Bằng chứng cần có trước phát hành                   |
|-------------------------------|-----------------------------------------|-----------------------------------------------------|
| P0-01 • Phạm vi               | Tách gói C, CR-UPG-01                   | Biên bản CCB hoặc bằng chứng tắt gói                |
| P0-02 • Kế thừa quyền         | §7.10 và sổ nguồn V3.0                  | CISO, chủ dữ liệu ký ma trận hợp nhất, chạy hồi quy |
| P0-03 • Lộ cam kết lương      | BR-UPG-28/32/34, SG-UPG-08              | TC-UPG-37, 50, 52                                   |
| P0-04 • C&B thiếu quyền gửi   | PM-UPG-012, FR-UPG-152                  | TC-UPG-51                                           |
| P0-05 • Duyệt thay            | PM-UPG-044/056, FR-UPG-187              | TC-UPG-17, 24, 47–48                                |
| P0-06 • Phiếu lương           | PM-UPG-019 và SG-UPG-01                 | TC-UPG-49                                           |
| P0-07 • Người cũ còn quyền    | BR-UPG-27, NFR-UPG-07                   | TC-UPG-31, 32, 46, 66                               |
| P1 • Vòng đời, KPI, giao diện | §5–8, §14–15, wireframe và sổ kiểm soát | Chạy các ca liên quan, đo UIX, xác minh tương thích |

**Kết luận vòng hai.** Bảy phát hiện P0 đã có phương án ở cấp đặc tả. Chấp thuận có điều kiện cho gói A và B trên dữ liệu giả. Gói C chỉ mô phỏng. Ở thời điểm rà soát chưa có kết quả kiểm thử sản phẩm. Không coi việc bổ sung quy tắc là sửa lỗi trên phần mềm.

**Điều kiện đóng vòng.** BA trình CR-UPG-02 cho phần quy trình mới. CISO và DPO xác nhận phạm vi, kiểm tra phân quyền và lưu trữ. Dev xác minh đường dẫn và diễn tập khôi phục. QA lưu bản dựng, môi trường, kết quả và bằng chứng cho từng ca, AC và NFR. PM chỉ xem xét phát hành khi đạt §11.9. Trường hợp loại gói C phải lập lại phạm vi nghiệm thu được ký, không chuyển ca bị chặn thành đạt.

## Phụ lục

### Phụ lục A. Bằng chứng khảo sát

Ảnh chụp bản hiện tại ngày 16/12/2026, dùng làm mốc "trước" khi nghiệm thu.

| Mã   | Nội dung ảnh                                            | Vai trò   | Dùng cho               |
|------|---------------------------------------------------------|-----------|------------------------|
| A-01 | IDP Bản nháp: nút chính "Thêm hoạt động", đã có tiến độ | Nhân viên | F-05, F-06, F-19, F-22 |
| A-02 | IDP Chờ duyệt vẫn có nút Cập nhật và Gắn minh chứng     | Nhân viên | F-04                   |
| A-03 | Quản lý thấy IDP của nhân viên kèm nút sửa              | Quản lý   | F-07                   |
| A-04 | Hộp yêu cầu xuất hiện hai lần trên menu                 | Quản lý   | F-01, F-13, F-14       |
| A-05 | Vai trò Nhân sự xem hồ sơ lương                         | Nhân sự   | F-02, F-03             |
| A-06 | Tổng quan của Nhân viên với khối giới thiệu nền tối     | Nhân viên | F-16, F-17, F-21       |
| A-07 | Tổng quan của DPO với thẻ "Phạm vi demo"                | DPO       | F-10, F-17             |
| A-08 | Biểu mẫu xin nghỉ ở độ rộng hẹp                         | Nhân viên | Mốc so sánh mục 8.12   |
| A-09 | Duyệt đơn bắt buộc nhập lý do                           | Quản lý   | F-15                   |
| A-10 | Lịch ca và lịch đội                                     | Nhân viên | F-12, F-20, F-22       |
| A-11 | Màn IDP ở 600 px                                        | Nhân viên | Mốc so sánh mục 8.12   |
| A-12 | Thanh điều hướng 29 mục của Nhân viên                   | Nhân viên | F-09, F-11             |

Bốn ảnh dưới đây là mốc so sánh trực tiếp với W1, W2, W3 ở mục 8.11. Ngày hiển thị trong ảnh là ngày của dữ liệu mẫu trong prototype.

\[image: A-06: Tổng quan của Nhân viên trước nâng cấp\]

A-06 · Tổng quan của Nhân viên: khối giới thiệu nền tối ở đầu trang, số liệu dạng "03", mã kỹ thuật "in_progress" (F-16, F-17, F-21).

\[image: A-04: Hộp yêu cầu của Quản lý trước nâng cấp\]

A-04 · Hộp yêu cầu của Quản lý: mục menu xuất hiện hai lần, mã yêu cầu không thống nhất, trạng thái nằm trong bộ lọc đóng sẵn (F-01, F-13, F-14).

\[image: A-01: IDP Bản nháp trước nâng cấp\]

A-01 · IDP Bản nháp: nút chính là "Thêm hoạt động"; dải "Màn hình liên quan" và nhãn nhóm đứng trước tiêu đề (F-06, F-22).

\[image: A-05: Vai trò Nhân sự xem hồ sơ lương\]

A-05 · Vai trò Nhân sự xem lương và căn cứ bảo hiểm, có nút Sửa hồ sơ và Tạo kỳ lương; số tiền là dữ liệu mẫu của prototype (F-02).

### Phụ lục B. Danh sách kiểm tra bắt buộc cho backend

Dùng khi bản nâng cấp chỉ làm phần giao diện với lớp mô phỏng quyền tập trung (ASM-UPG-04). Mỗi mục phải có kiểm thử tự động trước khi phát hành.

- Mọi điểm cuối API kiểm tra phiên, vai trò, phạm vi bản ghi, trường, trạng thái và thời hạn trước khi đọc hoặc ghi (mục 7.2).
- Hành động chưa có trong chính sách hợp nhất bị từ chối (PM-UPG-043).
- Lọc trường ở máy chủ; không trả trường ngoài quyền, kể cả khi xuất tệp (SG-UPG-01).
- Bản ghi ngoài phạm vi trả HTTP 403 với thông điệp chung, không lộ việc bản ghi tồn tại (FR-UPG-005).
- Tách biệt nhiệm vụ được kiểm tra ở máy chủ cho mọi quyết định (SOD-UPG-01 đến 06).
- Kiểm tra trạng thái trước khi ghi; sai trạng thái trả HTTP 409 (BR-UPG-06, ERR_INVALID_STATE).
- Quyền và ủy quyền được kiểm tra lại ở từng yêu cầu, không dựa vào quyền đã lưu trong phiên (NFR-UPG-07).
- Phiên bị hủy ở máy chủ khi đăng xuất hoặc đổi vai trò (FR-UPG-011).
- Mọi thao tác tạo và quyết định có khóa chống gửi lặp (NFR-UPG-16).
- Job nhắc cam kết dùng khóa duy nhất và chạy lại an toàn (BR-UPG-25).
- Tìm kiếm, số đếm, thông báo dùng cùng bộ lọc quyền với danh sách (FR-UPG-007 đến 009).
- Nhật ký không sửa được cho mọi lần xem, xuất, sửa dữ liệu nhạy cảm và mọi quyết định; không ghi nội dung nhạy cảm (NFR-UPG-09).
- Ngưỡng DLP 100 hồ sơ trong 5 phút (SG-UPG-05).
- Mẫu thông báo không chứa lương hay điểm (NFR-UPG-10).

### Phụ lục C. Cách đo số thao tác

Định nghĩa một thao tác theo mục 2.4. Đo lại sau nâng cấp theo cùng cách: cùng vai trò, cùng dữ liệu mẫu đã khôi phục, cùng độ rộng 1440 px, bắt đầu từ Tổng quan và kết thúc khi hệ thống báo đã lưu. Ghi màn hình mỗi lượt đo làm bằng chứng; sau phát hành, so thêm với số liệu thật của NFR-UPG-14.

---

### Phụ lục D. Thay đổi đề xuất v1.2 và v1.2.1 · Tính lương, Hôm nay, Dữ liệu kỳ (CHƯA DUYỆT)

Nguồn: `docs/payroll-v1.2-status.md` trên nhánh `payroll-v1.2`. Trạng thái mọi mục: **Đề xuất / chờ CCB**. Mã `FR-PAY12-xx`, `LR-xx`, `HOT-xx` là mã làm việc, chưa được cấp chính thức.

#### PeopleOS HRM v1.2 (đề xuất) — Tính lương, đối soát và kế toán · Biên bản Đợt 1

**Ngày:** 18/12/2026 (cập nhật v1.2.1 cùng ngày, mục 8–13) · **Nhánh:** `payroll-v1.2` tách từ `main@1a7fe87` · **Trạng thái:** Đề xuất, chờ CCB. Chưa push, chưa phát hành.
**Phạm vi được phép:** môi trường demo cô lập, dữ liệu giả, theo SRS-POS-UPG 1.1 (FR-UPG-082, 092–094, 097; DEC-44; DEC-UPG-01; CR-UPG-01/02). Mọi phần mở rộng tính lương, thanh toán, kế toán dưới đây là **đề xuất cho CCB (gọi tạm CR-UPG-03)**, chưa được PM, Pháp chế hay CCB duyệt. Không sửa sổ lương, công thức đang vận hành, quyền thật hay lệnh chi thật. Bộ tính `payroll-engine.js` **không bị sửa**.

Môi trường kiểm: Node 22.23.5; Google Chrome for Testing 158.0.8127.107 headless qua CDP; dữ liệu mẫu DEMO-VN · MONTHLY-DEMO · 12/2026 · trả 25/12/2026 · PAY-POL-VN-DEMO-2026.12 V1.

---

##### 1. Năm vấn đề từ vòng kiểm thử trước

| Mã | Hiện trạng & bằng chứng (trước sửa) | Nguyên nhân đã xác minh | Cách sửa | Ca thử | Kết quả | Còn mở |
|---|---|---|---|---|---|---|
| PAY-BUG-01 · P1 | **Tái hiện được.** `tests/browser/pay-bug-01.cjs` trên `main@1a7fe87`: **8/20 lượt đạt**. Chuột bấm vào tâm nút “Lưu dữ liệu nháp” trúng thông báo thay vì nút ở 768, 1366, 1440 px (100%) và 1366 px (200%); thông báo cũng đè nút ở 360 px/200% và 1440 px/200%. | Thông báo lỗi nằm ở lớp `z-index:100` (hộp thoại 80), cố định góc dưới, **không tự tắt** với tông lỗi; chân hộp thoại không cố định khi cuộn. | (1) Mở hộp thoại thì dọn thông báo nổi của màn trước; nội dung quan trọng vẫn còn ở khối “Chưa thể gửi duyệt” trong trang. (2) Khi có hộp thoại, thông báo mới hiện ở đầu màn hình. (3) Chân hộp thoại Lưu/Hủy cố định đáy vùng cuộn, chừa khoảng cuộn để trường đang nhập không bị che. (4) Lỗi biểu mẫu lương hiện dưới từng trường + vùng tóm tắt có nút đi tới trường sai, không dùng thông báo nổi. Khóa gửi lặp, chỉ đóng sau lưu thành công, lưu lỗi giữ dữ liệu: **đã có sẵn** trong `app.js` (giữ nguyên). | TC-04; `pay-bug-01.cjs` (5 bề rộng × 100/200% × chuột/bàn phím) | **20/20 đạt**: nút trong vùng nhìn, trúng nút, không bị che, lưu thành công, đóng hộp thoại, không bật cảnh báo “Bạn có thông tin chưa lưu”. | Chưa thử thiết bị thật và bàn phím ảo iOS/Android; 200% mô phỏng bằng viewport ½ + DPR 2. Chưa thử thao tác chạm thật. |
| PAY-BUG-02 · P1 | **Tái hiện qua mã nguồn.** Handler `pay-profile` chỉ kiểm “số nguyên ≤ 1.000.000”, không so với phút lịch; lỗi chỉ lộ khi tính (engine). Trên trình duyệt, ràng buộc HTML chặn trước bằng câu chung “Thông tin chưa đúng định dạng…”. | Thiếu quy tắc tại nguồn; thông báo không nêu trường và cách sửa. | Kiểm tra trước khi lưu: phút hưởng là số nguyên 0…phút lịch; phút lịch 0 đi nhánh lịch đặc biệt (không lưu, không chia 0, không tự gán đủ công); tiền âm/sai định dạng/trống, người phụ thuộc âm, OT âm… báo đúng trường. Thông báo đúng câu yêu cầu kèm giờ–phút: “Công hưởng lương là 20.000 phút, vượt 9.440 phút so với lịch 10.560 phút. Kiểm tra lịch và phần làm thêm. (333 giờ 20 phút so với 176 giờ…)”. Giữ giá trị đang nhập; không tự cắt phút, không tự chuyển phần vượt thành OT. Nhận tiền dạng `30.000.000`, lưu `30000000`. Gợi ý ngay dưới trường: “Tối đa 10.560 phút (176 giờ) theo lịch”. Chốt kiểm soát toàn kỳ ở engine **giữ nguyên**. Sửa lỗi khi kỳ ở Nháp không tạo bản điều chỉnh. | TC-05, TC-06, TC-07; V12-BUG02-01…03, V12-TC06, V12-TC07 | Đạt (VM + Chrome 390/1366 px: hiện 2 lỗi cùng lúc, giữ “20000”, không thông báo nổi). Biên 0/10.559/10.560 lưu; 10.561/20.000/trống/−1/1,5 bị chặn. | **Chưa có** đường nhập tệp và API cho dữ liệu kỳ lương (M26 chỉ nhập tay) nên “cùng quy tắc ở tệp/API” là yêu cầu cho Dev (FR-PAY12-05). Phép hưởng lương chưa có trường riêng trong mẫu. |
| PAY-UX-03 · P1 | **Xác nhận được qua mã.** Gửi duyệt/Duyệt/Công bố đổi trạng thái ngay khi bấm, không có tóm tắt. | Thiết kế ban đầu. | Bước xác nhận với: pháp nhân, nhóm, kỳ, phiên bản, số người, tổng thu nhập, tổng thực nhận, ngày trả dự kiến, chênh lệch so với bản trước, ngoại lệ còn mở (thắc mắc), danh sách biến động lớn (ngưỡng minh họa 30%), hậu quả từng bước. Nút ghi rõ “Gửi duyệt bản V1”, “Duyệt bản V2”, “Công bố 3 phiếu”. Hủy giữ nguyên. Mã xác nhận gắn bản + trạng thái + chữ ký bản tính: dữ liệu đổi trong lúc xác nhận → từ chối và báo phiên bản hiện tại. Bấm lặp → một kết quả, một sự kiện. Trả lại nêu người nhận (người lập), lý do bắt buộc (giữ form cũ). | TC-29, TC-32 (một phần), TC-28 (một phần); V12-UX03-01…03 | Đạt (VM); Chrome: bấm hai lần liên tiếp → `Submitted`, 1 sự kiện. | Hai tab/hai người thật và mạng chậm **chưa thử** (dữ liệu ở localStorage từng trình duyệt, không có máy chủ). Quyền bị thu hồi giữa phiên: chưa thử. “Lập lô chi”, “Duyệt chi” chưa tồn tại (xem FIN-02). |
| PAY-UX-04 · P2 | Chưa sửa. Hồ sơ dài hạn và phát sinh kỳ dùng chung một form `pay-profile`; tiền đã nhận dạng VN (một phần). | — | Đặc tả ở FR-PAY12-07. | — | Chưa chạy | Toàn bộ |
| PAY-UX-05 · P3 | **Tái hiện được** trên phiếu của nhân viên và phần giải thích: “Dòng tiền hoàn chi phí, không tính vào Tổng thu nhập thu nhập”. Lần dò văn bản đầu không thấy vì câu được ghép lúc hiển thị; ca chống tái phát V12-UX05 bắt được. Nhãn trạng thái kỳ: Nháp / Đã tính / Chờ duyệt / Đã duyệt / Đã công bố / Đã thay thế. | Engine trả câu tiếng Anh “gross thu nhập”; lớp giao diện thay `gross` → “Tổng thu nhập” nên lặp chữ. | Sửa ở lớp hiển thị (không đổi engine): câu hoàn chi thành “Cộng vào số tiền chuyển cho nhân viên; không nằm trong Tổng thu nhập và không thuộc thu nhập chịu thuế ở bộ mẫu”; quy tắc dịch không còn sinh chữ lặp. | V12-UX05 | Đạt (VM: Nhân sự, Điều hành, Nhân viên × 4 màn + hộp xác nhận) | Chưa có “Đã thanh toán”, “Đã đối soát” vì chưa có luồng chi; tách trạng thái tính/phát phiếu/thanh toán từng người (FR-PAY12-13). Chưa rà tên dài, thanh bên, chế độ bàn phím. |

##### 2. Danh sách hiện trạng theo yêu cầu

Vai trò kiểm: persona mẫu “Nhân sự (C&B)” (E008, Đặng Ngọc Mai), “HR Admin” (E003), “Điều hành” (E006), “Nhân viên” (E001) qua menu Bản demo. *(Đính chính 18/12 chiều: bản đầu biên bản ghi nhầm C&B là E003.)* Không phải đăng nhập hay phân quyền máy chủ.

| Yêu cầu | Nhãn | Ghi chú/bằng chứng |
|---|---|---|
| PAY-01 Hồ sơ theo hiệu lực, phân đoạn, Gross/Net, tài khoản nhận lương xác minh độc lập | Đã có một phần | Hồ sơ mẫu, snapshot theo kỳ, phân đoạn lương trong engine. Chưa có hiệu lực/chống chồng khoảng, Net, tài khoản nhận lương. |
| PAY-01.5 Chống hai nguồn cùng tính | Đã có một phần | Guard M25/M26 theo pháp nhân+nhóm+kỳ (PAY-WF-04/05). Chưa có khóa theo nhân viên + thời đoạn + khoản. |
| PAY-02 Bảng công tháng, OT đăng ký↔thực tế, chốt công có phiên bản | Đã có một phần | “Đối soát kỳ công” (M25) và mã bản công xác nhận. Chưa có tổng phút/dấu toàn vẹn, chưa nhập Excel cho M26. |
| PAY-03 Bộ tính kiểm chứng, “Vì sao ra số này?” | Đã có một phần | Engine BigInt, giải thích công thức, so sánh V cũ/mới. OT đêm, ca qua đêm, Net→Gross: **chặn, chưa hỗ trợ**. |
| PAY-04 Kỳ, duyệt, phát phiếu, thắc mắc | Đã có và đã thử (luồng chính) | PAY-WF-02…24 + V12. Chưa có kỳ bổ sung/truy lĩnh/kỳ cuối riêng. |
| FIN-01 Gói bàn giao kế toán, 5 phép đối soát | Chưa thấy trên giao diện | Không có màn/handler (tìm “bút toán”, “bàn giao kế toán”: 0 kết quả). |
| FIN-02 Lô chi, trạng thái thanh toán, chống chuyển trùng | Chưa thấy trên giao diện | Chỉ có CSV mẫu ghi rõ “không phải lệnh chuyển tiền”. |
| FIN-03 Hạch toán, khóa sổ, hồ sơ giải trình | Chưa thấy trên giao diện | — |
| FIN-04 Vai trò kế toán, ủy quyền, nhật ký | Đã có một phần | Tách người lập/người duyệt theo danh tính (PAY-WF-06). Chưa có vai trò Kế toán lương/Kế toán trưởng. |
| Mục 7 Bảng “Việc còn thiếu”, bàn giao theo kỳ | Chưa thấy trên giao diện | — |
| TC-01 HR thông thường không thấy lương | Chưa kiểm chứng | Riêng phần công ở trang Hôm nay đã sửa ở v1.2.1 (mục 8). Lịch, Nghỉ phép, Ghi thời gian vẫn còn mở. |

##### 3. Tệp thay đổi, cách chạy, đặt lại dữ liệu thử

| Tệp | Thay đổi |
|---|---|
| `src/upgrade/payroll-v12.js` (mới) | Kiểm tra dữ liệu kỳ tại nguồn, lỗi theo trường, xác nhận trước Gửi duyệt/Duyệt/Công bố, trả lại nêu người nhận. Bọc handler hiện có, không đổi engine. |
| `src/upgrade/payroll-v12.css` (mới) | Thông báo không che hộp thoại; chân hộp thoại cố định; kiểu lỗi/tóm tắt. |
| `src/upgrade/app.js` | `openModal` dọn thông báo nổi đã hết ngữ cảnh. |
| `scripts/build-upgrade.cjs` | Mục 6: mở `internals` của M26 cho lớp bổ sung; sửa câu hoàn chi và chữ lặp “Tổng thu nhập thu nhập”; nạp tệp v1.2. Chạy lại nhiều lần cho cùng kết quả. |
| `dist/index.html` | Kết quả build. |
| `tests/payroll-workflow.test.cjs`, `tests/ux-ops-payroll.test.cjs` | `click()` mô phỏng “bấm + xác nhận”; `rawClick()` chỉ bấm. Thêm 9 ca V12. |
| `tests/browser/pay-bug-01.cjs` (mới) | Kịch bản trình duyệt PAY-BUG-01. |

```sh
node scripts/build-upgrade.cjs   # sau khi sửa src/upgrade/*
npm test                          # 269/269
npm run check                     # 610 checks
npm start                         # http://127.0.0.1:5173
node tests/browser/pay-bug-01.cjs "<đường dẫn chrome>"   # cần npm start
```

Đặt lại riêng dữ liệu thử: menu **Bản demo → đặt lại dữ liệu mẫu**, hoặc xóa khóa `peopleos-upg11-v1` trong localStorage của trình duyệt. Không có dữ liệu máy chủ.

##### 4. Kết quả kiểm thử

- Tự động: **269/269 đạt** (260 cũ + 9 mới), 0 bỏ qua. `npm run check`: **610 đạt** (cũ 608; +2 do thêm khối script/style).
- Trình duyệt: PAY-BUG-01 **20/20** (bản cũ 8/20). Lỗi theo trường và hộp xác nhận: đã quan sát ở 390 và 1366 px.
- Số liệu mẫu giữ nguyên: tổng thu nhập 135.375.000 đ; thực nhận 117.101.900 đ; E001 29.453.864 đ; E002 14.973.636 đ; E005 72.674.400 đ (V12-TC07). Đây là phát hiện thay đổi ngoài ý muốn của chính sách demo, **không phải bằng chứng đúng luật**.

###### 4.1. Bảng 44 kịch bản nghiệm thu (mục 8.2)

Đạt = có ca tự động hoặc trình duyệt chạy đạt trong vòng này. Một phần = chỉ đạt một số điều kiện của kịch bản.

| Trạng thái | Số ca | Mã |
|---|---|---|
| Đạt | 5 | TC-04, TC-05, TC-06, TC-07, TC-29 (cộng ca V12-UX05 cho PAY-UX-05, không thuộc 44 kịch bản) |
| Đạt một phần | 8 | TC-02 (chặn quyền theo persona, chưa có nhóm A/B), TC-03 (chống tạo kỳ trùng, chưa hai tab), TC-10 (bản đã trình không đổi khi sửa hồ sơ, PAY-WF-17), TC-28 (chặn tự duyệt theo danh tính, chưa ủy quyền vòng), TC-30 (phiếu sau công bố, PAY-WF-02/10), TC-31 (thắc mắc gắn phiếu, PAY-WF-23), TC-32 (bấm lặp một kết quả, chưa hai người thật), TC-41 (CSV chặn công thức, PAY-WF-11) |
| Chưa chạy | 31 | TC-01, 08, 09, 11–27, 33–36, 37–40, 42–44 |
| Không đạt | 0 | — |

Ca chưa chạy **không** được tính là đạt. TC-16, 17, 18 (ca đêm, OT theo loại ngày) hiện bị engine **chặn** vì chưa hỗ trợ, nên chưa thể nghiệm thu kết quả tiền.

##### 5. Đặc tả chênh lệch so với SRS-POS-UPG 1.1 (đề xuất CR-UPG-03)

Mã mới dùng tiền tố `FR-PAY12-` để không trùng FR-UPG/FR-HRM. Ưu tiên theo mục 1 của yêu cầu: P0 sai tiền/quyền/trả trùng, P1 cản trở cuối kỳ, P2 hiệu suất/phân tích.

| Mã | Ưu tiên · Đợt | Yêu cầu (The system shall…) | Tiêu chí nghiệm thu chính (Cho trước – Khi – Thì) | Truy vết |
|---|---|---|---|---|
| FR-PAY12-01 | P1 · 1 · **Đã làm** | Kiểm tra phút hưởng lương ∈ [0, phút lịch] tại giao diện và dịch vụ lưu trước khi lưu dữ liệu kỳ; phút lịch 0 chuyển nhánh lịch đặc biệt. | Cho trước lịch 10.560, Khi nhập 20.000, Thì không lưu, báo đúng câu kèm giờ–phút, giữ giá trị. | PAY-BUG-02, TC-05 |
| FR-PAY12-02 | P1 · 1 · **Đã làm** | Lỗi biểu mẫu lương hiện dưới trường và trong vùng tóm tắt có liên kết tới trường; thông báo nổi không che vùng thao tác hộp thoại. | Cho trước thông báo lỗi chưa tắt, Khi mở sửa E001 ở 360–1440 px, 100/200%, Thì bấm được Lưu bằng chuột/bàn phím. | PAY-BUG-01, TC-04, TC-44 |
| FR-PAY12-03 | P1 · 1 · **Đã làm** | Gửi duyệt, Duyệt, Công bố yêu cầu xác nhận với bản tóm tắt; từ chối khi bản đổi trong lúc xác nhận; bấm lặp không sinh kết quả thứ hai. | Cho trước bản V1 đã tính, Khi chữ ký bản tính đổi sau khi mở xác nhận, Thì từ chối và giữ trạng thái. | PAY-UX-03, TC-29, TC-32, FR-UPG-094 |
| FR-PAY12-04 | P0 · 1 | Khóa trùng quyền hưởng gồm pháp nhân + quan hệ lao động + nhân viên + thời đoạn + mã khoản, áp cho M25, M26 và nhà cung cấp ngoài; kỳ bổ sung có căn cứ vẫn tạo được. | Cho trước E001 đã có lương 12/2026 ở nhóm A, Khi tạo kỳ nhóm B cùng khoản cùng thời đoạn, Thì chặn và chỉ ra kỳ đang giữ quyền hưởng. | PAY-01.5, TC-03, TC-08 |
| FR-PAY12-05 | P0 · 1 | Cùng một bộ quy tắc của FR-PAY12-01 áp cho nhập tệp, API lưu và bước tính; nhập lại cùng tệp không nhân đôi khoản (khóa chống lặp theo tệp + dòng). | Cho trước tệp có mã 001 và dòng trùng, Khi nhập hai lần, Thì giữ số 0 đầu, báo dòng/cột, tổng không đổi lần hai. | PAY-02, TC-05, TC-09 |
| FR-PAY12-06 | P0 · 1 | Danh sách hưởng ↔ bảng tính: mọi người thuộc phạm vi có kết quả hoặc lý do loại trừ + người chịu trách nhiệm. | Cho trước một người đủ điều kiện thiếu hồ sơ, Khi kiểm tra đầu vào, Thì hiện trong “Việc còn thiếu” và chặn trình. | PAY-01.4, TC-08 |
| FR-PAY12-07 | P2 · 1 | Tách Hồ sơ lương (dài hạn) và Dữ liệu kỳ (phát sinh); ngăn trượt nhóm thu gọn, chỉ mở nhóm có lỗi; chuyển hồ sơ trước/sau giữ bộ lọc. | Cho trước 1.000 hồ sơ có lỗi rải rác, Khi lọc “Có lỗi”, Thì chỉ hiện dòng lỗi, chuyển hồ sơ không mất vị trí. | PAY-UX-04, TC-43 |
| FR-PAY12-08 | P1 · 1 | Bảng “Việc còn thiếu”: nguồn, người xử lý, hạn, mức ảnh hưởng, lần nhắc gần nhất, liên kết về dòng; nhắc theo nhóm, chống gửi lặp; xuất không có trường lương. | Cho trước 3 phòng chưa gửi OT, Khi C&B nhắc theo nhóm hai lần trong 1 giờ, Thì chỉ một lần nhắc được gửi. | Mục 2 bảng nhu cầu |
| FR-PAY12-09 | P1 · 1 | Bàn giao kỳ theo nhóm lương có hạn, quyền tối thiểu, danh sách việc dở; hết hạn tự mất quyền; giữ tác giả và lịch sử. | Cho trước bàn giao E003→E008 đến 20/12, Khi qua 20/12, Thì E008 không mở được kỳ và không duyệt được. | TC-42, DEC-UPG-03/09 |
| FR-PAY12-10 | P1 · 2 | Tách giờ thường trong khung đêm 22:00–06:00 và OT đêm theo loại ngày, cắt tại biên ngày/lễ/nghỉ bù; mỗi phút một loại gốc. | TC-16 (2 giờ ngoài + 8 giờ trong khung đêm), TC-17, TC-18 (200.000 / 210.000 đ). | PAY-03.3; BLLĐ Đ.98, 106; NĐ 145 Đ.57 — **Chờ xác minh pháp lý** |
| FR-PAY12-11 | P1 · 2 | Thay lựa chọn “Miễn toàn bộ / Miễn phần chênh lệch / Tính toàn bộ” bằng quy tắc xác định phần OT miễn thuế, phần vượt và phần chờ xác minh theo từng khoản. | TC-19. | Luật TNCN sửa đổi, NĐ 253/2026 Đ.26 — **Chờ xác minh pháp lý** |
| FR-PAY12-12 | P0 · 2 | Phiếu có “Khác kỳ trước ở đâu?” tách theo công/tăng lương/thưởng/thuế/bảo hiểm; kỳ trước 0 → “Phát sinh mới”. | TC-31. | PAY-03.10 |
| FR-PAY12-13 | P0 · 3 | Ba trạng thái độc lập: bản lương, phiếu, nghĩa vụ thanh toán. Công bố không đánh dấu “Đã thanh toán”; duyệt bảng lương không thay duyệt chi. | Cho trước V2 đã công bố, Khi xem phiếu, Thì trạng thái thanh toán là “Chưa lập”. | FIN-02.1 |
| FR-PAY12-14 | P0 · 3 | Mã nghĩa vụ ổn định xuyên phiên bản; lô chi chỉ lấy phần đã duyệt còn dư; trạng thái giao dịch Chưa lập → … → Đối soát; chỉ chi lại phần đã xác minh thất bại. | TC-33: đã trả 102.128.264 đ, còn 14.973.636 đ, chỉ E002 được đề xuất chi lại, tổng sau chi lại 117.101.900 đ. TC-34, TC-35. | FIN-02.3–6 |
| FR-PAY12-15 | P0 · 3 | Điều chỉnh sau khi đã trả đủ: tăng → đề nghị trả phần chênh; giảm → mở hồ sơ trả thừa, không tự trừ kỳ sau. | TC-36 (±500.000 đ). | FIN-02.7; BLLĐ Đ.102, 129 |
| FR-PAY12-16 | P1 · 3 | Gói bàn giao kế toán chỉ đọc khi bản lương được duyệt; kế toán nhận/trả lại từng mục, không sửa công/hợp đồng/thuế trên bản lương. | Cho trước V2 đã duyệt, Khi kế toán trả lại mục thưởng E001, Thì yêu cầu về đúng C&B, bản lương không đổi. | FIN-01 |
| FR-PAY12-17 | P1 · 3 | Trang Đối soát cuối kỳ với 5 phép kiểm, lọc “Chỉ dòng lệch / Chờ ngân hàng / Thiếu chứng từ / Chưa hạch toán”; không tạo bút toán tự cân đối. | TC-37, TC-38. | FIN-01, FIN-03 |
| FR-PAY12-18 | P1 · 3 | Ánh xạ mã khoản → tài khoản/bộ phận/dự án theo pháp nhân và hiệu lực; phân bổ đủ 100%; xem trước bút toán Nợ = Có; gửi lại không ghi hai lần. | TC-37 (6/4 triệu; 110% bị chặn), TC-38. | FIN-03; TT 99/2025 — **Chờ xác nhận chế độ kế toán** |
| FR-PAY12-19 | P0 · 3 | Vai trò Kế toán lương, Kế toán trưởng/duyệt chi tách khỏi C&B; người lập lô không duyệt lô; kiểm ở phía dịch vụ. | TC-28, TC-02. | FIN-04 |

Bảng chuyển trạng thái, hợp đồng API và lược đồ dữ liệu chi tiết cho FR-PAY12-13…19 viết tiếp trên `docs/payroll-api.openapi.json` và `docs/payroll-schema-proposal.sql` hiện có sau khi CCB chấp thuận phạm vi.

##### 6. Mức sẵn sàng

| Khía cạnh | Kết luận |
|---|---|
| Giao diện | Đợt 1 phần lỗi/xác nhận: đạt trên Chrome headless. Chưa thiết bị thật, chưa UAT. |
| Nghiệp vụ | Luồng tính → duyệt → công bố → phiếu chạy được trên dữ liệu giả. Thiếu toàn bộ thanh toán, kế toán, bàn giao. |
| Số liệu | Khớp bộ mẫu đóng băng. Không phải bằng chứng đúng luật. |
| Bảo mật | Chỉ mô phỏng persona trên trình duyệt; chưa có kiểm quyền máy chủ. |
| Tuân thủ | Chưa xác minh. Các căn cứ ở mục 6 của yêu cầu (NĐ 293/2025, 399/2026, Luật TNCN sửa đổi, NĐ 253/2026, NĐ 320/2025 và 441/2026…) là đầu vào để Pháp chế tra nguyên văn; vòng này **chưa tra lại nguồn chính thức**. |
| Kết nối | Không có kết nối ngân hàng, phần mềm kế toán, cơ quan thuế. |
| Vận hành | Chưa sẵn sàng. Không dùng để trả lương thật. |

##### 7. Cần xác nhận

1. **CCB:** chấp thuận mở phạm vi CR-UPG-03 (thanh toán mô phỏng, đối soát, kế toán) hay giữ M26 ở mức tính – duyệt – phiếu.
2. **C&B:** phép hưởng lương có nhập riêng trong dữ liệu kỳ không; danh sách “ngoại lệ còn mở” trên bản xác nhận cần thêm loại nào ngoài thắc mắc.
3. **Kế toán trưởng:** chế độ kế toán áp dụng cho DEMO-VN; mẫu tệp ngân hàng/phần mềm kế toán đích.
4. **Pháp chế:** xác minh căn cứ của FR-PAY12-10, 11, 15 trước khi đưa vào bộ quy tắc.
5. **Chủ nghiệp vụ:** vấn đề P0 tồn từ v2.1 về việc HR Admin, C&B, Điều hành thấy công của E001 (TC-01).


---

#### Phần bổ sung v1.2.1 · Prompt giao Dev và QA (18/12/2026 chiều)

**Bản dựng:** nhánh `payroll-v1.2`, commit kế tiếp `fad6526`, dựng lại từ `main@1a7fe87` bằng `node scripts/build-upgrade.cjs`. **Kết quả:** `npm test` 277/277 · `npm run check` 616 · Chrome headless: P0 23/23 lượt (bản gốc rò công E001 ở mọi lượt của E003, E008, E006), PAY-BUG-01 20/20.
**Giới hạn chung:** bản mẫu chạy hoàn toàn trên trình duyệt (localStorage), không có máy chủ, không có yêu cầu mạng. Mọi kiểm soát quyền là kiểm soát ở **lớp dữ liệu giả**; bảo vệ phía máy chủ **chưa kiểm chứng**.

##### 8. P0 · Trang “Hôm nay” hiện công E001 cho người khác

**Nguyên nhân đã xác minh trong mã.** Bộ mẫu chỉ có **một** bản ghi công `state.attendance` và một danh sách ca `state.shifts`, không gắn mã nhân viên; cả hai là của E001. View `attendance` (ops.js) hiển thị bản ghi này cho mọi vai trò, và `app.js` thêm dải “Đang xem: Nguyễn Minh Anh (E001)” cho người xử lý. Ô “Ca hôm nay” ở Tổng quan dùng nhánh khác nên báo “chưa có ca” → hai màn mâu thuẫn. Không có cơ chế tự chọn bản ghi đầu tiên hay người từng xem; lỗi nằm ở chỗ dữ liệu không có chủ sở hữu.

**Cách sửa.**
- `src/upgrade/attendance-scope.js` (mới): lớp dữ liệu `read(C, nhânViên, mụcĐích)` với bốn mục đích `self`, `reconcile`, `approval`, `export`. Trang cá nhân chỉ đọc `self` = nhân viên liên kết với tài khoản đang đăng nhập. `reconcile` cần quyền C&B **và** phân công nhóm (`reconAssignments`), thu hồi là mất quyền; HR Admin và Điều hành không có quyền đọc mặc nhiên; `export` chưa có luồng nên luôn từ chối. Mọi lần đọc người khác ghi `attendanceAccessLog` gồm `at, by, target, purpose, result`, **không** có giờ công hay số tiền. Trả bản sao để giao diện không giữ tham chiếu dữ liệu người khác.
- Trang Hôm nay phân biệt 4 trạng thái: chưa liên kết hồ sơ nhân sự · chưa có lịch (“Bạn chưa có lịch làm việc hôm nay”) · có lịch chưa ghi công · đã ghi công. E001 giữ nguyên toàn bộ luồng cá nhân (vào/ra ca, sửa công). Các vai trò khác chỉ hiển thị, vì việc tự chấm công của quản lý vẫn chờ quyết định (xung đột ghi ở biên bản giao diện v3). C&B có nút “Mở Đối soát kỳ công” thay cho xem hộ.
- `src/upgrade/app.js`: bỏ dải “Đang xem” khỏi Hôm nay (giữ ở Nghỉ phép, Ghi thời gian). `src/upgrade/upgrade.js`: ô “Ca hôm nay” ở Tổng quan đọc cùng lớp dữ liệu → hai màn đồng nhất.
- Đổi tài khoản: `resetSession` có sẵn đóng hộp thoại và vẽ lại đồng bộ; không có yêu cầu bất đồng bộ nên không có kết quả “về muộn” để hủy.

**Ca kiểm thử đã đổi mục đích.** `UXV21-SCOPE-01` trước đây **yêu cầu** người xử lý thấy dải “Đang xem E001” ở Hôm nay; nay đổi thành không vai trò nào thấy, hai trang còn lại giữ nguyên.

**Hoàn tác.** `git revert` commit v1.2.1, hoặc gỡ mục 7 trong `scripts/build-upgrade.cjs` và dựng lại.

**Còn mở (không thuộc lần sửa này, đã kiểm 18/12):** với HR Admin, C&B, Điều hành — Nghỉ phép và Ghi thời gian hiện dữ liệu E001 kèm dải “Đang xem”; **Lịch** hiện dữ liệu E001 **không có** dải “Đang xem”. Cần người phụ trách phân quyền quyết định các màn này là màn đội hay màn cá nhân.

##### 9. PAY-UX-04 · Tách Dữ liệu kỳ khỏi Hồ sơ lương

**Hiện trạng đã xác minh.** `state.payrollInternal.profiles` chứa cả dữ liệu dài hạn lẫn phát sinh tháng 12 (10.560 phút, ATT-DEMO-202612-V1, 120 phút OT, thưởng 2.000.000, hoàn chi 500.000, hoàn ứng 1.000.000). `pay-new` sao chép nguyên `profiles` vào kỳ mới, và hộp tạo kỳ điền sẵn mã công tháng 12 → kỳ 01/2027 **sẽ** mang phát sinh tháng 12 nếu người lập không tự xóa. Chưa ghi nhận trả trùng thực tế.

**Cách sửa** (`src/upgrade/payroll-period-data.js`, mới; engine không đổi):
- Mô hình lưu: `profiles` chỉ giữ dữ liệu dài hạn + `effectiveFrom/effectiveTo/history`; `periodInputs[YYYY-MM][mãNV]` giữ phát sinh theo kỳ, có `status` (CONFIRMED/UNCONFIRMED), `origin` (MIGRATED/IMPORT) và `lines[]` với mã giao dịch nguồn; `run.input` vẫn là ảnh chụp lúc lập kỳ.
- Chuyển đổi dữ liệu cũ: chạy một lần khi mở bất kỳ màn/hành động nào của M26; có chạy thử (`migrate({dryRun:true})` không đổi dữ liệu); chỉ gán khi đọc được kỳ từ mã nguồn công `ATT-DEMO-YYYYMM-…`, dòng mơ hồ vào `migrationPending`; báo cáo trước/sau theo kỳ, người, tổng tiền (`balanced`); giữ `profilesBeforeMigration` để hoàn tác (`HRMPayrollPeriod.rollback`); chạy lại không nhân đôi; không chạm bản đã tính/duyệt/công bố.
- Hồ sơ lương: bảng và biểu mẫu chỉ còn lương, phụ cấp định kỳ, căn cứ bảo hiểm, vùng, cư trú thuế, người phụ thuộc. Mỗi lần lưu tạo phiên bản mới từ “Áp dụng từ ngày”, bắt buộc căn cứ/lý do, đóng phiên bản cũ đến ngày trước đó; từ chối ngày áp dụng không sau phiên bản hiện tại (chống chồng thời gian).
- Lập kỳ: chỉ lấy `periodInputs` của đúng kỳ. Từ chối mã công thuộc kỳ khác (“Mã bản công ATT-DEMO-202612-V1 thuộc kỳ 12/2026, không dùng cho kỳ 01/2027”). Kỳ chưa có nguồn: tạo bản nháp ở bước Chuẩn bị, phút công để **trống** (không phải 0), tiền phát sinh 0 có nhãn “Chưa có nguồn công”, không mang cờ xác nhận cũ.
- Tính: chặn khi có người thiếu nguồn công hoặc chính sách không phủ kỳ (“Dừng ở Chuẩn bị; không tự kéo dài chính sách mẫu”).
- Nhập phát sinh: `importLines(C, kỳ, dòng)` chống ghi nhận lần hai theo `sourceTxId`, báo dòng lỗi.
- Phân đoạn lương theo hiệu lực: `salarySegments(hồSơ, ngàyCông)` chia theo phiên bản hồ sơ, ngày giáp ranh thuộc phiên bản mới.

**Ca kiểm thử cũ đã điều chỉnh.** Bộ khởi động kiểm thử không còn giả định hồ sơ có dữ liệu OT. `PAY-WF-16` trước đây dựng kỳ 10/2026 bằng **mã công tháng 12** (đúng loại lỗi cần chặn); nay nạp dữ liệu kỳ 10 riêng (ATT-DEMO-202610-V1), mục đích kiểm thử giữ nguyên.

**Chưa làm:** màn “Kỳ lương → Chuẩn bị → Dữ liệu kỳ” riêng (nhập/đồng bộ tệp trên giao diện, bằng chứng, người phụ trách từng dòng); bộ lọc “Chỉ dòng lỗi”, “Thay đổi so với lần trước”; tự sinh phân đoạn lương khi lập kỳ từ lịch sử hồ sơ (hiện mới có hàm và ca kiểm thử); thu hồi tạm ứng theo số dư có chứng từ; đánh dấu kỳ nháp cần tính lại khi hồ sơ đổi. **C&B cần xác nhận:** dữ liệu nào được kế thừa định kỳ, cách xử lý dòng cũ chưa rõ kỳ.

##### 10. Bảng HOT-01 đến HOT-16

| Mã | Trạng thái | Bằng chứng / lý do |
|---|---|---|
| HOT-01 | **Đạt** | `attendance-scope.test.cjs` HOT-01 (E003, E008, E006; mở thẳng, Tổng quan, tải lại); Chrome `p0-today.cjs` 8/8 lượt. Bản gốc: không đạt cả 6 lượt của 3 vai trò. |
| HOT-02 | **Đạt một phần** | Đổi E001→E008→E003→E006→E001, đọc nội dung ngay sau khi đổi, Quay lại/Tiến: 15/15 lượt Chrome + VM. Điều kiện “trang đang tải chậm” **không tái hiện được** vì bản mẫu vẽ đồng bộ, không có yêu cầu mạng; cần chạy lại khi có API. |
| HOT-03 | **Đạt** (VM) | E003 thấy 09:12, E008 “Bạn chưa có lịch làm việc hôm nay”, E006 “chưa liên kết hồ sơ nhân sự”; Tổng quan E003 khớp; E001 giữ 08:27. Chưa chụp trình duyệt cho bộ giả này. |
| HOT-04 | **Đạt một phần** | Lớp dữ liệu: phân công → đọc được, thu hồi → bị từ chối; HR Admin, Điều hành bị từ chối; `export` bị từ chối; nhật ký không có nội dung công. **Chưa có** màn danh sách/chi tiết công từng người trong Đối soát kỳ công và không có máy chủ để kiểm. |
| HOT-05 | **Đạt** | `payroll-period.test.cjs` HOT-05. |
| HOT-06 | **Đạt một phần** | Phiên bản hồ sơ 20 triệu từ 01/12 → 24 triệu từ 16/12, ngày 16 thuộc bản mới, bản cũ giữ trong lịch sử, chồng thời gian bị chặn; engine tính 22.000.000 đ. Việc tự sinh phân đoạn khi lập kỳ **chưa nối**. Kỳ thử dời sang 12/2026 (engine yêu cầu ngày phân đoạn nằm trong kỳ của bộ mẫu). |
| HOT-07 | **Đạt** (VM) | Nạp cùng 2 chứng từ hai lần → 2 thêm, 0 lần hai; đổi lựa chọn kỳ rồi quay lại, bản V2 không đổi; chuyển đổi lại dữ liệu cũ → V2 12/2026 vẫn 3 phiếu, thực nhận 117.101.900 đ; hoàn tác được. |
| HOT-08 | **Chờ quyết định** | Engine hiện **chặn** OT đêm (`NIGHT`), không tính được. Cần Pháp chế xác nhận quy tắc mục 11.1 trước khi cấu hình. Chưa chạy. |
| HOT-09 | **Chưa chạy** | Chưa có bộ chia đoạn thời gian theo mốc 22:00/00:00/06:00 và loại ngày. |
| HOT-10 | **Chờ quyết định** | Lựa chọn miễn thuế OT trong prototype vẫn là công tắc; quy tắc mục 11.2 chờ Pháp chế. Chưa chạy. |
| HOT-11 | **Chờ quyết định** | Khấu trừ bồi thường hiện chỉ có trường số tiền + mã căn cứ; chưa có hạn mức tháng và số đã trừ. Chưa chạy. |
| HOT-12…16 | **Chờ quyết định CCB** | CR-UPG-03 chưa được duyệt; chưa có mã nào cho FIN-01…04. Chưa chạy. |

Hồi quy liên quan trong TC-01…44 của v1.2: TC-01 chuyển sang **Đạt một phần** (Hôm nay đạt, ba màn còn mở); TC-11, TC-27 vẫn **Chưa chạy**; TC-06, TC-07 chạy lại đạt sau chuyển đổi (V12-TC06, V12-TC07). Các ca khác giữ trạng thái ở mục 4.1.

##### 11. Bổ sung mục 6 của prompt v1.2 · Quy tắc chờ Pháp chế xác nhận

Phạm vi: chỉ ba nhóm dưới đây. Mỗi phiên bản quy tắc lưu: mã, văn bản, điều/khoản, URL chính thức, đối tượng, hiệu lực, kỳ áp dụng, người xác nhận, mã ca thử, trạng thái. **Vòng này chưa đọc lại văn bản gốc**; nội dung dưới đây là yêu cầu cấu hình lấy từ prompt, trạng thái “Chờ xác minh pháp lý”. Khi thiếu căn cứ: giữ nguyên dữ liệu gốc, nêu trường cần bổ sung, chặn chốt kết quả bị ảnh hưởng, không xóa giờ làm thực tế.

###### 11.1. Ca đêm và làm thêm (BLLĐ Đ.98, 106, 107; NĐ 145/2020 Đ.55–57)

| Mã | Quy tắc đề xuất | Ca thử |
|---|---|---|
| LR-NIGHT-01 | Chia thời gian làm việc theo giờ Việt Nam tại 22:00, 00:00, 06:00, khi đổi loại ngày và khi chuyển giữa giờ thường/làm thêm; trừ thời gian nghỉ không hưởng lương; loại ngày theo lịch từng người (không mặc định Chủ nhật là nghỉ tuần). | HOT-09: ca 21:30–06:30, nghỉ 01:00–01:30 → 450 phút đêm + 60 phút ngày; đổi ngày kế tiếp thành ngày lễ, tổng phút không đổi. |
| LR-NIGHT-02 | Giờ đêm trong ca bình thường: cộng thêm tối thiểu 30% trên đơn giá giờ ngày thường; không tự gắn là làm thêm. | HOT-08 nhánh 3: +30.000 đ/giờ với đơn giá 100.000 đ. |
| LR-OT-01 | Mức tối thiểu làm thêm 150% / 200% / 300% theo ngày thường / nghỉ tuần / lễ, Tết, ngày nghỉ hưởng lương; xử lý riêng tiền ngày lễ cho người hưởng lương ngày; tách phần lương gốc đã nằm trong lương tháng. | TC-17. |
| LR-OT-02 | Làm thêm ban đêm = mức làm thêm + 30% đêm + thành phần 20% trên tiền lương giờ ban ngày tương ứng; ngày thường cần biết đã làm thêm ban ngày trước đó chưa. | HOT-08: 200.000 đ (chưa làm thêm ngày) / 210.000 đ (đã làm thêm ngày). |
| LR-OT-03 | Cảnh báo điều kiện làm thêm (đồng ý, giới hạn) tách khỏi ghi nhận giờ và quyền hưởng. | TC-12. |

###### 11.2. Thuế TNCN của tiền làm thêm, làm đêm (NĐ 253/2026 Đ.26 khoản 1, 3; Đ.69 điểm a khoản 1; giải đáp Bộ Tài chính)

| Mã | Quy tắc đề xuất | Ca thử |
|---|---|---|
| LR-PIT-OT-01 | Cá nhân cư trú, tiền lương tiền công: xét từ kỳ tính thuế 2026 (nghị định hiệu lực 01/07/2026). Tiền trả cho giờ làm thêm đủ điều kiện được miễn **trong mức luật định**; phần vượt cộng vào thu nhập chịu thuế. Bỏ mặc định “chỉ miễn phần chênh với giờ thường” cho mọi kỳ. | HOT-10: trả 180.000 đ, miễn 150.000 đ, +30.000 đ vào thu nhập chịu thuế; **không** hiển thị 30.000 đ là số thuế. |
| LR-PIT-OT-02 | Lưu bảng kê giờ và tiền đã trả, hoặc chứng minh bằng bảng lương, chấm công, hợp đồng, chứng từ; hiển thị từng khoản đã trả / được miễn / chịu thuế / căn cứ. Thiếu bằng chứng → phần miễn “Chờ xác minh”, không tự miễn. | HOT-10 nhánh thiếu bằng chứng. |
| LR-PIT-OT-03 | Giờ làm thêm trùng giờ đêm chỉ ghi miễn một lần trên cùng khoản. Ca đêm theo lịch bình thường: chờ Pháp chế xác nhận trước khi cấu hình. Không suy rộng sang người không cư trú. | HOT-10 nhánh ca đêm theo lịch; TC-19, TC-22. |

###### 11.3. Khấu trừ bồi thường thiệt hại (BLLĐ Đ.102, Đ.127 khoản 2, Đ.129)

| Mã | Quy tắc đề xuất | Ca thử |
|---|---|---|
| LR-DMG-01 | Chỉ khấu trừ khi có căn cứ, hồ sơ xử lý và lý do người lao động được biết; không phạt tiền, không cắt lương thay kỷ luật. | TC-25. |
| LR-DMG-02 | Hạn mức tháng = 30% tiền lương thực trả sau BHXH, BHYT, BHTN bắt buộc và thuế TNCN; theo dõi số đã trừ trong tháng và dư còn lại; chặn đề xuất vượt, hiển thị phần vượt; **không** tự khấu trừ kể cả khi còn hạn mức. Tách thuế, bảo hiểm, tạm ứng, khoản khác theo căn cứ riêng. | HOT-11: cơ sở 20.000.000 → hạn mức 6.000.000; đã trừ 4.500.000 → còn 1.500.000; đề xuất 2.000.000 bị chặn, vượt 500.000. TC-24. |

##### 12. CR-UPG-03 · Phương án trình CCB

**Câu đề nghị biểu quyết:** Cho phép xây dựng và kiểm thử FIN-01 đến FIN-04 trên môi trường cô lập với dữ liệu giả, mặc định tắt ngoài demo. Loại khỏi lần duyệt này: chuyển tiền, kết nối ngân hàng, tạo tệp chi có thể dùng thật, ghi sổ, cấp quyền sản xuất và thay đổi phạm vi CR-UPG-01/02.

**Về nguồn của FR-PAY12-01…19.** Bản duy nhất có trong kho là **mục 5 của chính biên bản này**, do Claude soạn ngày 18/12/2026 ở vòng v1.2, trạng thái **Đề xuất**, chưa có tác giả nghiệp vụ, chưa ai duyệt. Không có bản nào khác trong kho dự án hay Project để đối chiếu. Vì vậy không coi 19 mã này là yêu cầu gốc, không báo 19/19; khi CCB mở phạm vi, BA chủ trì cần soạn lại hoặc xác nhận từng mã (màn hình, quyền, điều kiện trước, ngoại lệ, tiêu chí, ca thử).

**Thiết kế đề xuất sau khi được duyệt** (chưa triển khai, chưa có mã):
- Điểm vào **Bàn giao kế toán** trong chi tiết phiên bản lương đã duyệt; không gian theo kỳ, ưu tiên số tiền lệch, người xử lý, hành động tiếp theo; nhãn cố định “Mô phỏng · Không chuyển tiền”; bốn trạng thái tách riêng: duyệt lương, công bố phiếu, thanh toán, ghi sổ.
- FIN-01 Bàn giao · FIN-02 Lô chi và đối soát · FIN-03 Kế toán · FIN-04 Phân quyền: hành vi và điều kiện kiểm soát theo bảng mục 5 của prompt v1.2.1.
- Dữ liệu giả: mã nghiệp vụ giả (ví dụ `OBL-DEMO-202612-E001-V2`, `BATCH-DEMO-…`, `SEND-DEMO-…`); **không** điền sẵn số tài khoản kế toán hay số tài khoản ngân hàng.
- Kịch bản nghiệm thu dự kiến HOT-12…16 trên bản V2 12/2026 (E001 29.453.864 · E002 14.973.636 · E005 72.674.400 · tổng 117.101.900 đ).

**Kế toán trưởng cần chốt:** chế độ kế toán theo pháp nhân và niên độ; danh mục tài khoản; ánh xạ từng mã khoản; trung tâm chi phí; quy tắc phân bổ; kỳ khóa. **Ngân hàng cần cung cấp:** mã phiên bản mẫu tệp gửi và trả kết quả đã ẩn dữ liệu, thứ tự cột, kiểu dữ liệu, mã hóa, định dạng ngày và tiền, quy tắc mã tham chiếu, tổng kiểm soát, mã lỗi, quy trình duyệt.

##### 13. Ba kết luận

1. **P0:** Đã sửa và đã kiểm thử ở trang Hôm nay (VM + Chrome, có bằng chứng trước/sau). **Chưa đóng lỗi:** cần QA và người phụ trách phân quyền xác nhận bằng chứng; ba màn Lịch, Nghỉ phép, Ghi thời gian vẫn hiện công E001 cho người xử lý; chưa có kiểm soát phía máy chủ.
2. **Đánh giá trên dữ liệu giả:** dùng được cho Đợt 1 v1.2 và hai hạng mục v1.2.1. Số mẫu đóng băng giữ nguyên. HOT-08…16 chưa chạy (chờ Pháp chế / CCB), không tính là đạt.
3. **Điều kiện còn thiếu để vận hành:** máy chủ và kiểm quyền phía dịch vụ; màn Dữ liệu kỳ đầy đủ; quy tắc pháp lý đã được Pháp chế xác minh; quyết định CCB cho FIN; cấu hình kế toán, ngân hàng thật; UAT với C&B và kế toán. Đạt toàn bộ ca mô phỏng **không** cấp phép trả lương thật.
