# Prompt rà soát độc lập (dán vào một phiên Claude Code MỚI, mở tại `d:\cao_hoc\LLM in SE\WB-3\medbook`)

> Trước khi dán: mở PowerShell tại thư mục trên, đặt `$env:DATABASE_URL="postgres://medbook:medbook@localhost:5432/medbook"`, hoặc để AI tự đặt khi chạy lệnh. Database `medbook` là database riêng cho bài tập; test sẽ xóa dữ liệu trong đó.

```text
Vai trò: bạn là reviewer ĐỘC LẬP (không phải người viết code hay báo cáo này). Nhiệm vụ: kiểm
xem bài nộp WB-3 Activity 1 có đúng như nó tự nhận không. Không tin bất kỳ con số nào trong
báo cáo cho tới khi tự chạy lại và thấy cùng kết quả.

ĐẦU VÀO (chỉ đọc đúng các file này):
1. Đề bài: ../../WB-3.md, phần "Workshop 3 ... Activity 1" (Bước 1 → 5 và mục Deliverables).
   Bỏ qua phần Activity 2.
2. Bài nộp: Day03/activity1-development/ (task-plan.md, development-context.md, coding-log.md,
   unit-test-report.md, review-report.md, development-handoff.md).
3. Nguồn yêu cầu của US-01: bai-nop/day2/requirement-context/UserStories.md (US-01),
   BusinessRules.md (WL-BR-02, 03, 04, 06, 23, 29), AcceptanceCriteria.md (AC-01.1 → 01.8);
   bai-nop/day2/design-context/ApiEventCatalogue.md (WL-API-01), DataModel.md (§2.1).
4. Code: src/db/migrate.js, src/repositories/waitlistRepository.js,
   src/repositories/userRepository.js, src/services/waitlistService.js; test: tests/*.test.js;
   package.json.
5. Nguyên tắc dự án: context/boi-canh-chung/10-nguyen-tac-va-rang-buoc.md (I–VIII).

VIỆC CẦN LÀM:
A. Chạy lại thật (DATABASE_URL=postgres://medbook:medbook@localhost:5432/medbook, không đổi cổng,
   không đụng DB khác): `npm run db:migrate`, `npm run db:seed`, `npm test` (2 lần),
   `node --test --test-concurrency=1 --experimental-test-coverage tests/*.test.js`, `npm run lint`.
   Ghi nguyên văn số pass/fail và coverage. So với số trong unit-test-report.md và
   development-handoff.md; chỗ nào lệch thì ghi rõ.
B. Regression: 14 test trong tests/api.test.js có pass không? `git diff b40d331 -- tests/api.test.js`
   phải rỗng (test cũ không bị sửa). Endpoint cũ có bị đổi không (git diff b40d331 -- src/routes server.js)?
C. Test có kiểm THẬT không (không phải chỉ xanh):
   - Mỗi AC-01.x trong phạm vi T-02 có ít nhất một test chứng minh đúng hành vi của AC (đọc AC
     rồi đọc test, không suy từ code).
   - Kiểm đột biến (mutation check), CHỈ trên nhánh tạm, sau đó xóa nhánh:
     `git switch -c tmp-mutation`; lần lượt (1) bỏ khối bắt lỗi 23505 trong waitlistService.js,
     (2) đổi PRIORITIES thành cho phép mọi giá trị, (3) bỏ điều kiện `where status = 'waiting'`
     của unique index trong migrate.js; mỗi lần chạy `npm test` và ghi test nào fail. Đột biến nào
     KHÔNG làm test fail là lỗ hổng của bộ test. Xong: `git switch main` hoặc nhánh ban đầu,
     `git branch -D tmp-mutation`, và kiểm `git status` sạch.
   - Test đồng thời AC-01.3 có thật sự gửi 2 yêu cầu song song lên DB thật không?
D. Phân rã và độ chi tiết: task-plan.md có tách US-01 hợp lý theo tầng không; dependency graph có
   khớp phụ thuộc thật trong code không; task được chọn có đúng phạm vi (không làm thừa, không bỏ
   sót luật nào trong 6 luật) không.
E. Đối chiếu đề bài: lập bảng từng yêu cầu của Bước 1 → 5 và Deliverables (5 nội dung trình bày)
   → file / mục đáp ứng → Đạt / Chưa đạt + bằng chứng.
F. Báo cáo có nói đúng sự thật không: tìm câu nào khẳng định điều chưa được kiểm (ví dụ "đã đóng
   K-1", "36/36"), đối chiếu với kết quả bước A–C.

RÀNG BUỘC: KHÔNG sửa code, test, hay 6 file bài nộp. Không xóa hoặc nới test. Không push. Mọi thay
đổi tạm (mutation) chỉ trên nhánh tạm và phải được hoàn tác. Điều gì không kiểm được thì nói rõ là
không kiểm được, không đoán.

ĐẦU RA: ghi Day03/activity1-development/independent-review.md gồm:
(1) Kết luận một câu: bài nộp có đúng như tự nhận không;
(2) bảng kết quả chạy lại (A, B) so với số trong báo cáo;
(3) kết quả mutation check (C) và các lỗ hổng của bộ test;
(4) nhận xét phân rã (D);
(5) bảng đối chiếu đề bài (E);
(6) danh sách chỗ báo cáo nói quá hoặc sai (F);
(7) việc cần làm, xếp theo mức độ (Critical / Major / Minor).
Dừng sau khi ghi file, báo tóm tắt 5 dòng.
```
