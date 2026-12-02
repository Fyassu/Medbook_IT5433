# Báo cáo Activity 2 — AI-Driven Architecture and System Design

> Bài cá nhân · 2026-12-01 · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)
> Chi tiết: `../design-context/` (ImpactAnalysis, ArchitectureAlternatives, ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition, SecurityReliabilityReview, TraceabilityReview)

## 1. Requirement Impact: chức năng mới ảnh hưởng hệ thống thế nào

- **Module bị ảnh hưởng nhiều nhất:**
  1. **Luồng hủy lịch** (`appointments.routes`): thêm lời gọi Offer Engine **sau** khi giao dịch hủy đã commit; request/response không đổi.
  2. **Sửa slot** (`slotService.updateSlot`): thay đổi duy nhất chạm hợp đồng cũ. Thêm 409 khi slot đang giữ cho đề xuất, và đưa vào giao dịch có khóa dòng (sửa luôn khe hở HT-GAP-10).
  3. **Giao diện** staff và bệnh nhân: thêm màn hình danh sách chờ, thẻ đề xuất có đếm ngược.
- **Tái sử dụng:** repository slot / lịch hẹn / user, mẫu giao dịch khóa dòng, unique index “một lịch / một slot”, middleware xác thực và phân quyền, trạng thái *booked* của slot để giữ chỗ.
- **Bổ sung:** 4 bảng (mục chờ, lịch sử ưu tiên, chuỗi đề xuất, đề xuất), Offer Engine, waitlist service, 2 repository, tác vụ quét, 11 API mới.

## 2. Architecture Decision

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

## 3. Interaction Flow quan trọng nhất

Hủy lịch → route gọi Engine → khóa slot, kiểm lead time 30 phút, chọn ứng viên (ưu tiên → thời điểm vào hàng chờ → mã) → tạo đề xuất hạn 15 phút, giữ slot → bệnh nhân thấy qua polling → chấp nhận: khóa slot → khóa đề xuất → kiểm sở hữu, hạn, trùng giờ → tạo lịch *booked*, đóng chuỗi → staff xác nhận như cũ. Có 15 luồng ngoại lệ (từ chối, hết hạn, chấp nhận sau hạn, trùng giờ, tranh chấp, hết ứng viên, staff hủy đề xuất…), mỗi luồng trỏ về AC.

## 4. AI Review Findings

| AI phát hiện | Nhóm có đồng ý? | Điều chỉnh |
| --- | --- | --- |
| Đọc code thấy luật “chặn staff thao tác trên slot đang giữ” buộc phải sửa endpoint cũ `PUT /api/slots/:id` (Activity 1 chưa lộ ra) | Đồng ý | Chấp nhận sửa tối thiểu: thêm 409, đưa vào giao dịch (K-07) |
| Luật WL-BR-31 do chính AI viết ở Activity 1 mâu thuẫn mục đích: staff hủy đề xuất mà chuỗi lại chuyển người kế, giữ slot ngay | Đồng ý | Sửa luật: staff hủy đề xuất thì dừng chuỗi, slot về trống (D-35); thêm AC-06.12 |
| AC cũ “hai bệnh nhân cùng chấp nhận một slot” mâu thuẫn với luật “mỗi slot một đề xuất đang chờ” | Đồng ý | Viết lại AC-09.6, thêm AC-09.9; tình huống bắt buộc của WB-2 bị chặn ngay từ thiết kế |
| Code không phân biệt slot *booked* do staff chặn hay do đang giữ | Đồng ý | Thêm thực thể “chuỗi đề xuất” thay vì sửa bảng `slots` |
| Bệnh nhân urgent có thể mất slot vì không có thông báo đẩy | Chấp nhận rủi ro | Giữ trong MVP; staff thấy số lần hết hạn để chủ động gọi (D-36) |

## 5. AI Developer đã đủ ngữ cảnh để phát triển chưa?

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
