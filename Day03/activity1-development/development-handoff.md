# Bước 5: Development Quality Gate và bàn giao (task T-02)

> 2026-12-02 · Vai trò AI: Technical Lead tổng hợp bằng chứng · Human quyết định cuối
> Đầu vào: `task-plan.md`, `development-context.md`, code + `coding-log.md`, `tests/waitlist.unit.test.js` + `unit-test-report.md`, `review-report.md`

## 1. Coding task đã thực hiện

**T-02** · Nghiệp vụ thêm bệnh nhân vào danh sách chờ (repository + service), kèm T-01 (bảng `waitlist_entries`). User Story: **US-01** (Must).

## 2. Thành phần đã thay đổi

| File | Thay đổi |
| --- | --- |
| `src/db/migrate.js` | Thêm bảng `waitlist_entries`, unique index có điều kiện, index chọn ứng viên (chỉ thêm vào cuối) |
| `src/repositories/waitlistRepository.js` | Mới: 4 hàm, SQL tham số hóa |
| `src/repositories/userRepository.js` | Thêm `findAccountByPatientId` |
| `src/services/waitlistService.js` | Mới: `addToWaitlist(input, staffUser)` |
| `tests/waitlist.unit.test.js` | Mới: 16 unit test |
| `.gitignore` | Mới: bỏ `node_modules/` |

## 3. Business Rules và Acceptance Criteria đã hiện thực

- **Luật:** WL-BR-02, 03, 04, 06 (phần dữ liệu), 23, 29.
- **AC:** AC-01.1, 01.2, 01.3, 01.4, 01.5, 01.8 (6/6 AC trong phạm vi). AC-01.6 thuộc T-03 (route). AC-01.7 không áp dụng.
- **Quyết định Human trong task:** CX-1, CX-2 (câu chữ lỗi mới), RV-5 (dùng chung câu `Dữ liệu không hợp lệ`).

## 4. Kết quả Unit Tests

**16/16 pass**, 0 fail. `waitlistService.js`: line 100%, branch 97.44%. Repository được mock bằng `node:test`, không cần DB. Chi tiết: `unit-test-report.md`.

## 5. Kết quả Code Review

7 issue (0 Critical, 1 Major, 5 Minor, 1 Info). Đã sửa RV-1, RV-2 (kèm test). TECH DEBT: RV-3 (test với DB thật), RV-4 (tách repository bệnh nhân), RV-6 (cấu hình ESLint, lỗi có sẵn của repo). Chi tiết: `review-report.md`.

## 6. Đánh giá theo tiêu chí Quality Gate

| Tiêu chí | Kết quả | Bằng chứng |
| --- | :---: | --- |
| Coding task được thực hiện đúng phạm vi | Đạt | Chỉ các file của T-01, T-02 (§2); không có route / UI; coding-log §6 liệt kê phần còn lại |
| Business Rules và AC liên quan đã được hiện thực | Đạt | 6 luật, 6/6 AC trong phạm vi (§3); bảng AC → test trong unit-test-report §2 |
| Unit Tests đã thực thi và đạt | Đạt | 16/16 pass; output `node --test --experimental-test-coverage tests/waitlist.unit.test.js` |
| Code Review đã hoàn thành | Đạt | review-report: đủ 7 issue có Decision; FIX NOW đã sửa và test lại |
| Không còn Critical Issue chưa xử lý | Đạt | 0 Critical |
| Hạn chế, giả định, rủi ro đã được ghi nhận | Đạt | §7 bên dưới; unit-test-report §5; review-report §4 |

## 7. Known Issues và rủi ro còn lại (QA cần biết)

| # | Nội dung | Mức |
| :-: | --- | --- |
| K-1 | **Chưa chạy migration và 14 test tích hợp cũ** vì máy dev chưa có PostgreSQL. `migrate.js` chạy mỗi lần khởi động server và mỗi lần test, nên nếu câu `create table` mới lỗi thì toàn bộ app và 14 test cũ sẽ hỏng | **Cao nếu xảy ra**; khả năng thấp (cú pháp giống bảng cũ) |
| K-2 | Tranh chấp hai lần thêm cùng lúc mới chỉ được **mô phỏng** (lỗi `23505`), chưa test đồng thời thật | Trung bình |
| K-3 | Chưa có API: QA chưa kiểm được qua HTTP; cần T-03 (`POST /api/waitlist`) | Giới hạn phạm vi |
| K-4 | Service tin `staffUser` do route truyền; xác thực demo giả mạo được (ADR-002), phân quyền staff phải nằm ở route (RV-7) | Thấp (đúng thiết kế) |
| K-5 | `npm run lint` không chạy được vì repo không có cấu hình ESLint (lỗi có sẵn) | Thấp |

## 8. Kết luận của AI

**Đã hoàn thành:** toàn bộ luật nghiệp vụ của US-01 ở tầng service + repository, có unit test cho mọi AC trong phạm vi, qua review và sửa 2 lỗi.

**Đề xuất: PASS – Ready for QA, kèm điều kiện tiên quyết.** Cả 6 tiêu chí đều đạt. Tuy vậy, trước khi QA bắt đầu phải chạy `npm run db:migrate && npm test` trên PostgreSQL và **14 test cũ + test mới phải xanh** (đóng K-1).

Nếu nhóm coi K-1 là blocker, kết luận đúng là **FAIL – Not Ready for QA**. Việc cần làm trước khi bàn giao: cài PostgreSQL → chạy migration → chạy 14 test cũ → (nên có) T-03 để QA kiểm qua API.

## 9. Quyết định cuối cùng của Human

- ☐ PASS – Ready for QA ☑ PASS có điều kiện (đóng K-1 trước khi QA bắt đầu) ☐ FAIL – Return to Development
- Người quyết định: Vũ Tuấn Minh · Ngày: 2026-12-02
- Lý do / ngoại lệ chấp nhận: 6/6 tiêu chí đạt, 0 Critical. Điều kiện: chạy migration + 14 test cũ + 16 unit test trên PostgreSQL phải xanh trước khi QA bắt đầu (K-1). Chấp nhận các TECH DEBT RV-3, RV-4, RV-6.

## 10. Cập nhật 2026-12-03: điều kiện của Quality Gate đã đáp ứng

| Known issue | Trạng thái |
| --- | --- |
| K-1 Chưa chạy migration + 14 test cũ | **Đã đóng**: migration chạy được trên PostgreSQL 19; 14/14 test cũ pass |
| K-2 Tranh chấp mới chỉ mô phỏng | **Đã đóng**: test đồng thời thật AC-01.3 pass |
| K-3 Chưa có API (T-03) | Còn |
| K-4 Tin `staffUser` từ route | Còn (đúng thiết kế) |
| K-5 Lint không chạy được | Còn |

**Bằng chứng:** `npm test` → 36/36 pass (14 cũ + 16 unit + 6 DB), chạy 2 lần liên tiếp. Chi tiết: `unit-test-report.md` §8, `review-report.md` §6.

**Cách chạy cho QA:** tạo database riêng (test sẽ xóa dữ liệu), đặt `DATABASE_URL=postgres://medbook:medbook@localhost:5432/medbook`, rồi `npm run db:migrate && npm test`.

**Kết luận:** điều kiện của quyết định “PASS có điều kiện” (mục 9) đã đáp ứng. T-02 sẵn sàng bàn giao QA ở mức service + DB; kiểm qua HTTP cần T-03.
