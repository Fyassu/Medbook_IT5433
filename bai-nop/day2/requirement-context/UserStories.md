# User Story Backlog

> **Bước:** WB-2 Activity 1 · Bước 3 (Xây dựng User Stories)
> **Ngày:** 2026-11-25 · **Trạng thái:** Human đã phê duyệt tại checkpoint A1-3 (2026-11-25), giữ nguyên 11 US MVP và 3 US viết AC
> **Đầu vào:** `BusinessProblem.md`, `ClarificationLog.md` (34 Answered), `BusinessRules.md` (WL-BR-01 → 29)
> **Actor (S-03):** Medical Staff, Patient (có tài khoản); Hệ thống (tác vụ tự động). Prompt WB-2 gợi ý thêm Doctor và System Administrator; hai actor này không có tài khoản trong hệ thống (HT-BR-03), nên User Story của họ được liệt kê ở mục 2 để A1-6 xếp loại, không thuộc luồng MVP.
> **Cấu trúc:** Là [actor] / Tôi muốn [khả năng] / Để [giá trị]. Mỗi US một mục tiêu; không chứa giải pháp kỹ thuật.

---

## 1. Các User Story cho luồng chính

Thứ tự trong bảng là thứ tự cần cho một vòng nghiệp vụ chạy được từ đầu tới cuối: có người trong hàng chờ → hệ thống đề xuất → bệnh nhân phản hồi → hệ thống chuyển tiếp hoặc kết thúc → các bên thấy kết quả.

### Medical Staff

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-01 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** đưa một bệnh nhân vào danh sách chờ với chuyên khoa, bác sĩ mong muốn (nếu có), mức ưu tiên và ghi chú, **để** hệ thống tự đề xuất slot phù hợp cho bệnh nhân thay vì tôi phải gọi điện. | Bỏ danh sách chờ làm tay; là đầu vào của mọi đề xuất | WL-BR-02, 03, 04, 29 | — |
| US-02 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** xem danh sách chờ cùng trạng thái đề xuất của từng mục, **để** theo dõi việc lấp slot mà không phải liên hệ từng người. | Staff chuyển từ “làm tay” sang “theo dõi”; giảm sai sót điều phối | WL-BR-20, 22 | — |
| US-03 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** sửa mức ưu tiên của một mục chờ và ghi lý do sửa, **để** thứ tự đề xuất phản ánh tình trạng hiện tại của bệnh nhân. | Ưu tiên y tế đúng với thực tế; có vết giải thích khi bị hỏi về công bằng | WL-BR-26, 23, 30 | Đã giải quyết tại A1-5: lý do chọn từ danh sách cố định (D-28) |
| US-04 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** gỡ một bệnh nhân khỏi danh sách chờ, **để** hệ thống không đề xuất cho người không còn nhu cầu. | Giảm đề xuất vô ích, giảm thời gian slot bị giữ | WL-BR-21, 28 | — |
| US-05 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** nhận biết lịch hẹn nào được tạo từ danh sách chờ và slot nào kết thúc mà không có ứng viên phù hợp, **để** xác nhận lịch kịp thời và tự xử lý các slot còn trống. | Giữ quy trình xác nhận hiện có; không để slot bị bỏ quên | WL-BR-16, 19, 20 | — |
| US-20 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** hủy một đề xuất đang chờ phản hồi, **để** có thể điều chỉnh slot đang được giữ khi lịch làm việc của bác sĩ thay đổi. | Staff vẫn kiểm soát được lịch khi slot đang giữ bị khóa thao tác | WL-BR-31, 17 | Thêm sau checkpoint A1-5 (hệ quả của D-29) |

### Hệ thống

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-06 | Hệ thống | **Là** hệ thống, **tôi muốn** khi một slot trở nên khả dụng thì chọn bệnh nhân phù hợp nhất trong danh sách chờ, giữ chỗ slot và gửi đề xuất cho họ, **để** slot được lấp nhanh mà không cần nhân viên điều phối. | Lõi của Business Goal: tự động xác định bệnh nhân phù hợp, tăng tỷ lệ sử dụng lịch | WL-BR-01, 05, 06, 07, 09, 10, 11, 13, 14, 15, 31 | Q26 đã quyết tại A1-5: chặn thao tác của staff trên slot đang giữ (D-29) |
| US-07 | Hệ thống | **Là** hệ thống, **tôi muốn** khi đề xuất bị từ chối hoặc hết hạn thì chuyển sang ứng viên kế tiếp, và khi hết ứng viên thì trả slot về trạng thái công khai, **để** slot không bị treo và không bị bỏ trống. | Không để slot chết; công bằng với người kế tiếp | WL-BR-11, 12, 17, 18, 19, 25 | — |

### Patient

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-08 | Patient | **Là** bệnh nhân trong danh sách chờ, **tôi muốn** thấy đề xuất slot dành cho tôi cùng thời hạn còn lại, **để** quyết định kịp trước khi hết hạn. | Bệnh nhân biết có slot mà không cần chờ cuộc gọi | WL-BR-20, 22, 25 | Bệnh nhân phải tự mở ứng dụng mới thấy (không có push), đã chấp nhận ở R-02 |
| US-09 | Patient | **Là** bệnh nhân, **tôi muốn** chấp nhận hoặc từ chối đề xuất trong thời hạn, **để** có lịch khám mà không phải tự tìm và đặt lại, hoặc nhường slot mà vẫn giữ chỗ trong hàng chờ. | Lấp slot; bệnh nhân không bị phạt khi giờ không hợp | WL-BR-08, 16, 17, 18, 24 | — |
| US-10 | Patient | **Là** bệnh nhân, **tôi muốn** xem kết quả các đề xuất đã qua (đã nhận, hết hạn, bị hủy), **để** biết chuyện gì đã xảy ra với từng đề xuất. | Minh bạch, giảm câu hỏi gửi tới staff | WL-BR-20 | — |
| US-11 | Patient | **Là** bệnh nhân, **tôi muốn** xem các mục chờ của mình (chuyên khoa, trạng thái), **để** biết mình đang được xếp chờ ở đâu. | Trải nghiệm bệnh nhân; không lộ vị trí trong hàng | WL-BR-21, 22 | — |

---

## 2. Các User Story ngoài phạm vi MVP (giữ để A1-6 xếp loại)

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

## 3. Truy vết: luật mới → User Story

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

## 4. Kết quả tự kiểm (Human checkpoint của WB-2, bước 3)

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
