# Business Problem — Dynamic Appointment Rescheduling & Waiting List Management

> **Bước:** WB-2 Activity 1 · Bước 1 (Build Business Context)
> **Ngày:** 2026-11-25 · **Trạng thái:** Draft, chờ Human xác nhận ở checkpoint A1-3
> **Nguồn:** [WB2] đề WB-2 (`../WB-2-de-bai.md`) · [BC] `context/boi-canh-chung/` (hiện trạng có dẫn chứng code) · [Human] quyết định trong `../KhungThucHien.md` (mã S-xx, D-xx) · [M] suy luận của AI, cần xác nhận

---

## 1. Business Context

### 1.1 Mục tiêu nghiệp vụ

Bệnh viện muốn có chức năng **Dynamic Appointment Rescheduling & Waiting List Management** để [WB2]:

- tự động xác định bệnh nhân phù hợp khi có khung giờ trống;
- đề xuất khung giờ khám phù hợp cho bệnh nhân;
- giảm thời gian điều phối của nhân viên;
- tăng tỷ lệ sử dụng lịch khám;
- cải thiện trải nghiệm bệnh nhân.

### 1.2 Quy trình hiện tại liên quan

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

### 1.3 Pain points

| Đối tượng | Khó khăn | Nguồn |
| --- | --- | --- |
| **Bệnh nhân** | Phải chờ lâu dù có slot trống; phụ thuộc việc staff có gọi tới mình không; không biết vị trí của mình trong hàng chờ | [WB2] |
| **Nhân viên y tế (staff)** | Khối lượng việc tăng (rà soát, so sánh, gọi từng người, xử lý phản hồi, cập nhật lịch); dễ sai sót khi điều phối, nhất là giờ cao điểm | [WB2] |
| **Bác sĩ** | Khung giờ khám bị bỏ trống, lãng phí thời gian làm việc. Bác sĩ không có tài khoản nên không tự xử lý được (HT-BR-03) | [WB2] · [BC] |
| **Bệnh viện** | Tỷ lệ sử dụng lịch khám thấp; chất lượng dịch vụ không ổn định | [WB2] |

### 1.4 Stakeholder

Theo quyết định **S-03** [Human]: actor có tài khoản là **Patient** và **Medical Staff**; thêm **Hệ thống** cho các tác vụ tự động. **Doctor** và **Admin** là stakeholder không có tài khoản trong phiên bản này (hệ thống chỉ có 2 vai trò, HT-BR-03).

| Stakeholder | Vai trò với chức năng mới | Có tài khoản |
| --- | --- | :---: |
| Bệnh nhân (Patient) | Nhận đề xuất slot, chấp nhận hoặc từ chối | ✅ |
| Nhân viên y tế (Medical Staff) | Đưa bệnh nhân vào danh sách chờ, gán mức ưu tiên, theo dõi kết quả | ✅ |
| Hệ thống | Phát hiện slot trống, chọn ứng viên, gửi đề xuất, xử lý hết hạn | — |
| Bác sĩ (Doctor) | Hưởng lợi khi lịch được lấp; chủ thể của “thay đổi lịch làm việc” | ❌ |
| Quản lý bệnh viện / Product Owner | Đặt mục tiêu, phê duyệt quy tắc nghiệp vụ, theo dõi chỉ số | ❌ |
| Admin (WB-2 nêu) | Không tồn tại trong hệ thống | ❌ |

### 1.5 Phạm vi thay đổi

Theo quyết định **S-02** [Human]: **MVP là danh sách chờ để lấp slot trống**. Hai nhánh “rescheduling” (dời lịch sớm hơn cho bệnh nhân đã có lịch; xử lý khi bác sĩ đổi lịch) vẫn được viết User Story nhưng xếp Should/Could/Won't ở bước MoSCoW.

### 1.6 Giả định và thông tin còn thiếu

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

## 2. Business Problem Canvas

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

## 3. Kết quả tự kiểm (Human checkpoint của WB-2, bước 1)

Bước này không phải điểm dừng; AI tự kiểm và ghi lại để Human xem ở checkpoint A1-3.

| Câu hỏi checkpoint [WB2] | Kết quả tự kiểm |
| --- | --- |
| Business Context đã phản ánh đúng bài toán chưa? | Có. Đã tách rõ phần WB-2 mô tả và phần hệ thống thật có; quy trình khi slot trống được đối chiếu từng bước. |
| Có thông tin nghiệp vụ quan trọng nào AI bỏ sót không? | Có thể bỏ sót: ngưỡng mục tiêu cho Success Criteria (chưa có số); quy mô thực tế (số bệnh nhân chờ, số slot hủy mỗi ngày); đề WB-2 không cung cấp. Ghi “Cần xác nhận”. |
| Có giả định nào cần xác nhận với stakeholder? | 7 giả định AS-01 → AS-07 (điểm WB-2 lệch code) và nghĩa của “Rescheduling”. Chuyển sang Clarification Log. |
| Canvas đã đủ để chuyển sang Requirement Clarification chưa? | Đủ: 9/9 dòng có nội dung và nguồn. |
