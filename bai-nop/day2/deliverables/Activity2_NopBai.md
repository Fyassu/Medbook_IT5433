# Activity 2 — AI-Driven Architecture and System Design

> Bài cá nhân · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)


---

## Báo cáo Activity 2 — AI-Driven Architecture and System Design

> Bài cá nhân · 2026-12-01 · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)
> Chi tiết: `../design-context/` (ImpactAnalysis, ArchitectureAlternatives, ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition, SecurityReliabilityReview, TraceabilityReview)

### 1. Requirement Impact: chức năng mới ảnh hưởng hệ thống thế nào

- **Module bị ảnh hưởng nhiều nhất:**
  1. **Luồng hủy lịch** (`appointments.routes`): thêm lời gọi Offer Engine **sau** khi giao dịch hủy đã commit; request/response không đổi.
  2. **Sửa slot** (`slotService.updateSlot`): thay đổi duy nhất chạm hợp đồng cũ. Thêm 409 khi slot đang giữ cho đề xuất, và đưa vào giao dịch có khóa dòng (sửa luôn khe hở HT-GAP-10).
  3. **Giao diện** staff và bệnh nhân: thêm màn hình danh sách chờ, thẻ đề xuất có đếm ngược.
- **Tái sử dụng:** repository slot / lịch hẹn / user, mẫu giao dịch khóa dòng, unique index “một lịch / một slot”, middleware xác thực và phân quyền, trạng thái *booked* của slot để giữ chỗ.
- **Bổ sung:** 4 bảng (mục chờ, lịch sử ưu tiên, chuỗi đề xuất, đề xuất), Offer Engine, waitlist service, 2 repository, tác vụ quét, 11 API mới.

### 2. Architecture Decision

- **Kiến trúc chọn: Option 1 · Offer Engine trong tiến trình, gọi sau commit + tác vụ quét hết hạn** (121 điểm, so với 110 của Outbox và 87 của xử lý đồng bộ).
- **Vì sao:** không sửa giao dịch hủy lịch cũ; đúng phân lớp route → service → repository; database là nguồn sự thật nên khởi động lại không mất đề xuất; không thêm dependency; tắt được bằng biến môi trường.
- **Trade-off chấp nhận:**
  - Có thể mất sự kiện kích hoạt nếu tiến trình dừng đúng lúc giữa commit và lời gọi Engine. Hậu quả chỉ là slot về công khai như hệ thống hôm nay.
  - `PUT /api/slots/:id` có thêm một trường hợp 409.
  - Bệnh nhân không mở app có thể bỏ lỡ đề xuất (không có kênh ngoài).
- **Khi nào đổi sang Outbox (Option 2):** chạy nhiều bản app, cần SMS/email/push, hoặc tải vượt khả năng một chu kỳ quét.

```mermaid
flowchart LR
    BN[Bệnh nhân / Staff] -->|hủy lịch, mở lại slot| RT[Routes]
    RT --> SV[Service cũ<br/>giao dịch không đổi]
    RT -->|sau commit| OE[Offer Engine]
    SW[Tác vụ quét 30 giây] --> OE
    OE --> DB[(PostgreSQL<br/>nguồn sự thật)]
    SV --> DB
    BN -->|polling ≤ 30 giây<br/>chấp nhận / từ chối| RT2[API đề xuất] --> OE
```

### 3. Interaction Flow quan trọng nhất

Hủy lịch → route gọi Engine → khóa slot, kiểm lead time 30 phút, chọn ứng viên (ưu tiên → thời điểm vào hàng chờ → mã) → tạo đề xuất hạn 15 phút, giữ slot → bệnh nhân thấy qua polling → chấp nhận: khóa slot → khóa đề xuất → kiểm sở hữu, hạn, trùng giờ → tạo lịch *booked*, đóng chuỗi → staff xác nhận như cũ. Có 15 luồng ngoại lệ (từ chối, hết hạn, chấp nhận sau hạn, trùng giờ, tranh chấp, hết ứng viên, staff hủy đề xuất…), mỗi luồng trỏ về AC.

### 4. AI Review Findings

| AI phát hiện | Nhóm có đồng ý? | Điều chỉnh |
| --- | --- | --- |
| Đọc code thấy luật “chặn staff thao tác trên slot đang giữ” buộc phải sửa endpoint cũ `PUT /api/slots/:id` (Activity 1 chưa lộ ra) | Đồng ý | Chấp nhận sửa tối thiểu: thêm 409, đưa vào giao dịch (K-07) |
| Luật WL-BR-31 do chính AI viết ở Activity 1 mâu thuẫn mục đích: staff hủy đề xuất mà chuỗi lại chuyển người kế, giữ slot ngay | Đồng ý | Sửa luật: staff hủy đề xuất thì dừng chuỗi, slot về trống (D-35); thêm AC-06.12 |
| AC cũ “hai bệnh nhân cùng chấp nhận một slot” mâu thuẫn với luật “mỗi slot một đề xuất đang chờ” | Đồng ý | Viết lại AC-09.6, thêm AC-09.9; tình huống bắt buộc của WB-2 bị chặn ngay từ thiết kế |
| Code không phân biệt slot *booked* do staff chặn hay do đang giữ | Đồng ý | Thêm thực thể “chuỗi đề xuất” thay vì sửa bảng `slots` |
| Bệnh nhân urgent có thể mất slot vì không có thông báo đẩy | Chấp nhận rủi ro | Giữ trong MVP; staff thấy số lần hết hạn để chủ động gọi (D-36) |

### 5. AI Developer đã đủ ngữ cảnh để phát triển chưa?

**Gần đủ.** Thông tin AI Developer đã có:
- **Cái gì:** 12 User Story MVP, 29 AC Given-When-Then, 33 luật có mã và nguồn quyết định.
- **Ở đâu:** danh sách file Reuse / Extend / Modify / New, quy ước khóa slot → đề xuất → mục chờ.
- **Dữ liệu:** 4 bảng, 6 unique index / chỉ mục, truy vấn chọn ứng viên, 5 biến env.
- **Hợp đồng:** 11 API mới kèm câu chữ lỗi tiếng Việt; API cũ chỉ thêm một 409.
- **Trạng thái và rủi ro:** state machine 4 thực thể; 15 luồng ngoại lệ; review bảo mật và độ tin cậy.

**Cần bổ sung trước khi code (WB-3):**
1. **AC cho US-07, US-08** (Must) và các US Should chưa có AC (US-02, 03, 04, 05, 10). Nguyên tắc “test suy từ AC” cần có AC trước.
2. **Môi trường:** máy chưa có PostgreSQL / Docker và Spec-Kit; chưa chạy lại được 14 test cũ.
3. **Hai câu hỏi ngoài MVP** (thông báo bác sĩ, nghĩa “Rescheduling”) chờ PO, không chặn MVP.

---

## Impact Analysis

> **Bước:** WB-2 Activity 2 · Bước 1 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft (không phải điểm dừng; Human xem ở checkpoint A2-3)
> **Nguồn:** [RC] Requirement Context (`../requirement-context/`) · [BC] `context/boi-canh-chung/` · [Code] đọc trực tiếp `src/` ngày 2026-12-01
> **Quy tắc:** không đề xuất kiến trúc ở bước này; không tạo requirement mới; thiếu thông tin ghi “Cần xác nhận”.

---

### 1. Task-specific Context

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

### 2. Phát hiện quan trọng khi đọc code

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

### 3. Impact Matrix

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

### 4. Business flow và integration point bị ảnh hưởng

| Luồng | Trước | Sau | Integration point |
| --- | --- | --- | --- |
| Hủy lịch | Lịch cancelled, slot available | Như cũ, **sau đó** tìm ứng viên; có thể giữ slot ngay | Route hủy lịch (sau commit) |
| Staff mở lại slot | Slot available | Như cũ, sau đó tìm ứng viên | Route sửa slot |
| Staff sửa slot đang giữ | Được phép | **Bị chặn 409** (WL-BR-31) | `slotService.updateSlot` |
| Bệnh nhân đặt trực tiếp | Đặt slot available | Như cũ; slot đang giữ hiện là booked nên bị từ chối 409 như hiện nay | Không đổi code |
| Xác nhận lịch | booked → confirmed | Như cũ, áp cho cả lịch tạo từ đề xuất | Không đổi code |

### 5. Dependency, constraint, risk

| ID | Nội dung | Liên quan |
| --- | --- | --- |
| K-01 | Không thêm dependency: tác vụ quét dùng `setInterval` của Node; không broker, không thư viện lịch | Nguyên tắc II |
| K-02 | Service không gọi service: điều phối “hủy rồi tìm ứng viên” đặt ở route | Nguyên tắc III |
| K-03 | Mọi đổi `slots.status` mới phải trong giao dịch có khóa dòng | Nguyên tắc V, HT-GAP-10 |
| RK-01 | Thứ tự khóa: hủy lịch khóa *lịch hẹn → slot*; luồng chấp nhận nên khóa *đề xuất → slot*. Thêm luồng mới có thể tạo bế tắc nếu thứ tự ngược nhau | [BC 07 §4] |
| RK-02 | Tiến trình dừng giữa lúc hủy lịch đã commit và lúc tìm ứng viên → slot trống nhưng không ai được đề xuất (mất sự kiện kích hoạt) | F-01 |
| RK-03 | Sửa `updateSlot` (F-02) có thể làm lệch 14 test cũ nếu viết sai; các test hiện tại không tạo đề xuất nên về lý thuyết không đổi kết quả | Nguyên tắc I |
| RK-04 | Seed chạy mỗi lần khởi động; dữ liệu mẫu danh sách chờ không được ghi đè dữ liệu người dùng | HT-GAP-01 |

### 6. Cần xác nhận trước khi thiết kế

1. **F-02:** chấp nhận thêm trường hợp 409 cho `PUT /api/slots/:id` để thực thi WL-BR-31? (Checkpoint A2-3)
2. **US-05:** đánh dấu nguồn lịch hẹn bằng cách suy ra từ bảng đề xuất (không đổi API cũ), hay thêm trường vào `appointments`?
3. **RK-02:** chấp nhận rủi ro mất sự kiện kích hoạt, hay chọn phương án kiến trúc khắc phục được? (A2-2, A2-3)

### 7. Kết quả tự kiểm (Human checkpoint WB-2, bước 1)

| Câu hỏi | Kết quả |
| --- | --- |
| Task-specific Context đúng và đủ? | Có. Chỉ lấy US Must và US Should có ảnh hưởng dữ liệu, kèm module, API, dữ liệu liên quan |
| Bỏ sót Requirement, AC, BR quan trọng? | Không thấy bỏ sót. Mọi US Must có dòng trong ma trận; WL-BR-31 được tách riêng vì đụng hợp đồng cũ |
| Module/service/API/data bị ảnh hưởng chính xác? | Đã đối chiếu với code ngày 2026-12-01 (F-01 → F-07) |
| Phân loại Reuse/Extend/New hợp lý? | Có. Chỉ một dòng **Modify** (F-02) và đã đánh dấu cần xác nhận |
| Constraint/risk bị bỏ sót? | Thêm RK-01 (thứ tự khóa) và RK-02 (mất sự kiện), hai rủi ro chưa có trong Requirement Review |
| Open Question cần làm rõ trước thiết kế? | 3 mục ở §6 |

---

## Architecture Alternatives

> **Bước:** WB-2 Activity 2 · Bước 2 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft. **Không chọn phương án ở bước này** (theo WB-2)
> **Đầu vào:** `ImpactAnalysis.md` (Task-specific Context, F-01 → F-07, RK-01 → RK-04)
> **Cách sinh phương án (K-00):** AI tự đề xuất 3 phương án khác nhau về **cách tổ chức và phối hợp**, rồi đối chiếu với 3 hướng tham khảo A/B/C của repo hướng dẫn.

Điểm chung của cả ba phương án (bắt buộc theo ràng buộc, không phải lựa chọn kiến trúc): không thêm dependency; dữ liệu mới ở 2 bảng mới (mục chờ, đề xuất) theo K-03; API mới không sửa API cũ (trừ F-02, chờ quyết định); kiểm tra sở hữu ở service; khóa dòng + unique index cho tranh chấp.

---

### 1. Ba phương án

#### Option 1 · Offer Engine trong tiến trình, gọi trực tiếp sau commit + tác vụ quét hết hạn

**Ý tưởng:** một module nghiệp vụ mới (Offer Engine) sống trong cùng tiến trình Express. Database là nguồn sự thật duy nhất, không giữ trạng thái trong bộ nhớ. Hai cách kích hoạt:
- **Sự kiện:** route hủy lịch / mở lại slot gọi Offer Engine **sau khi** service cũ trả về (đã commit).
- **Thời gian:** một tác vụ `setInterval` trong `start()` quét đề xuất quá hạn, đánh dấu hết hạn và gọi Engine để chuyển người kế.

**Luồng:** hủy lịch (giao dịch cũ, không đổi) → route gọi `offerEngine.onSlotFreed(slotId)` → giao dịch mới: khóa slot, chọn ứng viên, tạo đề xuất, giữ slot → bệnh nhân polling → chấp nhận / từ chối / hết hạn → Engine chuyển tiếp hoặc trả slot.

#### Option 2 · Hộp thư sự kiện trong database (transactional outbox) + vòng xử lý trong tiến trình

**Ý tưởng:** luồng hủy lịch và mở lại slot **ghi thêm một dòng “slot vừa trống” vào bảng sự kiện trong cùng giao dịch** với thao tác cũ. Một vòng xử lý (`setInterval`) trong cùng tiến trình đọc bảng sự kiện, xử lý từng sự kiện (chọn ứng viên, tạo đề xuất) rồi đánh dấu đã xử lý. Cùng vòng đó quét đề xuất hết hạn.

**Luồng:** hủy lịch (giao dịch cũ **+ insert sự kiện**) → commit → vòng xử lý lấy sự kiện (khóa dòng, bỏ qua dòng đang bị xử lý) → tạo đề xuất → phần còn lại như Option 1.

#### Option 3 · Xử lý đồng bộ trong service hiện có + kiểm tra hết hạn khi có request (không có tác vụ nền)

**Ý tưởng:** chọn ứng viên và tạo đề xuất **ngay trong giao dịch** hủy lịch / mở lại slot. Không có tác vụ nền: mỗi request liên quan tới đề xuất (bệnh nhân xem, chấp nhận, staff xem danh sách) đều kiểm tra và xử lý các đề xuất đã quá hạn trước khi trả kết quả.

**Luồng:** hủy lịch → trong cùng giao dịch: slot available → chọn ứng viên → tạo đề xuất → giữ slot → commit. Hết hạn chỉ được xử lý khi có ai đó gọi API.

---

### 2. Bảng so sánh

|  | Option 1 · In-process, gọi sau commit + quét | Option 2 · Outbox trong DB + vòng xử lý | Option 3 · Đồng bộ trong service + xử lý khi có request |
| --- | --- | --- | --- |
| **Ý tưởng chính** | Engine mới, kích hoạt trực tiếp từ route sau commit; `setInterval` xử lý hết hạn | Ghi sự kiện “slot trống” trong cùng giao dịch cũ; vòng xử lý đọc sự kiện và hết hạn | Logic đề xuất chạy trong giao dịch hủy / mở lại; hết hạn xử lý “lười” khi có request |
| **Reuse** | `slotRepository.findForUpdate/updateStatus`, `appointmentRepository.create`, mẫu giao dịch, `demoAuth`, `requireRole`, unique index | Như Option 1 | Như Option 1 + chính `cancelAppointment`, `updateSlot` |
| **Extend / New** | **New:** offerService, waitlistService, 2 repository, sweeper, 2 route file, 2 bảng. **Extend:** 2 route cũ (gọi thêm sau service), `server.js` start, `migrate.js`, 2 view. **Modify:** `updateSlot` (F-02) | **New:** như Option 1 + bảng sự kiện + vòng xử lý sự kiện. **Modify:** `cancelAppointment` và `updateSlot` (thêm insert sự kiện vào giao dịch cũ) | **New:** offerService (thư viện hàm), waitlist, 2 repository, 2 bảng. **Modify:** `cancelAppointment`, `updateSlot` chứa luôn logic đề xuất; mọi API đọc liên quan phải gọi “xử lý hết hạn” |
| **Integration approach** | Route điều phối: service cũ → Engine (đúng nguyên tắc III) | Ghi sự kiện trong giao dịch cũ; xử lý bất đồng bộ trong cùng tiến trình | Gọi trực tiếp trong service cũ, nên service gọi service (trái nguyên tắc III), hoặc phải chép logic vào service cũ |
| **Thay đổi API / data** | API mới cho danh sách chờ, đề xuất; `PUT /api/slots/:id` thêm 409 (F-02) | Như Option 1 + bảng sự kiện | Như Option 1; thời gian phản hồi của API hủy lịch tăng |
| **Requirement chính** | US-01, 06, 07, 08, 09; WL-BR-01, 12, 14, 18, 25; NFR-01, 02 | Như Option 1, thêm bảo đảm không mất sự kiện kích hoạt | US-06, 09 đáp ứng; **US-07 / NFR-02 không đáp ứng** khi không có request (chuỗi không tự chuyển người kế) |
| **Ưu điểm** | Ít đụng code cũ nhất; giao dịch cũ không đổi; tắt được bằng env; dễ kiểm thử từng phần | Không mất sự kiện kích hoạt khi tiến trình chết giữa chừng (khắc phục RK-02); dễ mở rộng nhiều tiến trình (khóa + bỏ qua dòng đang xử lý) | Ít thành phần nhất; không có tác vụ nền; dữ liệu nhất quán ngay trong một giao dịch |
| **Hạn chế** | **RK-02:** tiến trình dừng sau commit, trước khi gọi Engine → slot trống không ai được đề xuất. Một tiến trình duy nhất (nhiều bản cần khóa tác vụ quét) | Sửa hai giao dịch cũ (rủi ro cho 14 test); thêm một bảng và một vòng xử lý; trễ thêm tối đa một chu kỳ (vẫn trong NFR-01 nếu chu kỳ ≤ 30 giây) | Vi phạm NFR-02 và WL-BR-17 khi hệ thống vắng request; trái nguyên tắc III; giao dịch hủy lịch dài hơn, giữ khóa lâu; lỗi Engine làm hỏng việc hủy lịch (đổi hành vi API cũ) |
| **Trade-off** | Đơn giản và ít đụng chạm, đổi lấy rủi ro mất sự kiện hiếm gặp | Tin cậy cao, đổi lấy việc sửa giao dịch cũ và nhiều thành phần hơn | Ít thành phần, đổi lấy việc không đáp ứng hết hạn tự động và vi phạm ràng buộc |
| **Risk / Assumption** | RK-01 thứ tự khóa; RK-02; giả định chạy 1 tiến trình (đúng với `docker compose` hiện tại) | RK-01; RK-03 (sửa giao dịch cũ); cần xác nhận được phép sửa giao dịch hủy lịch | RK-03 nặng nhất; Cần xác nhận: có chấp nhận chuỗi “đứng yên” khi không ai dùng hệ thống không |

---

### 3. Đối chiếu với 3 hướng tham khảo (K-00)

| Hướng tham khảo của repo | Tương ứng | Ghi chú |
| --- | --- | --- |
| A · Xử lý đồng bộ trong appointmentService/slotService | **Option 3** | Option 3 thêm “xử lý hết hạn khi có request” để giảm điểm yếu của A, nhưng vẫn không tự chuyển người kế khi vắng request |
| B · Offer Engine in-process, DB là nguồn sự thật, sweeper setInterval | **Option 1** | Trùng ý tưởng |
| C · Message broker + worker riêng | **Không có mặt** | Loại vì vi phạm nguyên tắc II (thêm dependency, thêm dịch vụ), phá cam kết “một lệnh docker compose up”, và WB-2 dặn không tạo component mới nếu không có lý do rõ. **Option 2 đạt được lợi ích chính của C** (xử lý bất đồng bộ, không mất sự kiện) mà không cần broker |
| *(mới, không có trong repo)* | **Option 2** | Outbox trong DB là hướng AI bổ sung để khắc phục RK-02 của B |

### 4. Kết quả tự kiểm (Human checkpoint WB-2, bước 2)

| Câu hỏi | Kết quả |
| --- | --- |
| Các phương án có thật sự khác nhau về architectural approach? | Có: kích hoạt trực tiếp (1), sự kiện bền trong DB (2), đồng bộ trong giao dịch cũ (3). Khác nhau ở điểm tích hợp và cách xử lý thời gian |
| Mỗi phương án giải quyết Requirement quan trọng? | Option 1, 2 đáp ứng đủ US Must và NFR. **Option 3 không đáp ứng NFR-02 / US-07** khi vắng request |
| AI có bỏ sót khả năng Reuse? | Cả ba dùng lại repository, mẫu giao dịch, unique index, middleware xác thực |
| Có component mới chưa thật sự cần? | Option 2 thêm bảng sự kiện; chỉ đáng nếu Human coi RK-02 là nghiêm trọng |
| Có phương án thay đổi quá lớn so với Requirement? | Option 2 sửa hai giao dịch cũ; Option 3 sửa logic hai service cũ |
| Assumption / Open Question ảnh hưởng tính khả thi? | F-02 (409 mới cho API cũ) áp dụng cho **cả ba**; RK-02 quyết định Option 1 hay 2 |

---

## Architecture Decision

> **Bước:** WB-2 Activity 2 · Bước 3 (Architecture Evaluation and Decision) · **Ngày:** 2026-12-01
> **Trạng thái:** Software Architect (Human) đã chốt tại checkpoint A2-3 (2026-12-01): Option 1, K-05 → K-08. AI chỉ phân tích và khuyến nghị (WB-2, K-01)
> **Đầu vào:** `ImpactAnalysis.md`, `ArchitectureAlternatives.md`, Requirement Context, trọng số Human (khung §5)

---

### 1. Tiêu chí nào thật sự quan trọng trong bối cảnh này

WB-2 dặn không dùng tiêu chí chỉ vì có trong danh sách. Mười tiêu chí của mẫu WB-2 được giữ, nhưng sức nặng đặt theo trọng số Human:

| Tiêu chí | Trọng số Human | Vì sao quan trọng ở đây |
| --- | ---: | --- |
| Phù hợp kiến trúc hiện tại | 5 | Nguyên tắc I, III: không phá 16 endpoint, 14 test; route → service → repository |
| Độ tin cậy | 5 | Slot treo hoặc 2 lịch trên 1 slot là lỗi nghiệp vụ nặng; NFR-02 |
| Thời gian triển khai | 4 | 1 sprint (S-04) |
| Độ đơn giản triển khai | 3 | Demo dạy học, WB-3 code bằng AI |
| Khả năng bảo trì | 3 | Phần mới tách khỏi phần cũ |
| Security & Privacy | 3 | Xác thực demo giả mạo được; dữ liệu liên quan sức khỏe |
| Khả năng rollback | 3 | Tắt được khi lỗi |
| Chi phí vận hành | 2 | Một bệnh viện, một máy chủ |
| Mức độ phù hợp với đội ngũ | 2 | Stack JS thuần + PostgreSQL |
| Khả năng mở rộng | 1 | Quy mô nhỏ, chưa có NFR về tải. Giữ trọng số thấp để không chi phối |

### 2. Đánh giá từng phương án

#### Option 1 · In-process, gọi sau commit + tác vụ quét
- **Mạnh:** không sửa giao dịch cũ nào (chỉ thêm lời gọi ở route, F-01); đúng nguyên tắc III; tắt bằng env; đáp ứng đủ US Must, NFR-01, NFR-02.
- **Hạn chế:** RK-02, tức mất sự kiện kích hoạt nếu tiến trình dừng trong khoảng mili-giây giữa commit và lời gọi Engine. **Hậu quả khi xảy ra:** slot ở trạng thái *available* công khai, đúng như hệ thống hôm nay; không hỏng dữ liệu, không có 2 lịch trên 1 slot.
- **Giả định:** chạy một tiến trình (đúng với `docker-compose.yml` hiện tại).

#### Option 2 · Outbox trong DB + vòng xử lý
- **Mạnh:** khắc phục RK-02; sẵn sàng chạy nhiều tiến trình.
- **Hạn chế:** phải sửa giao dịch `cancelAppointment` và `updateSlot` (RK-03, chạm luồng có 14 test bảo vệ); thêm bảng và vòng xử lý; mọi kích hoạt trễ thêm tối đa một chu kỳ.
- **Thông tin còn thiếu:** Human có cho phép sửa giao dịch hủy lịch không.

#### Option 3 · Đồng bộ trong service + xử lý khi có request
- **Mạnh:** ít thành phần nhất.
- **Hạn chế:** **không đáp ứng NFR-02 và US-07** khi hệ thống vắng request; service cũ phải chứa hoặc gọi logic đề xuất (trái nguyên tắc III); lỗi Engine làm hủy lịch thất bại (đổi hành vi API cũ).

### 3. Trade-off Matrix (trọng số Human, điểm 1–5 do AI chấm)

| Tiêu chí | Trọng số | Option 1 | Option 2 | Option 3 | Lý do điểm |
| --- | ---: | :---: | :---: | :---: | --- |
| Phù hợp kiến trúc hiện tại | 5 | 5 | 4 | 2 | O2 sửa giao dịch cũ; O3 trái nguyên tắc III |
| Độ tin cậy | 5 | 4 | 5 | 1 | O1 có RK-02; O3 không tự chuyển người kế |
| Thời gian triển khai | 4 | 3 | 2 | 4 | O2 thêm bảng, vòng xử lý sự kiện |
| Độ đơn giản triển khai | 3 | 3 | 2 | 4 | |
| Khả năng bảo trì | 3 | 4 | 4 | 2 | O3 trộn logic mới vào service cũ |
| Security & Privacy | 3 | 4 | 4 | 4 | Như nhau: kiểm tra sở hữu ở service |
| Khả năng rollback | 3 | 4 | 3 | 2 | O1 tắt bằng env, không đụng giao dịch cũ |
| Chi phí vận hành | 2 | 4 | 4 | 5 | O3 không có tác vụ nền |
| Mức độ phù hợp với đội ngũ | 2 | 4 | 3 | 4 | Outbox là mẫu ít quen hơn |
| Khả năng mở rộng | 1 | 3 | 4 | 2 | |
| **Tổng** | | **121** | **110** | **87** | |

**So với điểm tham chiếu (khung §5):** Option 1 trùng hướng B (121 = 121). Option 3 tương ứng hướng A nhưng thấp hơn 5 điểm (87 so với 92): AI hạ “phù hợp kiến trúc” từ 3 xuống 2, vì phải đặt logic đề xuất trong service cũ. Option 2 không có điểm tham chiếu.

### 4. Khuyến nghị của AI

**Option 1**, kèm ba điều kiện:
1. Chấp nhận RK-02, vì khi xảy ra hệ thống chỉ trở về hành vi hôm nay (slot công khai), không hỏng dữ liệu. Ghi điều kiện chuyển sang Option 2 vào “Rủi ro còn lại”.
2. Thứ tự khóa cố định ở mọi luồng mới: **slot trước, đề xuất sau** (giảm RK-01).
3. Chấp nhận sửa tối thiểu `updateSlot` cho WL-BR-31 (F-02). Điều này áp dụng cho cả ba phương án, không phải lý do để chọn phương án khác.

### 5. Phản biện độc lập (Software Architecture Reviewer)

> Đóng vai reviewer độc lập: chỉ ra giả định chưa hợp lý, rủi ro bỏ sót, khi nào phương án khác hợp hơn, và câu hỏi Architect nên xét.

**Giả định chưa hợp lý**
- “RK-02 hiếm nên chấp nhận được”: đúng với một tiến trình ổn định. Nhưng `start()` chạy migrate + seed mỗi lần khởi động, và HT-GAP-01 cho thấy khởi động lại có thể lỗi. Mỗi lần khởi động lại giữa giờ cao điểm đều là một cửa sổ mất sự kiện.
- “Một tiến trình”: đúng với compose hiện tại, nhưng CI chạy test song song trên cùng DB (repo hướng dẫn đã gặp deadlock). Nếu tác vụ quét lỡ bật trong test, hai tiến trình sẽ quét chồng.

**Rủi ro bỏ sót**
- Tác vụ quét gọi Engine trong khi một request chấp nhận đang chạy: cần cập nhật có điều kiện trên đề xuất (`where status = 'pending'`) để chỉ một bên thắng (AC-09.9). Khuyến nghị đã nêu khóa nhưng chưa nêu điều kiện này.
- `updateSlot` hiện kiểm tra rồi ghi không giao dịch (HT-GAP-10). Thêm kiểm tra “có đề xuất pending” theo cùng kiểu sẽ lặp lại khe hở: staff mở lại slot đúng lúc Engine vừa tạo đề xuất. Sửa F-02 thì phải đưa `updateSlot` vào giao dịch khóa dòng slot.
- Đánh dấu nguồn lịch hẹn (US-05) chưa có quyết định; nếu thêm trường vào response của `GET /api/appointments` là đổi hợp đồng.

**Khi nào phương án khác hợp hơn**
- **Option 2** hợp hơn nếu: chạy nhiều bản app; bệnh viện yêu cầu “không bỏ sót slot nào”; hoặc khởi động lại thường xuyên.
- **Option 3** chỉ hợp nếu bỏ yêu cầu tự chuyển người kế khi vắng request (bỏ NFR-02). Hiện không có lý do.

**Câu hỏi Architect nên xét trước khi chốt**
1. Có chấp nhận một khoảng nhỏ mất sự kiện kích hoạt (RK-02) để không phải sửa giao dịch hủy lịch không?
2. Có chấp nhận `PUT /api/slots/:id` có thêm trường hợp 409 và được đưa vào giao dịch (F-02) không?
3. Nguồn lịch hẹn (US-05) suy ra qua API mới hay thêm trường vào API cũ?

### 6. Architecture Decision

| Nội dung | Quyết định của nhóm |
| --- | --- |
| Phương án AI đề xuất cao nhất | Option 1 · In-process, gọi sau commit + tác vụ quét hết hạn (121 điểm) |
| Phương án nhóm lựa chọn | **Option 1** · Offer Engine trong tiến trình, gọi sau commit + tác vụ quét. **K-05** (Human, 2026-12-01) |
| Lý do lựa chọn | Điểm cao nhất theo trọng số Human; không sửa giao dịch hủy lịch cũ; đúng nguyên tắc III; đáp ứng đủ US Must, NFR-01, NFR-02; tắt được bằng env |
| Trade-off chấp nhận | (1) RK-02: mất sự kiện kích hoạt trong khoảng rất nhỏ khi tiến trình dừng; hậu quả chỉ là slot về công khai như hôm nay. **K-06**. (2) `PUT /api/slots/:id` thêm một trường hợp 409 khi slot đang giữ, và `updateSlot` được đưa vào giao dịch có khóa dòng. **K-07**. (3) Nguồn lịch hẹn (US-05) suy ra qua API mới, không thêm trường vào `GET /api/appointments`. **K-08** |
| Rủi ro còn lại | RK-01 (thứ tự khóa, giảm bằng quy ước slot → đề xuất); RK-02. Chuyển sang Option 2 khi (K-04): chạy nhiều bản app, cần SMS/email/push qua dịch vụ ngoài, hoặc số đề xuất mỗi phút vượt mức một tiến trình xử lý được trong một chu kỳ quét |

**Quy ước thiết kế đi kèm (từ phần phản biện, Human chấp nhận):** mọi luồng mới khóa **slot trước, đề xuất sau**; mọi cập nhật trạng thái đề xuất là cập nhật có điều kiện `status = 'pending'`.

---

## Component Design (Structural View)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01 · **Kiến trúc:** Option 1 (K-05)
> **Ưu tiên:** Reuse → Extend → New. Kiến trúc phân lớp giữ nguyên: route (HTTP) → service (nghiệp vụ, giao dịch) → repository (SQL tham số hóa). **Service không gọi service**; điều phối nhiều service đặt ở route (K-02, nguyên tắc III).

---

### 1. Danh sách component

| Component | Reuse / New / Extend | Responsibility | Requirement liên quan |
| --- | --- | --- | --- |
| `db/pool.js` | Reuse | Kết nối, `getClient()` cho giao dịch | — |
| `errors.js`, `utils/validate.js` | Reuse | `httpError`, `required`; **không** dùng `toInt` cho giá trị cần báo lỗi khi sai (HT-GAP-11) | WL-BR-16 |
| `middleware/demoAuth.js`, `requireRole.js` | Reuse | Xác thực demo, phân vai trò | HT-BR-03 |
| `repositories/slotRepository.js` | Reuse | `findForUpdate`, `updateStatus`, `findDetailedById` | WL-BR-14 |
| `repositories/appointmentRepository.js` | Reuse | `create(client, …)`, `findDetailedById` | WL-BR-16 |
| `repositories/userRepository.js` | Reuse (+1 hàm tra tài khoản theo `patient_id` nếu chưa có) | Kiểm bệnh nhân có tài khoản | WL-BR-29 |
| `repositories/waitlistRepository.js` | **New** | SQL cho `waitlist_entries`, `waitlist_priority_changes`; truy vấn chọn ứng viên | WL-BR-02 → 07, 09, 17, 26, 30 |
| `repositories/offerRepository.js` | **New** | SQL cho `offer_runs`, `appointment_offers`; cập nhật có điều kiện `status = 'pending'`; lấy đề xuất quá hạn, chuỗi `queued` | WL-BR-09, 12, 15, 18, 24, 25 |
| `services/waitlistService.js` | **New** | Thêm, liệt kê, sửa ưu tiên (kèm lý do), gỡ mục chờ. Khi gỡ mục đang giữ đề xuất: hủy đề xuất (`entry_removed`) **trong cùng giao dịch** và trả về `slotId` để route gọi Engine chạy tiếp | US-01 → 04; WL-BR-02, 03, 04, 21, 26, 29, 30, 33 |
| `services/offerService.js` (**Offer Engine**) | **New** | `onSlotFreed(slotId, trigger)`: ghi chuỗi `queued` rồi xử lý hàng đợi · `processQueuedRuns()`: theo giờ bắt đầu tăng dần · `continueRun(slotId)`: chạy tiếp sau gỡ mục · `accept(offerId, user, type)` · `decline(offerId, user)` · `cancelByStaff(offerId, user)` · `expireDue()`: cho tác vụ quét · `listMine(patientId)` · `listRuns()`, `listAcceptedSources()` cho staff | US-05 → 10, 20; WL-BR-01, 05 → 19, 22 → 25, 31; NFR-01, 02 |
| `jobs/offerSweeper.js` | **New** | `setInterval` mỗi `OFFER_SWEEP_INTERVAL_SECONDS`: gọi `offerService.expireDue()` rồi `processQueuedRuns()`; không giữ trạng thái; bỏ qua lượt nếu lượt trước chưa xong | NFR-02; WL-BR-18, 25; RK-02 |
| `config.js` | **New** | Đọc 5 biến env (DataModel §4) và giá trị mặc định | WL-BR-11 → 13 |
| `routes/waitlist.routes.js` | **New** | API danh sách chờ (staff) và `my-waitlist` (patient) | US-01 → 04, 11 |
| `routes/offers.routes.js` | **New** | API đề xuất: `my-offers`, accept, decline (patient); cancel, offer-runs, accepted sources (staff) | US-05, 08 → 10, 20 |
| `routes/appointments.routes.js` | **Extend** | Sau `cancelAppointment` thành công: gọi `offerService.onSlotFreed(slotId, 'cancel')`. Lỗi của Engine được ghi log, **không** làm hỏng phản hồi hủy lịch (request/response cũ giữ nguyên) | WL-BR-01 (a, b); K-02, K-06 |
| `routes/doctors.routes.js` (`PUT /slots/:id`) | **Extend** | Sau `updateSlot` thành công với `status = 'available'`: gọi `onSlotFreed(slotId, 'reopen')` | WL-BR-01 (c) |
| `services/slotService.js` · `updateSlot` | **Modify** (K-07) | Chạy trong giao dịch: khóa dòng slot → nếu có chuỗi `active` thì 409 → kiểm lịch hoạt động như cũ → ghi. Sửa luôn khe hở HT-GAP-10 | WL-BR-31; AC-06.9 |
| `server.js` | **Extend** | Gắn 2 router mới; trong `start()` (không phải khi test import `app`) khởi động `offerSweeper` nếu `OFFER_SWEEPER_ENABLED` | NFR-02; F-05 |
| `db/migrate.js` | **Extend** | Thêm 4 bảng, các chỉ mục (DataModel §2) | — |
| `db/seed.js` | **Extend** | Thêm mục chờ mẫu chỉ khi bảng trống | HT-GAP-01 |
| `public/js/views/staff.js` + `index.html` | **Extend** | Màn hình danh sách chờ: thêm, sửa ưu tiên (chọn lý do), gỡ; trạng thái đề xuất, số lần hết hạn; danh sách chuỗi không có ứng viên; nút hủy đề xuất; đánh dấu lịch từ hàng chờ | US-01 → 05, 20 |
| `public/js/views/patient.js` + `index.html` | **Extend** | Thẻ đề xuất có đếm ngược, nút chấp nhận (chọn hình thức) / từ chối; polling `GET /api/my-offers` mỗi ≤ 30 giây khi đã đăng nhập; lịch sử đề xuất | US-08 → 10; NFR-01 |
| `tests/waitlist.test.js` (Day 3) | **New** | Test trỏ về từng AC, gồm test đồng thời AC-09.6, 09.9 | Nguyên tắc VIII |

### 2. Sơ đồ phụ thuộc

```mermaid
flowchart LR
    subgraph Routes
      AR[appointments.routes<br/>Extend]
      DR[doctors.routes<br/>Extend]
      WR[waitlist.routes<br/>New]
      OR[offers.routes<br/>New]
    end
    subgraph Services
      AS[appointmentService<br/>Reuse]
      SS[slotService<br/>Modify updateSlot]
      WS[waitlistService<br/>New]
      OS[offerService = Offer Engine<br/>New]
    end
    subgraph Repositories
      SR[slotRepository<br/>Reuse]
      APR[appointmentRepository<br/>Reuse]
      UR[userRepository<br/>Reuse]
      WLR[waitlistRepository<br/>New]
      OFR[offerRepository<br/>New]
    end
    SW[jobs/offerSweeper<br/>New] --> OS
    AR --> AS
    AR -- "sau commit" --> OS
    DR --> SS
    DR -- "sau commit, nếu mở lại" --> OS
    WR --> WS
    WR -- "sau gỡ mục đang giữ" --> OS
    OR --> OS
    AS --> SR & APR
    SS --> SR & APR & OFR
    WS --> WLR & OFR & UR
    OS --> OFR & WLR & SR & APR
```

### 3. Quy ước bắt buộc cho Day 3

| Quy ước | Lý do |
| --- | --- |
| Khóa theo thứ tự **slot → chuỗi/đề xuất → mục chờ** ở mọi giao dịch mới | RK-01, tránh bế tắc với luồng hủy lịch (khóa lịch hẹn → slot) |
| Cập nhật trạng thái đề xuất luôn `where status = 'pending' returning id`; không có dòng trả về nghĩa là đã thua tranh chấp | AC-09.6, 09.9; nguyên tắc V |
| Engine idempotent: `onSlotFreed` gọi hai lần cho cùng slot không tạo hai chuỗi (unique index `one_open_run_per_slot`) | RK-02, trigger lặp |
| Lỗi tiếng Việt qua `httpError`; không lộ thông báo PostgreSQL ra API mới (bắt lỗi vi phạm unique index, chuyển thành 409 có nghĩa) | Ràng buộc bối cảnh chung, HT-GAP-06 |
| Không giữ trạng thái nghiệp vụ trong bộ nhớ; tác vụ quét chỉ đọc DB mỗi lượt | K-05 |

---

## Interaction Flow (Interaction View)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Critical flow (WB-2):** Khi một appointment slot trở nên khả dụng, hệ thống lựa chọn bệnh nhân phù hợp, gửi offer và xử lý phản hồi.

---

### 1. Main flow: hủy lịch → đề xuất → chấp nhận

| Step | Actor / Comp. | Action | API / Event | Input / Output | State thay đổi |
| --- | --- | --- | --- | --- | --- |
| 1 | Bệnh nhân X (hoặc staff) | Hủy lịch | `POST /api/appointments/:id/cancel` (HT-API-16, không đổi) | appointmentId → lịch đã hủy | Lịch `cancelled`; slot S `available` (giao dịch cũ, đã commit) |
| 2 | `appointments.routes` | Sau khi service trả về, phát sự kiện | `SlotFreed(S, 'cancel')` → `offerService.onSlotFreed` | slotId | Chuỗi R `queued` |
| 3 | Offer Engine | Xử lý chuỗi `queued` theo giờ bắt đầu slot | `processQueuedRuns` | — | Giao dịch mới: khóa slot S |
| 4 | Offer Engine | Kiểm slot còn `available`, đủ lead time (WL-BR-11, 13) | — | S | (nếu không đạt → luồng E3, E7) |
| 5 | Offer Engine → `waitlistRepository` | Chọn ứng viên (WL-BR-05, 06, 07, 09, 17) | truy vấn chọn | S → mục chờ của A | — |
| 6 | Offer Engine → `offerRepository`, `slotRepository` | Tạo đề xuất, giữ slot | — | đề xuất O (hạn = now + 15') | O `pending`; R `active`; S `booked` (giữ). Commit |
| 7 | Route | Trả kết quả hủy lịch cho X như cũ | — | — | — |
| 8 | Bệnh nhân A (giao diện) | Polling ≤ 30 giây | `GET /api/my-offers` (WL-API-08) | → O kèm `expiresAt`, `serverNow` | — (NFR-01) |
| 9 | Bệnh nhân A | Chấp nhận, chọn hình thức khám | `POST /api/offers/O/accept` (WL-API-09) | `{ type }` | — |
| 10 | Offer Engine | Giao dịch: khóa S → khóa O; kiểm sở hữu, `pending`, còn hạn, không trùng giờ, `type` hợp lệ | — | — | — |
| 11 | Offer Engine → `appointmentRepository.create` | Tạo lịch, đóng đề xuất, cập nhật mục chờ, đóng chuỗi | — | → lịch hẹn mới | Lịch `booked`; O `accepted` + `appointment_id`; mục chờ `scheduled`; R `filled`; S giữ `booked`. Commit |
| 12 | Staff | Xem lịch hẹn, thấy lịch có nguồn danh sách chờ, xác nhận | `GET /api/appointments` + `GET /api/offers/accepted` (WL-API-07) → `POST /api/appointments/:id/confirm` | — | Lịch `confirmed` (luồng cũ) |

```mermaid
sequenceDiagram
    autonumber
    actor X as Bệnh nhân X
    actor A as Bệnh nhân A
    actor ST as Staff
    participant R as Routes
    participant AS as appointmentService
    participant OE as Offer Engine (offerService)
    participant DB as PostgreSQL
    participant SW as offerSweeper

    X->>R: POST /appointments/:id/cancel
    R->>AS: cancelAppointment()
    AS->>DB: tx: lịch cancelled, slot available, commit
    AS-->>R: lịch đã hủy
    R->>OE: SlotFreed(S, cancel)
    OE->>DB: chuỗi R queued
    OE->>DB: tx: khóa S, kiểm lead time, chọn ứng viên A, tạo đề xuất O (hạn +15'), S booked (giữ), commit
    R-->>X: 200 (như cũ)
    loop mỗi ≤ 30 giây
        A->>R: GET /my-offers
        R->>OE: listMine(A)
        OE-->>A: O, expiresAt, serverNow
    end
    A->>R: POST /offers/O/accept {type}
    R->>OE: accept(O, A, type)
    OE->>DB: tx: khóa S → khóa O; kiểm sở hữu, pending, còn hạn, không trùng giờ
    OE->>DB: tạo lịch booked; O accepted; mục chờ scheduled; R filled; commit
    OE-->>A: 201 lịch hẹn
    ST->>R: GET /appointments + GET /offers/accepted
    ST->>R: POST /appointments/:id/confirm
    Note over SW,DB: Song song: mỗi 30 giây sweeper xử lý đề xuất quá hạn và chuỗi queued còn sót
```

### 2. Exception / Alternative flows

| ID | Tình huống | Khác với main flow | Kết quả | AC / Luật |
| --- | --- | --- | --- | --- |
| E1 | **Từ chối** | Bước 9: `POST /offers/O/decline` | Tx: khóa S → O `declined`; chọn người kế (loại A khỏi slot này) → đề xuất mới hoặc kết thúc chuỗi | AC-09.2 · WL-BR-17 |
| E2 | **Hết hạn** | Không có bước 9 | Sweeper: tx khóa S → O `expired` (có điều kiện `pending`), `expired_count + 1` → chạy tiếp chuỗi; trong ≤ 60 giây sau hạn | AC-09.3 · WL-BR-12, 25, 32 · NFR-02 |
| E3 | **Hết ứng viên** | Bước 5 không có ai | R `no_candidate`; S `available` (nếu đang giữ); staff thấy qua WL-API-06 | AC-06.3 · WL-BR-19 |
| E4 | **Chấp nhận sau hạn** | Bước 10: `expires_at ≤ now()` | O `expired`, chạy tiếp chuỗi, **commit**, rồi trả 409 `Đề xuất đã hết hạn` | AC-09.4 · WL-BR-18 |
| E5 | **Trùng giờ lúc chấp nhận** | Bước 10: A có lịch hoạt động trùng giờ | O `cancelled/conflict`, chạy tiếp chuỗi, commit, trả 409 `Bạn đã có lịch khám trùng giờ` | AC-09.5 · WL-BR-08 |
| E6 | **Tranh chấp cùng lúc** (gửi trùng; chấp nhận đúng lúc sweeper / staff hủy) | Bước 10–11 chạy song song | Khóa slot S tuần tự hóa các giao dịch; cập nhật O có điều kiện `pending`: bên đến sau không có dòng trả về → 409 `Đề xuất không còn chờ phản hồi`. Slot tối đa 1 lịch (unique index cũ) | AC-09.6, 09.9 · WL-BR-24 |
| E7 | **Quá sát giờ** | Bước 4 (hoặc khi chạy tiếp chuỗi) | R `too_late`; S `available` | AC-06.4 · WL-BR-11 |
| E8 | **Nhiều slot trống cùng lúc** | Bước 3: hàng đợi có nhiều chuỗi `queued` | Xử lý theo giờ bắt đầu tăng dần; người đứng đầu nhận slot sớm nhất; slot sau bỏ qua họ (đang giữ 1 đề xuất) | AC-06.8 · WL-BR-09, 10 |
| E9 | **Staff mở lại slot** (trigger thứ hai) | Bước 1: `PUT /api/slots/:id` `{status:'available'}` | Như main flow từ bước 2 với trigger `reopen` | AC-06.11 · WL-BR-01 |
| E10 | **Staff thao tác trên slot đang giữ** | `PUT /api/slots/:id` khi R `active` | `updateSlot` (trong giao dịch, khóa S) trả 409 `Khung giờ đang được giữ cho một đề xuất, hãy hủy đề xuất trước` | AC-06.9 · WL-BR-31 · K-07 |
| E11 | **Staff hủy đề xuất** | `POST /api/offers/O/cancel` | O `cancelled/staff_cancel`; R `aborted`; S `available`, sau đó staff thao tác tùy ý | US-20 · AC-06.12 · WL-BR-31 (D-35) |
| E12 | **Staff gỡ mục chờ đang giữ đề xuất** | `DELETE /api/waitlist/:id` | `waitlistService`: tx khóa S → O `cancelled/entry_removed`, mục `removed`; route gọi `continueRun(S)` → người kế | AC-06.10 · WL-BR-33 |
| E13 | **Bệnh nhân khác thao tác đề xuất của A** | B gọi accept/decline O | 403 `Không đủ quyền`; O không đổi | AC-09.8 · WL-BR-22 |
| E14 | **Engine lỗi sau khi hủy lịch** | Bước 2–6 ném lỗi | Route ghi log, vẫn trả kết quả hủy (bước 7). Chuỗi `queued` (nếu đã ghi) được sweeper nhặt lại; nếu chưa kịp ghi thì mất sự kiện (RK-02, đã chấp nhận K-06) | K-06 |
| E15 | **Slot bị đặt trực tiếp trước khi chuỗi chạy** | Bước 4: S không còn `available` | R `skipped` | — |

---

## API & Event Catalogue

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Quy ước chung (giữ như API cũ):** prefix `/api`; header `X-Demo-User-Id`; thành công `{ "data": … }`, tạo mới `201`; lỗi `{ "error": "<tiếng Việt>" }`. **Không sửa 16 endpoint cũ**, trừ một trường hợp 409 mới ở `PUT /api/slots/:id` (K-07).
> Câu chữ thông báo lỗi dưới đây là bản chốt cho Day 3 (AC chỉ ghi nội dung mong đợi).

---

### 1. API mới: staff

| ID | Method · Path | Request | Response | Lỗi | US / AC |
| --- | --- | --- | --- | --- | --- |
| WL-API-01 | `POST /api/waitlist` · 201 | `{ patientId, specializationId, preferredDoctorId?, priority, note? }` | Mục chờ vừa tạo | 400 `Thiếu <trường>` · 400 `Mức ưu tiên không hợp lệ` · 400 `Bác sĩ không thuộc chuyên khoa đã chọn` · 404 `Không tìm thấy bệnh nhân` · 409 `Bệnh nhân chưa có tài khoản, không nhận được đề xuất trong ứng dụng` · 409 `Bệnh nhân đã có mục đang chờ ở chuyên khoa này` | US-01 · AC-01.1 → 01.8 |
| WL-API-02 | `GET /api/waitlist?specializationId=&status=` | — | Mục chờ kèm: tên bệnh nhân, chuyên khoa, bác sĩ mong muốn, ưu tiên, `joinedAt`, `expiredCount`, đề xuất hiện tại (nếu có: trạng thái, hạn, slot). Sắp theo thứ tự chọn (WL-BR-05) | — | US-02 |
| WL-API-03 | `PATCH /api/waitlist/:id/priority` | `{ priority, reasonCode, reasonNote? }` | Mục chờ đã cập nhật | 400 `Mức ưu tiên không hợp lệ` · 400 `Lý do sửa không hợp lệ` · 400 `Cần ghi chú khi chọn lý do “Khác”` · 404 `Không tìm thấy mục chờ` · 409 `Mục chờ không còn ở trạng thái đang chờ` | US-03 |
| WL-API-04 | `DELETE /api/waitlist/:id` | — | Mục chờ (`removed`). Nếu đang giữ đề xuất: đề xuất `cancelled/entry_removed`, chuỗi chạy tiếp | 404 · 409 `Mục chờ không còn ở trạng thái đang chờ` | US-04 · AC-06.10 |
| WL-API-05 | `POST /api/offers/:id/cancel` | — | Đề xuất `cancelled/staff_cancel`; chuỗi `aborted`; slot `available` | 404 `Không tìm thấy đề xuất` · 409 `Đề xuất không còn chờ phản hồi` | US-20 · WL-BR-31 |
| WL-API-06 | `GET /api/offer-runs?date=` | — | Chuỗi đề xuất theo ngày của slot: slot, trigger, trạng thái (`no_candidate`, `too_late`…), các đề xuất | — | US-05 · AC-06.3 |
| WL-API-07 | `GET /api/offers/accepted?date=` | — | `[{ appointmentId, offerId, entryId }]` để giao diện đánh dấu lịch tạo từ hàng chờ | — | US-05 · K-08 |

### 2. API mới: patient

| ID | Method · Path | Request | Response | Lỗi | US / AC |
| --- | --- | --- | --- | --- | --- |
| WL-API-08 | `GET /api/my-offers` | — | Đề xuất của chính bệnh nhân, mới nhất trước: `{ id, status, expiresAt, serverNow, slot: { date, startTime, endTime, doctorName, specialization, room } }`. **Không** có thông tin bệnh nhân khác hay vị trí trong hàng. `serverNow` để giao diện đếm ngược đúng | — | US-08, 10 · WL-BR-22 · NFR-01 |
| WL-API-09 | `POST /api/offers/:id/accept` | `{ type }` (`in_person` \| `online`) | Lịch hẹn vừa tạo (cùng hình dạng HT-API-12) | 400 `Hình thức khám không hợp lệ` · 403 `Không đủ quyền` · 404 `Không tìm thấy đề xuất` · 409 `Đề xuất đã hết hạn` · 409 `Đề xuất không còn chờ phản hồi` · 409 `Bạn đã có lịch khám trùng giờ` | US-09 · AC-09.1, 09.4 → 09.9 |
| WL-API-10 | `POST /api/offers/:id/decline` | — | Đề xuất `declined` | 403 · 404 · 409 `Đề xuất không còn chờ phản hồi` | US-09 · AC-09.2 |
| WL-API-11 | `GET /api/my-waitlist` | — | Mục chờ của chính bệnh nhân (chuyên khoa, trạng thái); không có vị trí | — | US-11 (Could; làm sau nếu thiếu thời gian) |

**Phân quyền:** WL-API-01 → 07 `requireRole("staff")`; WL-API-08 → 11 `requireRole("patient")`. Kiểm **quyền sở hữu** đề xuất ở `offerService` (so `offer.patient_id` với `req.user.patientId`), không dựa vào vai trò (WL-BR-22, AC-09.8).

### 3. API cũ bị ảnh hưởng

| API cũ | Request / response | Thay đổi | Quyết định |
| --- | --- | --- | --- |
| HT-API-16 `POST /api/appointments/:id/cancel` | Không đổi | Sau khi hủy thành công, route gọi Engine (kích hoạt nội bộ). Engine lỗi thì vẫn trả kết quả hủy như cũ | K-02, K-06 |
| HT-API-11 `PUT /api/slots/:id` | Không đổi | **Thêm** 409 `Khung giờ đang được giữ cho một đề xuất, hãy hủy đề xuất trước` khi slot có chuỗi `active`; mở lại thành công thì kích hoạt Engine | K-07 · AC-06.9 |
| HT-API-12 `POST /api/appointments` | Không đổi | Slot đang giữ là `booked` nên tự nhiên trả 409 `Khung giờ đã được đặt` như hiện nay | — |
| Các API còn lại | Không đổi | — | — |

### 4. Event nội bộ (gọi hàm trong tiến trình, không có broker)

| Event | Phát ra từ | Xử lý bởi | Kết quả |
| --- | --- | --- | --- |
| `SlotFreed(slotId, trigger)` | Route hủy lịch, route mở lại slot | `offerService.onSlotFreed` | Chuỗi `queued` → xử lý hàng đợi |
| `RunQueued` | `onSlotFreed`; tác vụ quét nhặt chuỗi sót | `offerService.processQueuedRuns` | Theo giờ bắt đầu slot tăng dần: tạo đề xuất hoặc kết thúc chuỗi |
| `OfferClosed(offerId, reason)` | Từ chối, hết hạn, conflict, gỡ mục | Xử lý trong cùng giao dịch: chạy tiếp chuỗi | Đề xuất mới hoặc chuỗi kết thúc |
| `OfferDue` | `offerSweeper` mỗi chu kỳ | `offerService.expireDue` | Đề xuất quá hạn → `expired`, chuỗi chạy tiếp |

---

## Data Model (Data & State View · phần dữ liệu)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01 · **Kiến trúc:** Option 1 (K-05)
> **Nguyên tắc:** chỉ thêm bảng mới, **không sửa bảng cũ** (K-03, nguyên tắc I); mọi ràng buộc sống còn có unique index (nguyên tắc V); migration idempotent (`create … if not exists`).

---

### 1. Entity: Reuse / Extend / New

| Entity | Reuse / Extend / New | Purpose | Requirement / Rule |
| --- | --- | --- | --- |
| `patients` | Reuse | Bệnh nhân của mục chờ, đề xuất | WL-BR-02 |
| `users` | Reuse | Kiểm tra bệnh nhân có tài khoản; người tạo / sửa / gỡ | WL-BR-23, 29 |
| `specializations`, `doctors` | Reuse | Chuyên khoa, bác sĩ mong muốn; đối chiếu sự phù hợp | WL-BR-06 |
| `slots` | Reuse (**không đổi cấu trúc**) | Giữ chỗ bằng `status = 'booked'` không có lịch hẹn (giống chặn giờ) | WL-BR-14, HT-BR-16 |
| `appointments` | Reuse (**không đổi cấu trúc**) | Lịch hẹn tạo khi chấp nhận; trạng thái *booked* | WL-BR-16, HT-BR-06 |
| `waitlist_entries` | **New** | Mục chờ do staff tạo | WL-BR-02 → 04, 21, 26, 28, 29, 32 |
| `waitlist_priority_changes` | **New** | Lịch sử sửa mức ưu tiên kèm lý do | WL-BR-26, 30, 23 |
| `offer_runs` | **New** | Một “chuỗi đề xuất” cho một lần slot trống: cho biết slot đang được giữ và chuỗi kết thúc thế nào | WL-BR-14, 19, 31; F-06; D-19 |
| `appointment_offers` | **New** | Từng đề xuất gửi cho một bệnh nhân | WL-BR-09, 12, 15 → 18, 24, 25; K-08 |

**Vì sao cần `offer_runs`** (WB-2: không tạo entity nếu không cần): (1) code hiện không phân biệt slot *booked* do staff chặn hay do giữ cho đề xuất (F-06); bản ghi chuỗi đang chạy là cách phân biệt duy nhất mà không sửa bảng `slots`. (2) WL-BR-19 cần lưu kết quả “không có ứng viên phù hợp”, kể cả khi chưa từng có đề xuất nào (AC-06.3). (3) Hàng đợi ngắn của chuỗi giúp xử lý nhiều slot trống theo giờ bắt đầu (D-19) và cho tác vụ quét nhặt lại chuỗi bị bỏ dở (giảm RK-02).

---

### 2. Bảng mới

#### 2.1 `waitlist_entries`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | Dùng làm tiêu chí phá hòa cuối (WL-BR-05) |
| `patient_id` | int → `patients` | ✗ | Bệnh nhân phải có tài khoản (WL-BR-29), kiểm ở service |
| `specialization_id` | int → `specializations` | ✗ | |
| `preferred_doctor_id` | int → `doctors` | ✓ | Nếu có, bác sĩ phải thuộc đúng chuyên khoa (kiểm ở service) |
| `priority` | varchar(10) | ✗ | CHECK `in ('urgent','high','normal')` (WL-BR-04) |
| `note` | varchar(300) | ✓ | Không chứa chẩn đoán / bệnh án (WL-BR-22); chỉ là quy ước nghiệp vụ, không kiểm bằng máy |
| `status` | varchar(20) | ✗ | Mặc định `'waiting'`; CHECK `in ('waiting','scheduled','removed')` |
| `joined_at` | timestamptz | ✗ | `now()`; **không đổi khi sửa ưu tiên** (WL-BR-26); tiêu chí thứ hai (WL-BR-05) |
| `expired_count` | int | ✗ | Mặc định 0; tăng mỗi lần đề xuất hết hạn (WL-BR-32) |
| `created_by` | int → `users` | ✗ | WL-BR-23 |
| `removed_by` | int → `users` | ✓ | WL-BR-21, 23 |
| `removed_at`, `scheduled_at` | timestamptz | ✓ | |

**Ràng buộc**
- `create unique index one_waiting_entry_per_patient_specialization on waitlist_entries(patient_id, specialization_id) where status = 'waiting';` (WL-BR-03, AC-01.3)
- `create index waitlist_pick_idx on waitlist_entries(specialization_id, status, joined_at);` (truy vấn chọn ứng viên)

#### 2.2 `waitlist_priority_changes`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `entry_id` | int → `waitlist_entries` | ✗ | |
| `old_priority`, `new_priority` | varchar(10) | ✗ | CHECK như trên |
| `reason_code` | varchar(20) | ✗ | CHECK `in ('worse','better','doctor_order','other')` (WL-BR-30) |
| `reason_note` | varchar(200) | ✓ | Bắt buộc khi `reason_code = 'other'` (kiểm ở service) |
| `changed_by` | int → `users` | ✗ | |
| `changed_at` | timestamptz | ✗ | `now()` |

#### 2.3 `offer_runs`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `slot_id` | int → `slots` | ✗ | |
| `trigger` | varchar(20) | ✗ | CHECK `in ('cancel','reopen')` (WL-BR-01) |
| `status` | varchar(20) | ✗ | CHECK `in ('queued','active','filled','no_candidate','too_late','aborted','skipped')` |
| `queued_at` | timestamptz | ✗ | `now()` |
| `ended_at` | timestamptz | ✓ | |

**Ràng buộc**
- `create unique index one_open_run_per_slot on offer_runs(slot_id) where status in ('queued','active');`. Mỗi slot có tối đa một chuỗi đang mở. Chặn hai trigger chồng nhau.
- **Slot “đang được giữ”** ⇔ tồn tại `offer_runs` của slot với `status = 'active'` (dùng cho WL-BR-31).

#### 2.4 `appointment_offers`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `run_id` | int → `offer_runs` | ✗ | |
| `slot_id` | int → `slots` | ✗ | Lặp lại từ run để đặt chỉ mục |
| `entry_id` | int → `waitlist_entries` | ✗ | |
| `patient_id` | int → `patients` | ✗ | Lặp lại để kiểm quyền sở hữu nhanh (WL-BR-22) |
| `status` | varchar(20) | ✗ | CHECK `in ('pending','accepted','declined','expired','cancelled')` |
| `close_reason` | varchar(30) | ✓ | Với `cancelled`: `'staff_cancel'`, `'entry_removed'`, `'conflict'` |
| `created_at` | timestamptz | ✗ | `now()` |
| `expires_at` | timestamptz | ✗ | `created_at + OFFER_TTL_MINUTES` (WL-BR-12, 25) |
| `responded_at` | timestamptz | ✓ | WL-BR-23 |
| `appointment_id` | int → `appointments` | ✓ | Có khi `accepted`. **Đây là “nguồn” của lịch hẹn** (K-08, US-05) |

**Ràng buộc**
- `create unique index one_pending_offer_per_slot on appointment_offers(slot_id) where status = 'pending';` (WL-BR-15, AC-09.6)
- `create unique index one_pending_offer_per_patient on appointment_offers(patient_id) where status = 'pending';` (WL-BR-09)
- `create index offers_due_idx on appointment_offers(status, expires_at);` (tác vụ quét)
- `create index offers_patient_idx on appointment_offers(patient_id, created_at desc);` (`GET /api/my-offers`)

---

### 3. Quy tắc dữ liệu quan trọng

| Quy tắc | Cách thực thi | Luật |
| --- | --- | --- |
| Chọn ứng viên | Một truy vấn: mục `waiting` cùng chuyên khoa với bác sĩ của slot; `preferred_doctor_id` rỗng hoặc bằng bác sĩ của slot; bệnh nhân **không** có đề xuất `pending`; **không** có lịch `booked/confirmed` trùng giờ (cùng ngày, khoảng giờ giao nhau); **không** có đề xuất `declined/expired` cho chính slot này; sắp xếp `priority` (urgent=3, high=2, normal=1) giảm dần → `joined_at` tăng dần → `id` tăng dần; lấy 1 | WL-BR-05, 06, 07, 09, 17 |
| Lead time | `(slots.date + slots.start_time) at time zone APP_TIMEZONE − now() ≥ OFFER_LEAD_MINUTES` | WL-BR-11, 13 |
| Hạn phản hồi | `expires_at = now() + OFFER_TTL_MINUTES` khi tạo; kiểm `expires_at > now()` khi chấp nhận | WL-BR-12, 18, 25 |
| Trùng giờ khi chấp nhận | Kiểm lại cùng điều kiện “trùng giờ” trong giao dịch chấp nhận | WL-BR-08 |
| Ghi chú WL-BR-07 (b) | “Đang giữ đề xuất trùng giờ” đã được WL-BR-09 bao trùm (mỗi người tối đa 1 đề xuất pending) | WL-BR-07, 09 |

### 4. Cấu hình mới (biến môi trường)

| Biến | Mặc định | Luật |
| --- | --- | --- |
| `OFFER_TTL_MINUTES` | 15 | WL-BR-12 |
| `OFFER_LEAD_MINUTES` | 30 | WL-BR-11 |
| `OFFER_SWEEP_INTERVAL_SECONDS` | 30 | NFR-02 (≤ 60 giây với chu kỳ 30 giây) |
| `OFFER_SWEEPER_ENABLED` | `true` (đặt `false` khi test) | HT-GAP-13 |
| `APP_TIMEZONE` | `Asia/Ho_Chi_Minh` | WL-BR-13 |

### 5. Sơ đồ

```mermaid
erDiagram
    PATIENTS ||--o{ WAITLIST_ENTRIES : "chờ"
    SPECIALIZATIONS ||--o{ WAITLIST_ENTRIES : "chuyên khoa"
    DOCTORS |o--o{ WAITLIST_ENTRIES : "bác sĩ mong muốn"
    USERS ||--o{ WAITLIST_ENTRIES : "created_by / removed_by"
    WAITLIST_ENTRIES ||--o{ WAITLIST_PRIORITY_CHANGES : "lịch sử ưu tiên"
    SLOTS ||--o{ OFFER_RUNS : "chuỗi đề xuất"
    OFFER_RUNS ||--o{ APPOINTMENT_OFFERS : "gồm"
    WAITLIST_ENTRIES ||--o{ APPOINTMENT_OFFERS : "nhận"
    APPOINTMENT_OFFERS |o--o| APPOINTMENTS : "accepted → appointment_id"
    SLOTS ||--o{ APPOINTMENTS : "đặt"
```

### 6. Migration và seed

- Thêm các câu `create table if not exists` và `create … index if not exists` vào cuối `src/db/migrate.js`; không sửa câu cũ.
- `seed.js`: thêm 2–3 mục chờ mẫu (bệnh nhân có tài khoản, chuyên khoa Tim mạch có 2 bác sĩ) chỉ khi bảng `waitlist_entries` **đang trống**, không ghi đè dữ liệu người dùng (HT-GAP-01, ràng buộc seed của bối cảnh chung).

---

## State Transition (Data & State View · phần trạng thái)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Quy ước:** mọi chuyển trạng thái của đề xuất là cập nhật có điều kiện `where status = 'pending'` (chỉ một bên thắng). Mọi luồng khóa **slot trước, đề xuất sau** (ArchitectureDecision §6).

---

### 1. Đề xuất (`appointment_offers.status`)

```mermaid
stateDiagram-v2
    [*] --> pending: Engine tạo đề xuất (WL-BR-05..15)
    pending --> accepted: Bệnh nhân chấp nhận, còn hạn, không trùng giờ (WL-BR-16)
    pending --> declined: Bệnh nhân từ chối (WL-BR-17)
    pending --> expired: Quá hạn, do tác vụ quét hoặc do lần chấp nhận trễ (WL-BR-18, 25)
    pending --> cancelled: staff_cancel (WL-BR-31) · entry_removed (WL-BR-33) · conflict lúc chấp nhận (WL-BR-08)
    accepted --> [*]
    declined --> [*]
    expired --> [*]
    cancelled --> [*]
```

| Chuyển | Ai / cái gì gây ra | Điều kiện | Tác động kèm theo (cùng giao dịch) | AC |
| --- | --- | --- | --- | --- |
| → pending | Engine | Có ứng viên, đủ lead time | Slot → *booked* (giữ chỗ) | AC-06.1 |
| pending → accepted | Bệnh nhân chủ đề xuất | `expires_at > now()`, không trùng giờ, `type` hợp lệ | Tạo lịch *booked*; mục chờ → `scheduled`; chuỗi → `filled`; slot giữ *booked* | AC-09.1 |
| pending → declined | Bệnh nhân chủ đề xuất | — | Chuỗi chạy tiếp (người kế hoặc kết thúc) | AC-09.2 |
| pending → expired | Tác vụ quét; hoặc lần chấp nhận sau hạn | `expires_at ≤ now()` | `expired_count + 1`; chuỗi chạy tiếp | AC-09.3, 09.4 |
| pending → cancelled (`conflict`) | Lần chấp nhận bị trùng giờ | Có lịch hoạt động trùng giờ | Chuỗi chạy tiếp | AC-09.5 |
| pending → cancelled (`entry_removed`) | Staff gỡ mục chờ | — | Chuỗi chạy tiếp | AC-06.10 |
| pending → cancelled (`staff_cancel`) | Staff hủy đề xuất (US-20) | — | Chuỗi → `aborted`; slot → *available* (WL-BR-31 đã sửa, D-35) | AC-06.12 |

### 2. Chuỗi đề xuất (`offer_runs.status`)

```mermaid
stateDiagram-v2
    [*] --> queued: Slot trống do hủy lịch / mở lại (WL-BR-01)
    queued --> active: Engine tạo đề xuất đầu tiên
    queued --> no_candidate: Không có ai phù hợp (WL-BR-19)
    queued --> too_late: Slot bắt đầu < 30 phút (WL-BR-11)
    queued --> skipped: Slot không còn available khi xử lý (đã bị đặt trực tiếp)
    active --> active: Từ chối / hết hạn / gỡ mục, chuyển người kế
    active --> filled: Đề xuất được chấp nhận
    active --> no_candidate: Hết người kế
    active --> too_late: Người kế nhưng đã sát giờ
    active --> aborted: Staff hủy đề xuất (WL-BR-31)
    filled --> [*]
    no_candidate --> [*]
    too_late --> [*]
    aborted --> [*]
    skipped --> [*]
```

**Hàng đợi `queued`:** trigger chỉ ghi chuỗi `queued` rồi gọi Engine xử lý ngay **mọi** chuỗi đang `queued`, theo giờ bắt đầu slot tăng dần (D-19, AC-06.8). Tác vụ quét cũng xử lý chuỗi `queued` còn sót (giảm RK-02 cho trường hợp tiến trình dừng sau khi ghi chuỗi).

### 3. Mục chờ (`waitlist_entries.status`)

```mermaid
stateDiagram-v2
    [*] --> waiting: Staff thêm (WL-BR-02, 29)
    waiting --> waiting: Sửa ưu tiên kèm lý do, joined_at giữ nguyên (WL-BR-26, 30)
    waiting --> scheduled: Đề xuất được chấp nhận (WL-BR-16)
    waiting --> removed: Staff gỡ (WL-BR-21, 33)
    scheduled --> [*]
    removed --> [*]
```

Từ chối hoặc hết hạn **không** đổi trạng thái mục chờ (WL-BR-17); hết hạn tăng `expired_count` (WL-BR-32).

### 4. Slot (`slots.status`, dùng lại giá trị cũ)

| Tình trạng nghiệp vụ | `slots.status` | Có lịch hoạt động | Có chuỗi `active` |
| --- | --- | :---: | :---: |
| Trống công khai | available | ✗ | ✗ |
| Đang giữ cho đề xuất | booked | ✗ | ✅ |
| Đã có lịch (đặt thường hoặc từ đề xuất) | booked | ✅ | ✗ |
| Staff chặn giờ | booked | ✗ | ✗ |

| Chuyển | Khi nào | Ai |
| --- | --- | --- |
| available → booked (giữ) | Engine tạo đề xuất | Engine |
| booked (giữ) → booked (có lịch) | Chấp nhận | Luồng chấp nhận |
| booked (giữ) → available | Chuỗi kết thúc không ai nhận / quá sát giờ / bị hủy | Engine |
| available → booked (lịch) | Đặt thường (không đổi) | `bookAppointment` |
| booked (lịch) → available | Hủy lịch (không đổi), sau đó kích hoạt chuỗi mới | `cancelAppointment` + route |
| booked (chặn) ↔ available | Staff chặn / mở lại; mở lại thì kích hoạt chuỗi. **Bị chặn 409 nếu đang có chuỗi `active`** | `updateSlot` (sửa theo K-07) |

### 5. Điểm phát hiện khi vẽ trạng thái (đã xử lý)

> **Đã quyết:** Human chấp nhận đề xuất tại checkpoint A2-5.1 (**D-35**, 2026-12-01); WL-BR-31 đã được sửa trong `BusinessRules.md`, thêm AC-06.12.

**WL-BR-31 mâu thuẫn với chính mục đích của nó.** Văn bản hiện tại ghi “hủy đề xuất thì chuỗi chuyển người kế theo WL-BR-17”. Nhưng staff hủy đề xuất là để **thao tác trên slot** (ví dụ chặn giờ vì bác sĩ bận). Nếu chuỗi chuyển người kế thì slot lại bị giữ ngay, staff vẫn không thao tác được.
**Đề xuất:** staff hủy đề xuất thì **dừng chuỗi** (`aborted`), slot về *available*, sau đó staff thao tác như bình thường. Sơ đồ trên vẽ theo đề xuất này. Cần Human xác nhận để sửa WL-BR-31 (nguyên tắc VII: sửa tài liệu trước).

---

## Security & Reliability Review

> **Bước:** WB-2 Activity 2 · Bước 5.1 · **Ngày:** 2026-12-01 · **Trạng thái:** Human đã quyết tại checkpoint A2-5.1 (2026-12-01): chấp nhận theo đề xuất. B-4 → **D-35** (sửa WL-BR-31), T2/B-1 → **D-36** (chấp nhận rủi ro bỏ lỡ đề xuất trong MVP, kể cả bệnh nhân urgent), B-5 → **D-37** (cách hiểu “cùng lúc”)
> **Đầu vào:** Requirement Context (BusinessRules, AC, NFR) + Design Context (ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition)
> **Quy tắc:** không đổi Business Rules; thiếu thông tin ghi Open Question.

---

### 1. Ba tình huống bắt buộc (WB-2), đối chiếu mitigation Human đã chọn

| Tình huống rủi ro | Tác động | Mitigation trong thiết kế | So với lựa chọn Human | Human cần quyết định? |
| --- | --- | --- | --- | --- |
| **T1 · Hai bệnh nhân chấp nhận cùng một slot gần như đồng thời** | Hai lịch trên một slot, hoặc một bệnh nhân tưởng đã có lịch | (1) **Không thể xảy ra** giữa hai bệnh nhân khác nhau: unique index `one_pending_offer_per_slot` (WL-BR-15). (2) Ca còn lại (một bệnh nhân gửi trùng; chấp nhận đúng lúc sweeper / staff hủy): giao dịch khóa slot trước, cập nhật đề xuất có điều kiện `pending`; bên thua nhận 409. (3) Lớp cuối: unique index cũ `one_active_appointment_per_slot` | **Đồng ý R-01.** Thiết kế còn mạnh hơn R-01: chặn từ gốc nhờ WL-BR-15 | Không |
| **T2 · Notification gửi thất bại nhưng offer vẫn đang đếm thời gian** | Bệnh nhân bỏ lỡ đề xuất; slot bị giữ vô ích tối đa 15 phút; người kế phải chờ | Hạn tính từ lúc tạo (WL-BR-25), sweeper chuyển người kế ≤ 60 giây sau hạn (NFR-02). “Thất bại” ở đây là bệnh nhân không mở app; không có kênh ngoài. Staff thấy `expired_count` (WL-BR-32) để chủ động gọi | **Đồng ý R-02.** **Phản biện:** với bệnh nhân urgent, 15 phút + không có push nghĩa là có thể mất slot phù hợp nhất. Thiết kế không giải quyết được nếu không có kênh ngoài (ngoài phạm vi D-17) | **Có:** chấp nhận rủi ro bỏ lỡ với bệnh nhân urgent trong MVP? |
| **T3 · Bệnh nhân chấp nhận offer sau khi offer đã hết hạn** | Lịch tạo trái luật; bất công với người kế | Giao dịch chấp nhận kiểm `expires_at > now()` **bằng đồng hồ DB**, không phụ thuộc sweeper; quá hạn thì đánh dấu `expired`, chạy tiếp chuỗi, commit, rồi trả 409 (E4) | **Đồng ý R-03** | Không |

### 2. Review theo 4 góc nhìn

#### 2.1 Security & Privacy

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| S-1 | Giả mạo header `X-Demo-User-Id` để chấp nhận / từ chối đề xuất của người khác | WL-API-09, 10 | Medium (demo), High nếu chạy thật | Kiểm sở hữu ở service (`offer.patient_id = user.patientId`), test AC-09.8. Không chống được giả mạo danh tính; đó là giới hạn có chủ ý của xác thực demo (ADR-002) | Không (đã chấp nhận ở R-08) |
| S-2 | Lộ thông tin bệnh nhân khác qua `GET /api/my-offers` | WL-API-08 | Medium | Chỉ trả slot (bác sĩ, chuyên khoa, phòng, giờ); không có tên bệnh nhân khác, vị trí trong hàng | Không |
| S-3 | Ghi chú mục chờ / lý do sửa chứa chẩn đoán | WL-API-01, 03 | Medium | Lý do chọn từ danh sách (WL-BR-30); ghi chú giới hạn độ dài; quy ước nghiệp vụ, **không kiểm được bằng máy** | Không (đã quyết R-02) |
| S-4 | Lỗi PostgreSQL lộ ra API mới (HT-GAP-06 vẫn còn ở bộ xử lý lỗi chung) | Mọi API mới | Medium | Service mới bắt vi phạm unique index / khóa ngoại, chuyển thành `httpError` tiếng Việt. Không sửa bộ xử lý lỗi chung (ngoài phạm vi) | Không |
| S-5 | `id` trong body ghi đè `id` trên đường dẫn ở `PUT /api/slots/:id` (HT-GAP-07): staff có thể vô tình mở lại / sửa nhầm slot đang giữ | HT-API-11 | Low | Kiểm WL-BR-31 dùng đúng id mà service nhận; route mới không dùng mẫu `...req.body` | Không |
| S-6 | Staff (vai trò) được xem toàn bộ danh sách chờ, gồm mức ưu tiên y tế | WL-API-02 | Low | Đúng thiết kế (WL-BR-22); không có phân quyền tinh hơn trong hệ thống | Không |

#### 2.2 Concurrency & Data Consistency

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| C-1 | Bế tắc giữa luồng hủy lịch (khóa lịch hẹn → slot) và luồng mới | Engine, accept | Medium | Luồng mới chỉ khóa slot → chuỗi/đề xuất → mục chờ, không khóa lịch hẹn trước slot. Engine chạy **sau** commit của hủy lịch nên không lồng khóa | Không |
| C-2 | Hai trigger cùng slot (hủy rồi mở lại rất nhanh) tạo hai chuỗi | `onSlotFreed` | Low | Unique index `one_open_run_per_slot`; trigger thứ hai bỏ qua | Không |
| C-3 | Staff mở lại slot đúng lúc Engine vừa giữ slot | `updateSlot` | Medium | K-07: `updateSlot` chạy trong giao dịch khóa slot, kiểm chuỗi `active` sau khi có khóa (sửa luôn HT-GAP-10) | Không |
| C-4 | Một bệnh nhân bị chọn cho hai slot cùng lúc | Engine | Low | Unique index `one_pending_offer_per_patient` (WL-BR-09); vi phạm thì Engine chọn người kế | Không |
| C-5 | Sweeper chạy chồng lượt (lượt trước chưa xong) hoặc hai tiến trình cùng quét | offerSweeper | Low (1 tiến trình) | Cờ “đang chạy” trong tiến trình; khóa slot + cập nhật có điều kiện bảo đảm đúng ngay cả khi chồng. Nhiều tiến trình → điều kiện chuyển Option 2 (K-04) | Không |
| C-6 | Bệnh nhân tự đặt lịch trùng giờ sau khi được chọn (luồng đặt chủ động không chặn trùng, D-30) | accept | Low | Kiểm lại trùng giờ khi chấp nhận (WL-BR-08, E5) | Không |

#### 2.3 Failure Handling & Recovery

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| F-1 | Tiến trình dừng sau khi hủy lịch commit, trước khi ghi chuỗi → mất sự kiện | Route hủy lịch | Low | Đã chấp nhận (K-06): slot về công khai như hiện nay. Sau khi ghi chuỗi `queued`, sweeper nhặt lại | Không (đã quyết) |
| F-2 | Tiến trình dừng khi đề xuất đang `pending` | Toàn bộ | Low | Trạng thái nằm trong DB; khởi động lại, sweeper tiếp tục xử lý hết hạn | Không |
| F-3 | Engine lỗi làm API hủy lịch trả lỗi (đổi hành vi API cũ) | Route hủy lịch | Medium | Bắt lỗi Engine trong route, ghi log, vẫn trả kết quả hủy (E14). **Test bắt buộc:** 14 test cũ vẫn xanh khi bảng mới trống | Không |
| F-4 | Seed chạy lại khi khởi động ghi đè dữ liệu danh sách chờ | `seed.js` | Medium | Chỉ chèn dữ liệu mẫu khi bảng trống (DataModel §6) | Không |
| F-5 | Lệch giờ: sweeper dùng giờ ứng dụng, chấp nhận dùng giờ DB | Sweeper, accept | Low | Mọi so sánh thời gian dùng `now()` của PostgreSQL; múi giờ qua `APP_TIMEZONE` | Không |
| F-6 | API hủy lịch chậm hơn vì Engine chạy trước khi trả về | HT-API-16 | Low | Engine chỉ chạy một truy vấn chọn + vài lệnh ghi. Nếu chậm: chuyển sang chạy ngay sau khi trả phản hồi (`setImmediate`), chuỗi `queued` bảo đảm không mất | Không |

#### 2.4 Business Risks

| ID | Rủi ro | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- |
| B-1 | Slot bị giữ tới 15 phút mỗi lượt; chuỗi dài làm slot trong ngày bị bỏ trống | Medium | Lead time 30 phút dừng chuỗi; slot về công khai | **Có:** chấp nhận? (gắn với T2) |
| B-2 | Bệnh nhân ít mở app luôn bị trượt (Fairness) | Medium | `expired_count` hiển thị cho staff (D-32) | Không (đã quyết) |
| B-3 | Staff không thấy slot đang giữ khác slot bị chặn (cả hai là `booked` trên màn hình slot cũ) | Low | Màn hình danh sách chờ / chuỗi đề xuất cho thấy slot đang giữ; màn hình slot cũ không đổi (giữ hợp đồng) | Không |
| B-4 | **WL-BR-31 mâu thuẫn mục đích** (staff hủy đề xuất mà chuỗi lại chuyển người kế, giữ slot ngay) | High (sai luật) | Sửa WL-BR-31: staff hủy đề xuất → **dừng chuỗi**, slot về *available* (StateTransition §5) | **Có:** xác nhận sửa WL-BR-31 |
| B-5 | **Cách hiểu “nhiều slot cùng lúc” (D-19)**: thiết kế coi “cùng lúc” là các chuỗi cùng nằm trong hàng đợi khi Engine xử lý; hai slot trống cách nhau vài giây được xử lý theo thứ tự đến | Low | Ghi rõ vào AC-06.8 | **Có:** xác nhận cách hiểu |

### 3. Top Risk Review (tóm tắt cho Human)

| Tình huống rủi ro | Tác động | Mitigation đề xuất | Human cần quyết định? |
| --- | --- | --- | --- |
| T1 Hai bệnh nhân chấp nhận cùng slot | 2 lịch / 1 slot | Chặn từ gốc (WL-BR-15) + khóa slot + cập nhật có điều kiện + unique index cũ | Không |
| T2 Thông báo không tới khi đang đếm giờ | Bỏ lỡ đề xuất, slot giữ vô ích ≤ 15' | Hạn từ lúc tạo; sweeper ≤ 60 giây; staff thấy số lần hết hạn | **Đã quyết: chấp nhận trong MVP (D-36)** |
| T3 Chấp nhận sau hạn | Lịch trái luật | Kiểm hạn bằng đồng hồ DB trong giao dịch chấp nhận | Không |
| B-4 WL-BR-31 sai mục đích | Staff không chỉnh được slot đang giữ | Sửa luật: hủy đề xuất → dừng chuỗi | **Đã quyết: sửa (D-35)**, thêm AC-06.12 |
| B-5 Cách hiểu D-19 | AC-06.8 có thể bị hiểu khác | “Cùng lúc” = cùng trong hàng đợi khi xử lý | **Đã quyết (D-37)**, AC-06.8 và WL-BR-10 ghi rõ |
| C-3 Staff mở lại đúng lúc giữ slot | Slot lệch trạng thái | `updateSlot` trong giao dịch khóa slot (K-07) | Không |
| F-3 Engine lỗi làm hỏng API hủy lịch | Đổi hành vi API cũ | Bắt lỗi trong route; test 14 test cũ | Không |

---

## Requirement Traceability Review

> **Bước:** WB-2 Activity 2 · Bước 5.2 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft (không phải điểm dừng; Human xem ở checkpoint cuối)
> **Đầu vào:** Requirement Context (UserStories, AC 29 dòng, BusinessRules WL-BR-01 → 33, NFR-01/02) + Design Context (ComponentDesign, ApiEventCatalogue, DataModel, StateTransition, InteractionFlow)

---

### 1. Requirement Traceability Matrix (theo User Story)

| Requirement | Component chịu trách nhiệm | Status | Notes |
| --- | --- | --- | --- |
| **US-01** Staff thêm vào hàng chờ (Must) | waitlist.routes (WL-API-01) → waitlistService → waitlistRepository, userRepository; bảng `waitlist_entries` | Có | AC-01.1 → 01.8 đều có chỗ thực thi (validate ở service, unique index cho AC-01.3) |
| **US-06** Hệ thống chọn & gửi đề xuất (Must) | appointments.routes / doctors.routes (trigger) → offerService (`onSlotFreed`, `processQueuedRuns`) → offerRepository, waitlistRepository, slotRepository; bảng `offer_runs`, `appointment_offers` | Có | AC-06.1 → 06.12 |
| **US-07** Chuyển người kế / trả slot (Must) | offerService (chạy tiếp chuỗi trong giao dịch đóng đề xuất), offerSweeper (`expireDue`) | Có | Không thuộc 3 US có AC; hành vi đã nằm trong AC-09.2, 09.3, 06.3, 06.4 |
| **US-08** Bệnh nhân xem đề xuất (Must) | offers.routes (WL-API-08) → offerService.listMine; patient.js (polling, đếm ngược theo `serverNow`) | Có | NFR-01; **chưa có AC riêng** |
| **US-09** Bệnh nhân phản hồi (Must) | offers.routes (WL-API-09, 10) → offerService.accept / decline → appointmentRepository.create, offerRepository, waitlistRepository | Có | AC-09.1 → 09.9 |
| US-02 Staff xem danh sách & trạng thái (Should) | WL-API-02 → waitlistService; staff.js | Có | Chưa có AC |
| US-03 Sửa ưu tiên kèm lý do (Should) | WL-API-03 → waitlistService; `waitlist_priority_changes` | Có | Chưa có AC; WL-BR-26, 30 chưa được kiểm bằng AC |
| US-04 Gỡ mục chờ (Should) | WL-API-04 → waitlistService (+ route gọi `continueRun`) | Có | AC-06.10 phủ ca đang giữ đề xuất; ca gỡ thường chưa có AC |
| US-05 Nhận biết lịch từ hàng chờ / slot không ứng viên (Should) | WL-API-06, 07 → offerService; staff.js | Có | K-08: suy ra từ `appointment_offers.appointment_id`, không đổi API cũ |
| US-10 Xem kết quả đã qua (Should) | WL-API-08 (cả lịch sử) | Có | Chưa có AC |
| US-20 Staff hủy đề xuất (Should) | WL-API-05 → offerService.cancelByStaff | Có | AC-06.12 |
| US-11 Bệnh nhân xem mục chờ (Could) | WL-API-11 → waitlistService | Một phần | API có trong catalogue; giao diện làm nếu còn thời gian |
| US-12 → 19 (Could / Won't) | — | Chưa có (đúng phạm vi) | Ngoài MVP theo P-01 |
| NFR-01 (thấy đề xuất ≤ 30 giây) | patient.js polling ≤ 30 giây; WL-API-08 | Có | Kiểm bằng cấu hình chu kỳ polling |
| NFR-02 (hết hạn xử lý ≤ 60 giây) | offerSweeper (chu kỳ 30 giây) | Có | AC-09.3 |

### 2. Business Rule → Component

| Luật | Component | Luật | Component |
| --- | --- | --- | --- |
| WL-BR-01 | appointments.routes, doctors.routes → offerService.onSlotFreed | WL-BR-18 | offerService.accept (kiểm hạn), offerSweeper |
| WL-BR-02, 04, 29 | waitlistService (validate), userRepository | WL-BR-19 | offerService (chuỗi `no_candidate`), WL-API-06 |
| WL-BR-03 | unique index `one_waiting_entry_per_patient_specialization` | WL-BR-20 | WL-API-02, 06, 07, 08; staff.js, patient.js |
| WL-BR-05, 06, 07, 17 | waitlistRepository (truy vấn chọn ứng viên) | WL-BR-21, 33 | waitlistService.remove + offerService.continueRun |
| WL-BR-08 | offerService.accept (kiểm trùng giờ) | WL-BR-22 | offerService (kiểm sở hữu), WL-API-08 trả dữ liệu tối thiểu |
| WL-BR-09 | unique index `one_pending_offer_per_patient` | WL-BR-23 | Cột `created_by`, `removed_by`, `responded_at`, `changed_by` |
| WL-BR-10 | offerService.processQueuedRuns (theo giờ bắt đầu) | WL-BR-24 | Khóa slot + cập nhật có điều kiện + 2 unique index |
| WL-BR-11, 13 | offerService (lead time theo `APP_TIMEZONE`), config | WL-BR-25 | `expires_at` tính lúc tạo |
| WL-BR-12 | config `OFFER_TTL_MINUTES`, offerRepository | WL-BR-26, 30 | waitlistService.changePriority, `waitlist_priority_changes` |
| WL-BR-14 | offerService + slotRepository.updateStatus | WL-BR-27, 28 | Không cần component (luật “không làm” trong MVP) |
| WL-BR-15 | unique index `one_pending_offer_per_slot` | WL-BR-31 | slotService.updateSlot (409), offerService.cancelByStaff |
| WL-BR-16 | offerService.accept → appointmentRepository.create | WL-BR-32 | Cột `expired_count`, offerSweeper |

Mọi luật WL-BR-01 → 33 đều có component; WL-BR-27, 28 là luật phạm vi nên không cần component.

### 3. Component → Requirement (tìm thành phần thừa)

| Component | Requirement phục vụ | Thừa? |
| --- | --- | --- |
| waitlistRepository, waitlistService, waitlist.routes | US-01 → 04, 11 | Không |
| offerRepository, offerService, offers.routes | US-05 → 10, 20 | Không |
| offerSweeper | US-07, NFR-02, WL-BR-18, 25, 32 | Không |
| config | WL-BR-11 → 13 | Không |
| `offer_runs` | WL-BR-14, 19, 31; WL-BR-10 | Không (lý do ở DataModel §1) |
| `waitlist_priority_changes` | US-03, WL-BR-26, 30 | Không, nhưng chỉ phục vụ US Should |
| WL-API-11 `my-waitlist` | US-11 (Could) | Không thừa; có thể hoãn |
| slotService.updateSlot (Modify) | WL-BR-31 | Không |

Không có component nào không phục vụ requirement.

### 4. Kết luận

| Nhóm | Nội dung |
| --- | --- |
| **Missing Requirements** | Không có với phạm vi MVP. Ngoài MVP: Q28 (thông báo bác sĩ), Q37 (nghĩa Rescheduling) chờ PO |
| **Missing Acceptance Criteria** | WB-2 chỉ yêu cầu AC cho 3 US, nên **US-02, 03, 04 (ca thường), 05, 07, 08, 10 chưa có AC riêng**. Theo nguyên tắc VIII (test suy từ AC), **nên viết AC cho các US Must/Should này trước khi code ở WB-3**, ưu tiên US-07, US-08 (Must) |
| **Missing Business Rules** | Không thấy. Hai luật đã được sửa / làm rõ trong Activity 2: WL-BR-31 (D-35), WL-BR-10 (D-37) |
| **Unused Components** | Không có |
| **Open Questions** | Q28, Q37 (ngoài MVP); R-01 cần giảng viên xác nhận |
| **Improvement Suggestions** | (1) Viết AC cho US-07, US-08 trước WB-3. (2) Nếu API hủy lịch chậm, chạy Engine sau khi trả phản hồi (F-6). (3) Khi chạy nhiều bản app: chuyển Option 2 (K-04) |

### 5. Kết quả tự kiểm (Human checkpoint WB-2, bước 5.2)

| Câu hỏi | Kết quả |
| --- | --- |
| Mọi Requirement có ít nhất một component hỗ trợ | Có, mọi US Must/Should (§1) |
| Mọi AC truy vết được tới thiết kế | Có, 29/29 AC có luồng trong InteractionFlow (E1 → E15) hoặc ràng buộc dữ liệu |
| Không có Business Rule quan trọng bị bỏ sót | Có (§2) |
| Không có component hoặc API dư thừa | Có (§3) |
| Khoảng trống đã được xác nhận hoặc lên kế hoạch | AC còn thiếu cho US Should/Must ngoài 3 US được chọn: đề xuất làm đầu WB-3 |
