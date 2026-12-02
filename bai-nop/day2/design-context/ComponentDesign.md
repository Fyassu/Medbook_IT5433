# Component Design (Structural View)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01 · **Kiến trúc:** Option 1 (K-05)
> **Ưu tiên:** Reuse → Extend → New. Kiến trúc phân lớp giữ nguyên: route (HTTP) → service (nghiệp vụ, giao dịch) → repository (SQL tham số hóa). **Service không gọi service**; điều phối nhiều service đặt ở route (K-02, nguyên tắc III).

---

## 1. Danh sách component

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
| `services/waitlistService.js` | **New** | Thêm, liệt kê, sửa ưu tiên (kèm lý do; giữ `joined_at`, không đụng đề xuất đang chờ: D-39), gỡ mục chờ. Khi gỡ mục đang giữ đề xuất: hủy đề xuất (`entry_removed`) **trong cùng giao dịch** và trả về `slotId` để route gọi Engine chạy tiếp | US-01 → 04; WL-BR-02, 03, 04, 21, 26, 29, 30, 33 |
| `services/offerService.js` (**Offer Engine**) | **New** | `onSlotFreed(slotId, trigger)`: ghi chuỗi `queued` rồi xử lý hàng đợi · `processQueuedRuns()`: theo giờ bắt đầu tăng dần · `continueRun(slotId)`: chạy tiếp sau gỡ mục · `accept(offerId, user, type)` · `decline(offerId, user)` · `cancelByStaff(offerId, user)` · `expireDue()`: cho tác vụ quét · `listMine(patientId)` (chỉ trả `closeReason = 'conflict'`, D-40) · `listRuns()`, `listAcceptedSources()` cho staff | US-05 → 10, 20; WL-BR-01, 05 → 19, 22 → 25, 31; NFR-01, 02 |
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
| `public/js/views/patient.js` + `index.html` | **Extend** | Thẻ đề xuất có đếm ngược theo `serverNow` (về 0 thì hiện “Đã hết hạn”, vô hiệu nút: D-38), nút chấp nhận (chọn hình thức) / từ chối; polling `GET /api/my-offers` mỗi ≤ 30 giây khi đã đăng nhập; lịch sử đề xuất với nhãn “Đã nhận / Đã từ chối / Đã hết hạn / Đã bị hủy (do trùng giờ)” | US-08 → 10; NFR-01; AC-08.1 → 08.7, AC-10.1 → 10.4 |
| `tests/waitlist.test.js` (Day 3) | **New** | Test trỏ về từng AC, gồm test đồng thời AC-09.6, 09.9 | Nguyên tắc VIII |

## 2. Sơ đồ phụ thuộc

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

## 3. Quy ước bắt buộc cho Day 3

| Quy ước | Lý do |
| --- | --- |
| Khóa theo thứ tự **slot → chuỗi/đề xuất → mục chờ** ở mọi giao dịch mới | RK-01, tránh bế tắc với luồng hủy lịch (khóa lịch hẹn → slot) |
| Cập nhật trạng thái đề xuất luôn `where status = 'pending' returning id`; không có dòng trả về nghĩa là đã thua tranh chấp | AC-09.6, 09.9; nguyên tắc V |
| Engine idempotent: `onSlotFreed` gọi hai lần cho cùng slot không tạo hai chuỗi (unique index `one_open_run_per_slot`) | RK-02, trigger lặp |
| Lỗi tiếng Việt qua `httpError`; không lộ thông báo PostgreSQL ra API mới (bắt lỗi vi phạm unique index, chuyển thành 409 có nghĩa) | Ràng buộc bối cảnh chung, HT-GAP-06 |
| Không giữ trạng thái nghiệp vụ trong bộ nhớ; tác vụ quét chỉ đọc DB mỗi lượt | K-05 |
