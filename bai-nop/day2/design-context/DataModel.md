# Data Model (Data & State View · phần dữ liệu)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01 · **Kiến trúc:** Option 1 (K-05)
> **Nguyên tắc:** chỉ thêm bảng mới, **không sửa bảng cũ** (K-03, nguyên tắc I); mọi ràng buộc sống còn có unique index (nguyên tắc V); migration idempotent (`create … if not exists`).

---

## 1. Entity: Reuse / Extend / New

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

## 2. Bảng mới

### 2.1 `waitlist_entries`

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

### 2.2 `waitlist_priority_changes`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `entry_id` | int → `waitlist_entries` | ✗ | |
| `old_priority`, `new_priority` | varchar(10) | ✗ | CHECK như trên |
| `reason_code` | varchar(20) | ✗ | CHECK `in ('worse','better','doctor_order','other')` (WL-BR-30) |
| `reason_note` | varchar(200) | ✓ | Bắt buộc khi `reason_code = 'other'` (kiểm ở service) |
| `changed_by` | int → `users` | ✗ | |
| `changed_at` | timestamptz | ✗ | `now()` |

### 2.3 `offer_runs`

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

### 2.4 `appointment_offers`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `run_id` | int → `offer_runs` | ✗ | |
| `slot_id` | int → `slots` | ✗ | Lặp lại từ run để đặt chỉ mục |
| `entry_id` | int → `waitlist_entries` | ✗ | |
| `patient_id` | int → `patients` | ✗ | Lặp lại để kiểm quyền sở hữu nhanh (WL-BR-22) |
| `status` | varchar(20) | ✗ | CHECK `in ('pending','accepted','declined','expired','cancelled')` |
| `close_reason` | varchar(30) | ✓ | Với `cancelled`: `'staff_cancel'`, `'entry_removed'`, `'conflict'`. Bệnh nhân chỉ thấy `'conflict'` (WL-API-08, D-40, AC-10.2) |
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

## 3. Quy tắc dữ liệu quan trọng

| Quy tắc | Cách thực thi | Luật |
| --- | --- | --- |
| Chọn ứng viên | Một truy vấn: mục `waiting` cùng chuyên khoa với bác sĩ của slot; `preferred_doctor_id` rỗng hoặc bằng bác sĩ của slot; bệnh nhân **không** có đề xuất `pending`; **không** có lịch `booked/confirmed` trùng giờ (cùng ngày, khoảng giờ giao nhau); **không** có đề xuất `declined/expired` cho chính slot này; sắp xếp `priority` (urgent=3, high=2, normal=1) giảm dần → `joined_at` tăng dần → `id` tăng dần; lấy 1 | WL-BR-05, 06, 07, 09, 17 |
| Lead time | `(slots.date + slots.start_time) at time zone APP_TIMEZONE − now() ≥ OFFER_LEAD_MINUTES` | WL-BR-11, 13 |
| Hạn phản hồi | `expires_at = now() + OFFER_TTL_MINUTES` khi tạo; kiểm `expires_at > now()` khi chấp nhận | WL-BR-12, 18, 25 |
| Trùng giờ khi chấp nhận | Kiểm lại cùng điều kiện “trùng giờ” trong giao dịch chấp nhận | WL-BR-08 |
| Ghi chú WL-BR-07 (b) | “Đang giữ đề xuất trùng giờ” đã được WL-BR-09 bao trùm (mỗi người tối đa 1 đề xuất pending) | WL-BR-07, 09 |

## 4. Cấu hình mới (biến môi trường)

| Biến | Mặc định | Luật |
| --- | --- | --- |
| `OFFER_TTL_MINUTES` | 15 | WL-BR-12 |
| `OFFER_LEAD_MINUTES` | 30 | WL-BR-11 |
| `OFFER_SWEEP_INTERVAL_SECONDS` | 30 | NFR-02 (≤ 60 giây với chu kỳ 30 giây) |
| `OFFER_SWEEPER_ENABLED` | `true` (đặt `false` khi test) | HT-GAP-13 |
| `APP_TIMEZONE` | `Asia/Ho_Chi_Minh` | WL-BR-13 |

## 5. Sơ đồ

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

## 6. Migration và seed

- Thêm các câu `create table if not exists` và `create … index if not exists` vào cuối `src/db/migrate.js`; không sửa câu cũ.
- `seed.js`: thêm 2–3 mục chờ mẫu (bệnh nhân có tài khoản, chuyên khoa Tim mạch có 2 bác sĩ) chỉ khi bảng `waitlist_entries` **đang trống**, không ghi đè dữ liệu người dùng (HT-GAP-01, ràng buộc seed của bối cảnh chung).
