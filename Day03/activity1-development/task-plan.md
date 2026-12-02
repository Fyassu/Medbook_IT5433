# Bước 0: Phân rã User Story và chọn coding task

> WB-3 Activity 1 · 2026-12-02 · Nguồn: `bai-nop/day2/` (AI-Ready Specification Package), `ComponentDesign.md`, `DataModel.md`, `ApiEventCatalogue.md`

## 1. User Story được chọn để phân rã

**US-01 (Must):** *Là nhân viên y tế, tôi muốn đưa một bệnh nhân vào danh sách chờ với chuyên khoa, bác sĩ mong muốn (nếu có), mức ưu tiên và ghi chú, để hệ thống tự đề xuất slot phù hợp cho bệnh nhân thay vì tôi phải gọi điện.*

**Vì sao chọn US-01:** đây là đầu vào của mọi đề xuất (US-06 → 09 đều cần mục chờ); không phụ thuộc story nào khác; luật rõ (WL-BR-02, 03, 04, 29) và có đủ 8 AC.

## 2. Phân rã thành coding task

| Task | Nội dung | File | AC / Luật | Phụ thuộc | Cỡ |
| --- | --- | --- | --- | --- | :---: |
| T-01 | Bảng `waitlist_entries` + unique index có điều kiện | `src/db/migrate.js` | WL-BR-03, AC-01.3 | — | S |
| **T-02** | **Nghiệp vụ thêm mục chờ: repository + service** | `src/repositories/waitlistRepository.js` (mới), `src/repositories/userRepository.js` (thêm 1 hàm), `src/services/waitlistService.js` (mới) | AC-01.1 → 01.5, 01.8; WL-BR-02, 03, 04, 23, 29 | T-01 (khi chạy thật) | M |
| T-03 | Route `POST /api/waitlist` (staff), gắn vào `server.js` | `src/routes/waitlist.routes.js` (mới), `server.js` | AC-01.6; WL-API-01 | T-02 | S |
| T-04 | Giao diện staff: form thêm mục chờ | `public/js/views/staff.js`, `public/index.html` | US-01 | T-03 | M |
| T-05 | Test tích hợp HTTP + DB cho WL-API-01 | `tests/waitlist.test.js` | AC-01.1 → 01.8 | T-01 → T-03, PostgreSQL | M |

## 3. Task được chọn: T-02 (kèm T-01 vì repository cần bảng)

- **Task ID:** T-02 · **Tên:** Nghiệp vụ thêm bệnh nhân vào danh sách chờ (repository + service)
- **Mục tiêu:** `waitlistService.addToWaitlist(input, staffUser)` kiểm đủ luật nghiệp vụ và tạo mục chờ trạng thái `waiting`, lưu người tạo.
- **Lý do chọn:**
  1. Chứa toàn bộ luật nghiệp vụ của US-01.
  2. Kiểm thử đơn vị được bằng mock repository (`node:test` có sẵn mock, không thêm dependency), nên **không cần PostgreSQL**. Máy hiện chưa có PostgreSQL.
  3. Vừa thời lượng buổi học.
- **Ngoài phạm vi:** route và phân quyền (T-03, nên AC-01.6 chưa kiểm ở task này), giao diện (T-04), test tích hợp với DB (T-05).

## 4. Rủi ro và giả định

| Rủi ro / giả định | Xử lý |
| --- | --- |
| Hai yêu cầu thêm trùng cùng lúc vượt qua bước kiểm tra trước | Unique index có điều kiện là lớp phòng thủ cuối; service bắt lỗi vi phạm (mã `23505`) và trả 409 có nghĩa (nguyên tắc V) |
| Chưa chạy được migration và test tích hợp vì máy chưa có PostgreSQL | Unit test có mock; T-05 làm sau khi cài DB |
| `specializationId` không tồn tại: catalogue chưa có câu chữ lỗi | **Cần xác nhận** (xem development-context §9) |

## 5. Team decision (Human)

- Task được chọn: T-02 (kèm T-01) ☑ đồng ý
- Người duyệt: Vũ Tuấn Minh · Ngày: 2026-12-02