# Bằng chứng pháp lý — module Payroll nội bộ Việt Nam

**Mốc đối chiếu: 03/12/2026 (Asia/Ho_Chi_Minh). Trạng thái: phục vụ phát triển/demo; chưa được Pháp chế, CFO hoặc chủ nghiệp vụ phê duyệt vận hành.**

## 1. Phạm vi và kết luận triển khai

MVP dành cho công dân Việt Nam đã xác minh cư trú thuế, HĐLĐ từ đủ 3 tháng đang còn hiệu lực tại thời điểm chi trả, hưởng lương gross tháng bằng VND, tham gia bảo hiểm bắt buộc thông thường. Đề xuất demo giới hạn kỳ bảo hiểm 07–12/2026 và ngày nhận/chi trả trong năm2026. Mọi hạn chế dưới đây là ranh giới phần mềm, không phải ngoại lệ pháp luật.

Điểm phải sửa nếu kế thừa công thức cũ: dùng biểu PIT5 bậc và giảm trừ15,5/6,2 triệu; trần SI/HI50,6 triệu từ01/07/2026; trần UI riêng theo vùng; miễn PIT khoản OT hợp lệ theo NĐ253; tách paymentDate khỏi workPeriod/insuranceMonth.

## 2. Tham số demo đã có căn cứ

| Tham số | Đề xuất cấu hình | Căn cứ |
|---|---|---|
| PIT tháng | 5/10/20/30/35%; ngưỡng10/30/60/100 triệu | PAY-LEG-001 |
| Gia cảnh | Bản thân15.500.000; mỗi phụ thuộc đủ điều kiện6.200.000 | PAY-LEG-002 |
| BHXH NLĐ/NSDLĐ | 8% /17%; TNLĐ tách riêng | PAY-LEG-007,012 |
| BHYT NLĐ/NSDLĐ | 1,5% /3% | PAY-LEG-009 |
| BHTN NLĐ/NSDLĐ | 1% /1% | PAY-LEG-010 |
| TNLĐ NSDLĐ thường | 0,5%, không trừ NLĐ | PAY-LEG-012 |
| Reference từ01/07/2026 | 2.530.000; trần SI/HI50.600.000 | PAY-LEG-008 |
| Minimum vùng I/II/III/IV | 5.310.000 /4.730.000 /4.140.000 /3.700.000 | PAY-LEG-011 |
| Trần UI I/II/III/IV | 106.200.000 /94.600.000 /82.800.000 /74.000.000 | PAY-LEG-010,011 |
| OT ban ngày | 150% /200% /300% theo loại ngày | PAY-LEG-014 |

Các tỷ lệ không có nghĩa lấy10,5% và21,5% nhân mọi gross: từng quỹ có căn cứ/trần/đối tượng riêng. Người dùng cần nhìn được từng dòng đóng của NLĐ và chi phí NSDLĐ.

## 3. Registry bằng chứng và tác động thiết kế

### PAY-LEG-001 — PIT: biểu lũy tiến 5 bậc

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Biểu tháng: đến 10 triệu: 5%; trên 10–30 triệu: 10%; trên 30–60 triệu: 20%; trên 60–100 triệu: 30%; trên 100 triệu: 35%.
- **Điều/khoản và vị trí:** Điều 9(2), Điều 29(2); PDF112 trang7 (pageno6): Điều9; trang15 (pageno14): Điều29
- **Hiệu lực/phạm vi áp dụng:** Kỳ thuế năm 2026
- **Giới hạn:** Chỉ cá nhân cư trú. Không áp thuế suất cao nhất lên toàn bộ thu nhập.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Cộng thuế từng phần; lưu taxableIncome, mỗi phần và taxParameterVersion.
- **Nguồn:** [L01 — Luật Thuế thu nhập cá nhân 109/2025/QH15, hợp nhất tại 112/VBHN-VPQH (2026)](https://xdcs.cdnchinhphu.vn/446259493575335936/2026/6/23/112-vbhn-vpqh-1782181883642194244110.pdf)

### PAY-LEG-002 — PIT: giảm trừ gia cảnh

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Bản thân 15,5 triệu/tháng; mỗi người phụ thuộc đủ điều kiện 6,2 triệu/tháng. Một người phụ thuộc chỉ được tính một lần cho một người nộp thuế.
- **Điều/khoản và vị trí:** Luật Điều 10; NQ Điều 1–2; NQ110 trang1; PDF112 trang7 (pageno6): Điều10
- **Hiệu lực/phạm vi áp dụng:** Từ kỳ thuế 2026
- **Giới hạn:** Phải có eligibility, đăng ký và khoảng thời gian áp dụng; đây không phải quyền giảm trừ dựa trên số người nhà tự khai chưa kiểm tra.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** MVP dùng dependentCount đã HR/Tax xác minh; lưu chứng cứ/hiệu lực trong bản production.
- **Nguồn:** [L01 — Luật Thuế thu nhập cá nhân 109/2025/QH15, hợp nhất tại 112/VBHN-VPQH (2026)](https://xdcs.cdnchinhphu.vn/446259493575335936/2026/6/23/112-vbhn-vpqh-1782181883642194244110.pdf); [L02 — Nghị quyết 110/2025/UBTVQH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/nq110cuaubtvqh.pdf)

### PAY-LEG-003 — PIT: nhận diện thời điểm thu nhập

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Thu nhập lương/công được xác định theo lúc chi trả hoặc nhận thu nhập; không suy ra từ tháng công.
- **Điều/khoản và vị trí:** Luật Điều 8(3); NĐ Điều 46; PDF112 trang6–7 (pageno5–6): Điều8; NĐ253 trang35–36
- **Hiệu lực/phạm vi áp dụng:** Kỳ thuế 2026
- **Giới hạn:** Chi nhiều đợt hoặc nhiều kỳ công trong cùng tháng chi trả phải xét tổng thu nhập tháng. Payout sau chấm dứt HĐLĐ có cách khấu trừ riêng.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Tách workPeriod, insuranceMonth, incomePaymentDate. Nếu MVP chưa cộng dồn pay-month: chặn nhiều run cho cùng employer/employee/pay-month; không giảm trừ lặp.
- **Nguồn:** [L01 — Luật Thuế thu nhập cá nhân 109/2025/QH15, hợp nhất tại 112/VBHN-VPQH (2026)](https://xdcs.cdnchinhphu.vn/446259493575335936/2026/6/23/112-vbhn-vpqh-1782181883642194244110.pdf); [L03 — Nghị định 253/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/253m-ndcp.signed.pdf)

### PAY-LEG-004 — PIT: cơ sở tính và khấu trừ

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** PIT lương cư trú tính trên thu nhập chịu thuế sau các khoản giảm trừ hợp lệ; khấu trừ theo thu nhập tính thuế tháng và biểu lũy tiến.
- **Điều/khoản và vị trí:** Luật Điều 8(1),(2); NĐ Điều 46 và Điều 50(1); NĐ trang 35–36, 40
- **Hiệu lực/phạm vi áp dụng:** 2026
- **Giới hạn:** MVP HĐLĐ từ đủ 3 tháng đang còn quan hệ lao động tại thời điểm chi trả. Không mặc nhiên trừ phần bảo hiểm NSDLĐ.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Chỉ hỗ trợ khấu trừ BHXH/BHYT/BHTN NLĐ và gia cảnh trong MVP; hỗ trợ y tế/giáo dục/pension/charity phải tách rule đã thẩm định.
- **Nguồn:** [L01 — Luật Thuế thu nhập cá nhân 109/2025/QH15, hợp nhất tại 112/VBHN-VPQH (2026)](https://xdcs.cdnchinhphu.vn/446259493575335936/2026/6/23/112-vbhn-vpqh-1782181883642194244110.pdf); [L03 — Nghị định 253/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/253m-ndcp.signed.pdf)

### PAY-LEG-005 — PIT: miễn thuế tiền OT và làm đêm

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Tiền lương/công làm đêm, làm thêm giờ phù hợp pháp luật lao động được miễn; NSDLĐ lập bảng kê thời gian và tiền trả.
- **Điều/khoản và vị trí:** Luật Điều 4(8); NĐ Điều 26; NĐ253 trang 21
- **Hiệu lực/phạm vi áp dụng:** Kỳ thuế lương/công cư trú 2026
- **Giới hạn:** Không sử dụng mặc định cơ chế cũ chỉ miễn phần chênh lệch OT. Điều kiện pháp lý phải được chứng minh; night OT chưa hỗ trợ phải chặn.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Mỗi OT line cần ngày, loại ngày, giờ, approval/time evidence, lawful flag. Thiếu chứng cứ: REVIEW_REQUIRED, không ngầm miễn thuế.
- **Nguồn:** [L01 — Luật Thuế thu nhập cá nhân 109/2025/QH15, hợp nhất tại 112/VBHN-VPQH (2026)](https://xdcs.cdnchinhphu.vn/446259493575335936/2026/6/23/112-vbhn-vpqh-1782181883642194244110.pdf); [L03 — Nghị định 253/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/253m-ndcp.signed.pdf)

### PAY-LEG-006 — PIT: HĐLĐ ngắn hạn, kết thúc HĐLĐ ngoài MVP

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Nhánh không HĐLĐ hoặc HĐLĐ dưới 3 tháng, gồm khoản trả cho người đã chấm dứt HĐLĐ, có cơ chế 10% khi mức chi trả đạt ngưỡng quy định.
- **Điều/khoản và vị trí:** Điều 50(2); Trang 40
- **Hiệu lực/phạm vi áp dụng:** NĐ từ 01/07/2026, quy tắc áp dụng xem Điều 68
- **Giới hạn:** Không triển khai nhánh này trong MVP; cần Tax owner đối chiếu trường hợp cụ thể và thời điểm chuyển tiếp.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Block SHORT_CONTRACT, POST_TERMINATION_PAYMENT và NON_RESIDENT; không ép vào công thức cư trú dài hạn.
- **Nguồn:** [L03 — Nghị định 253/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/253m-ndcp.signed.pdf)

### PAY-LEG-007 — BHXH: tỷ lệ và thành phần lương đóng

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** NLĐ 8%; NSDLĐ 3% quỹ ốm đau/thai sản và 14% hưu trí/tử tuất. Căn cứ gồm lương, phụ cấp và khoản bổ sung trả ổn định, thường xuyên theo thỏa thuận.
- **Điều/khoản và vị trí:** Điều 31(1)(b),(đ), 33(1), 34(1); Công báo trang 25–28
- **Hiệu lực/phạm vi áp dụng:** 01/07/2025
- **Giới hạn:** Mức này chưa gồm TNLĐ/BNN. Căn cứ đóng không mặc nhiên bằng gross thực trả đã giảm theo công.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Lưu insuranceSalary riêng, salary-component classification, hợp đồng hiệu lực và proof. Không cho admin tự đặt base tùy ý ngoài quy tắc.
- **Nguồn:** [L04 — Luật Bảo hiểm xã hội 41/2024/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf#page=1)

### PAY-LEG-008 — Mức tham chiếu và trần BHXH/BHYT H2 2026

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Từ 01/07/2026, mức cơ sở/tham chiếu 2.530.000 đồng; 20 lần là 50.600.000 đồng.
- **Điều/khoản và vị trí:** BHXH Điều 31(1)(đ); NĐ158 Điều7; NĐ161 Điều3(2); BHYT Điều14(5) và chuyển tiếp Luật51/2024; NĐ161 trang 2; NĐ158 trang 6; BHYT Công báo trang 43
- **Hiệu lực/phạm vi áp dụng:** 01/07/2026
- **Giới hạn:** Không dùng 2,34 triệu/46,8 triệu cho kỳ bảo hiểm tháng12/2026. Không xử lý truy đóng kỳ cũ bằng tham số mới mà chưa có rule.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Demo chỉ hỗ trợ insuranceMonth 2026-07 đến 2026-12; kỳ khác trả UNSUPPORTED_LEGAL_PERIOD.
- **Nguồn:** [L04 — Luật Bảo hiểm xã hội 41/2024/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf#page=1); [L05 — Nghị định 158/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/158-ndcp.signed.pdf); [L06 — Nghị định 161/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/5/161-ndcp.signed.pdf); [L07 — Luật Bảo hiểm y tế, hợp nhất tại 40/VBHN-VPQH ngày 16/03/2026](https://congbaocdn.chinhphu.vn/180507251028987904/2026/3/31/minh-gui-mergecong-bao-so-172-ngay-31-03-47087signed-1774926218786452481435.pdf#page=27)

### PAY-LEG-009 — BHYT: tỷ lệ và căn cứ

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Mức đóng tổng 4,5%, NSDLĐ chịu 2/3 và NLĐ 1/3; căn cứ lương HĐLĐ, trần 20 lần mức tham chiếu.
- **Điều/khoản và vị trí:** Luật Điều14(2),(5); NĐ188 Điều6(1); NĐ188 trang 7; VBHN40 Công báo trang 42–43
- **Hiệu lực/phạm vi áp dụng:** NĐ188 từ15/08/2025; trần mới từ01/07/2026
- **Giới hạn:** Nghỉ ốm, thai sản, nhiều hợp đồng và đối tượng đặc thù cần xét riêng.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Không dùng một cờ miễn cả SI/HI/UI cho mọi loại nghỉ.
- **Nguồn:** [L07 — Luật Bảo hiểm y tế, hợp nhất tại 40/VBHN-VPQH ngày 16/03/2026](https://congbaocdn.chinhphu.vn/180507251028987904/2026/3/31/minh-gui-mergecong-bao-so-172-ngay-31-03-47087signed-1774926218786452481435.pdf#page=27); [L08 — Nghị định 188/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/188-ndcp.signed.pdf)

### PAY-LEG-010 — BHTN: tỷ lệ và trần độc lập

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** NLĐ và NSDLĐ mỗi bên 1%; trần lương đóng bằng 20 lần lương tối thiểu tháng theo vùng tại thời điểm đóng.
- **Điều/khoản và vị trí:** Luật Điều33,34; NĐ374 Điều3; Luật Công báo trang44–45; NĐ374 trang2
- **Hiệu lực/phạm vi áp dụng:** 01/01/2026
- **Giới hạn:** Không dùng trần BHXH/BHYT cho BHTN. Có trường hợp giảm phần NSDLĐ cho tuyển mới người khuyết tật; ngoài MVP.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Lưu region và regionEffectiveDate; mức trần phải có source/version riêng.
- **Nguồn:** [L09 — Luật Việc làm 74/2025/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-74-2025-qh15-45562-57700?format=pdf#page=1); [L10 — Nghị định 374/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/374-1.signed.pdf)

### PAY-LEG-011 — Lương tối thiểu vùng 2026

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Lương tháng I/II/III/IV: 5.310.000; 4.730.000; 4.140.000; 3.700.000 đồng.
- **Điều/khoản và vị trí:** Điều3,4 và Phụ lục địa bàn; Trang2
- **Hiệu lực/phạm vi áp dụng:** 01/01/2026
- **Giới hạn:** Địa bàn phải theo nơi hoạt động/Phụ lục; có quy định chuyển tiếp bảo toàn mức có lợi. Chưa kiểm tra một địa điểm cụ thể của khách hàng.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** HR/Legal duyệt region; kiểm tra lương công việc/chức danh cho thời giờ bình thường, không so gross thực trả tháng thiếu công một cách máy móc.
- **Nguồn:** [L11 — Nghị định 293/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/293-cp.signed.pdf)

### PAY-LEG-012 — TNLĐ/BNN phần NSDLĐ

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Tỷ lệ thông thường 0,5% quỹ lương làm căn cứ đóng BHXH; 0,3% chỉ dành đối tượng đủ điều kiện, có phê duyệt giảm.
- **Điều/khoản và vị trí:** Điều4(1)(a),(b); Trang2
- **Hiệu lực/phạm vi áp dụng:** Mốc03/12/2026
- **Giới hạn:** MVP mặc định doanh nghiệp thường, không được mặc nhiên chọn giảm. NĐ424/2026 hiệu lực01/02/2027 không dùng trước hạn.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Tách dòng TNLĐ/BNN khỏi17% SI và khỏi phần trừ NLĐ; approvedReducedRateDecision bắt buộc nếu hỗ trợ0,3%.
- **Nguồn:** [L12 — Nghị định 58/2020/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2020/05/58.signed.pdf)

### PAY-LEG-013 — Tháng không hưởng lương và ngoại lệ bảo hiểm

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Nghỉ không hưởng lương từ14 ngày làm việc phát sinh quy tắc đóng khác; BHXH có ngoại lệ thỏa thuận và tháng đầu/nghỉốm.
- **Điều/khoản và vị trí:** BHXH Điều33(5),(6),34(3); Việc làm Điều33(4); BHXH Công báo trang27–28; Việc làm trang44
- **Hiệu lực/phạm vi áp dụng:** BHXH01/07/2025; BHTN01/01/2026
- **Giới hạn:** Không phải14 ngày lịch; thai sản/ốm/BHYT không xử lý bằng cùng một cờ.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** MVP chặn unpaidWorkingDays>=14, maternity/long sickness, multiple employment, pension recipient; cho HR xử lý riêng.
- **Nguồn:** [L04 — Luật Bảo hiểm xã hội 41/2024/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf#page=1); [L09 — Luật Việc làm 74/2025/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-74-2025-qh15-45562-57700?format=pdf#page=1)

### PAY-LEG-014 — OT ban ngày và base giờ

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Hệ số tối thiểu OT ngày thường150%, nghỉ tuần200%, lễ/ngày hưởng lương300%; lương ngày lễ được bảo toàn theo quy định.
- **Điều/khoản và vị trí:** BLLĐ Điều98(1); NĐ145 Điều55(1); BLLĐ Công báo trang61; NĐ145 trang33–34
- **Hiệu lực/phạm vi áp dụng:** BLLĐ01/01/2021; NĐ14501/02/2021
- **Giới hạn:** OT rate dùng tiền lương giờ thực trả đủ thành phần theo Điều55, không mặc nhiên chỉ basic, không luôn chia26.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Trong demo, otEligibleMonthlySalary và standardHours có nguồn hợp đồng/lịch; tách lương ngày lễ đã nằm trong lương tháng, tránh cộng trùng100%.
- **Nguồn:** [L13 — Bộ luật Lao động 45/2019/QH14, hợp nhất tại 18/VBHN-VPQH (2026)](https://congbao.cdnchinhphu.vn/180507251028987904/2026/3/5/cong-bao-so-131-ngay-28-02-47030_1772690728_signed.pdf#page=22); [L14 — Nghị định 145/2020/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2020/12/145.signed.pdf)

### PAY-LEG-015 — Làm đêm và OT đêm

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Ban đêm22:00–06:00; lương đêm thêm tối thiểu30%; OT đêm thêm20% theo cơ sở tiền lương ban ngày tương ứng.
- **Điều/khoản và vị trí:** BLLĐ Điều98(2),(3),106; NĐ145 Điều56–57; BLLĐ trang61,63; NĐ145 trang35–37
- **Hiệu lực/phạm vi áp dụng:** BLLĐ01/01/2021; NĐ14501/02/2021
- **Giới hạn:** Công thức phụ thuộc loại ngày và đã OT ban ngày hay chưa; không coi20% là cộng cố định lên basic cho mọi trường hợp.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** MVP chưa triển khai: UI không nhập; API/parser reject NIGHT_SHIFT hoặc NIGHT_OT; docs đánh dấu chưa hỗ trợ, không silently zero.
- **Nguồn:** [L13 — Bộ luật Lao động 45/2019/QH14, hợp nhất tại 18/VBHN-VPQH (2026)](https://congbao.cdnchinhphu.vn/180507251028987904/2026/3/5/cong-bao-so-131-ngay-28-02-47030_1772690728_signed.pdf#page=22); [L14 — Nghị định 145/2020/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2020/12/145.signed.pdf)

### PAY-LEG-016 — Bảng kê và thời điểm trả lương

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Lương phải trả đầy đủ, đúng hạn; mỗi lần có bảng kê lương/OT/đêm/khấu trừ. Lương tháng trả tháng hoặc nửa tháng theo mốc định kỳ thỏa thuận.
- **Điều/khoản và vị trí:** Điều94(1),95(2),(3),97(2); Công báo trang59–60
- **Hiệu lực/phạm vi áp dụng:** 01/01/2021
- **Giới hạn:** Payroll approved/locked không đồng nghĩa đã chuyển tiền.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Payslip phải có version, payDate, line items; trạng thái Paid chỉ qua reconciliation chứng từ, không qua nút tính.
- **Nguồn:** [L13 — Bộ luật Lao động 45/2019/QH14, hợp nhất tại 18/VBHN-VPQH (2026)](https://congbao.cdnchinhphu.vn/180507251028987904/2026/3/5/cong-bao-so-131-ngay-28-02-47030_1772690728_signed.pdf#page=22)

### PAY-LEG-017 — Khấu trừ bồi thường và tạm ứng

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** Bồi thường tài sản theo luật chịu giới hạn30% lương sau BH bắt buộc/PIT. Cấm phạt tiền/cắt lương thay kỷ luật; tạm ứng theo thỏa thuận là loại riêng.
- **Điều/khoản và vị trí:** Điều101(1),102(1)–(3),127(2); Công báo trang62,71
- **Hiệu lực/phạm vi áp dụng:** 01/01/2021
- **Giới hạn:** Không suy rộng30% cho mọi khoản trừ hoặc coi đó là quyền trừ tự do. Thu hồi advance cần chứng cứ và đối chiếu chính sách.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Tạm ứng cần chứng từ/đồng ý riêng; không field genericPenalty. Theo quyết định thiết kế bổ sung của root, engine có thể hỗ trợ damage>0 chỉ khi có damageDeductionEligibleWageBasis trướcBH/PIT đã phân loại/duyệt và evidenceRef riêng; không lấygross bao gồm mọi thưởng/hoànchi. TínhFLOOR trần30% sauBH/PIT, vượt thìreject, không tự cắt. UI chưa hỗ trợ nhập căn cứ bồi thường đầy đủ; production cần Pháp chế/CFO xác nhận.
- **Nguồn:** [L13 — Bộ luật Lao động 45/2019/QH14, hợp nhất tại 18/VBHN-VPQH (2026)](https://congbao.cdnchinhphu.vn/180507251028987904/2026/3/5/cong-bao-so-131-ngay-28-02-47030_1772690728_signed.pdf#page=22)

### PAY-LEG-018 — OT: điều kiện trước khi tính

- **Kết quả:** Đã xác minh văn bản gốc
- **Quy định:** OT cần điều kiện đồng ý và giới hạn giờ; ngoại lệ, ngành nghề được tổ chức đến300 giờ/năm có điều kiện riêng.
- **Điều/khoản và vị trí:** Điều107(2),(3); Công báo trang63–64
- **Hiệu lực/phạm vi áp dụng:** 01/01/2021
- **Giới hạn:** Không khẳng định bảng công hợp pháp chỉ vì có Manager approval.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** HR/Payroll cần nhận ngày giờ, loại ngày, employee consent và compliance status từ nguồn. Module lương không tự hợp pháp hóa OT quá giới hạn.
- **Nguồn:** [L13 — Bộ luật Lao động 45/2019/QH14, hợp nhất tại 18/VBHN-VPQH (2026)](https://congbao.cdnchinhphu.vn/180507251028987904/2026/3/5/cong-bao-so-131-ngay-28-02-47030_1772690728_signed.pdf#page=22)

### PAY-LEG-019 — Thay đổi năm2027 đã được ban hành

- **Kết quả:** Đã xác minh metadata; nội dung mới Cần Pháp chế đối chiếu
- **Quy định:** Có NĐ399/2026 về minimum effective01/01/2027; NĐ424/2026 về TNLĐ effective01/02/2027.
- **Điều/khoản và vị trí:** Metadata chính thức về ngày hiệu lực; Trang thuộc tính chính thức
- **Hiệu lực/phạm vi áp dụng:** Chưa có hiệu lực tại03/12/2026
- **Giới hạn:** Chưa đọc nội dung số liệu mới; Cần Pháp chế đối chiếu trước dùng2027.
- **Đề xuất yêu cầu cho dev (suy luận thiết kế):** Đặt supportedUntil cho demo; không coi bộ2026 có hiệu lực vĩnh viễn.
- **Nguồn:** [L15 — Nghị định 399/2026/NĐ-CP — cảnh báo phiên bản tương lai](https://chinhphu.vn/?classid=1&docid=220166&pageid=27160&typegroupid=4); [L16 — Nghị định 424/2026/NĐ-CP — cảnh báo phiên bản tương lai](https://vanban.chinhphu.vn/?classid=1&docid=220428&orggroupid=2&pageid=27160)

## 4. Trường dữ liệu và kiểm soát phải có

| Trường/kiểm soát | Nội dung cần thể hiện trong SRS |
|---|---|
| workPeriod | Kỳ công và thời gian hưởng lương; không dùng thay ngày thu nhập PIT |
| insuranceMonth | Tháng nghĩa vụ bảo hiểm; không tự prorate căn cứ theo công |
| incomePaymentDate | Ngày chi/nhận thu nhập thực tế; xác định rule PIT |
| legalParameterVersion | Nguồn điều/khoản, hiệu lực, jurisdiction, approver, approvedAt và hash/snapshot |
| salaryComponent | Taxable / SI-base / HI-base / UI-base / OT-base phân loại độc lập |
| dependentEligibility | Chứng cứ, tháng bắt đầu/kết thúc, chống trùng và chủ thể đăng ký |
| overtimeEvidence | Ngày/giờ, day-type, consent/approval, nguồn chấm công và trạng thái compliance |
| scope validation | Unsupported trả mã lỗi rõ; không tự bỏ dòng/nhập0 để tiếp tục |
| amount provenance | Gross → từng BH NLĐ → taxable/exempt/deductions → PIT → recovery → net; ERcost tách riêng |
| payslip/reconciliation | Approved/Locked/Published/Paid tách biệt, paid cần bằng chứng đối chiếu |

## 5. Cần xác minh hoặc ngoài MVP

| Nội dung | Trạng thái | Người xử lý | Cách xử lý |
|---|---|---|
| Rounding và phương pháp quy đổi lương tháng thiếu công | Cần Stakeholder quyết định | CFO + CHRO + Payroll Lead | Không có kết luận pháp luật rằng mọi doanh nghiệp luôn chia26 hoặc dùng một quy tắc làm tròn duy nhất. Đây là quy chế/hợp đồng và quyết định kế toán cần phê duyệt. |
| Danh mục khoản phụ cấp, phúc lợi, thưởng cụ thể của khách hàng | Cần Pháp chế đối chiếu | Pháp chế/Tax + CFO | Phải phân loại riêng taxable, SI/HI/UI-base và OT-base; không gắn một cờ chung. Khoản chưa phân loại chặn chốt. |
| Áp dụng địa bàn vùng và tình trạng bảo hiểm của từng người | Cần xác minh dữ liệu | HR C&B | Không suy từ tên tỉnh/thành cũ; kiểm Phụ lục và nơi làm việc thực tế, giữ bảo toàn chuyển tiếp nếu áp dụng. |
| Quyết toán năm, gross-up, nonresident, short-contract, payout sau termination, nhiều employer, truy thu kỳ cũ | Ngoài MVP | CFO/Tax | Reject với mã cụ thể; không tự chuyển sang công thức gần giống. |
| Nghỉ ốm, thai sản, unpaid>=14 ngày làm việc, nghỉ hưu, giảm TNLĐ/BHTN | Ngoài MVP | HR C&B + BHXH specialist | Cần điều kiện/ngoại lệ riêng; không prorate cả3insurance theo actual workdays. |
| Tờ khai thuế, chứng từ khấu trừ điện tử, nộp BHXH, xuất lệnh ngân hàng thực tế | Ngoài MVP | CFO + Tax + CIO | Payslip nội bộ không tự trở thành chứng từ thuế hợp lệ. Chỉ phát hành payroll preview/demo. |
| Night shift/night OT | Ngoài MVP dù quy tắc đã tìm được | CHRO + Payroll Lead | Cần engine rule và test riêng; UI/API phải chặn nhập đến khi triển khai. |
| Các thay đổi có hiệu lực năm2027 | Cần Pháp chế đối chiếu | Pháp chế/Tax + HR C&B | NĐ399 và424 đã ban hành nhưng chưa có hiệu lực03/12/2026. Không lấy giá trị từ metadata. Không tự dùng cấu hình2026 cho2027. |

## 6. Gate trước production

- G1 — CFO/Tax và Pháp chế ký xác nhận bộ tham số nguồn, ngày hiệu lực, phạm vi người lao động, các rule chuyển tiếp; không dùng chữ Approved chỉ do BA đặt.
- G2 — CHRO/Payroll duyệt work schedule, pay date, OT base, phụ cấp, ngày nghỉ có hưởng lương, cơ chế tạm ứng; mỗi assumption có owner và decision evidence.
- G3 — Backend kiểm RBAC/SoD, scope, tham số, concurrency và khóa snapshot; browser prototype không đủ kiểm soát production.
- G4 — So sánh ít nhất bộ golden cases đại diện bậc thuế, insurance caps, paymentDate khác workPeriod, part month, dependency changes, import duplicates, correction/rollback với bảng lương đã được CFO xác nhận.
- G5 — Không duplicate family deduction và insurance khi trả nhiều lần/tháng; chưa có aggregation thì chặn trước tính/chốt.
- G6 — Source data có approvals/evidence, legal effective bundle tồn tại cho cả pay-date và insuranceMonth; unsupported hoặc unclassified thì REVIEW_REQUIRED/BLOCKED.
- G7 — Chạy song song với payroll hiện tại và ký kết quả sai lệch trước production; tạo payslip/khóa run không tự gửi lệnh chi tiền.

## 7. Nguồn đọc được và giới hạn

| ID | Tài liệu | Đã đọc | Hiệu lực |
|---|---|---|
| L01 | [Luật Thuế thu nhập cá nhân 109/2025/QH15, hợp nhất tại 112/VBHN-VPQH (2026)](https://xdcs.cdnchinhphu.vn/446259493575335936/2026/6/23/112-vbhn-vpqh-1782181883642194244110.pdf) | Đã đọc nguyên văn PDF hợp nhất gốc và kiểm tra ảnh trang6,7,15; URL CDN chính phủ truy cập thành công | Luật 109 hiệu lực 01/07/2026; nội dung lương/công của cá nhân cư trú áp dụng từ kỳ tính thuế 2026 theo Điều 29(2). VBHN không có hiệu lực độc lập. |
| L02 | [Nghị quyết 110/2025/UBTVQH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/nq110cuaubtvqh.pdf) | Đã đọc bản ký gốc bằng ảnh trang 1 | 01/01/2026; áp dụng kỳ tính thuế 2026, Điều 2. |
| L03 | [Nghị định 253/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/253m-ndcp.signed.pdf) | Đã đọc bản ký gốc bằng ảnh các trang 21, 35–40, 58–59 liên quan | 01/07/2026; Điều 68 có quy tắc áp dụng từ kỳ tính thuế năm 2026 đối với lương/công của cá nhân cư trú. |
| L04 | [Luật Bảo hiểm xã hội 41/2024/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf#page=1) | Đã đọc nguyên văn PDF Công báo | 01/07/2025. |
| L05 | [Nghị định 158/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/158-ndcp.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 6, Điều 7 | 01/07/2025. |
| L06 | [Nghị định 161/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/5/161-ndcp.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 2 | 01/07/2026. |
| L07 | [Luật Bảo hiểm y tế, hợp nhất tại 40/VBHN-VPQH ngày 16/03/2026](https://congbaocdn.chinhphu.vn/180507251028987904/2026/3/31/minh-gui-mergecong-bao-so-172-ngay-31-03-47087signed-1774926218786452481435.pdf#page=27) | Đã đọc nguyên văn PDF Công báo 172, Điều 14 ở trang 42–43; chuyển tiếp mức tham chiếu ở cuối luật | Các sửa đổi mức tham chiếu/căn cứ đóng theo Luật 51/2024/QH15 từ 01/07/2025; VBHN có cả sửa đổi Luật Phòng bệnh 114/2025 từ 01/07/2026. VBHN không có hiệu lực độc lập. |
| L08 | [Nghị định 188/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/188-ndcp.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 7, Điều 6(1) | 15/08/2025. |
| L09 | [Luật Việc làm 74/2025/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-74-2025-qh15-45562-57700?format=pdf#page=1) | Đã đọc nguyên văn Công báo 967+968, Điều 33–34 trang 44–45 | 01/01/2026, Điều 54. |
| L10 | [Nghị định 374/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/374-1.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 2, Điều 3 | 01/01/2026. |
| L11 | [Nghị định 293/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/293-cp.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 2, Điều 3 | 01/01/2026; bộ tham số này chỉ dùng trong năm 2026. |
| L12 | [Nghị định 58/2020/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2020/05/58.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 2, Điều 4 | 15/07/2020; mức thông thường dùng cho mốc 03/12/2026. NĐ 424/2026 chưa có hiệu lực tại mốc này. |
| L13 | [Bộ luật Lao động 45/2019/QH14, hợp nhất tại 18/VBHN-VPQH (2026)](https://congbao.cdnchinhphu.vn/180507251028987904/2026/3/5/cong-bao-so-131-ngay-28-02-47030_1772690728_signed.pdf#page=22) | Đã đọc nguyên văn Công báo 131; đồng thời đã xem bản luật ký gốc 2019 | Bộ luật 2019 từ 01/01/2021. VBHN 18/2026 là bản đọc hợp nhất; không có hiệu lực độc lập. |
| L14 | [Nghị định 145/2020/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2020/12/145.signed.pdf) | Đã đọc bản ký gốc bằng ảnh trang 33–37, Điều 54–57 | 01/02/2021; cần Pháp chế kiểm tra lịch sử sửa đổi khi phê duyệt cấu hình production. |
| L15 | [Nghị định 399/2026/NĐ-CP — cảnh báo phiên bản tương lai](https://chinhphu.vn/?classid=1&docid=220166&pageid=27160&typegroupid=4) | Đã đọc metadata chính thức: ban hành 02/11/2026, hiệu lực 01/01/2027. Chưa đọc/không đưa số liệu mới vào engine. | 01/01/2027, chưa áp tại ngày review. |
| L16 | [Nghị định 424/2026/NĐ-CP — cảnh báo phiên bản tương lai](https://vanban.chinhphu.vn/?classid=1&docid=220428&orggroupid=2&pageid=27160) | Đã đọc metadata chính thức: ban hành 27/11/2026, hiệu lực 01/02/2027. Chưa đọc/không đưa nội dung mới vào engine. | 01/02/2027, chưa áp tại ngày review. |

- Đã đọc các mục liên quan payroll trong văn bản gốc; không tuyên bố đã rà toàn bộ mọi sửa đổi, án lệ/công văn hoặc mọi chế độ của khách hàng.
- URL datafiles cũ của PDF112/VBHN-VPQH có lỗi tạm thời; đã đọc lại thành công bản hợp nhất trên CDN chính phủ, gồm ảnh trang6,7,15. Luật109 bản ký riêng không truy cập được; sử dụng bản hợp nhất chính thức.
- Tệp PDF có ảnh đã đọc bằng screenshot từng trang cần thiết; không kết luận nội dung các trang không đọc.
- Metadata399/424 chỉ dùng xác nhận thời điểm tương lai; chưa đưa số liệu mới vào config.
- Đã kiểm tra tìm kiếm official cho sửa đổi liên quan tại03/12/2026; dự thảo sửa NĐ253 công bố01/12/2026 không được coi là luật đã có hiệu lực.

## 8. Chú thích bàn giao

Các mã PAY-LEG và Lxx là mã bằng chứng cục bộ của bản phân tích này; không thay đổi mã BRQ/FR/NFR/DEC của baseline. File JSON chứa các giá trị máy đọc được và ref IDs truy xuất; reviewer cần mở lại nguồn gốc trước khi dùng citation ở phản hồi chính. Không trộn xác nhận nội dung luật với chấp thuận chính sách doanh nghiệp.
