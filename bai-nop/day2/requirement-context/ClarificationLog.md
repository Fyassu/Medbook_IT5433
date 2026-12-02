# Requirement Clarification Log

> **Bước:** WB-2 Activity 1 · Bước 2 (Requirement Clarification)
> **Ngày:** 2026-11-25 · **Trạng thái:** Đã qua checkpoint A1-2 (Human trả lời 5 câu Open mới). Còn 4 câu Open đã biết, xử lý ở A1-5
> **Đầu vào:** `BusinessProblem.md`, đề WB-2, `context/boi-canh-chung/`
> **Cách làm:** (i) AI lập danh sách câu hỏi từ Business Context theo 11 khía cạnh WB-2 gợi ý, chưa dùng quyết định Human. (ii) Đối chiếu với quyết định Human trong `../KhungThucHien.md` §3–§5: câu có quyết định thì Answered và ghi mã; câu chưa có thì Open.
> **Stakeholder:** câu đã Answered ghi “Human (thay Medical Staff / PO)”, vì trong bài tập học viên đóng vai người quyết định thay stakeholder thật.

---

## 1. Log

| ID | Khía cạnh | Thông tin còn thiếu | Câu hỏi cần làm rõ | Vì sao quan trọng | Stakeholder | Câu trả lời / Quyết định | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q01 | Quy tắc chọn | Cách kết hợp các tiêu chí “phù hợp nhất” | Khi nhiều bệnh nhân phù hợp, xếp thứ tự theo tiêu chí nào trước, sau? | Không có quy tắc thì AI hoặc dev tự bịa; không viết được AC tất định | Medical Staff, PO | Ưu tiên giảm dần → thời điểm vào hàng chờ tăng dần → mã mục chờ tăng dần; không random. **D-09** | Answered |
| Q02 | Quy tắc chọn | Mức ưu tiên y tế | Có mấy mức ưu tiên? Ai gán, gán lúc nào? | Là tiêu chí số 1; ảnh hưởng dữ liệu và quyền | Medical Staff | 3 mức urgent > high > normal; staff gán khi thêm vào hàng chờ. **D-08** | Answered |
| Q03 | Quy tắc chọn | Thay đổi mức ưu tiên | Sau khi thêm, staff có sửa được mức ưu tiên không? Sửa thì “thời điểm vào hàng chờ” có tính lại không? | Tình trạng bệnh thay đổi theo thời gian; sửa mà tính lại thời điểm thì bệnh nhân mất lượt | Medical Staff | Có sửa được; thời điểm vào hàng chờ giữ nguyên; **mỗi lần sửa phải kèm ghi chú về tình trạng / lý do sửa**. **D-22** (Human, 2026-11-25, checkpoint A1-2). *Lưu ý: “tình trạng” có thể va với D-20 (ghi chú không chứa chẩn đoán), mang sang Requirement Review.* | Answered |
| Q04 | Quy tắc chọn | Mốc tính “thời gian chờ” | Thời gian chờ tính từ lúc nào? | Quyết định thứ tự khi cùng mức ưu tiên | Medical Staff | Từ thời điểm mục được thêm vào hàng chờ. **D-09** | Answered |
| Q05 | Quy tắc chọn | Sự phù hợp chuyên khoa / bác sĩ | Bệnh nhân muốn đúng một bác sĩ thì sao? Không chọn bác sĩ thì sao? | Hai bác sĩ cùng chuyên khoa (dữ liệu mẫu Tim mạch) | Medical Staff | Cùng chuyên khoa với bác sĩ của slot; có bác sĩ mong muốn thì phải đúng bác sĩ đó. **D-10** | Answered |
| Q06 | Quy tắc chọn | Khung thời gian mong muốn | Bệnh nhân có giới hạn ngày/buổi muốn khám (chỉ buổi sáng, trước ngày X) không? | Không có thì bệnh nhân nhận đề xuất giờ không đi được, tăng tỷ lệ từ chối | Patient, Medical Staff | Không trong MVP. Đưa vào nhóm **dự kiến / có thể thực hiện** của backlog, vì tính năng này có khả năng phát sinh trong quá trình phát triển hoặc mở rộng sản phẩm, tùy mô hình và dịch vụ (Human làm rõ tại checkpoint A1-3). **D-23** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q07 | Quy tắc chọn | Hình thức khám | Trực tiếp / online có ảnh hưởng việc chọn ứng viên không? | Slot hiện không gắn hình thức; lịch hẹn thì có | Medical Staff | Không ảnh hưởng việc chọn; bệnh nhân chọn hình thức lúc chấp nhận, giá trị sai báo lỗi. **D-14** | Answered |
| Q08 | Quyền & trách nhiệm | Ai tạo mục chờ | Ai đưa bệnh nhân vào danh sách chờ? Bệnh nhân có tự đăng ký không? | Quyết định màn hình, API và quyền | Medical Staff, PO | Chỉ staff thêm; bệnh nhân không tự đăng ký. Mục chờ gồm bệnh nhân, chuyên khoa, bác sĩ mong muốn (tùy chọn), mức ưu tiên, ghi chú không chứa bệnh án. **D-06** | Answered |
| Q09 | Quyền & trách nhiệm | Số mục chờ của một bệnh nhân | Một bệnh nhân được chờ ở bao nhiêu hàng? | Rủi ro một người chiếm nhiều chỗ (Fairness) | PO | Tối đa 1 mục đang chờ cho mỗi cặp (bệnh nhân, chuyên khoa). **D-07** | Answered |
| Q10 | Quyền & trách nhiệm | Gỡ mục chờ | Ai gỡ bệnh nhân khỏi danh sách chờ? | Người đã khám nơi khác vẫn nhận đề xuất | Medical Staff | Staff gỡ được; bệnh nhân chỉ xem được mục chờ của mình. **D-18** | Answered |
| Q11 | Quyền & trách nhiệm | Mục chờ tự hết hạn | Mục chờ có tự hết hiệu lực sau một thời gian (ví dụ 30 ngày) không? | Hàng chờ phình ra bởi người không còn nhu cầu | Medical Staff, PO | Không trong MVP; staff gỡ thủ công (WL-BR-21). **D-24** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q12 | Quyền & trách nhiệm | Bệnh nhân không có tài khoản | Bệnh nhân có hồ sơ nhưng không có tài khoản đăng nhập có được vào hàng chờ không? | Kênh thông báo duy nhất là trong ứng dụng; không có tài khoản thì không bao giờ thấy đề xuất | Medical Staff | Không: không có tài khoản thì không thông báo trong ứng dụng được. **D-25** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q13 | Phản hồi | Cách phản hồi | Bệnh nhân phản hồi đề xuất bằng cách nào, có những lựa chọn gì? | Quyết định API và giao diện | Patient | Thẻ đề xuất trong ứng dụng, có nút chấp nhận / từ chối. **D-17, D-14, D-15** | Answered |
| Q14 | Phản hồi | Kết quả khi chấp nhận | Chấp nhận thì lịch ở trạng thái nào, có cần staff xác nhận không? Mục chờ ra sao? | Tái dùng hay bỏ qua quy trình xác nhận hiện có | Medical Staff | Tạo lịch *booked* (chờ staff xác nhận) như đặt thường; mục chờ chuyển “đã xếp lịch”, rời hàng chờ. **D-14** | Answered |
| Q15 | Phản hồi | Hậu quả khi từ chối | Từ chối có bị loại khỏi hàng chờ hay bị hạ ưu tiên không? | Phạt bệnh nhân là business rule cần thẩm quyền | PO | Chuyển ngay người kế; người từ chối không được đề xuất lại đúng slot đó nhưng vẫn ở hàng chờ. **D-15** | Answered |
| Q16 | Thời gian phản hồi | Giá trị X | X phút là bao nhiêu? Có cấu hình được không? | Cân bằng giữa “kịp thấy” và “slot không treo lâu” | Medical Staff, PO | 15 phút, cấu hình bằng biến môi trường. **D-02** | Answered |
| Q17 | Thời gian phản hồi | Phát hiện hết hạn | Hết hạn được phát hiện thế nào, trễ tối đa bao lâu? | Hệ thống chưa có tác vụ nền | Tech Lead | Tác vụ quét định kỳ (mặc định 30 giây, cấu hình được) + kiểm tra hạn ngay lúc chấp nhận. **D-04** | Answered |
| Q18 | Thời gian phản hồi | Slot sát giờ | Có tạo đề xuất cho slot sắp bắt đầu không? | Bệnh nhân không kịp tới; đề xuất hết hạn sau giờ khám | Medical Staff | Không tạo nếu slot bắt đầu trong dưới 30 phút, kể cả lượt chuyển tiếp. **D-03** | Answered |
| Q19 | Thời gian phản hồi | Múi giờ | Giờ slot hiểu theo múi giờ nào khi so với hiện tại? | DB chạy UTC; lệch 7 tiếng (HT-GAP-23) | Tech Lead | Giờ Việt Nam (Asia/Ho_Chi_Minh), cấu hình bằng env; chỉ áp cho luật mới. **D-05** | Answered |
| Q20 | Cùng mức ưu tiên | Phá hòa | Hai người cùng mức và cùng thời điểm vào hàng chờ? | Cần tất định để kiểm thử | Medical Staff | Mã mục chờ tăng dần. **D-09** | Answered |
| Q21 | Nhiều khung giờ | Phân slot | Nhiều slot trống cùng lúc thì phân thế nào? | Staff có thể mở lại cả buổi | Medical Staff | Xử lý lần lượt theo giờ bắt đầu sớm nhất; mỗi slot một chuỗi đề xuất riêng. **D-19** | Answered |
| Q22 | Nhiều khung giờ | Số đề xuất / người | Một bệnh nhân giữ bao nhiêu đề xuất cùng lúc? | Một người có thể chặn nhiều slot | PO | Tối đa 1 đề xuất đang chờ; đang giữ thì bỏ qua, xét người kế. **D-12** | Answered |
| Q23 | Xung đột lịch | Trùng giờ của ứng viên | Ứng viên đã có lịch trùng giờ thì sao? | WB-2 nói có luật chống trùng nhưng code không có (HT-GAP-03) | Medical Staff | Bỏ qua ứng viên có lịch hoạt động trùng giờ hoặc đang giữ đề xuất trùng giờ; kiểm tra lại lúc chấp nhận, trùng thì từ chối và chuyển người kế. **D-11** | Answered |
| Q24 | Xung đột lịch | Đặt trùng giờ ở luồng chủ động | Luồng đặt lịch thường vẫn cho đặt trùng giờ. Có sửa không, ở phiên bản nào? | Đổi hành vi API cũ (nguyên tắc I) | PO, Tech Lead | Không sửa trong MVP; ghi nợ kỹ thuật. **D-30** (Human, checkpoint A1-5, R-04) | Answered (MVP) |
| Q25 | Xung đột lịch | Slot trong lúc chờ phản hồi | Trong X phút chờ, người khác có đặt trực tiếp được slot không? | Quyết định danh sách chờ có thật sự được ưu tiên | PO, Tech Lead | Giữ chỗ: slot chuyển *booked* (không có lịch hẹn) trong lúc chờ; về *available* khi chuỗi kết thúc mà không ai nhận. **D-13** | Answered |
| Q26 | Xung đột lịch | Staff thao tác trên slot đang giữ | Staff bấm “Mở lại”, “Chặn giờ” hoặc đổi giờ trên slot đang giữ cho đề xuất thì sao? | Hệ quả của D-13; có thể làm đề xuất sai hoặc kích hoạt lại chuỗi | Medical Staff, Tech Lead | Chặn thao tác (409) khi slot đang giữ; staff hủy đề xuất trước rồi mới thao tác. **D-29** (Human, checkpoint A1-5, R-03) | Answered |
| Q27 | Thông báo | Kênh và người nhận | Thông báo qua kênh nào, cho ai? | Hệ thống chưa có thông báo | PO | Bệnh nhân: thẻ đề xuất trong ứng dụng (polling), thấy kết quả. Staff: trạng thái trên màn hình danh sách chờ; lịch tạo từ hàng chờ có đánh dấu nguồn. Không SMS/email. **D-17** | Answered |
| Q28 | Thông báo | Thông báo cho bác sĩ | Có thông báo cho bác sĩ không? WB-2 ghi đây là luật hiện có. | Bác sĩ không có tài khoản | PO | Không trong phiên bản này (D-17 loại). Luật WB-2 có cần thực hiện về sau không thì chưa quyết. | **Open (đã biết)** |
| Q29 | Ngoại lệ | Sự kiện kích hoạt | Sự kiện nào làm slot “trở nên khả dụng”? | Hủy lịch đã xác nhận còn chưa rõ ý định (HT-GAP-19) | Medical Staff | Hủy lịch booked hoặc confirmed; staff mở lại slot. Không kích hoạt: slot mới tạo, dữ liệu mẫu. **D-01** | Answered |
| Q30 | Ngoại lệ | Hết ứng viên | Không còn ai phù hợp thì slot ra sao? | Slot không được “chết” | Medical Staff | Dừng chuỗi; slot về *available* công khai; staff thấy “không có ứng viên phù hợp”. **D-16** | Answered |
| Q31 | Ngoại lệ | Chấp nhận sau hạn | Bệnh nhân bấm chấp nhận sau khi đã hết hạn? | Tác vụ quét có thể chưa chạy | Tech Lead | Từ chối với lỗi rõ ràng, đánh dấu hết hạn, chuyển người kế. **R-03** | Answered |
| Q32 | Quyền riêng tư & bảo mật | Ai thấy dữ liệu gì | Ai xem được danh sách chờ, đề xuất? Đề xuất hiện thông tin gì? | Xác thực demo giả mạo được; dữ liệu liên quan sức khỏe | PO, Tech Lead | Bệnh nhân chỉ xem/phản hồi đề xuất của mình (kiểm tra ở service); đề xuất chỉ hiện thông tin slot; chỉ staff xem toàn bộ danh sách. **D-20** | Answered |
| Q33 | Quyền riêng tư & bảo mật | Dữ liệu y tế | Ghi chú và mức ưu tiên có chứa thông tin bệnh án không? | Hệ thống không có quyền lưu bệnh án | PO | Không; mức ưu tiên chỉ là nhãn, ghi chú không chứa chẩn đoán. **D-20, D-06** | Answered |
| Q34 | Quyền riêng tư & bảo mật | Truy vết | Có lưu ai tạo/gỡ mục chờ, khi nào phản hồi không? | Trả lời câu hỏi Fairness “vì sao tôi không được chọn” | PO | Lưu ngay trên bản ghi, không xây audit log riêng. **D-20** | Answered |
| Q35 | Tiêu chí thành công | Chỉ số | Đo thành công bằng chỉ số nào? | Business Goal chưa đo được | PO | Tỷ lệ lấp slot hủy (theo tuần); thời gian trung vị slot trống → có lịch; tỷ lệ chấp nhận; số lần liên hệ thủ công; 0 sự cố trùng giờ / 2 lịch một slot. Không xây dashboard. **D-21** | Answered |
| Q36 | Tiêu chí thành công | Ngưỡng mục tiêu | Mỗi chỉ số cần đạt bao nhiêu thì coi là thành công? | Có chỉ số mà không có ngưỡng thì không kết luận được | PO | Chưa đặt ngưỡng; đo baseline 4 tuần đầu sau khi chạy rồi PO đặt. **D-26** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q37 | Phạm vi | Nghĩa của “Rescheduling” | “Rescheduling” là dời lịch sớm hơn cho bệnh nhân đã có lịch, hay xử lý khi bác sĩ đổi lịch? | Quyết định phạm vi các phiên bản sau | PO | MVP chỉ gồm danh sách chờ; hai nhánh rescheduling có User Story, xếp sau MVP (**S-02**). Nghĩa mà bệnh viện muốn thì chưa xác nhận. | **Open (đã biết)** |
| Q38 | Phạm vi | WB-2 lệch hệ thống thật | Các điểm AS-01 → AS-07 (đổi lịch, thông báo, Admin, luật trùng giờ…) có đúng là đã có không? | Thiết kế dựa trên chức năng không tồn tại sẽ sai | Giảng viên / PO | Code và context là nguồn sự thật; các điểm lệch ghi là Assumption/Conflict. **S-01** | Answered (cần giảng viên xác nhận) |

**Thống kê:** 38 câu · 36 Answered · 2 Open (Q28 thông báo bác sĩ, Q37 nghĩa “Rescheduling”; chờ PO). Q24, Q26 được quyết tại checkpoint A1-5.

---

## 2. Câu hỏi Open mới tại checkpoint A1-2 và quyết định của Human

AI đề xuất phương án mặc định; Human quyết ngày 2026-11-25.

| ID | Đề xuất của AI | Human quyết | Khác đề xuất? |
| --- | --- | --- | --- |
| Q03 | Có sửa; giữ nguyên thời điểm vào hàng chờ | Có sửa; giữ thời điểm; **thêm: bắt buộc ghi chú tình trạng / lý do sửa** (D-22) | **Có**: Human thêm yêu cầu ghi lý do |
| Q06 | Không trong MVP | Không trong MVP; **đưa vào nhóm dự kiến / có thể thực hiện, vì có thể phát sinh khi phát triển hoặc mở rộng sản phẩm** (D-23) | Có bổ sung hướng phát triển |
| Q11 | Không tự hết hạn; staff gỡ tay | Như đề xuất (D-24) | Không |
| Q12 | Chỉ bệnh nhân có tài khoản | Như đề xuất (D-25) | Không |
| Q36 | Chưa đặt; đo baseline 4 tuần | Như đề xuất (D-26) | Không |

Bảng phương án AI đã đưa ra lúc dừng (giữ lại để đối chiếu):

| ID | Câu hỏi | Phương án đề xuất [M] | Lý do |
| --- | --- | --- | --- |
| Q03 | Staff có sửa được mức ưu tiên sau khi thêm không? | **Có sửa được; thời điểm vào hàng chờ giữ nguyên** | Tình trạng bệnh đổi là chuyện thường. Giữ nguyên thời điểm để bệnh nhân không mất lượt khi được nâng ưu tiên. Thêm luật mới nên cần Human chốt |
| Q06 | Bệnh nhân có khung ngày/buổi mong muốn không? | **Không trong MVP**; bệnh nhân từ chối nếu giờ không hợp (vẫn ở hàng chờ theo D-15) | Thêm điều kiện lọc làm AC phức tạp. D-15 đã bảo vệ quyền lợi bệnh nhân khi từ chối |
| Q11 | Mục chờ có tự hết hạn không? | **Không tự hết hạn trong MVP**; staff gỡ thủ công (D-18) | Hết hạn tự động cần thêm tác vụ và thông báo; đưa vào backlog Could |
| Q12 | Bệnh nhân không có tài khoản có vào hàng chờ được không? | **Không**: chỉ thêm được bệnh nhân có tài khoản đăng nhập | Kênh duy nhất là trong ứng dụng; không có tài khoản thì đề xuất luôn hết hạn, giữ slot vô ích (D-13) |
| Q36 | Ngưỡng mục tiêu cho từng chỉ số? | **Chưa đặt ngưỡng**; đo baseline 4 tuần đầu sau khi chạy rồi PO đặt ngưỡng | Không có số liệu hiện tại để đặt ngưỡng có căn cứ |

**Câu Open đã biết** (Q24, Q26, Q28, Q37) giữ nguyên Open và mang sang Requirement Review (A1-5). Riêng **Q26** ảnh hưởng thiết kế ở Activity 2, nên cần quyết trước A2-4.

---

## 3. Thống kê: AI tự phát hiện so với quyết định Human

| Nhóm | Số lượng | Ghi chú |
| --- | ---: | --- |
| Câu AI tự đặt ra và có sẵn quyết định Human | 29 | Mọi quyết định D-xx đều khớp ít nhất một câu hỏi |
| Câu AI tự đặt ra mà workbook chưa quyết (Open mới, Human quyết tại checkpoint A1-2) | 5 | Q03, Q06, Q11, Q12, Q36 → D-22 … D-26. Hai câu Human quyết khác/thêm so với AI (Q03, Q06) |
| Câu Open đã có trong khung từ trước | 4 | Q24, Q26, Q28, Q37 |
| Quyết định Human không khớp câu hỏi nào | 0 | — |

**Hạn chế cần ghi nhận:** các quyết định trong workbook do cùng AI này đề xuất và Human đã chấp nhận cả 35/35. Vì vậy việc “AI tự phát hiện” trùng gần hết với quyết định Human không chứng minh AI phát hiện tốt; nó phản ánh việc cả hai đến từ cùng một nguồn. Một đối chứng độc lập hơn là cho một phiên AI khác (không có workbook) lập danh sách câu hỏi rồi so.

---

## 4. Kết quả tự kiểm (Human checkpoint của WB-2, bước 2)

| Câu hỏi checkpoint [WB2] | Kết quả |
| --- | --- |
| Review và hoàn thiện log | 38 câu, phủ đủ 11 khía cạnh WB-2 gợi ý (mỗi khía cạnh ≥ 1 câu) |
| Bổ sung câu còn thiếu, loại câu không phù hợp | Đã thêm Q12 (bệnh nhân không có tài khoản) và Q38 (WB-2 lệch code), hai câu không có trong gợi ý của WB-2 |
| Xác định stakeholder và thu thập Answer/Decision | Mỗi câu có stakeholder; 29 câu có quyết định kèm mã |
| Cập nhật log để chuyển sang User Stories | **Đã**: 5 câu Open mới được Human trả lời tại checkpoint A1-2 (D-22 … D-26). Còn 4 câu Open đã biết, mang sang A1-5 |
