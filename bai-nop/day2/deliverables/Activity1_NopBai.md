# Activity 1 — AI-Driven Requirement Discovery

> Bài cá nhân · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)


---

## Báo cáo Activity 1 — AI-Driven Requirement Discovery

> Bài cá nhân · 2026-11-25 · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)
> Chi tiết: `../requirement-context/` (BusinessProblem, ClarificationLog, BusinessRules, UserStories, AcceptanceCriteria, RequirementReview, PrioritizedBacklog)

### 1. Business Problem
- **Business Goal:** tự động xác định bệnh nhân phù hợp khi có slot trống, đề xuất slot, giảm thời gian điều phối, tăng tỷ lệ sử dụng lịch khám.
- **Hai pain point quan trọng nhất:** (1) staff phải rà soát, gọi từng bệnh nhân bằng tay khi slot trống; (2) slot bị bỏ trống trong khi bệnh nhân vẫn phải chờ lâu.
- **Stakeholder chính:** bệnh nhân, nhân viên y tế (có tài khoản); bác sĩ, quản lý bệnh viện (không có tài khoản).

### 2. Requirement Clarification
- **Ba câu hỏi quan trọng nhất:** (Q01) chọn “bệnh nhân phù hợp nhất” theo thứ tự nào → ưu tiên y tế → thời điểm vào hàng chờ → mã mục chờ; (Q25) trong X phút chờ phản hồi, slot có bị người khác đặt mất không → giữ chỗ slot; (Q23) ứng viên đã có lịch trùng giờ thì sao → bỏ qua và kiểm tra lại lúc chấp nhận.
- **Open Question còn lại:** Q28 thông báo bác sĩ; Q37 nghĩa của “Rescheduling” (chờ PO). Q24 và Q26 đã được quyết ở bước Review.
- **Assumption:** đề WB-2 mô tả hệ thống có đổi lịch, thông báo, Admin, luật chống trùng giờ, nhưng code không có. Bài làm lấy code làm nguồn sự thật (S-01).

### 3. Requirement Package
- **Ba User Story ưu tiên nhất:** US-06 hệ thống chọn ứng viên và gửi đề xuất khi slot trống · US-09 bệnh nhân chấp nhận / từ chối trong thời hạn · US-01 staff thêm bệnh nhân vào danh sách chờ.
- **AC minh họa (US-09):**
  - AC-09.1 Happy: đề xuất còn hạn, bệnh nhân chấp nhận → tạo lịch *booked*, mục chờ “đã xếp lịch”.
  - AC-09.3 Timeout: không phản hồi sau 15 phút → đề xuất hết hạn, chuyển người kế.
  - AC-09.4 Chấp nhận sau hạn → lỗi “Đề xuất đã hết hạn”, không tạo lịch.
  - AC-09.6 Hai người chấp nhận cùng slot → đúng một thành công.

### 4. Requirement Review: ba gap quan trọng nhất
| Gap | Cách xử lý |
| --- | --- |
| R-01 Đề WB-2 lệch hệ thống thật (6/20 điểm) | Lấy code làm nguồn sự thật; ghi Conflict; hỏi giảng viên xác nhận (D-27) |
| R-03 Chưa có luật khi staff mở lại / chặn giờ slot đang giữ cho đề xuất | Chặn thao tác (409) khi slot đang giữ; staff hủy đề xuất trước. Thêm luật WL-BR-31, US-20 và AC-06.9 (D-29) |
| R-02 Ghi chú lý do sửa ưu tiên (D-22) va với luật không lưu chẩn đoán (D-20) | Lý do chọn từ danh sách cố định + ghi chú ngắn không chẩn đoán (WL-BR-30, D-28) |

Tổng cộng Review nêu 12 vấn đề; 7 mục cần Human quyết, đã quyết cả 7 (D-27 → D-33).

### 5. Prioritized Backlog
- **Must Have (MVP):** US-01, US-06, US-07, US-08, US-09.
- **Một quyết định Human khác AI:** US-15 “dời lịch sớm hơn cho bệnh nhân đã có lịch”. AI đề xuất Should vì khớp tên “Rescheduling”; Human xếp Won't vì MVP chỉ làm danh sách chờ (S-02), hệ thống chưa có chức năng đổi lịch và nghĩa “Rescheduling” chưa được xác nhận.
- Ở checkpoint A1-2, Human cũng quyết khác AI ở Q03: thêm yêu cầu bắt buộc ghi lý do khi sửa mức ưu tiên.

### Câu hỏi thảo luận
- **AI hỗ trợ tốt nhất ở bước nào?** Bước 2 (Clarification) và bước 5 (Review): AI liệt kê nhanh 38 câu hỏi theo 11 khía cạnh và đối chiếu được đề WB-2 với code thật để tìm điểm lệch.
- **Bước nào Human phải quyết định?** Câu trả lời trong Clarification Log (quy tắc chọn, thời hạn, giữ chỗ slot), phê duyệt backlog, và mức MoSCoW cuối cùng. Đây là các quyết định nghiệp vụ mà AI không có thẩm quyền.

---

## Business Problem — Dynamic Appointment Rescheduling & Waiting List Management

> **Bước:** WB-2 Activity 1 · Bước 1 (Build Business Context)
> **Ngày:** 2026-11-25 · **Trạng thái:** Draft, chờ Human xác nhận ở checkpoint A1-3
> **Nguồn:** [WB2] đề WB-2 (`../WB-2-de-bai.md`) · [BC] `context/boi-canh-chung/` (hiện trạng có dẫn chứng code) · [Human] quyết định trong `../KhungThucHien.md` (mã S-xx, D-xx) · [M] suy luận của AI, cần xác nhận

---

### 1. Business Context

#### 1.1 Mục tiêu nghiệp vụ

Bệnh viện muốn có chức năng **Dynamic Appointment Rescheduling & Waiting List Management** để [WB2]:

- tự động xác định bệnh nhân phù hợp khi có khung giờ trống;
- đề xuất khung giờ khám phù hợp cho bệnh nhân;
- giảm thời gian điều phối của nhân viên;
- tăng tỷ lệ sử dụng lịch khám;
- cải thiện trải nghiệm bệnh nhân.

#### 1.2 Quy trình hiện tại liên quan

**Khi bệnh nhân đặt lịch** (đúng với code [BC 01 §3, 02]): bệnh nhân tìm bác sĩ theo tên hoặc chuyên khoa → xem slot còn trống → đặt (trực tiếp hoặc online) → lịch ở trạng thái *booked* (chờ xác nhận), slot chuyển *booked* trong cùng giao dịch → staff xác nhận (*booked → confirmed*).

**Khi lịch bị hủy hoặc slot trống đột ngột:**

| Bước | WB-2 mô tả [WB2] | Hệ thống thật [BC] |
| --- | --- | --- |
| 1 | Bệnh nhân hủy lịch | Có: bệnh nhân hủy lịch của mình, staff hủy mọi lịch (HT-BR-09) |
| 2 | Slot trống | Có: slot về *available* trong cùng giao dịch hủy |
| 3 | Nhân viên gọi điện | **Ngoài hệ thống**: không có danh sách chờ, không có thông báo |
| 4 | Tìm bệnh nhân khác | **Ngoài hệ thống**: staff rà soát và so sánh từng người bằng tay |
| 5 | Đổi lịch | **Không có** chức năng đổi lịch; chỉ hủy rồi đặt lại |
| 6 | Thông báo | **Không có** thông báo dưới bất kỳ hình thức nào |

Theo WB-2, khi có slot trống staff phải: rà soát danh sách chờ → so sánh từng bệnh nhân → liên hệ từng người → xử lý phản hồi → cập nhật lịch khám [WB2].

Ngoài hủy lịch, WB-2 còn nêu hai nguồn gây slot trống: **bác sĩ thay đổi lịch làm việc** và **bệnh viện điều chỉnh kế hoạch khám** [WB2]. Trong hệ thống, hai việc này ứng với staff mở lại hoặc chặn slot qua `PUT /api/slots/:id` (HT-BR-15, HT-BR-16) [BC].

#### 1.3 Pain points

| Đối tượng | Khó khăn | Nguồn |
| --- | --- | --- |
| **Bệnh nhân** | Phải chờ lâu dù có slot trống; phụ thuộc việc staff có gọi tới mình không; không biết vị trí của mình trong hàng chờ | [WB2] |
| **Nhân viên y tế (staff)** | Khối lượng việc tăng (rà soát, so sánh, gọi từng người, xử lý phản hồi, cập nhật lịch); dễ sai sót khi điều phối, nhất là giờ cao điểm | [WB2] |
| **Bác sĩ** | Khung giờ khám bị bỏ trống, lãng phí thời gian làm việc. Bác sĩ không có tài khoản nên không tự xử lý được (HT-BR-03) | [WB2] · [BC] |
| **Bệnh viện** | Tỷ lệ sử dụng lịch khám thấp; chất lượng dịch vụ không ổn định | [WB2] |

#### 1.4 Stakeholder

Theo quyết định **S-03** [Human]: actor có tài khoản là **Patient** và **Medical Staff**; thêm **Hệ thống** cho các tác vụ tự động. **Doctor** và **Admin** là stakeholder không có tài khoản trong phiên bản này (hệ thống chỉ có 2 vai trò, HT-BR-03).

| Stakeholder | Vai trò với chức năng mới | Có tài khoản |
| --- | --- | :---: |
| Bệnh nhân (Patient) | Nhận đề xuất slot, chấp nhận hoặc từ chối | ✅ |
| Nhân viên y tế (Medical Staff) | Đưa bệnh nhân vào danh sách chờ, gán mức ưu tiên, theo dõi kết quả | ✅ |
| Hệ thống | Phát hiện slot trống, chọn ứng viên, gửi đề xuất, xử lý hết hạn | — |
| Bác sĩ (Doctor) | Hưởng lợi khi lịch được lấp; chủ thể của “thay đổi lịch làm việc” | ❌ |
| Quản lý bệnh viện / Product Owner | Đặt mục tiêu, phê duyệt quy tắc nghiệp vụ, theo dõi chỉ số | ❌ |
| Admin (WB-2 nêu) | Không tồn tại trong hệ thống | ❌ |

#### 1.5 Phạm vi thay đổi

Theo quyết định **S-02** [Human]: **MVP là danh sách chờ để lấp slot trống**. Hai nhánh “rescheduling” (dời lịch sớm hơn cho bệnh nhân đã có lịch; xử lý khi bác sĩ đổi lịch) vẫn được viết User Story nhưng xếp Should/Could/Won't ở bước MoSCoW.

#### 1.6 Giả định và thông tin còn thiếu

**Điểm WB-2 lệch hệ thống thật** (xử lý theo **S-01** [Human]: code và `context/boi-canh-chung` là nguồn sự thật; mỗi điểm lệch là một giả định cần xác nhận):

| ID | WB-2 nói hệ thống đang có [WB2] | Hệ thống thật [BC 08 §2, HT-GAP-21] | Trạng thái |
| --- | --- | --- | --- |
| AS-01 | Quản lý bệnh nhân | Chỉ có bảng `patients` do seed nạp; không có endpoint thêm/sửa | Cần xác nhận |
| AS-02 | Quản lý bác sĩ | Chỉ đọc (tìm, xem) | Cần xác nhận |
| AS-03 | Đổi lịch; “nhân viên có thể đổi lịch” | Không có | Cần xác nhận |
| AS-04 | Thông báo lịch khám; “lịch đã xác nhận phải thông báo cho bác sĩ” | Không có thông báo; bác sĩ không đăng nhập | Cần xác nhận |
| AS-05 | Actor Admin | Chỉ có patient và staff | Cần xác nhận |
| AS-06 | “Một bệnh nhân không được đặt hai lịch trùng giờ” | Không có luật này; đặt trùng giờ được (HT-GAP-03) | Cần xác nhận |
| AS-07 | Metrics bệnh nhân có “lịch chờ xác nhận” | Không phải chỉ số riêng | Cần xác nhận |

**Thông tin còn thiếu trong đề** (sẽ được làm rõ ở bước 2, Clarification Log) [M]:

- “Bệnh nhân phù hợp nhất” được xác định theo quy tắc nào; “ưu tiên y tế” do ai gán, có mấy mức.
- “X phút” phản hồi là bao nhiêu; hết hạn thì xử lý thế nào.
- Sự kiện nào làm slot “trở nên khả dụng”.
- “Xử lý xung đột lịch” và “thông báo cho tất cả các bên” cụ thể là gì.
- “Rescheduling” với bệnh viện nghĩa là gì.
- Đo thành công bằng chỉ số nào.

---

### 2. Business Problem Canvas

| Nội dung | Kết quả |
| --- | --- |
| **Business Problem**: vấn đề nghiệp vụ hiện tại là gì? | Khi một khung giờ khám trống đột ngột (bệnh nhân hủy lịch, bác sĩ đổi lịch, bệnh viện điều chỉnh kế hoạch), không có cơ chế nào trong hệ thống để lấp slot đó cho bệnh nhân đang chờ. Staff phải rà soát danh sách chờ ngoài hệ thống, so sánh, gọi từng người và tự đặt lại lịch. Việc này chậm, dễ sai và làm slot bị bỏ trống. [WB2] [BC] |
| **Pain Points**: khó khăn chính của bệnh nhân, nhân viên y tế và bác sĩ? | **Bệnh nhân:** chờ lâu dù có slot trống; phụ thuộc vào việc được gọi. **Nhân viên y tế:** khối lượng việc lớn, phải liên hệ từng người, dễ sai khi điều phối. **Bác sĩ:** khung giờ bị bỏ trống. [WB2] |
| **Business Goal**: bệnh viện muốn đạt được điều gì? | Tự động xác định bệnh nhân phù hợp và đề xuất khung giờ phù hợp; giảm thời gian điều phối; tăng tỷ lệ sử dụng lịch khám; cải thiện trải nghiệm bệnh nhân. [WB2] |
| **Stakeholders**: những bên nào bị ảnh hưởng? | Bệnh nhân, nhân viên y tế (có tài khoản); hệ thống (tác vụ tự động); bác sĩ, quản lý bệnh viện / Product Owner (không có tài khoản). Admin không tồn tại trong hệ thống. [Human S-03] [BC] |
| **Expected Value**: chức năng mới mang lại giá trị gì? | Slot trống được lấp nhanh, không cần staff gọi điện; bệnh nhân ưu tiên cao được khám sớm hơn theo quy tắc minh bạch, tất định; staff chuyển từ “làm tay” sang “theo dõi”; dữ liệu đề xuất cho phép đo tỷ lệ lấp slot. [WB2] [M] |
| **In Scope**: nội dung nằm trong phạm vi thay đổi | Danh sách chờ do staff quản lý (thêm, gỡ, gán mức ưu tiên); hệ thống tự chọn ứng viên khi slot trống do hủy lịch hoặc mở lại slot; gửi đề xuất trong ứng dụng; bệnh nhân chấp nhận / từ chối trong thời hạn; tự chuyển người kế khi từ chối hoặc hết hạn; chặn xung đột lịch của ứng viên; staff và bệnh nhân thấy kết quả. [Human S-02, D-01, D-06, D-11, D-17] |
| **Out of Scope**: chưa xử lý trong phiên bản này | Dời lịch sớm hơn cho bệnh nhân đã có lịch; xử lý tự động khi bác sĩ đổi lịch (cả hai vẫn có User Story, xếp sau MVP); chức năng đổi lịch chung; SMS / email / push; thông báo cho bác sĩ; vai trò bác sĩ và admin; bệnh nhân tự đăng ký vào danh sách chờ; dashboard chỉ số; sửa luồng đặt lịch chủ động để chặn trùng giờ. [Human S-02, S-03, D-06, D-11, D-17, D-21] |
| **Constraints**: ràng buộc cần tuân thủ | Giữ nguyên 16 endpoint và 14 test hiện có, chỉ thêm API mới · không thêm dependency runtime ngoài express, pg · thông báo chỉ trong ứng dụng · không lưu thông tin bệnh án, mức ưu tiên chỉ là nhãn do staff gán · chỉ 2 vai trò patient/staff, giữ xác thực demo · làm trong 1 sprint · kiến trúc route → service → repository, SQL tham số hóa · thông báo lỗi tiếng Việt, không lộ chi tiết kỹ thuật. [Human S-04] [BC 10] |
| **Success Criteria**: làm thế nào để biết giải pháp đã thành công | Tỷ lệ slot bị hủy được lấp lại qua danh sách chờ (theo tuần) · thời gian trung vị từ lúc slot trống tới khi có lịch mới · tỷ lệ đề xuất được chấp nhận · số lần staff phải liên hệ thủ công giảm (khảo sát staff) · 0 sự cố trùng giờ hoặc 2 lịch trên một slot phát sinh từ luồng đề xuất. Chưa đặt ngưỡng mục tiêu (Cần xác nhận). [Human D-21] |

---

### 3. Kết quả tự kiểm (Human checkpoint của WB-2, bước 1)

Bước này không phải điểm dừng; AI tự kiểm và ghi lại để Human xem ở checkpoint A1-3.

| Câu hỏi checkpoint [WB2] | Kết quả tự kiểm |
| --- | --- |
| Business Context đã phản ánh đúng bài toán chưa? | Có. Đã tách rõ phần WB-2 mô tả và phần hệ thống thật có; quy trình khi slot trống được đối chiếu từng bước. |
| Có thông tin nghiệp vụ quan trọng nào AI bỏ sót không? | Có thể bỏ sót: ngưỡng mục tiêu cho Success Criteria (chưa có số); quy mô thực tế (số bệnh nhân chờ, số slot hủy mỗi ngày); đề WB-2 không cung cấp. Ghi “Cần xác nhận”. |
| Có giả định nào cần xác nhận với stakeholder? | 7 giả định AS-01 → AS-07 (điểm WB-2 lệch code) và nghĩa của “Rescheduling”. Chuyển sang Clarification Log. |
| Canvas đã đủ để chuyển sang Requirement Clarification chưa? | Đủ: 9/9 dòng có nội dung và nguồn. |

---

## Requirement Clarification Log

> **Bước:** WB-2 Activity 1 · Bước 2 (Requirement Clarification)
> **Ngày:** 2026-11-25 · **Trạng thái:** Đã qua checkpoint A1-2 (Human trả lời 5 câu Open mới). Còn 4 câu Open đã biết, xử lý ở A1-5
> **Đầu vào:** `BusinessProblem.md`, đề WB-2, `context/boi-canh-chung/`
> **Cách làm:** (i) AI lập danh sách câu hỏi từ Business Context theo 11 khía cạnh WB-2 gợi ý, chưa dùng quyết định Human. (ii) Đối chiếu với quyết định Human trong `../KhungThucHien.md` §3–§5: câu có quyết định thì Answered và ghi mã; câu chưa có thì Open.
> **Stakeholder:** câu đã Answered ghi “Human (thay Medical Staff / PO)”, vì trong bài tập học viên đóng vai người quyết định thay stakeholder thật.

---

### 1. Log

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

### 2. Câu hỏi Open mới tại checkpoint A1-2 và quyết định của Human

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

### 3. Thống kê: AI tự phát hiện so với quyết định Human

| Nhóm | Số lượng | Ghi chú |
| --- | ---: | --- |
| Câu AI tự đặt ra và có sẵn quyết định Human | 29 | Mọi quyết định D-xx đều khớp ít nhất một câu hỏi |
| Câu AI tự đặt ra mà workbook chưa quyết (Open mới, Human quyết tại checkpoint A1-2) | 5 | Q03, Q06, Q11, Q12, Q36 → D-22 … D-26. Hai câu Human quyết khác/thêm so với AI (Q03, Q06) |
| Câu Open đã có trong khung từ trước | 4 | Q24, Q26, Q28, Q37 |
| Quyết định Human không khớp câu hỏi nào | 0 | — |

**Hạn chế cần ghi nhận:** các quyết định trong workbook do cùng AI này đề xuất và Human đã chấp nhận cả 35/35. Vì vậy việc “AI tự phát hiện” trùng gần hết với quyết định Human không chứng minh AI phát hiện tốt; nó phản ánh việc cả hai đến từ cùng một nguồn. Một đối chứng độc lập hơn là cho một phiên AI khác (không có workbook) lập danh sách câu hỏi rồi so.

---

### 4. Kết quả tự kiểm (Human checkpoint của WB-2, bước 2)

| Câu hỏi checkpoint [WB2] | Kết quả |
| --- | --- |
| Review và hoàn thiện log | 38 câu, phủ đủ 11 khía cạnh WB-2 gợi ý (mỗi khía cạnh ≥ 1 câu) |
| Bổ sung câu còn thiếu, loại câu không phù hợp | Đã thêm Q12 (bệnh nhân không có tài khoản) và Q38 (WB-2 lệch code), hai câu không có trong gợi ý của WB-2 |
| Xác định stakeholder và thu thập Answer/Decision | Mỗi câu có stakeholder; 29 câu có quyết định kèm mã |
| Cập nhật log để chuyển sang User Stories | **Đã**: 5 câu Open mới được Human trả lời tại checkpoint A1-2 (D-22 … D-26). Còn 4 câu Open đã biết, mang sang A1-5 |

---

## Business Rules

> **Bước:** WB-2 Activity 1 · Bước 2 (đầu ra phụ của Requirement Clarification)
> **Ngày:** 2026-11-25 · **Trạng thái:** Mọi luật WL-BR-01 → 33 đã có nguồn “Human” (WL-BR-26 → 29 chốt tại checkpoint A1-2; WL-BR-30 → 33 tại checkpoint A1-5)
> **Quy ước (nguyên tắc VI của bối cảnh chung):** mỗi luật có mã ổn định, nguồn quyết định, và thành phần chịu trách nhiệm duy nhất. Thành phần sẽ được gán ở Activity 2 (A2-4), nên tạm ghi “→ A2-4”. Mã chỉ cấp một lần; luật bị bỏ thì đánh dấu bỏ, không xóa mã.

---

### 1. Luật hiện có liên quan (hệ thống đang thực thi)

Nguồn: `context/boi-canh-chung/02-quy-tac-nghiep-vu.md` [BC]. Chỉ liệt kê luật mà chức năng mới chạm tới hoặc dựa vào.

| Mã | Nội dung tóm tắt | Liên quan tới chức năng mới |
| --- | --- | --- |
| HT-BR-03 | Chỉ 2 vai trò patient/staff; bệnh nhân chỉ hủy lịch của mình; staff hủy mọi lịch | Phân quyền cho API mới theo cùng mô hình |
| HT-BR-05 | Chỉ đặt được slot *available*; đã đặt → 409 | Slot đang giữ cho đề xuất (WL-BR-14) phải không đặt trực tiếp được |
| HT-BR-06 | Đặt thành công: lịch *booked*, slot *booked*, cùng giao dịch | Chấp nhận đề xuất tạo lịch theo đúng luật này (WL-BR-16) |
| HT-BR-07 | Một slot tối đa một lịch đang hoạt động; khóa dòng + unique index | Lớp phòng thủ cuối khi chấp nhận đề xuất (WL-BR-24) |
| HT-BR-08 | Hai người đặt đồng thời một slot: đúng một thành công | Mẫu cho kiểm thử đồng thời của luồng chấp nhận |
| HT-BR-09 | Hủy lịch (booked hoặc confirmed): lịch *cancelled*, slot *available*, cùng giao dịch | Là sự kiện kích hoạt chính (WL-BR-01) |
| HT-BR-10 | Chỉ staff xác nhận booked → confirmed | Lịch tạo từ đề xuất vẫn qua bước này |
| HT-BR-12 | Bệnh nhân chỉ thấy slot *available* từ hôm nay | Slot đang giữ tự động ẩn khỏi danh sách công khai |
| HT-BR-15 | Staff sửa slot; không mở lại slot đang có lịch hoạt động | Mở lại slot là sự kiện kích hoạt (WL-BR-01); tương tác với slot đang giữ còn Open (Q26) |
| HT-BR-16 | Staff “chặn giờ” = slot *booked* không có lịch hẹn | WL-BR-14 dùng lại đúng trạng thái này để giữ chỗ |

---

### 2. Luật mới cho danh sách chờ

| Mã | Luật | Nguồn quyết định | Câu log | Thành phần |
| --- | --- | --- | --- | --- |
| WL-BR-01 | Hệ thống tìm ứng viên khi một slot trở về *available* do: (a) hủy lịch *booked*; (b) hủy lịch *confirmed*; (c) staff mở lại slot đang chặn. Slot mới tạo và dữ liệu mẫu **không** kích hoạt. | D-01 · Human, 2026-11-25 | Q29 | → A2-4 |
| WL-BR-02 | Chỉ staff thêm bệnh nhân vào danh sách chờ. Mục chờ gồm: bệnh nhân, chuyên khoa, bác sĩ mong muốn (tùy chọn), mức ưu tiên, ghi chú. | D-06 · Human, 2026-11-25 | Q08 | → A2-4 |
| WL-BR-03 | Mỗi bệnh nhân có tối đa 1 mục **đang chờ** cho mỗi chuyên khoa. | D-07 · Human, 2026-11-25 | Q09 | → A2-4 |
| WL-BR-04 | Mức ưu tiên có 3 giá trị theo thứ tự urgent > high > normal; staff gán khi thêm. | D-08 · Human, 2026-11-25 | Q02 | → A2-4 |
| WL-BR-05 | Thứ tự chọn ứng viên: mức ưu tiên giảm dần → thời điểm vào hàng chờ tăng dần → mã mục chờ tăng dần. Không dùng ngẫu nhiên. | D-09 · Human, 2026-11-25 | Q01, Q04, Q20 | → A2-4 |
| WL-BR-06 | Ứng viên phù hợp với slot khi cùng chuyên khoa với bác sĩ của slot; nếu mục chờ ghi bác sĩ mong muốn thì phải đúng bác sĩ đó. | D-10 · Human, 2026-11-25 | Q05 | → A2-4 |
| WL-BR-07 | Loại khỏi danh sách ứng viên người đang có lịch hoạt động trùng giờ với slot, hoặc đang giữ một đề xuất chờ phản hồi trùng giờ. *Luật mới, hệ thống hiện không có luật chống trùng giờ (HT-GAP-03).* | D-11 · Human, 2026-11-25 | Q23 | → A2-4 |
| WL-BR-08 | Khi bệnh nhân chấp nhận, kiểm tra lại trùng giờ; trùng thì từ chối việc chấp nhận và chuyển sang ứng viên kế. | D-11 · Human, 2026-11-25 | Q23 | → A2-4 |
| WL-BR-09 | Mỗi bệnh nhân giữ tối đa 1 đề xuất đang chờ phản hồi; đang giữ thì bị bỏ qua, xét người kế. | D-12 · Human, 2026-11-25 | Q22 | → A2-4 |
| WL-BR-10 | Nhiều slot trống cùng lúc: xử lý lần lượt theo giờ bắt đầu sớm nhất; mỗi slot một chuỗi đề xuất riêng. “Cùng lúc” nghĩa là các slot cùng đang chờ xử lý khi hệ thống chạy lượt chọn ứng viên; slot trống sau đó được xử lý theo thứ tự đến (làm rõ theo **D-37**, 2026-12-01). | D-19 · Human, 2026-11-25 | Q21 | → A2-4 |
| WL-BR-11 | Không tạo đề xuất (kể cả lượt chuyển tiếp) khi slot bắt đầu trong dưới 30 phút nữa. | D-03 · Human, 2026-11-25 | Q18 | → A2-4 |
| WL-BR-12 | Hạn phản hồi đề xuất là 15 phút, cấu hình bằng biến môi trường. | D-02 · Human, 2026-11-25 | Q16 | → A2-4 |
| WL-BR-13 | Mọi phép so “giờ khám” với “hiện tại” của luật mới dùng múi giờ Asia/Ho_Chi_Minh (cấu hình bằng env). Không đổi cách lọc của endpoint cũ. | D-05 · Human, 2026-11-25 | Q19 | → A2-4 |
| WL-BR-14 | Trong lúc có đề xuất chờ phản hồi, slot được giữ ở trạng thái *booked* không có lịch hẹn; về *available* khi chuỗi đề xuất kết thúc mà không ai nhận. | D-13 · Human, 2026-11-25 | Q25 | → A2-4 |
| WL-BR-15 | Mỗi slot có tối đa 1 đề xuất đang chờ phản hồi tại một thời điểm. | K-03, R-01 · Human, 2026-11-25 | Q25 | → A2-4 |
| WL-BR-16 | Chấp nhận đề xuất tạo lịch *booked* (chờ staff xác nhận) cho đúng slot; bệnh nhân chọn hình thức khám lúc chấp nhận, giá trị không hợp lệ bị báo lỗi (không đổi âm thầm); mục chờ chuyển “đã xếp lịch” và rời hàng chờ. | D-14 · Human, 2026-11-25 | Q07, Q14 | → A2-4 |
| WL-BR-17 | Từ chối hoặc hết hạn: chuyển ngay sang ứng viên kế. Người đó không được đề xuất lại đúng slot này, nhưng vẫn ở hàng chờ cho slot khác. | D-15 · Human, 2026-11-25 | Q15 | → A2-4 |
| WL-BR-18 | Chấp nhận sau khi hết hạn bị từ chối với lỗi rõ ràng (“Đề xuất đã hết hạn”); đề xuất được đánh dấu hết hạn và chuỗi chuyển người kế, dù tác vụ quét chưa chạy. | R-03, D-04 · Human, 2026-11-25 | Q17, Q31 | → A2-4 |
| WL-BR-19 | Hết ứng viên phù hợp (hoặc chạm WL-BR-11): dừng chuỗi; slot về *available* công khai; staff thấy ghi nhận “không có ứng viên phù hợp”. | D-16 · Human, 2026-11-25 | Q30 | → A2-4 |
| WL-BR-20 | Thông báo chỉ trong ứng dụng: bệnh nhân thấy thẻ đề xuất có đếm ngược và kết quả; staff thấy trạng thái đề xuất trên danh sách chờ và nguồn của lịch hẹn. Không SMS/email, không thông báo cho bác sĩ. | D-17 · Human, 2026-11-25 | Q27 | → A2-4 |
| WL-BR-21 | Staff gỡ được mục chờ; bệnh nhân chỉ xem được mục chờ của mình. | D-18 · Human, 2026-11-25 | Q10 | → A2-4 |
| WL-BR-22 | Bệnh nhân chỉ xem và phản hồi đề xuất của chính mình (kiểm tra ở tầng service). Đề xuất chỉ hiện thông tin slot, không lộ bệnh nhân khác hay vị trí trong hàng. Chỉ staff xem toàn bộ danh sách chờ. Ghi chú không chứa chẩn đoán/bệnh án. | D-20 · Human, 2026-11-25 | Q32, Q33 | → A2-4 |
| WL-BR-23 | Lưu người tạo/gỡ mục chờ và thời điểm tạo/phản hồi đề xuất ngay trên bản ghi. | D-20 · Human, 2026-11-25 | Q34 | → A2-4 |
| WL-BR-24 | Hai lần chấp nhận gần như đồng thời trên cùng slot: đúng một thành công, lần còn lại nhận lỗi rõ ràng. | R-01 · Human, 2026-11-25 | Q25 | → A2-4 |
| WL-BR-25 | Hạn phản hồi tính từ lúc tạo đề xuất, không phụ thuộc bệnh nhân đã thấy đề xuất hay chưa. | R-02 · Human, 2026-11-25 | Q16 | → A2-4 |
| WL-BR-26 | Staff sửa được mức ưu tiên của mục chờ; thời điểm vào hàng chờ giữ nguyên; mỗi lần sửa bắt buộc kèm lý do theo WL-BR-30 (lưu người sửa và thời điểm theo WL-BR-23). | D-22 · Human, 2026-11-25 | Q03 | → A2-4 |
| WL-BR-30 | Lý do sửa mức ưu tiên (WL-BR-26) được chọn từ danh sách cố định: tình trạng nặng lên / nhẹ đi / theo chỉ định bác sĩ / khác, kèm ghi chú ngắn không chứa chẩn đoán hay bệnh án. Giải quyết xung đột giữa WL-BR-26 và WL-BR-22. | D-28 · Human, 2026-11-25 (checkpoint A1-5, R-02) | Q03, Q33 | → A2-4 |
| WL-BR-31 | Khi slot đang được giữ cho một đề xuất chờ phản hồi, staff không mở lại, chặn giờ hay đổi giờ slot đó được (lỗi 409). Muốn thao tác thì staff hủy đề xuất trước; **staff hủy đề xuất thì chuỗi đề xuất dừng và slot về *available***, sau đó staff thao tác như bình thường. *(Sửa 2026-12-01: bản cũ ghi “chuỗi chuyển người kế”, làm slot bị giữ lại ngay, trái mục đích của luật.)* | D-29 · Human, 2026-11-25 (A1-5, R-03); sửa theo **D-35** · Human, 2026-12-01 (A2-5.1, B-4) | Q26 | offerService.cancelByStaff, slotService.updateSlot |
| WL-BR-32 | Mục chờ ghi số lần đề xuất của bệnh nhân bị hết hạn; staff thấy con số này để chủ động liên hệ. | D-32 · Human, 2026-11-25 (checkpoint A1-5, R-07) | — | → A2-4 |
| WL-BR-33 | Gỡ một mục chờ đang giữ đề xuất chờ phản hồi thì đề xuất đó bị hủy và chuỗi chuyển người kế. | D-33 · Human, 2026-11-25 (checkpoint A1-5, R-09) | Q10 | → A2-4 |
| WL-BR-27 | Mục chờ không có khung ngày/buổi mong muốn trong MVP. Tính năng này thuộc nhóm dự kiến / có thể thực hiện khi phát triển hoặc mở rộng sản phẩm. | D-23 · Human, 2026-11-25 | Q06 | — |
| WL-BR-28 | Mục chờ không tự hết hạn trong MVP; staff gỡ thủ công. | D-24 · Human, 2026-11-25 | Q11 | — |
| WL-BR-29 | Chỉ bệnh nhân có tài khoản đăng nhập mới được thêm vào danh sách chờ (vì kênh thông báo duy nhất là trong ứng dụng). | D-25 · Human, 2026-11-25 | Q12 | → A2-4 |

---

### 3. Luật WB-2 ghi là “hiện có” nhưng code không có

Xử lý theo **S-01** [Human]: code là nguồn sự thật. Các luật dưới đây **không** được coi là luật đang chạy và **không** được thiết kế dựa vào chúng. Mỗi dòng là một Conflict, mang sang Requirement Review.

| WB-2 ghi [WB2] | Thực tế [BC] | Xử lý trong phiên bản này |
| --- | --- | --- |
| Một bệnh nhân không được đặt hai lịch trùng giờ | Không có (HT-GAP-03) | Chỉ áp cho luồng đề xuất (WL-BR-07, 08). Luồng đặt chủ động giữ nguyên, câu hỏi mở Q24 |
| Lịch đã xác nhận phải thông báo cho bác sĩ | Không có thông báo; bác sĩ không đăng nhập | Không làm; câu hỏi mở Q28 |
| Nhân viên có thể đổi lịch | Không có chức năng đổi lịch | Không làm; thuộc nhánh rescheduling (S-02), câu hỏi mở Q37 |
| Một lịch khám chỉ thuộc 1 bác sĩ | Đúng, qua slot | Giữ nguyên |
| Một slot tối đa một bệnh nhân | Đúng (HT-BR-07) | Giữ nguyên; là nền cho WL-BR-24 |

---

## User Story Backlog

> **Bước:** WB-2 Activity 1 · Bước 3 (Xây dựng User Stories)
> **Ngày:** 2026-11-25 · **Trạng thái:** Human đã phê duyệt tại checkpoint A1-3 (2026-11-25), giữ nguyên 11 US MVP và 3 US viết AC
> **Đầu vào:** `BusinessProblem.md`, `ClarificationLog.md` (34 Answered), `BusinessRules.md` (WL-BR-01 → 29)
> **Actor (S-03):** Medical Staff, Patient (có tài khoản); Hệ thống (tác vụ tự động). Prompt WB-2 gợi ý thêm Doctor và System Administrator; hai actor này không có tài khoản trong hệ thống (HT-BR-03), nên User Story của họ được liệt kê ở mục 2 để A1-6 xếp loại, không thuộc luồng MVP.
> **Cấu trúc:** Là [actor] / Tôi muốn [khả năng] / Để [giá trị]. Mỗi US một mục tiêu; không chứa giải pháp kỹ thuật.

---

### 1. Các User Story cho luồng chính

Thứ tự trong bảng là thứ tự cần cho một vòng nghiệp vụ chạy được từ đầu tới cuối: có người trong hàng chờ → hệ thống đề xuất → bệnh nhân phản hồi → hệ thống chuyển tiếp hoặc kết thúc → các bên thấy kết quả.

#### Medical Staff

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-01 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** đưa một bệnh nhân vào danh sách chờ với chuyên khoa, bác sĩ mong muốn (nếu có), mức ưu tiên và ghi chú, **để** hệ thống tự đề xuất slot phù hợp cho bệnh nhân thay vì tôi phải gọi điện. | Bỏ danh sách chờ làm tay; là đầu vào của mọi đề xuất | WL-BR-02, 03, 04, 29 | — |
| US-02 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** xem danh sách chờ cùng trạng thái đề xuất của từng mục, **để** theo dõi việc lấp slot mà không phải liên hệ từng người. | Staff chuyển từ “làm tay” sang “theo dõi”; giảm sai sót điều phối | WL-BR-20, 22 | — |
| US-03 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** sửa mức ưu tiên của một mục chờ và ghi lý do sửa, **để** thứ tự đề xuất phản ánh tình trạng hiện tại của bệnh nhân. | Ưu tiên y tế đúng với thực tế; có vết giải thích khi bị hỏi về công bằng | WL-BR-26, 23, 30 | Đã giải quyết tại A1-5: lý do chọn từ danh sách cố định (D-28) |
| US-04 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** gỡ một bệnh nhân khỏi danh sách chờ, **để** hệ thống không đề xuất cho người không còn nhu cầu. | Giảm đề xuất vô ích, giảm thời gian slot bị giữ | WL-BR-21, 28 | — |
| US-05 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** nhận biết lịch hẹn nào được tạo từ danh sách chờ và slot nào kết thúc mà không có ứng viên phù hợp, **để** xác nhận lịch kịp thời và tự xử lý các slot còn trống. | Giữ quy trình xác nhận hiện có; không để slot bị bỏ quên | WL-BR-16, 19, 20 | — |
| US-20 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** hủy một đề xuất đang chờ phản hồi, **để** có thể điều chỉnh slot đang được giữ khi lịch làm việc của bác sĩ thay đổi. | Staff vẫn kiểm soát được lịch khi slot đang giữ bị khóa thao tác | WL-BR-31, 17 | Thêm sau checkpoint A1-5 (hệ quả của D-29) |

#### Hệ thống

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-06 | Hệ thống | **Là** hệ thống, **tôi muốn** khi một slot trở nên khả dụng thì chọn bệnh nhân phù hợp nhất trong danh sách chờ, giữ chỗ slot và gửi đề xuất cho họ, **để** slot được lấp nhanh mà không cần nhân viên điều phối. | Lõi của Business Goal: tự động xác định bệnh nhân phù hợp, tăng tỷ lệ sử dụng lịch | WL-BR-01, 05, 06, 07, 09, 10, 11, 13, 14, 15, 31 | Q26 đã quyết tại A1-5: chặn thao tác của staff trên slot đang giữ (D-29) |
| US-07 | Hệ thống | **Là** hệ thống, **tôi muốn** khi đề xuất bị từ chối hoặc hết hạn thì chuyển sang ứng viên kế tiếp, và khi hết ứng viên thì trả slot về trạng thái công khai, **để** slot không bị treo và không bị bỏ trống. | Không để slot chết; công bằng với người kế tiếp | WL-BR-11, 12, 17, 18, 19, 25 | — |

#### Patient

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-08 | Patient | **Là** bệnh nhân trong danh sách chờ, **tôi muốn** thấy đề xuất slot dành cho tôi cùng thời hạn còn lại, **để** quyết định kịp trước khi hết hạn. | Bệnh nhân biết có slot mà không cần chờ cuộc gọi | WL-BR-20, 22, 25 | Bệnh nhân phải tự mở ứng dụng mới thấy (không có push), đã chấp nhận ở R-02 |
| US-09 | Patient | **Là** bệnh nhân, **tôi muốn** chấp nhận hoặc từ chối đề xuất trong thời hạn, **để** có lịch khám mà không phải tự tìm và đặt lại, hoặc nhường slot mà vẫn giữ chỗ trong hàng chờ. | Lấp slot; bệnh nhân không bị phạt khi giờ không hợp | WL-BR-08, 16, 17, 18, 24 | — |
| US-10 | Patient | **Là** bệnh nhân, **tôi muốn** xem kết quả các đề xuất đã qua (đã nhận, hết hạn, bị hủy), **để** biết chuyện gì đã xảy ra với từng đề xuất. | Minh bạch, giảm câu hỏi gửi tới staff | WL-BR-20 | — |
| US-11 | Patient | **Là** bệnh nhân, **tôi muốn** xem các mục chờ của mình (chuyên khoa, trạng thái), **để** biết mình đang được xếp chờ ở đâu. | Trải nghiệm bệnh nhân; không lộ vị trí trong hàng | WL-BR-21, 22 | — |

---

### 2. Các User Story ngoài phạm vi MVP (giữ để A1-6 xếp loại)

| ID | Actor | User Story | Business Value | Lý do chưa vào MVP | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-12 | Patient | **Là** bệnh nhân, **tôi muốn** tự đăng ký vào danh sách chờ, **để** không phải nhờ nhân viên. | Giảm việc cho staff | D-06: chỉ staff thêm | Mức ưu tiên ai gán khi bệnh nhân tự đăng ký? |
| US-13 | Patient | **Là** bệnh nhân, **tôi muốn** tự rút khỏi danh sách chờ, **để** không nhận đề xuất khi đã khám nơi khác. | Giảm đề xuất vô ích | D-18: chỉ staff gỡ | — |
| US-14 | Patient | **Là** bệnh nhân, **tôi muốn** đặt khung ngày/buổi mong muốn cho mục chờ, **để** chỉ nhận đề xuất vào giờ tôi đi được. | Giảm tỷ lệ từ chối | D-23: không trong MVP; thuộc nhóm dự kiến / có thể thực hiện khi phát triển hoặc mở rộng sản phẩm | — |
| US-15 | Patient | **Là** bệnh nhân đã có lịch khám muộn, **tôi muốn** được đề xuất dời lên slot sớm hơn khi có slot trống, **để** được khám sớm hơn. | Đúng nghĩa “Rescheduling”; tăng sử dụng slot | S-02: nhánh rescheduling xếp sau MVP; cần chức năng đổi lịch chưa có | **Open Q37:** “Rescheduling” có phải nghĩa này không? |
| US-16 | Hệ thống | **Là** hệ thống, **tôi muốn** khi bác sĩ thay đổi lịch làm việc thì đề xuất slot khác cho các bệnh nhân bị ảnh hưởng, **để** không bệnh nhân nào mất lịch mà không được sắp xếp lại. | Xử lý nguyên nhân thứ hai gây slot trống (WB-2) | S-02: xếp sau MVP; hệ thống chưa có khái niệm “bác sĩ đổi lịch” ngoài staff sửa slot | **Open Q37**; **Open Q26** |
| US-17 | Doctor | **Là** bác sĩ, **tôi muốn** được thông báo khi lịch của tôi được lấp hoặc thay đổi, **để** chuẩn bị cho buổi khám. | WB-2 ghi “lịch đã xác nhận phải thông báo bác sĩ” | S-03, D-17: bác sĩ không có tài khoản, không có thông báo | **Open Q28** |
| US-18 | Quản lý bệnh viện / Admin | **Là** quản lý bệnh viện, **tôi muốn** xem các chỉ số lấp slot (tỷ lệ lấp, thời gian lấp, tỷ lệ chấp nhận), **để** đánh giá hiệu quả và đặt ngưỡng mục tiêu. | Đo Success Criteria | D-21: không xây dashboard; S-03: không có vai trò admin | D-26: ngưỡng đặt sau 4 tuần baseline |
| US-19 | Patient | **Là** bệnh nhân, **tôi muốn** nhận đề xuất qua SMS hoặc email, **để** không bỏ lỡ khi không mở ứng dụng. | Giảm đề xuất hết hạn | D-17: ngoài phạm vi; cần dependency mới (nguyên tắc II) | — |

---

### 3. Truy vết: luật mới → User Story

Mọi luật WL-BR có ít nhất một User Story; không US nào dùng luật chưa được xác nhận.

| Luật | US | Luật | US | Luật | US |
| --- | --- | --- | --- | --- | --- |
| WL-BR-01 | US-06 | WL-BR-11 | US-06, 07 | WL-BR-21 | US-04, 11 |
| WL-BR-02 | US-01 | WL-BR-12 | US-07 | WL-BR-22 | US-02, 08, 11 |
| WL-BR-03 | US-01 | WL-BR-13 | US-06 | WL-BR-23 | US-03 |
| WL-BR-04 | US-01 | WL-BR-14 | US-06 | WL-BR-24 | US-09 |
| WL-BR-05 | US-06 | WL-BR-15 | US-06 | WL-BR-25 | US-07, 08 |
| WL-BR-06 | US-06 | WL-BR-16 | US-05, 09 | WL-BR-26 | US-03 |
| WL-BR-07 | US-06 | WL-BR-17 | US-07, 09 | WL-BR-27 | US-14 (ngoài MVP) |
| WL-BR-08 | US-09 | WL-BR-18 | US-07, 09 | WL-BR-28 | US-04 |
| WL-BR-09 | US-06 | WL-BR-19 | US-05, 07 | WL-BR-29 | US-01 |
| WL-BR-10 | US-06 | WL-BR-20 | US-02, 05, 08, 10 | WL-BR-30 | US-03 |
| WL-BR-31 | US-06, 20 | WL-BR-32 | US-02 | WL-BR-33 | US-04, 07 |

---

### 4. Kết quả tự kiểm (Human checkpoint của WB-2, bước 3)

| Câu hỏi checkpoint [WB2] | Kết quả |
| --- | --- |
| Actor đã rõ ràng | Có. Mỗi US đúng một actor trong S-03; Doctor và Admin chỉ xuất hiện ở mục 2 |
| Nhu cầu không bị trộn với giải pháp kỹ thuật | Có. Không US nào nhắc API, bảng, polling hay tác vụ quét. “Giữ chỗ slot” trong US-06 là luật nghiệp vụ (WL-BR-14), không phải chi tiết kỹ thuật |
| Giá trị nghiệp vụ đã được thể hiện | Có. Mỗi US có cột Business Value nối về Business Goal |
| Không chứa Business Rule chưa được xác nhận | Có. Luật dùng đều là WL-BR đã chốt; chỗ còn mở ghi rõ (US-03, US-06, US-14 → 17) |
| Có thể phát triển và kiểm thử độc lập | Phần lớn có. **Ngoại lệ:** US-07, US-08, US-09 cần US-06 tạo đề xuất trước; khi kiểm thử độc lập phải dựng sẵn đề xuất làm dữ liệu đầu vào |
| Không trùng lặp với User Story khác | Có. US-06 (chọn và gửi) và US-07 (chuyển tiếp và kết thúc) tách theo hai sự kiện khác nhau; US-08 (xem) và US-09 (phản hồi) tách theo mục tiêu |
| Phù hợp với phạm vi phiên bản hiện tại | Có. 12 US ở mục 1 (gồm US-20 thêm sau A1-5) nằm trong In Scope; 8 US ở mục 2 khớp Out of Scope của Canvas |
| Phê duyệt User Story Backlog trước khi xây dựng AC | **Đã phê duyệt** (Human, checkpoint A1-3, 2026-11-25) |

**Ba US sẽ viết AC theo P-02:** US-06 (hệ thống chọn ứng viên và gửi đề xuất) · US-09 (bệnh nhân phản hồi đề xuất) · US-01 (staff thêm bệnh nhân vào danh sách chờ).

---

## Acceptance Criteria

> **Bước:** WB-2 Activity 1 · Bước 4 · **Ngày:** 2026-11-25 · **Trạng thái:** Human đã duyệt tại checkpoint A1-4 (2026-12-01), kèm 5 chỉnh sửa (xem cuối file). 29 AC (thêm AC-06.12 sau A2-5.1)
> **US được chọn (P-02):** US-06, US-09, US-01. Luật nguồn: `BusinessRules.md`. Giá trị thời gian theo D-02 (15 phút), D-03 (30 phút), giờ Việt Nam (D-05).

### US-06 · Hệ thống chọn ứng viên và gửi đề xuất khi slot trống

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-06.1 | Happy Path | Slot của bác sĩ Tim mạch bắt đầu sau 2 giờ; hàng chờ Tim mạch có A (urgent, vào lúc 08:00) và B (normal, 07:00), cả hai không trùng giờ | Lịch đang giữ slot bị hủy | Đề xuất được tạo cho A, hạn = lúc tạo + 15 phút; slot chuyển *booked* không có lịch hẹn; A thấy đề xuất | WL-BR-01, 05, 12, 14 |
| AC-06.2 | Alternative | A và B cùng mức high; A vào hàng chờ 08:00, B 07:00 | Slot trống | Đề xuất cho B (vào sớm hơn) | WL-BR-05 |
| AC-06.3 | Exception | Hàng chờ của chuyên khoa không có ai phù hợp | Slot trống | Không tạo đề xuất; slot giữ *available*; staff thấy “không có ứng viên phù hợp” | WL-BR-19 |
| AC-06.4 | Timeout (sát giờ) | Slot bắt đầu sau 20 phút | Lịch bị hủy | Không tạo đề xuất; slot về *available* | WL-BR-11 |
| AC-06.5 | Conflict | A (urgent) có lịch hoạt động trùng giờ slot; B (high) không trùng | Slot trống | A bị bỏ qua; đề xuất cho B | WL-BR-07 |
| AC-06.6 | Alternative | A đã ghi bác sĩ mong muốn X; slot thuộc bác sĩ Y cùng chuyên khoa | Slot trống | A không được chọn; xét người kế | WL-BR-06 |
| AC-06.7 | Alternative | Staff tạo slot mới | Slot mới được lưu | Không tạo đề xuất | WL-BR-01 |
| AC-06.8 | Alternative | Hai slot (09:00 và 10:00) cùng đang chờ xử lý trong một lượt chọn ứng viên; A đứng đầu | Hệ thống chạy lượt xử lý | A nhận đề xuất slot 09:00; slot 10:00 đề xuất cho người kế (A đang giữ 1 đề xuất). Slot trống ở lượt sau được xử lý theo thứ tự đến | WL-BR-09, 10 (D-37) |
| AC-06.9 | Conflict (staff) | Slot đang được giữ cho đề xuất của A | Staff mở lại, chặn giờ hoặc đổi giờ slot | Lỗi 409 “khung giờ đang được giữ cho một đề xuất”; slot và đề xuất không đổi | WL-BR-31 |
| AC-06.10 | Alternative | A đang giữ đề xuất; B là người kế | Staff gỡ mục chờ của A | Đề xuất của A bị hủy; đề xuất mới cho B | WL-BR-33 |
| AC-06.11 | Alternative (sự kiện kích hoạt) | Hàng chờ có A phù hợp; slot bắt đầu sau 2 giờ | (a) Một lịch **đã xác nhận** trên slot bị hủy; hoặc (b) staff **mở lại** slot đang chặn | Cả hai trường hợp: đề xuất được tạo cho A như AC-06.1 | WL-BR-01 |

### US-09 · Bệnh nhân phản hồi đề xuất

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-09.1 | Happy Path | A có đề xuất còn hạn | A chấp nhận, chọn “online” | Tạo lịch *booked* type online cho A; slot có lịch; mục chờ của A “đã xếp lịch”; staff thấy lịch có đánh dấu nguồn danh sách chờ | WL-BR-16, 20 |
| AC-09.2 | Alternative (từ chối) | A có đề xuất còn hạn; B là người kế | A từ chối | Đề xuất của A “declined”; A vẫn ở hàng chờ; đề xuất mới cho B; A không bao giờ được đề xuất lại slot này | WL-BR-17 |
| AC-09.3 | Timeout | Đề xuất của A tạo lúc 10:00 (hạn 10:15), A không phản hồi | Thời gian trôi qua hạn | Chậm nhất 60 giây sau hạn (trước 10:16): đề xuất ở trạng thái “expired” và đã có đề xuất mới cho người kế | WL-BR-12, 17, 25, NFR-02 |
| AC-09.4 | Exception (sau hạn) | Đề xuất của A đã quá hạn, tác vụ quét chưa chạy | A bấm chấp nhận | Từ chối với lỗi “Đề xuất đã hết hạn”; không tạo lịch; chuyển người kế | WL-BR-18 |
| AC-09.5 | Conflict | Trong lúc chờ, A tự đặt một lịch khác trùng giờ slot | A chấp nhận | Từ chối với lỗi trùng giờ; không tạo lịch; chuyển người kế | WL-BR-08 |
| AC-09.6 | Slot không còn khả dụng (gửi trùng) | A có đề xuất còn hạn | A gửi chấp nhận hai lần gần như đồng thời | Đúng một lần thành công; lần còn lại nhận lỗi rõ ràng; slot có đúng một lịch | WL-BR-24, HT-BR-07 |
| AC-09.7 | Dữ liệu không hợp lệ | A có đề xuất còn hạn | A chấp nhận với hình thức khám “abc” | Lỗi 400; không tạo lịch; đề xuất vẫn chờ | WL-BR-16 |
| AC-09.8 | Exception (quyền) | Đề xuất thuộc A | B gửi chấp nhận đề xuất của A | Bị từ chối (không đủ quyền); đề xuất không đổi | WL-BR-22 |
| AC-09.9 | Slot không còn khả dụng (tranh chấp) | Đề xuất của A vừa chạm hạn, hoặc staff đang hủy đề xuất | A chấp nhận đúng lúc tác vụ quét đánh dấu hết hạn / staff hủy | Chỉ một kết quả thắng: hoặc lịch được tạo và đề xuất “accepted”, hoặc đề xuất “expired”/“cancelled” và A nhận lỗi. Không bao giờ có cả hai; slot có tối đa một lịch | WL-BR-18, 24, 31 |

> **Ghi chú về tình huống bắt buộc “hai bệnh nhân chấp nhận cùng một slot”:** theo WL-BR-15, mỗi slot chỉ có tối đa một đề xuất đang chờ, nên hai bệnh nhân khác nhau không thể cùng giữ đề xuất cho một slot. Tình huống này bị chặn ngay từ thiết kế; các tranh chấp còn lại là AC-09.6 và AC-09.9.

### US-01 · Staff thêm bệnh nhân vào danh sách chờ

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-01.1 | Happy Path | Bệnh nhân An có tài khoản, chưa chờ ở Tim mạch | Staff thêm An, Tim mạch, mức urgent, ghi chú | Mục chờ được tạo, trạng thái đang chờ, lưu người tạo và thời điểm | WL-BR-02, 04, 23 |
| AC-01.2 | Alternative | Như trên | Staff thêm kèm bác sĩ mong muốn | Mục chờ lưu bác sĩ mong muốn | WL-BR-02, 06 |
| AC-01.3 | Exception (trùng) | An đã có mục đang chờ ở Tim mạch | Staff thêm An vào Tim mạch lần nữa | Bị từ chối, báo đã có mục đang chờ | WL-BR-03 |
| AC-01.4 | Dữ liệu không hợp lệ | — | Staff gửi mức ưu tiên “cao lắm” | Lỗi 400 tiếng Việt; không tạo mục | WL-BR-04 |
| AC-01.5 | Exception (không tài khoản) | Bệnh nhân có hồ sơ nhưng không có tài khoản | Staff thêm | Bị từ chối | WL-BR-29 |
| AC-01.6 | Exception (quyền) | Người gọi là bệnh nhân | Gửi yêu cầu thêm mục chờ | 403 “Không đủ quyền” | WL-BR-02, HT-BR-03 |
| AC-01.7 | Timeout / Conflict | Không áp dụng: thêm mục chờ không có thời hạn hay tranh chấp slot | — | — | — |
| AC-01.8 | Dữ liệu không hợp lệ | — | Staff gửi thiếu bệnh nhân hoặc thiếu chuyên khoa | Lỗi 400 “Thiếu <tên trường>”; không tạo mục | WL-BR-02 |

**Cập nhật sau checkpoint A1-5:** thêm AC-06.9 (D-29, staff thao tác trên slot đang giữ) và AC-06.10 (D-33, gỡ mục chờ đang giữ đề xuất).

**Cập nhật sau checkpoint A1-4 (Human duyệt, 2026-12-01):**
- Viết lại AC-09.6 và thêm AC-09.9: bản cũ mâu thuẫn với WL-BR-15 (hai bệnh nhân không thể cùng giữ đề xuất một slot).
- Thêm AC-06.11: phủ hai sự kiện kích hoạt còn thiếu (hủy lịch đã xác nhận, staff mở lại slot).
- AC-09.3 đo bằng NFR-02 (≤ 60 giây sau hạn) thay cho mốc chính xác.
- Tách AC-01.4 thành AC-01.4 và AC-01.8.
- Câu chữ chính xác của thông báo lỗi sẽ chốt trong API & Event Catalogue (Activity 2); câu trong bảng chỉ là nội dung mong đợi.

**Cập nhật sau checkpoint A2-5.1 (2026-12-01):** AC-06.8 ghi rõ nghĩa “cùng lúc” (D-37). Thêm AC-06.12 cho WL-BR-31 đã sửa (D-35).

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-06.12 | Alternative (staff hủy đề xuất) | Slot đang giữ cho đề xuất của A; B là người kế | Staff hủy đề xuất của A | Đề xuất `cancelled`; chuỗi dừng (**không** đề xuất cho B); slot về *available*; sau đó staff chặn giờ được | WL-BR-31 (D-35) |

**Yêu cầu phi chức năng dùng trong AC (D-34, Human chốt từ R-06):** NFR-01: bệnh nhân thấy đề xuất mới trong ≤ 30 giây kể từ khi được tạo. NFR-02: đề xuất quá hạn được xử lý (đánh dấu hết hạn, chuyển người kế) trong ≤ 60 giây sau hạn.

---

## Requirement Review Report

> **Bước:** WB-2 Activity 1 · Bước 5 · **Ngày:** 2026-11-25 · **Trạng thái:** Đã qua checkpoint A1-5. AI chỉ nêu vấn đề và đề xuất (theo WB-2); 7 mục ☑ được Human quyết ngày 2026-11-25 (“theo đề xuất”), mã D-27 → D-33.

| ID | Loại | Mô tả | Mức độ | Đề xuất xử lý | Human cần quyết định | Human quyết |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | Conflict | WB-2 ghi hệ thống đã có đổi lịch, thông báo, Admin, luật chống trùng giờ, thông báo bác sĩ; code không có (AS-01 → AS-07) | High | Giữ S-01: code là nguồn sự thật; hỏi giảng viên xác nhận | ☑ | Theo đề xuất. **D-27**. Việc mở: học viên hỏi giảng viên |
| R-02 | Conflict | D-22 bắt buộc ghi chú “tình trạng / lý do sửa” ưu tiên, nhưng D-20 cấm ghi chú chứa chẩn đoán | Medium | Lý do chọn từ danh sách cố định (nặng lên / nhẹ đi / theo chỉ định bác sĩ / khác) + ghi chú ngắn không chẩn đoán | ☑ | Theo đề xuất. **D-28** → WL-BR-30 |
| R-03 | Missing | Staff mở lại / chặn giờ / đổi giờ slot đang giữ cho đề xuất chưa có luật (Q26) | High | Chặn thao tác (409) khi slot đang giữ; muốn đổi thì staff hủy đề xuất trước | ☑ | Theo đề xuất. **D-29** → WL-BR-31, US-20 |
| R-04 | Conflict | Luồng đặt lịch chủ động vẫn cho đặt trùng giờ, trong khi luồng đề xuất chặn trùng (Q24) | Medium | Giữ nguyên trong MVP (nguyên tắc I); ghi nợ kỹ thuật | ☑ | Theo đề xuất. **D-30**: nợ kỹ thuật |
| R-05 | Ambiguous | Nghĩa của “Rescheduling” chưa xác nhận (Q37); US-15, US-16 dựa trên phỏng đoán | Medium | Hỏi PO; giữ US-15/16 ngoài MVP | ☑ | Theo đề xuất. **D-31**. Q37 vẫn Open, chờ PO |
| R-06 | Missing (NFR) | Chưa có yêu cầu độ trễ: bệnh nhân thấy đề xuất sau bao lâu | Low | Ghi NFR: thấy ở lần cập nhật kế tiếp (≤ 30 giây); tác vụ quét xử lý hết hạn ≤ 60 giây | (phát sinh ở A1-4) | Theo đề xuất. **D-34** → NFR-01, NFR-02 (2026-12-01) |
| R-07 | Risk (Fairness) | Bệnh nhân không mở ứng dụng thường xuyên luôn bị hết hạn, bị “trượt” lặp lại | Medium | Chấp nhận trong MVP; staff thấy số lần hết hạn trên mục chờ | ☑ | Theo đề xuất. **D-32** → WL-BR-32 |
| R-08 | Risk (Security) | Xác thực demo giả mạo được; ai cũng có thể giả bệnh nhân khác để chấp nhận đề xuất | Medium | Kiểm tra sở hữu ở service (WL-BR-22, AC-09.8); chấp nhận giới hạn của bản demo | — | — |
| R-09 | Edge case | Bệnh nhân bị gỡ khỏi hàng chờ trong lúc đang giữ đề xuất | Low | Đề xuất bị hủy, chuyển người kế | ☑ | Theo đề xuất. **D-33** → WL-BR-33 |
| R-10 | Edge case | Lịch tạo từ đề xuất bị hủy sau đó: slot lại kích hoạt chuỗi đề xuất (WL-BR-01) | Low | Đúng ý đồ; ghi rõ trong AC ở Day 3 | — | — |
| R-11 | Dependency | US-07, 08, 09 phụ thuộc US-06 | Low | Kiểm thử dựng sẵn dữ liệu đề xuất | — | — |
| R-12 | Thiếu ngưỡng | Success Criteria chưa có ngưỡng | Low | Đã quyết D-26: đo baseline 4 tuần | — | — |

**Tóm tắt:** 12 vấn đề (2 High, 5 Medium, 5 Low); 7 mục cần Human quyết, đã quyết cả 7 (bản trước ghi nhầm là 6).

### Đã áp dụng sau checkpoint

| Quyết định | Đã sửa |
| --- | --- |
| D-28 (R-02) | BusinessRules: thêm WL-BR-30; WL-BR-26 trỏ tới WL-BR-30. UserStories: bỏ Open của US-03 |
| D-29 (R-03) | BusinessRules: thêm WL-BR-31. ClarificationLog: Q26 → Answered. UserStories: bỏ Open Q26 ở US-06, thêm US-20 (staff hủy đề xuất đang chờ). AC: thêm AC-06.9. Backlog: thêm US-20 |
| D-30 (R-04) | ClarificationLog: Q24 → Answered cho MVP (nợ kỹ thuật) |
| D-32 (R-07) | BusinessRules: thêm WL-BR-32; liên quan US-02 |
| D-33 (R-09) | BusinessRules: thêm WL-BR-33. AC: thêm AC-06.10 |
| D-27, D-31 | Không đổi requirement; hai việc cần hỏi: giảng viên (R-01), PO (R-05 / Q37) |

---

## Prioritized Backlog (MoSCoW)

> **Bước:** WB-2 Activity 1 · Bước 6 · **Ngày:** 2026-11-25
> **Cách làm:** cột “AI đề xuất” ghi trước, chỉ dựa trên Business Value, phụ thuộc, rủi ro, khả năng tái dùng API, độ phức tạp. Cột “Human quyết định” áp chính sách **P-01** của Human (chốt trong workbook). 7 dòng P-01 không nói rõ (US-03, 05, 08, 11, 14, 18, 20) do AI suy ra rồi Human xác nhận.
> **Trạng thái:** Human đã xác nhận toàn bộ bảng tại checkpoint A1-6 (2026-11-25).

| User Story | AI đề xuất | Human quyết định | Lý do |
| --- | --- | --- | --- |
| US-01 Staff thêm vào hàng chờ | Must | Must | Không có thì hàng chờ trống |
| US-02 Staff xem danh sách & trạng thái | Must | **Should** | AI: staff cần theo dõi ngay. Human (P-01): luồng lõi chạy được không cần màn hình theo dõi |
| US-03 Staff sửa ưu tiên kèm lý do | Should | Should | Còn vướng R-02 |
| US-04 Staff gỡ mục chờ | Should | Should | Có thể làm tay qua dữ liệu trong MVP |
| US-05 Staff nhận biết lịch từ hàng chờ / slot không ứng viên | Could | Should | Human: cần để xác nhận lịch kịp thời |
| US-06 Hệ thống chọn & gửi đề xuất | Must | Must | Lõi Business Goal |
| US-07 Hệ thống chuyển người kế / trả slot | Must | Must | Không có thì slot treo |
| US-08 Bệnh nhân xem đề xuất | Must | Must | Không thấy thì không phản hồi được |
| US-09 Bệnh nhân chấp nhận / từ chối | Must | Must | Lấp slot |
| US-10 Bệnh nhân xem kết quả đã qua | Could | Should | Human (P-01) xếp Should |
| US-11 Bệnh nhân xem mục chờ của mình | Should | **Could** | Human (P-01): ít ảnh hưởng luồng lõi |
| US-20 Staff hủy đề xuất đang chờ | Should | Should | Thêm sau A1-5 (hệ quả D-29): không có thì staff không chỉnh được slot đang giữ. Mức Human suy ra từ D-29, Human đã xác nhận |
| US-12 Tự đăng ký hàng chờ | Won't | Could | P-01 |
| US-13 Tự rút khỏi hàng chờ | Could | Could | — |
| US-14 Khung ngày/buổi mong muốn | Won't | Could | D-23: nhóm dự kiến / có thể thực hiện |
| US-15 Dời lịch sớm hơn | Should | **Won't** | AI: đúng nghĩa “Rescheduling”. Human (P-01, S-02): ngoài MVP, chờ Q37 |
| US-16 Xử lý khi bác sĩ đổi lịch | Could | Won't | P-01 |
| US-17 Thông báo bác sĩ | Won't | Won't | Bác sĩ không có tài khoản |
| US-18 Xem chỉ số | Could | Won't | D-21 không xây dashboard |
| US-19 SMS/email | Won't | Won't | D-17 |

**Must Have cho MVP:** US-01, US-06, US-07, US-08, US-09.

### Câu hỏi thảo luận (WB-2)

1. **AI và Human có lựa chọn khác nhau không?** Có, 8/19 dòng (US-02, 05, 10, 11, 12, 14, 15, 18).
2. **Nguyên nhân:** AI chấm theo giá trị chung (US-15 khớp tên tính năng “Rescheduling”), còn Human chấm theo phạm vi MVP đã cam kết, nguồn lực 1 sprint và các câu hỏi chưa xác nhận.
3. **Quyết định phụ thuộc giá trị nghiệp vụ mà AI khó tự xác định:** dời lịch sớm hơn (US-15) có đáng làm ngay không; bệnh nhân tự đăng ký (US-12) có hợp quy trình bệnh viện không.
4. **US AI đánh giá cao nhưng nhóm chưa nên làm:** US-15 (AI: Should, Human: Won't) và US-02 (AI: Must, Human: Should).
