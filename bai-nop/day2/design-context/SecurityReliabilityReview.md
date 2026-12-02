# Security & Reliability Review

> **Bước:** WB-2 Activity 2 · Bước 5.1 · **Ngày:** 2026-12-01 · **Trạng thái:** Human đã quyết tại checkpoint A2-5.1 (2026-12-01): chấp nhận theo đề xuất. B-4 → **D-35** (sửa WL-BR-31), T2/B-1 → **D-36** (chấp nhận rủi ro bỏ lỡ đề xuất trong MVP, kể cả bệnh nhân urgent), B-5 → **D-37** (cách hiểu “cùng lúc”)
> **Đầu vào:** Requirement Context (BusinessRules, AC, NFR) + Design Context (ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition)
> **Quy tắc:** không đổi Business Rules; thiếu thông tin ghi Open Question.

---

## 1. Ba tình huống bắt buộc (WB-2), đối chiếu mitigation Human đã chọn

| Tình huống rủi ro | Tác động | Mitigation trong thiết kế | So với lựa chọn Human | Human cần quyết định? |
| --- | --- | --- | --- | --- |
| **T1 · Hai bệnh nhân chấp nhận cùng một slot gần như đồng thời** | Hai lịch trên một slot, hoặc một bệnh nhân tưởng đã có lịch | (1) **Không thể xảy ra** giữa hai bệnh nhân khác nhau: unique index `one_pending_offer_per_slot` (WL-BR-15). (2) Ca còn lại (một bệnh nhân gửi trùng; chấp nhận đúng lúc sweeper / staff hủy): giao dịch khóa slot trước, cập nhật đề xuất có điều kiện `pending`; bên thua nhận 409. (3) Lớp cuối: unique index cũ `one_active_appointment_per_slot` | **Đồng ý R-01.** Thiết kế còn mạnh hơn R-01: chặn từ gốc nhờ WL-BR-15 | Không |
| **T2 · Notification gửi thất bại nhưng offer vẫn đang đếm thời gian** | Bệnh nhân bỏ lỡ đề xuất; slot bị giữ vô ích tối đa 15 phút; người kế phải chờ | Hạn tính từ lúc tạo (WL-BR-25), sweeper chuyển người kế ≤ 60 giây sau hạn (NFR-02). “Thất bại” ở đây là bệnh nhân không mở app; không có kênh ngoài. Staff thấy `expired_count` (WL-BR-32) để chủ động gọi | **Đồng ý R-02.** **Phản biện:** với bệnh nhân urgent, 15 phút + không có push nghĩa là có thể mất slot phù hợp nhất. Thiết kế không giải quyết được nếu không có kênh ngoài (ngoài phạm vi D-17) | **Có:** chấp nhận rủi ro bỏ lỡ với bệnh nhân urgent trong MVP? |
| **T3 · Bệnh nhân chấp nhận offer sau khi offer đã hết hạn** | Lịch tạo trái luật; bất công với người kế | Giao dịch chấp nhận kiểm `expires_at > now()` **bằng đồng hồ DB**, không phụ thuộc sweeper; quá hạn thì đánh dấu `expired`, chạy tiếp chuỗi, commit, rồi trả 409 (E4) | **Đồng ý R-03** | Không |

## 2. Review theo 4 góc nhìn

### 2.1 Security & Privacy

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| S-1 | Giả mạo header `X-Demo-User-Id` để chấp nhận / từ chối đề xuất của người khác | WL-API-09, 10 | Medium (demo), High nếu chạy thật | Kiểm sở hữu ở service (`offer.patient_id = user.patientId`), test AC-09.8. Không chống được giả mạo danh tính; đó là giới hạn có chủ ý của xác thực demo (ADR-002) | Không (đã chấp nhận ở R-08) |
| S-2 | Lộ thông tin bệnh nhân khác qua `GET /api/my-offers` | WL-API-08 | Medium | Chỉ trả slot (bác sĩ, chuyên khoa, phòng, giờ); không có tên bệnh nhân khác, vị trí trong hàng | Không |
| S-3 | Ghi chú mục chờ / lý do sửa chứa chẩn đoán | WL-API-01, 03 | Medium | Lý do chọn từ danh sách (WL-BR-30); ghi chú giới hạn độ dài; quy ước nghiệp vụ, **không kiểm được bằng máy** | Không (đã quyết R-02) |
| S-4 | Lỗi PostgreSQL lộ ra API mới (HT-GAP-06 vẫn còn ở bộ xử lý lỗi chung) | Mọi API mới | Medium | Service mới bắt vi phạm unique index / khóa ngoại, chuyển thành `httpError` tiếng Việt. Không sửa bộ xử lý lỗi chung (ngoài phạm vi) | Không |
| S-5 | `id` trong body ghi đè `id` trên đường dẫn ở `PUT /api/slots/:id` (HT-GAP-07): staff có thể vô tình mở lại / sửa nhầm slot đang giữ | HT-API-11 | Low | Kiểm WL-BR-31 dùng đúng id mà service nhận; route mới không dùng mẫu `...req.body` | Không |
| S-6 | Staff (vai trò) được xem toàn bộ danh sách chờ, gồm mức ưu tiên y tế | WL-API-02 | Low | Đúng thiết kế (WL-BR-22); không có phân quyền tinh hơn trong hệ thống | Không |

### 2.2 Concurrency & Data Consistency

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| C-1 | Bế tắc giữa luồng hủy lịch (khóa lịch hẹn → slot) và luồng mới | Engine, accept | Medium | Luồng mới chỉ khóa slot → chuỗi/đề xuất → mục chờ, không khóa lịch hẹn trước slot. Engine chạy **sau** commit của hủy lịch nên không lồng khóa | Không |
| C-2 | Hai trigger cùng slot (hủy rồi mở lại rất nhanh) tạo hai chuỗi | `onSlotFreed` | Low | Unique index `one_open_run_per_slot`; trigger thứ hai bỏ qua | Không |
| C-3 | Staff mở lại slot đúng lúc Engine vừa giữ slot | `updateSlot` | Medium | K-07: `updateSlot` chạy trong giao dịch khóa slot, kiểm chuỗi `active` sau khi có khóa (sửa luôn HT-GAP-10) | Không |
| C-4 | Một bệnh nhân bị chọn cho hai slot cùng lúc | Engine | Low | Unique index `one_pending_offer_per_patient` (WL-BR-09); vi phạm thì Engine chọn người kế | Không |
| C-5 | Sweeper chạy chồng lượt (lượt trước chưa xong) hoặc hai tiến trình cùng quét | offerSweeper | Low (1 tiến trình) | Cờ “đang chạy” trong tiến trình; khóa slot + cập nhật có điều kiện bảo đảm đúng ngay cả khi chồng. Nhiều tiến trình → điều kiện chuyển Option 2 (K-04) | Không |
| C-6 | Bệnh nhân tự đặt lịch trùng giờ sau khi được chọn (luồng đặt chủ động không chặn trùng, D-30) | accept | Low | Kiểm lại trùng giờ khi chấp nhận (WL-BR-08, E5) | Không |

### 2.3 Failure Handling & Recovery

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| F-1 | Tiến trình dừng sau khi hủy lịch commit, trước khi ghi chuỗi → mất sự kiện | Route hủy lịch | Low | Đã chấp nhận (K-06): slot về công khai như hiện nay. Sau khi ghi chuỗi `queued`, sweeper nhặt lại | Không (đã quyết) |
| F-2 | Tiến trình dừng khi đề xuất đang `pending` | Toàn bộ | Low | Trạng thái nằm trong DB; khởi động lại, sweeper tiếp tục xử lý hết hạn | Không |
| F-3 | Engine lỗi làm API hủy lịch trả lỗi (đổi hành vi API cũ) | Route hủy lịch | Medium | Bắt lỗi Engine trong route, ghi log, vẫn trả kết quả hủy (E14). **Test bắt buộc:** 14 test cũ vẫn xanh khi bảng mới trống | Không |
| F-4 | Seed chạy lại khi khởi động ghi đè dữ liệu danh sách chờ | `seed.js` | Medium | Chỉ chèn dữ liệu mẫu khi bảng trống (DataModel §6) | Không |
| F-5 | Lệch giờ: sweeper dùng giờ ứng dụng, chấp nhận dùng giờ DB | Sweeper, accept | Low | Mọi so sánh thời gian dùng `now()` của PostgreSQL; múi giờ qua `APP_TIMEZONE` | Không |
| F-6 | API hủy lịch chậm hơn vì Engine chạy trước khi trả về | HT-API-16 | Low | Engine chỉ chạy một truy vấn chọn + vài lệnh ghi. Nếu chậm: chuyển sang chạy ngay sau khi trả phản hồi (`setImmediate`), chuỗi `queued` bảo đảm không mất | Không |

### 2.4 Business Risks

| ID | Rủi ro | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- |
| B-1 | Slot bị giữ tới 15 phút mỗi lượt; chuỗi dài làm slot trong ngày bị bỏ trống | Medium | Lead time 30 phút dừng chuỗi; slot về công khai | **Có:** chấp nhận? (gắn với T2) |
| B-2 | Bệnh nhân ít mở app luôn bị trượt (Fairness) | Medium | `expired_count` hiển thị cho staff (D-32) | Không (đã quyết) |
| B-3 | Staff không thấy slot đang giữ khác slot bị chặn (cả hai là `booked` trên màn hình slot cũ) | Low | Màn hình danh sách chờ / chuỗi đề xuất cho thấy slot đang giữ; màn hình slot cũ không đổi (giữ hợp đồng) | Không |
| B-4 | **WL-BR-31 mâu thuẫn mục đích** (staff hủy đề xuất mà chuỗi lại chuyển người kế, giữ slot ngay) | High (sai luật) | Sửa WL-BR-31: staff hủy đề xuất → **dừng chuỗi**, slot về *available* (StateTransition §5) | **Có:** xác nhận sửa WL-BR-31 |
| B-5 | **Cách hiểu “nhiều slot cùng lúc” (D-19)**: thiết kế coi “cùng lúc” là các chuỗi cùng nằm trong hàng đợi khi Engine xử lý; hai slot trống cách nhau vài giây được xử lý theo thứ tự đến | Low | Ghi rõ vào AC-06.8 | **Có:** xác nhận cách hiểu |

## 3. Top Risk Review (tóm tắt cho Human)

| Tình huống rủi ro | Tác động | Mitigation đề xuất | Human cần quyết định? |
| --- | --- | --- | --- |
| T1 Hai bệnh nhân chấp nhận cùng slot | 2 lịch / 1 slot | Chặn từ gốc (WL-BR-15) + khóa slot + cập nhật có điều kiện + unique index cũ | Không |
| T2 Thông báo không tới khi đang đếm giờ | Bỏ lỡ đề xuất, slot giữ vô ích ≤ 15' | Hạn từ lúc tạo; sweeper ≤ 60 giây; staff thấy số lần hết hạn | **Đã quyết: chấp nhận trong MVP (D-36)** |
| T3 Chấp nhận sau hạn | Lịch trái luật | Kiểm hạn bằng đồng hồ DB trong giao dịch chấp nhận | Không |
| B-4 WL-BR-31 sai mục đích | Staff không chỉnh được slot đang giữ | Sửa luật: hủy đề xuất → dừng chuỗi | **Đã quyết: sửa (D-35)**, thêm AC-06.12 |
| B-5 Cách hiểu D-19 | AC-06.8 có thể bị hiểu khác | “Cùng lúc” = cùng trong hàng đợi khi xử lý | **Đã quyết (D-37)**, AC-06.8 và WL-BR-10 ghi rõ |
| C-3 Staff mở lại đúng lúc giữ slot | Slot lệch trạng thái | `updateSlot` trong giao dịch khóa slot (K-07) | Không |
| F-3 Engine lỗi làm hỏng API hủy lịch | Đổi hành vi API cũ | Bắt lỗi trong route; test 14 test cũ | Không |
