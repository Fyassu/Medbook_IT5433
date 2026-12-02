# Impact Analysis

> **Bước:** WB-2 Activity 2 · Bước 1 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft (không phải điểm dừng; Human xem ở checkpoint A2-3)
> **Nguồn:** [RC] Requirement Context (`../requirement-context/`) · [BC] `context/boi-canh-chung/` · [Code] đọc trực tiếp `src/` ngày 2026-12-01
> **Quy tắc:** không đề xuất kiến trúc ở bước này; không tạo requirement mới; thiếu thông tin ghi “Cần xác nhận”.

---

## 1. Task-specific Context

Chỉ lấy phần liên quan trực tiếp tới việc phân tích tác động.

| Nhóm | Lấy gì | Từ đâu |
| --- | --- | --- |
| User Story | 5 US Must: US-01, 06, 07, 08, 09. US Should có ảnh hưởng dữ liệu: US-02, 03, 04, 05, 10, 20 | [RC] PrioritizedBacklog |
| Acceptance Criteria | 28 AC của US-06, US-09, US-01 | [RC] AcceptanceCriteria |
| Business Rules | WL-BR-01 → 33; HT-BR-03, 05, 06, 07, 09, 10, 12, 15, 16 | [RC] BusinessRules |
| NFR | NFR-01 (thấy đề xuất ≤ 30 giây), NFR-02 (xử lý hết hạn ≤ 60 giây) | [RC] AC, D-34 |
| Module / service hiện có | `appointmentService` (đặt, hủy trong giao dịch có khóa dòng), `slotService` (sửa slot, **không** giao dịch), 4 repository, `server.js` (khởi động), `public/js/views/*` | [Code] [BC 06] |
| API hiện có | 16 endpoint; liên quan: HT-API-11 `PUT /api/slots/:id`, HT-API-12 `POST /api/appointments`, HT-API-14 `GET /api/appointments`, HT-API-16 `POST /api/appointments/:id/cancel` | [BC 05] |
| Dữ liệu hiện có | `slots.status` ∈ {available, booked}; `appointments` + unique index `one_active_appointment_per_slot`; `patients` không có dữ liệu y tế; `users.patient_id` | [BC 04] |
| Ràng buộc | Nguyên tắc I–VIII; không dependency mới; không giữ state trong bộ nhớ; lỗi tiếng Việt; múi giờ D-05 | [BC 10] [RC] Canvas |
| Open Question | Q28 (thông báo bác sĩ), Q37 (nghĩa Rescheduling), ngoài MVP, không ảnh hưởng thiết kế MVP | [RC] ClarificationLog |

---

## 2. Phát hiện quan trọng khi đọc code

| ID | Phát hiện | Bằng chứng | Ảnh hưởng |
| --- | --- | --- | --- |
| F-01 | Hủy lịch đặt slot về *available* **bên trong** giao dịch của `cancelAppointment`; service trả về sau commit | `appointmentService.js:54–80` | Điểm móc kích hoạt (WL-BR-01 a, b) phải nằm **sau** lời gọi service, tức ở tầng route (K-02, nguyên tắc III) |
| F-02 | `updateSlot` cho mở lại slot khi **không có lịch hoạt động**; kiểm tra rồi ghi ở hai lệnh, không giao dịch (HT-GAP-10) | `slotService.js:28–49` | Slot đang giữ cho đề xuất (WL-BR-14) có trạng thái *booked* nhưng **không có lịch hẹn**, nên hiện tại staff mở lại được ngay. Muốn thực thi WL-BR-31 thì **phải sửa `updateSlot`**, tức thêm một trường hợp 409 mới cho `PUT /api/slots/:id`. Điều này chạm nguyên tắc I (giữ nguyên hợp đồng endpoint cũ). **Cần Human quyết ở A2-3** |
| F-03 | `bookAppointment` yêu cầu slot *available*; slot đang giữ là *booked* | `appointmentService.js:15–17` | Chấp nhận đề xuất **không** dùng lại được `bookAppointment`; cần luồng tạo lịch riêng, dùng lại `appointmentRepository.create` và cùng mẫu giao dịch + khóa dòng |
| F-04 | `bookAppointment` đổi âm thầm `type` sai thành `in_person` | `appointmentService.js:9` | Luồng chấp nhận phải tự kiểm tra `type` và trả 400 (WL-BR-16, AC-09.7), không dùng lại cách cũ |
| F-05 | `server.js` chỉ gọi `start()` khi chạy trực tiếp; test import `app` mà không gọi `start()` | `server.js:51–64` | Tác vụ nền đặt trong `start()` sẽ không chạy trong 14 test cũ. Vẫn nên có công tắc env (HT-GAP-13) |
| F-06 | Không có trường nào ghi lý do slot *booked*: do staff chặn hay do giữ cho đề xuất | `migrate.js` (slots) | Phân biệt “slot đang giữ” phải dựa vào việc có đề xuất *pending* của slot đó (đọc bảng đề xuất), không dựa vào `slots.status` |
| F-07 | Hệ thống không có tác vụ nền, không có thông báo, không có cột ưu tiên | [BC 01 §4] | Tác vụ quét, danh sách chờ, đề xuất đều là thành phần **mới** |

---

## 3. Impact Matrix

| Requirement | Module / Component Impact | Loại thay đổi | API / Data liên quan | Mức độ |
| --- | --- | --- | --- | --- |
| US-01 / AC-01.1–01.8 · WL-BR-02, 03, 04, 29 | Thành phần quản lý danh sách chờ (staff thêm mục) | **New** | API mới: thêm mục chờ (staff). Dữ liệu mới: mục chờ (bệnh nhân, chuyên khoa, bác sĩ mong muốn, mức ưu tiên, ghi chú, trạng thái, thời điểm vào, người tạo) + ràng buộc duy nhất (bệnh nhân, chuyên khoa) khi đang chờ. Đọc `patients`, `users`, `specializations`, `doctors` | High |
| US-01 · WL-BR-29 | Kiểm tra bệnh nhân có tài khoản | **Reuse** `userRepository` (hoặc truy vấn mới cùng repository) | `users.patient_id` | Low |
| US-02, 05 · WL-BR-20, 32 | Xem danh sách chờ, trạng thái đề xuất, số lần hết hạn | **New** (API + màn hình staff); **Extend** `public/js/views/staff.js` | API mới: danh sách chờ (staff) | Medium |
| US-03 · WL-BR-26, 30 | Sửa mức ưu tiên kèm lý do | **New** | API mới; dữ liệu: lịch sử sửa (lý do, người, thời điểm) | Medium |
| US-04 · WL-BR-21, 33 | Gỡ mục chờ; hủy đề xuất đang giữ nếu có | **New** | API mới | Medium |
| US-06 / AC-06.1–06.11 · WL-BR-01, 05, 06, 07, 09, 10, 11, 13, 14, 15 | Chọn ứng viên và tạo đề xuất (Offer Engine) | **New** | Dữ liệu mới: đề xuất (slot, mục chờ, bệnh nhân, trạng thái, hạn, thời điểm) + ràng buộc duy nhất “một đề xuất pending mỗi slot”. Đọc `slots`, `doctors`, `appointments` (trùng giờ) | High |
| US-06 · WL-BR-14 | Giữ chỗ slot: đổi `slots.status` available ↔ booked | **Reuse** `slotRepository.findForUpdate`, `updateStatus` | `slots.status` (không đổi CHECK) | High (đồng thời) |
| US-06 · WL-BR-01 (a, b) · F-01 | Móc kích hoạt sau khi hủy lịch | **Extend** `routes/appointments.routes.js` (gọi thêm sau `cancelAppointment`) | HT-API-16: request/response **không đổi** | High (đụng luồng đang chạy) |
| US-06 · WL-BR-01 (c) | Móc kích hoạt khi staff mở lại slot | **Extend** `routes/doctors.routes.js` (`PUT /slots/:id`) | HT-API-11: request/response không đổi | High |
| WL-BR-31 · AC-06.9 · F-02 | Chặn staff mở lại / chặn giờ / đổi giờ slot đang giữ | **Modify** `slotService.updateSlot` (thêm kiểm tra có đề xuất pending) | HT-API-11: **thêm một trường hợp 409 mới**. Cần xác nhận | High (hợp đồng cũ) |
| US-07 / AC-09.2–09.3 · WL-BR-11, 12, 17, 18, 19, 25 | Chuyển người kế, kết thúc chuỗi, trả slot | **New** (Offer Engine) | Dữ liệu đề xuất; `slots.status` | High |
| NFR-02 · WL-BR-18, 25 | Tác vụ quét đề xuất hết hạn | **New**; **Extend** `server.js` `start()` để khởi động | Env mới: chu kỳ quét, công tắc bật/tắt, hạn phản hồi, múi giờ | Medium |
| US-08 · NFR-01 · WL-BR-20, 22 | Bệnh nhân xem đề xuất của mình (polling) | **New** API; **Extend** `public/js/views/patient.js` | API mới: đề xuất của tôi | Medium |
| US-09 / AC-09.1–09.9 · WL-BR-08, 16, 18, 24 · F-03, F-04 | Chấp nhận / từ chối đề xuất | **New** (luồng tạo lịch riêng); **Reuse** `appointmentRepository.create`, khóa dòng slot, unique index | API mới: chấp nhận, từ chối. Ghi `appointments` (status booked) | High (đồng thời) |
| US-09 · AC-09.8 · WL-BR-22 | Kiểm tra quyền sở hữu đề xuất | **New** ở tầng service; **Reuse** `demoAuth`, `requireRole` | — | High (bảo mật) |
| US-05 · WL-BR-20 | Đánh dấu nguồn của lịch hẹn tạo từ danh sách chờ | **Cần xác nhận cách làm**: suy ra từ bảng đề xuất (không đổi `appointments`) hay thêm cột vào `appointments` | HT-API-14: nếu thêm trường vào response là đổi hợp đồng | Medium |
| US-20 · WL-BR-31 | Staff hủy đề xuất đang chờ | **New** API | — | Medium |
| Toàn bộ · WL-BR-13 | Múi giờ cho phép so “giờ khám” với “hiện tại” | **New** (chỉ trong luật mới) | `slots.date + start_time` theo Asia/Ho_Chi_Minh | Medium |
| Toàn bộ | Migration thêm bảng và chỉ mục | **Extend** `src/db/migrate.js` (chỉ thêm, idempotent) | Không sửa bảng cũ | Medium |
| Toàn bộ | Dữ liệu mẫu cho danh sách chờ | **Extend** `src/db/seed.js`, **không** ghi đè dữ liệu người dùng (HT-GAP-01) | — | Low |

---

## 4. Business flow và integration point bị ảnh hưởng

| Luồng | Trước | Sau | Integration point |
| --- | --- | --- | --- |
| Hủy lịch | Lịch cancelled, slot available | Như cũ, **sau đó** tìm ứng viên; có thể giữ slot ngay | Route hủy lịch (sau commit) |
| Staff mở lại slot | Slot available | Như cũ, sau đó tìm ứng viên | Route sửa slot |
| Staff sửa slot đang giữ | Được phép | **Bị chặn 409** (WL-BR-31) | `slotService.updateSlot` |
| Bệnh nhân đặt trực tiếp | Đặt slot available | Như cũ; slot đang giữ hiện là booked nên bị từ chối 409 như hiện nay | Không đổi code |
| Xác nhận lịch | booked → confirmed | Như cũ, áp cho cả lịch tạo từ đề xuất | Không đổi code |

## 5. Dependency, constraint, risk

| ID | Nội dung | Liên quan |
| --- | --- | --- |
| K-01 | Không thêm dependency: tác vụ quét dùng `setInterval` của Node; không broker, không thư viện lịch | Nguyên tắc II |
| K-02 | Service không gọi service: điều phối “hủy rồi tìm ứng viên” đặt ở route | Nguyên tắc III |
| K-03 | Mọi đổi `slots.status` mới phải trong giao dịch có khóa dòng | Nguyên tắc V, HT-GAP-10 |
| RK-01 | Thứ tự khóa: hủy lịch khóa *lịch hẹn → slot*; luồng chấp nhận nên khóa *đề xuất → slot*. Thêm luồng mới có thể tạo bế tắc nếu thứ tự ngược nhau | [BC 07 §4] |
| RK-02 | Tiến trình dừng giữa lúc hủy lịch đã commit và lúc tìm ứng viên → slot trống nhưng không ai được đề xuất (mất sự kiện kích hoạt) | F-01 |
| RK-03 | Sửa `updateSlot` (F-02) có thể làm lệch 14 test cũ nếu viết sai; các test hiện tại không tạo đề xuất nên về lý thuyết không đổi kết quả | Nguyên tắc I |
| RK-04 | Seed chạy mỗi lần khởi động; dữ liệu mẫu danh sách chờ không được ghi đè dữ liệu người dùng | HT-GAP-01 |

## 6. Cần xác nhận trước khi thiết kế

1. **F-02:** chấp nhận thêm trường hợp 409 cho `PUT /api/slots/:id` để thực thi WL-BR-31? (Checkpoint A2-3)
2. **US-05:** đánh dấu nguồn lịch hẹn bằng cách suy ra từ bảng đề xuất (không đổi API cũ), hay thêm trường vào `appointments`?
3. **RK-02:** chấp nhận rủi ro mất sự kiện kích hoạt, hay chọn phương án kiến trúc khắc phục được? (A2-2, A2-3)

## 7. Kết quả tự kiểm (Human checkpoint WB-2, bước 1)

| Câu hỏi | Kết quả |
| --- | --- |
| Task-specific Context đúng và đủ? | Có. Chỉ lấy US Must và US Should có ảnh hưởng dữ liệu, kèm module, API, dữ liệu liên quan |
| Bỏ sót Requirement, AC, BR quan trọng? | Không thấy bỏ sót. Mọi US Must có dòng trong ma trận; WL-BR-31 được tách riêng vì đụng hợp đồng cũ |
| Module/service/API/data bị ảnh hưởng chính xác? | Đã đối chiếu với code ngày 2026-12-01 (F-01 → F-07) |
| Phân loại Reuse/Extend/New hợp lý? | Có. Chỉ một dòng **Modify** (F-02) và đã đánh dấu cần xác nhận |
| Constraint/risk bị bỏ sót? | Thêm RK-01 (thứ tự khóa) và RK-02 (mất sự kiện), hai rủi ro chưa có trong Requirement Review |
| Open Question cần làm rõ trước thiết kế? | 3 mục ở §6 |
