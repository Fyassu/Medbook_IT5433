# State Transition (Data & State View · phần trạng thái)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Quy ước:** mọi chuyển trạng thái của đề xuất là cập nhật có điều kiện `where status = 'pending'` (chỉ một bên thắng). Mọi luồng khóa **slot trước, đề xuất sau** (ArchitectureDecision §6).

---

## 1. Đề xuất (`appointment_offers.status`)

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

## 2. Chuỗi đề xuất (`offer_runs.status`)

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

## 3. Mục chờ (`waitlist_entries.status`)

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

## 4. Slot (`slots.status`, dùng lại giá trị cũ)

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

## 5. Điểm phát hiện khi vẽ trạng thái (đã xử lý)

> **Đã quyết:** Human chấp nhận đề xuất tại checkpoint A2-5.1 (**D-35**, 2026-12-01); WL-BR-31 đã được sửa trong `BusinessRules.md`, thêm AC-06.12.

**WL-BR-31 mâu thuẫn với chính mục đích của nó.** Văn bản hiện tại ghi “hủy đề xuất thì chuỗi chuyển người kế theo WL-BR-17”. Nhưng staff hủy đề xuất là để **thao tác trên slot** (ví dụ chặn giờ vì bác sĩ bận). Nếu chuỗi chuyển người kế thì slot lại bị giữ ngay, staff vẫn không thao tác được.
**Đề xuất:** staff hủy đề xuất thì **dừng chuỗi** (`aborted`), slot về *available*, sau đó staff thao tác như bình thường. Sơ đồ trên vẽ theo đề xuất này. Cần Human xác nhận để sửa WL-BR-31 (nguyên tắc VII: sửa tài liệu trước).
