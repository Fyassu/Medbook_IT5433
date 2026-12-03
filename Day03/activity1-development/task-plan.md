# Bước 0: Phân rã User Story và chọn coding task

> WB-3 Activity 1 · 2026-12-02 (cập nhật 2026-12-03: graph, T-05, rủi ro) · Nguồn: `bai-nop/day2/` (AI-Ready Specification Package), `ComponentDesign.md`, `DataModel.md`, `ApiEventCatalogue.md`

## 1. User Story được chọn để phân rã

**US-01 (Must):** *Là nhân viên y tế, tôi muốn đưa một bệnh nhân vào danh sách chờ với chuyên khoa, bác sĩ mong muốn (nếu có), mức ưu tiên và ghi chú, để hệ thống tự đề xuất slot phù hợp cho bệnh nhân thay vì tôi phải gọi điện.*

**Vì sao chọn US-01:** đây là đầu vào của mọi đề xuất (US-06 → 09 đều cần mục chờ); không phụ thuộc story nào khác; luật rõ (WL-BR-02, 03, 04, 29) và có đủ 8 AC.

## 2. Phân rã thành coding task

| Task | Nội dung | File | AC / Luật | Phụ thuộc | Cỡ |
| --- | --- | --- | --- | --- | :---: |
| T-01 | Bảng `waitlist_entries` + unique index có điều kiện | `src/db/migrate.js` | WL-BR-03, AC-01.3 | — | S |
| **T-02** | **Nghiệp vụ thêm mục chờ: repository + service** | `src/repositories/waitlistRepository.js` (mới), `src/repositories/userRepository.js` (thêm 1 hàm), `src/services/waitlistService.js` (mới) | AC-01.1 → 01.5, 01.8; WL-BR-02, 03, 04, 06, 23, 29 | T-01 | M |
| T-03 | Route `POST /api/waitlist` (staff), gắn vào `server.js` | `src/routes/waitlist.routes.js` (mới), `server.js` | AC-01.6; WL-API-01 | T-02 | S |
| T-04 | Giao diện staff: form thêm mục chờ | `public/js/views/staff.js`, `public/index.html` | US-01 | T-03 | M |
| T-05 | Test tích hợp **HTTP** cho WL-API-01 (test với DB ở tầng service đã làm trong T-02, ngày 2026-12-03) | `tests/waitlist.test.js` | AC-01.1 → 01.8 qua HTTP, gồm AC-01.6 | T-03 | S |

### Dependency graph

```mermaid
flowchart LR
    DB[(PostgreSQL<br/>máy dev: PG 19 từ 03/12)]:::env
    T01["T-01 · Bảng waitlist_entries<br/>+ unique index"]:::done
    T02["T-02 · Repository + service<br/>addToWaitlist<br/>+ 10 test với DB thật"]:::done
    T03["T-03 · Route POST /api/waitlist<br/>+ requireRole staff"]:::todo
    T04["T-04 · Giao diện staff"]:::todo
    T05["T-05 · Test tích hợp HTTP"]:::todo
    QA{{"Activity 2 · QA<br/>kiểm qua API"}}:::gate
    NEXT["US-06 → 09 · Offer Engine<br/>chọn ứng viên từ mục chờ"]:::later

    T01 --> T02
    T02 --> T03
    T03 --> T04
    T03 --> T05
    DB -. "chạy migration" .-> T01
    DB -. "test DB" .-> T02
    T03 --> QA
    T05 --> QA
    T02 -. "dữ liệu đầu vào" .-> NEXT

    classDef done fill:#d8ecd9,stroke:#2e7d32,color:#14213d
    classDef todo fill:#fbfaf7,stroke:#8a8478,color:#14213d
    classDef env fill:#f3dfd8,stroke:#b3311a,color:#14213d
    classDef gate fill:#dce5f7,stroke:#2f5fd0,color:#14213d
    classDef later fill:#fbfaf7,stroke:#8a8478,stroke-dasharray:4 3,color:#57524a
```

| Ký hiệu | Nghĩa |
| --- | --- |
| Xanh lá | Đã làm trong buổi này (T-01, T-02) |
| Trắng | Task kế tiếp của US-01 |
| Đỏ nhạt | Điều kiện môi trường (ngày 2026-12-02 đang chặn; từ 2026-12-03 đã có) |
| Xanh dương | Điểm bàn giao |
| Nét đứt | Phụ thuộc vào môi trường hoặc phần việc của User Story khác |

**Đọc graph:**
- **Đường găng tới QA qua HTTP** là T-02 → T-03 → T-05 → QA. Ở mức service + DB, T-02 đã bàn giao được (xem `development-handoff.md`).
- **T-04 không chặn QA:** QA kiểm qua API, giao diện làm song song sau T-03.
- **Thay đổi so với kế hoạch ngày 2026-12-02:** khi đó máy chưa có PostgreSQL nên T-02 chỉ có unit test mock, test với DB dồn sang T-05. Ngày 2026-12-03 đã có PostgreSQL, nên test với DB ở tầng service (migration, SQL, unique index, tranh chấp) được làm ngay trong T-02, theo nguyên tắc VIII (test đi cùng hành vi). T-05 chỉ còn phần kiểm qua HTTP.

## 3. Task được chọn: T-02 (kèm T-01 vì repository cần bảng)

- **Task ID:** T-02 · **Tên:** Nghiệp vụ thêm bệnh nhân vào danh sách chờ (repository + service)
- **Mục tiêu:** `waitlistService.addToWaitlist(input, staffUser)` kiểm đủ luật nghiệp vụ và tạo mục chờ trạng thái `waiting`, lưu người tạo.
- **Lý do chọn:**
  1. Chứa toàn bộ luật nghiệp vụ của US-01.
  2. Kiểm thử đơn vị được bằng mock repository (`node:test` có sẵn mock, không thêm dependency), nên **không cần PostgreSQL**. Máy lúc đó (2026-12-02) chưa có PostgreSQL; ngày 2026-12-03 đã cài và bổ sung test với DB thật.
  3. Vừa thời lượng buổi học.
- **Ngoài phạm vi:** route và phân quyền (T-03, nên AC-01.6 chưa kiểm ở task này), giao diện (T-04), test tích hợp với DB (T-05).

## 4. Rủi ro và giả định

| Rủi ro / giả định | Xử lý |
| --- | --- |
| Hai yêu cầu thêm trùng cùng lúc vượt qua bước kiểm tra trước | Unique index có điều kiện là lớp phòng thủ cuối; service bắt lỗi vi phạm (mã `23505`) và trả 409 có nghĩa (nguyên tắc V) |
| Chưa chạy được migration và test tích hợp vì máy chưa có PostgreSQL | Unit test có mock. **Đã xử lý 2026-12-03:** cài PostgreSQL, migration chạy được, 10 test với DB thật trong T-02 |
| `specializationId` không tồn tại: catalogue chưa có câu chữ lỗi | **Cần xác nhận** (xem development-context §9) |

## 5. Team decision (Human)

- Task được chọn: T-02 (kèm T-01) ☑ đồng ý
- Người duyệt: Vũ Tuấn Minh · Ngày: 2026-12-02