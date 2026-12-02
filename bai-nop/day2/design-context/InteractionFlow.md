# Interaction Flow (Interaction View)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Critical flow (WB-2):** Khi một appointment slot trở nên khả dụng, hệ thống lựa chọn bệnh nhân phù hợp, gửi offer và xử lý phản hồi.

---

## 1. Main flow: hủy lịch → đề xuất → chấp nhận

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

## 2. Exception / Alternative flows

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
