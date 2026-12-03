# Bước 5: Development Quality Gate và bàn giao (task T-02)

> 2026-12-02 (cập nhật 2026-12-03) · Vai trò AI: Technical Lead tổng hợp bằng chứng · Human quyết định cuối
> Đầu vào: `task-plan.md`, `development-context.md`, code + `coding-log.md`, `tests/waitlist.unit.test.js` + `tests/waitlist.db.test.js` + `unit-test-report.md`, `review-report.md`, `independent-review.md`
> **Trạng thái hiện tại:** §1–7 đã cập nhật theo ngày 2026-12-03. §8–9 giữ nguyên đánh giá và quyết định ngày 2026-12-02. §10–11 là đánh giá và quyết định ngày 2026-12-03: **PASS – Ready for QA** (mức service + DB).

## 1. Coding task đã thực hiện

**T-02** · Nghiệp vụ thêm bệnh nhân vào danh sách chờ (repository + service), kèm T-01 (bảng `waitlist_entries`). User Story: **US-01** (Must).

## 2. Thành phần đã thay đổi

| File | Thay đổi |
| --- | --- |
| `src/db/migrate.js` | Thêm bảng `waitlist_entries`, unique index có điều kiện, index chọn ứng viên (chỉ thêm vào cuối) |
| `src/repositories/waitlistRepository.js` | Mới: 4 hàm, SQL tham số hóa |
| `src/repositories/userRepository.js` | Thêm `findAccountByPatientId` |
| `src/services/waitlistService.js` | Mới: `addToWaitlist(input, staffUser)`; `parseId` chặn mã vượt `integer` (IR-3, 2026-12-03) |
| `tests/waitlist.unit.test.js` | Mới: 17 unit test (repository mock) |
| `tests/waitlist.db.test.js` | Mới (2026-12-03): 10 test với PostgreSQL thật, gồm 2 test đồng thời AC-01.3 |
| `package.json` | Sửa 1 dòng (2026-12-03): script `test` chạy tuần tự `--test-concurrency=1` (RV-8) |
| `.gitignore` | Mới: bỏ `node_modules/` |

## 3. Business Rules và Acceptance Criteria đã hiện thực

- **Luật:** WL-BR-02, 03, 04, 06 (phần dữ liệu), 23, 29.
- **AC:** AC-01.1, 01.2, 01.3, 01.4, 01.5, 01.8 (6/6 AC trong phạm vi). AC-01.6 thuộc T-03 (route). AC-01.7 không áp dụng.
- **Quyết định Human trong task:** CX-1, CX-2 (câu chữ lỗi mới), RV-5 (dùng chung câu `Dữ liệu không hợp lệ`).

## 4. Kết quả Unit Tests

**Hiện tại (2026-12-03): `npm test` 41/41 pass**, 0 fail, chạy 2 lần liên tiếp: 14 test cũ + 17 unit test + 10 test với PostgreSQL thật. Coverage: `waitlistService.js` 100% line / 97.56% branch; `waitlistRepository.js` 100% line. Kiểm đột biến: 6/6 đột biến bị test bắt (M1–M6).
Ngày 2026-12-02 (chưa có DB): 16/16 unit test pass, repository được mock. Chi tiết: `unit-test-report.md` §1, §8.

## 5. Kết quả Code Review

- **Review ngày 2026-12-02:** 7 issue (0 Critical, 1 Major, 5 Minor, 1 Info). Đã sửa RV-1, RV-2 (kèm test). TECH DEBT: RV-4 (tách repository bệnh nhân), RV-6 (cấu hình ESLint, lỗi có sẵn của repo).
- **Ngày 2026-12-03:** RV-3 (test với DB thật) đã xử lý; RV-8 (test chạy song song đè DB) đã sửa.
- **Rà soát độc lập ngày 2026-12-03:** 8 issue (0 Critical, 2 Major, 6 Minor). Đã sửa IR-1, IR-2, IR-3 (test + code) và IR-5 (tài liệu). IR-4 (Human ký) đã ký ở review-report §7 và §11 bên dưới. TECH DEBT: IR-6, IR-7, IR-8.

Chi tiết: `review-report.md` §2, §6, §7; `independent-review.md`.

## 6. Đánh giá theo tiêu chí Quality Gate

| Tiêu chí | Kết quả | Bằng chứng |
| --- | :---: | --- |
| Coding task được thực hiện đúng phạm vi | Đạt | Chỉ các file của T-01, T-02 và test của chúng (§2); không có route / UI. Ngoài phạm vi chức năng: `.gitignore`, 1 dòng script `test` trong `package.json` (RV-8), đều có ghi nhận |
| Business Rules và AC liên quan đã được hiện thực | Đạt | 6 luật, 6/6 AC trong phạm vi (§3); mỗi AC có test unit và (trừ AC-01.4, 01.8) test DB thật: bảng AC → test ở unit-test-report §2 |
| Unit Tests đã thực thi và đạt | Đạt | `npm test` 41/41 pass, 2 lần liên tiếp; được reviewer độc lập chạy lại và tái lập; đột biến M1–M6 đều bị bắt (unit-test-report §8.2) |
| Code Review đã hoàn thành | Đạt | review-report: 7 issue (RV) + RV-8 + 8 issue rà soát độc lập (IR), đều có phân loại; issue chọn sửa đã sửa và test lại. Human đã duyệt vòng 2026-12-03 (review-report §7) |
| Không còn Critical Issue chưa xử lý | Đạt | 0 Critical ở cả hai vòng review |
| Hạn chế, giả định, rủi ro đã được ghi nhận | Đạt | §7 bên dưới; unit-test-report §8.2; review-report §7 |

## 7. Known Issues và rủi ro còn lại (QA cần biết)

| # | Nội dung | Mức | Trạng thái 2026-12-03 |
| :-: | --- | --- | --- |
| K-1 | Chưa chạy migration và 14 test tích hợp cũ (máy dev chưa có PostgreSQL). `migrate.js` chạy mỗi lần khởi động server và mỗi lần test, nên nếu câu `create table` mới lỗi thì toàn bộ app và 14 test cũ sẽ hỏng | Cao nếu xảy ra | **Đã đóng:** migration chạy được trên PostgreSQL 19; 14/14 test cũ pass (reviewer độc lập tái lập) |
| K-2 | Tranh chấp hai lần thêm cùng lúc mới chỉ được mô phỏng (lỗi `23505`) | Trung bình | **Đã đóng:** test D7 buộc hai INSERT thật tới PostgreSQL, unique index chặn một, trả 409 đúng câu chữ; bỏ khối bắt `23505` thì D7 fail. (Test D3 thêm trước đó chưa đủ: luôn bị chặn ở bước kiểm tra trước, xem IR-1) |
| K-3 | Chưa có API: QA chưa kiểm được qua HTTP; cần T-03 (`POST /api/waitlist`), kèm AC-01.6 (403) | Giới hạn phạm vi | Còn |
| K-4 | Service tin `staffUser` do route truyền; xác thực demo giả mạo được (ADR-002), phân quyền staff phải nằm ở route (RV-7) | Thấp (đúng thiết kế) | Còn |
| K-5 | `npm run lint` không chạy được vì repo không có cấu hình ESLint (có sẵn từ baseline) | Thấp | Còn |
| K-6 | Câu chữ lỗi mới (CX-1, CX-2: `Dữ liệu không hợp lệ`, `Ghi chú quá dài (tối đa 300 ký tự)`) chưa có trong `ApiEventCatalogue.md` WL-API-01. QA kiểm theo catalogue sẽ không thấy hai câu này (IR-6) | Thấp | Còn: cần đưa qua cổng duyệt tài liệu |
| K-7 | Mới kiểm trên PostgreSQL 19 + Node 24; chưa chạy trên ngăn xếp mục tiêu PostgreSQL 16 + Node 20 (Docker). Cờ `--test-concurrency` cần Node ≥ 20.10 (IR-8) | Thấp | Còn |
| K-8 | `create unique index if not exists`: sửa định nghĩa index trong `migrate.js` sau này sẽ không áp dụng lên DB đã có (IR-7) | Thấp | Còn: ghi chú cho migration sau |

## 8. Kết luận của AI (ngày 2026-12-02, giữ nguyên)

**Đã hoàn thành:** toàn bộ luật nghiệp vụ của US-01 ở tầng service + repository, có unit test cho mọi AC trong phạm vi, qua review và sửa 2 lỗi.

**Đề xuất: PASS – Ready for QA, kèm điều kiện tiên quyết.** Cả 6 tiêu chí đều đạt. Tuy vậy, trước khi QA bắt đầu phải chạy `npm run db:migrate && npm test` trên PostgreSQL và **14 test cũ + test mới phải xanh** (đóng K-1).

Nếu nhóm coi K-1 là blocker, kết luận đúng là **FAIL – Not Ready for QA**. Việc cần làm trước khi bàn giao: cài PostgreSQL → chạy migration → chạy 14 test cũ → (nên có) T-03 để QA kiểm qua API.

## 9. Quyết định của Human (ngày 2026-12-02)

- ☐ PASS – Ready for QA ☑ PASS có điều kiện (đóng K-1 trước khi QA bắt đầu) ☐ FAIL – Return to Development
- Người quyết định: Vũ Tuấn Minh · Ngày: 2026-12-02
- Lý do / ngoại lệ chấp nhận: 6/6 tiêu chí đạt, 0 Critical. Điều kiện: chạy migration + 14 test cũ + 16 unit test trên PostgreSQL phải xanh trước khi QA bắt đầu (K-1). Chấp nhận các TECH DEBT RV-3, RV-4, RV-6.

## 10. Cập nhật 2026-12-03: điều kiện của Quality Gate

**Điều kiện ở §9:** migration + 14 test cũ + unit test phải xanh trên PostgreSQL trước khi QA bắt đầu.

| Bước | Kết quả |
| --- | --- |
| Lần chạy đầu với PostgreSQL | `npm test` 36/36 pass (14 cũ + 16 unit + 6 DB). AI ghi K-1, K-2 “đã đóng” |
| Rà soát độc lập (`independent-review.md`) | Tái lập đúng 36/36. K-1 đóng thật. K-2 **chưa** đóng thật: test đồng thời không chạm unique index. Thêm 2 lỗ hổng test (AC-01.2, mã vượt `integer`) và chỉ ra vòng này chưa có Human ký |
| Sau khi sửa IR-1, IR-2, IR-3 | `npm test` **41/41 pass** (14 cũ + 17 unit + 10 DB), 2 lần liên tiếp; đột biến M1–M6 đều bị bắt. K-1, K-2 đóng (§7) |

**Cách chạy cho QA:** tạo database riêng (test sẽ xóa dữ liệu), đặt `DATABASE_URL=postgres://medbook:medbook@localhost:5432/medbook`, rồi `npm run db:migrate && npm test`.

## 11. Kết luận của AI và quyết định của Human (2026-12-03)

**Đã hoàn thành:** toàn bộ luật nghiệp vụ của US-01 (WL-BR-02, 03, 04, 06, 23, 29) ở tầng service + repository + DB. 6/6 AC trong phạm vi có test; AC-01.1, 01.2, 01.3, 01.5 có cả test với PostgreSQL thật. Hai vòng review (của nhóm và độc lập), 0 Critical. Điều kiện của §9 đã đáp ứng và được reviewer độc lập tái lập.

**Còn tồn tại:** chưa có route nên QA chưa kiểm được qua HTTP và AC-01.6 (K-3); chưa chạy trên ngăn xếp mục tiêu (K-7); câu chữ CX-1/CX-2 chưa vào catalogue (K-6).

**Đề xuất của AI: PASS – Ready for QA ở mức service + DB.** Cả 6 tiêu chí đạt và có bằng chứng chạy lại. QA kiểm qua HTTP cần T-03; nếu nhóm coi việc kiểm qua HTTP là bắt buộc cho bàn giao, kết luận đúng là FAIL – Return to Development với việc cần làm là T-03 + T-05.

**Quyết định cuối cùng của Human:**
- ☑ PASS – Ready for QA ☐ FAIL – Return to Development
- Người quyết định: Vũ Tuấn Minh · Ngày: 2026-12-03
- Lý do: mọi hành vi trong phạm vi T-02 đã được test và đạt: 6/6 AC trong phạm vi có test (AC-01.1, 01.2, 01.3, 01.5 có cả test với PostgreSQL thật); `npm test` 41/41 pass, 2 lần liên tiếp; 6/6 đột biến bị test bắt; reviewer độc lập tái lập kết quả; 0 Critical. Điều kiện của quyết định ngày 2026-12-02 (§9) đã đáp ứng.
- Phạm vi bàn giao: QA kiểm ở mức service + DB. Kiểm qua HTTP và AC-01.6 cần T-03 (K-3).
- Ngoại lệ chấp nhận: K-6 (câu chữ CX-1/CX-2 chưa vào catalogue), K-7 (chưa chạy trên PostgreSQL 16 + Node 20), K-8 (ghi chú migration), K-4, K-5. Đều mức Thấp, đã ghi nhận ở §7.
