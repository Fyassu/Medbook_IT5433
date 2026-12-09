# Chia phiên làm việc và prompt cho từng phiên (A1 → 6.4)

> **Phiên** = một cuộc chat Claude Code mới, mở tại `d:\cao_hoc\LLM in SE\WB-3\medbook`.
> **Vì sao phải chia phiên:** (1) ngữ cảnh mỗi phiên gọn thì AI ít lẫn; (2) phiên **review** phải khác phiên **viết code**, nếu không AI sẽ tự bênh code của chính nó; (3) giữa các phiên, “bộ nhớ” là file (`tasks.md`, `dev-context.md`, `coding-log.md`), không phải lịch sử chat.
> Prompt chi tiết của từng bước nằm trong `HUONG-DAN-PROMPT.md`. File này cho biết **phiên nào làm bước nào** và **câu mở đầu** của mỗi phiên.

---

## 1. Các phần phải quay lại

| # | Việc | Vì sao bị hoãn | Quay lại khi nào | Trạng thái |
| :-: | --- | --- | --- | :---: |
| R1 | **A3 Clarify** | Thiếu thời gian; Clarification Log WB-2 đã có 38 câu | Tùy chọn. Nếu chạy sau A4 thì phải chạy lại 1.2 Analyze | ☐ |
| R2 | **A5 Checklist** | Thiếu thời gian | **Bắt buộc trước bước 2.1** (`/speckit-implement` dừng nếu thiếu checklist hoặc còn ô trống). Đặt ở đầu phiên P3 | ☐ |
| R3 | **1.2 Analyze + 1.3 sửa finding** | Nếu hết giờ hôm nay | Đầu phiên P3, trước 1.4 | ☐ |
| R4 | **Cài PostgreSQL / Docker** (L-02) + chạy baseline 14 test (bước 0.2) | Máy chưa có | **Bắt buộc trước phiên P4** | ☐ |
| R5 | Xác nhận các quyết định mình điền sẵn trong prompt: H-01 = thêm `WAITLIST_ENABLED`; H-02 = API tự động + kiểm tay; AC nhắc endpoint giữ nguyên văn; ngày phê chuẩn constitution 2026-12-02 | Điền theo đề xuất để kịp giờ | Trước phiên P3. Không đồng ý thì sửa `spec.md` / `plan.md` rồi chạy lại 1.2 | ☐ |
| R6 | Q28, Q37 (PO), R-01 (giảng viên) | Ngoài MVP | Không chặn | ☐ |
| R7 | Xóa hoặc chuyển thành `.md` hai file trích slide bị lỗi dấu (`Study/nguon/Session 2.txt`, `Session 3.txt`) | — | Lúc rảnh | ☑ Đã xoá 2026-12-05; thay bằng `Study/Session 2.md`, `Session 3.md` |

## 2. Bản đồ phiên

| Phiên | Bước | Cần có trước | Đầu ra chính | Thời lượng ước tính |
| --- | --- | --- | --- | --- |
| **P1** Constitution | A1 | — | `constitution.md` | 3–5' |
| **P2** Spec → Tasks | A2 → (A3) → A4 → 1.1 → 1.2 → 1.3 | P1 xong trước A4 (chạy A2 song song với P1 được) | `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `tasks.md` | 30–45' |
| **P3** Coding Plan + Context | (A5) → 1.4 → 2.1 → 2.2 → 2.3 | P2 xong; R2, R3, R5 | `checklists/offer-engine.md`, `task-plan.md`, `dev-context.md` | 25–35' |
| **P4a** Implement đợt 1 | 3.1 → 3.2 → 3.5 | R4; `dev-context.md` đã Approved | code dữ liệu + Engine, `coding-log.md` | 20–40' |
| **P4b** Implement đợt 2 | 3.3 → 3.2 → 3.5 | P4a đã commit | trigger, accept/decline, đồng thời | 20–40' |
| **P4c** Implement đợt 3 | 3.4 → 3.2 → 3.5 | P4b đã commit | sweeper, API, UI | 20–40' |
| **P5** Test | 4.1 | P4 xong (trong phạm vi đã chọn) | `tests/waitlist.test.js`, `unit-test-report.md` | 20–30' |
| **P6** Review (phiên MỚI, không dùng lại P4) | 5.1 | P5 | `review-report.md` | 15–20' |
| **P7** Sửa theo review | 5.2 | Bạn đã điền cột Decision | code đã sửa, `coding-log.md` mục “Fixes from review” | 15–30' |
| **P8** Converge + Gate | 6.1 → 6.2 → 6.3 → 6.4 | P7 | `api-specification.md`, `dev-handoff.md`, `quality-gate.md` | 20–30' |
| **P0** Phiên hiện tại (thư mục cha) | Kiểm kết quả sau mỗi bước; dựng slide thuyết trình | — | Nhận xét, bộ slide | Song song |

**Hôm nay (40 phút):** P1 ‖ A2 của P2 → A4 → 1.1 → slide. Phần còn lại theo bảng trên.

**Sau mỗi phiên:** `git add -A && git commit -m "<phiên>: <tóm tắt>"`, đánh dấu ☑ ở bảng §1 nếu có, ghi 1 dòng vào nhật ký prompt (cuối `HUONG-DAN-PROMPT.md`).

---

## 3. Câu mở đầu của mỗi phiên

Dán câu mở đầu **trước** lệnh đầu tiên của phiên. Phiên chỉ gồm lệnh Spec-Kit (P1) thì không cần.

### P2: Spec → Tasks

```text
Phiên P2 (dự án MedBook, tính năng danh sách chờ). Đã có: .specify/memory/constitution.md.
Nguồn yêu cầu và thiết kế đã được Human duyệt ở Session 2: bai-nop/day2/ (điểm vào:
AI-Ready-Specification.md). Phiên này chạy lần lượt: /speckit-specify → /speckit-plan →
/speckit-tasks → /speckit-analyze → sửa finding CRITICAL/HIGH (chỉ sửa tài liệu). Quy tắc cho
cả phiên: không sửa code; không thêm luật nghiệp vụ ngoài tài liệu Session 2; sau mỗi lệnh,
báo tóm tắt 3 dòng (file đã tạo, số liệu chính, điểm cần tôi quyết) rồi DỪNG chờ tôi gõ lệnh kế.
```

Sau đó dùng lần lượt prompt A2, A4 (mục Phần A), 1.1, 1.2, 1.3 (mục Phần B) trong `HUONG-DAN-PROMPT.md`.

### P3: Coding Plan + Context

```text
Phiên P3. Đã có: constitution, specs/001-waiting-list/ (spec, plan, research, data-model,
contracts, quickstart, tasks). Nhánh: feature/waitlist. Phiên này: (nếu chưa có checklist)
/speckit-checklist → 1.4 viết bai-nop/day3/activity1-dev/task-plan.md → 2.1 duyệt checklist →
2.2 ghi quyết định của tôi → 2.3 viết bai-nop/day3/activity1-dev/dev-context.md. Quy tắc: không
sửa code; mục nào là quyết định của tôi (Team decision, Approved, câu hỏi checklist) thì để trống
hoặc liệt kê, không tự điền; DỪNG sau mỗi bước.
```

Prompt từng bước: A5, 1.4, 2.1, 2.2, 2.3 trong `HUONG-DAN-PROMPT.md`.

### P4a / P4b / P4c: Implement (mỗi đợt một phiên)

```text
Phiên P4<a|b|c>: Implement đợt <1|2|3>. Nhánh feature/waitlist. Ngữ cảnh làm việc DUY NHẤT:
bai-nop/day3/activity1-dev/dev-context.md (đã Approved) + specs/001-waiting-list/tasks.md
(chỉ các task của đợt này: <ID>) + .specify/memory/constitution.md. Mẫu code:
src/services/appointmentService.js, doc/backend-flows.md. DATABASE_URL đã đặt sẵn: chạy test
bằng nó, không đổi cổng, không đụng DB khác. Không xóa hoặc nới test; không đổi hành vi 14 test
cũ; không thêm dependency. Xong đợt thì chạy npm test && npm run lint, đánh [X] task, ghi mục
"Batch <N>" vào bai-nop/day3/activity1-dev/coding-log.md (để trống "Developer decisions"), rồi DỪNG.
```

Tiếp theo gõ lệnh `/speckit-implement` của đợt tương ứng (3.1 / 3.3 / 3.4 trong `HUONG-DAN-PROMPT.md`). Gặp test fail thì dùng prompt 3.2.

### P5: Test (bước 4.1)

```text
Phiên P5: viết test từ AC. Đọc: specs/001-waiting-list/spec.md (AC), các task test trong
tasks.md, bai-nop/day2/AI-Ready-Specification.md §5.3 (dữ liệu mẫu, tiêu chí kiểm chứng),
tests/api.test.js (mẫu phong cách). Căn cứ là AC, KHÔNG phải code (nguyên tắc VIII); chỉ trong
phạm vi Team decision của task-plan.md.
Viết/bổ sung tests/waitlist.test.js, mỗi test có chú thích "AC-xx.y". Phủ: happy path; biên
(hàng chờ trống, tất cả từ chối, trùng giờ, slot còn < 30 phút, người đã từ chối không được đề
xuất lại); dữ liệu sai; hết hạn (đặt expires_at về quá khứ bằng SQL, tắt sweeper, gọi trực tiếp
expireDue); ĐỒNG THỜI: AC-09.6 hai lần chấp nhận song song → đúng 1 thành công; AC-09.9 chấp
nhận đúng lúc hết hạn → chỉ một kết quả; AC-20.5 chấp nhận đúng lúc staff hủy → chỉ một bên
thắng; slot luôn tối đa một lịch.
Chạy npm test (DATABASE_URL đã đặt) và node --test --experimental-test-coverage tests/*.test.js.
Ghi bai-nop/day3/activity1-dev/unit-test-report.md: test cases, test data, kết quả pass/fail
kèm nguyên nhân, coverage, bảng AC → test (AC nào chưa có test, AC giao diện kiểm tay theo
H-02), test nào AI viết đúng / phải sửa và vì sao. Để trống mục "Accept results". Không xóa
hoặc nới test để cho xanh; test fail vì code sai thì báo, không tự sửa code ở bước này. DỪNG.
```

### P6: Review (bước 5.1), phiên MỚI

```text
Phiên P6: đóng vai Code Reviewer độc lập (bạn không viết code này). Review git diff main trên
nhánh feature/waitlist. Đầu vào: unit-test-report.md, .specify/memory/constitution.md,
bai-nop/day3/activity1-dev/dev-context.md (kiến trúc, luật nghiệp vụ, quy ước).
Phân tích: chất lượng mã, bảo mật, bảo trì, hiệu năng, quy ước, đề xuất refactor; đối chiếu từng
nguyên tắc I–VIII. Câu hỏi bảo mật bắt buộc: có SQL injection không? bệnh nhân A chấp nhận được
đề xuất của B không? nhiều người nhận cùng một slot được không? sweeper chạy chồng lượt được
không? lỗi DB có lộ ra API không? thứ tự khóa có đúng slot → đề xuất → mục chờ không?
Ghi bai-nop/day3/activity1-dev/review-report.md gồm: Code Quality Report, Security Findings,
Maintainability Issues, Refactoring Suggestions, Recommended Actions. Mỗi issue: ID, severity
(Critical/Major/Minor), file:dòng, đề xuất, FIX NOW / TECH DEBT + lý do, cột "Decision" để trống.
Tối thiểu 3 issue. Nêu rõ điều bạn không chắc hoặc không kiểm được. KHÔNG sửa code. DỪNG.
```

### P7: Sửa theo review (bước 5.2)

```text
Phiên P7: chỉ sửa các issue trong bai-nop/day3/activity1-dev/review-report.md có Decision =
Accept VÀ FIX NOW; không đụng Reject / TECH DEBT. Mỗi issue: sửa code + thêm một test chứng minh
đã sửa + cập nhật cột trạng thái trong review-report.md. Ngữ cảnh: dev-context.md, constitution.
DATABASE_URL đã đặt. Xong khi npm test && npm run lint xanh; thêm mục "Fixes from review" vào
coding-log.md. DỪNG.
```

### P8: Converge + Quality Gate (6.1 → 6.4)

```text
Phiên P8. Chạy lần lượt và DỪNG sau mỗi bước:
(1) /speckit-converge. Nếu có task mới trong phạm vi đã chọn thì báo tôi trước khi implement.
(2) Ghi bai-nop/day3/activity1-dev/api-specification.md: nguồn chuẩn là CODE (src/routes,
src/services); đối chiếu specs/001-waiting-list/contracts/ và ghi mọi chỗ lệch. Mỗi endpoint mới:
method, path, vai trò, header, request, response mẫu, mã lỗi + câu chữ. Có mục các endpoint CŨ
đổi hành vi: hủy lịch giờ kích hoạt Engine; PUT /api/slots/:id thêm 409 (K-07).
(3) Ghi bai-nop/day3/activity1-dev/dev-handoff.md cho QA: phạm vi đã làm / chưa làm, file đã
đổi, quyết định chính, cách chạy (biến env mới gồm WAITLIST_ENABLED, OFFER_*; tài khoản demo;
cách dựng nhanh tình huống "slot trống → đề xuất xuất hiện"), kết quả test, vấn đề đã biết +
TECH DEBT, vùng rủi ro cần QA test kỹ (đồng thời, múi giờ, hết hạn), AI làm đúng / sai ở đâu;
cuối file là danh mục link tới 6 file còn lại của Development Package.
(4) Chạy npm test && npm run lint trước, rồi ghi bai-nop/day3/activity1-dev/quality-gate.md theo
7 tiêu chí của slide Development Quality Gate (Development Context đầy đủ; Coding Plan hoàn
thành; Source Code hoàn chỉnh; Unit Tests đạt; AI Review Issues đã xử lý; Coding Standards đáp
ứng; không có blocker hoặc rủi ro cao): mỗi tiêu chí Met / Not met + bằng chứng (file, số liệu,
output lệnh). Chỉ ĐỀ XUẤT PASS/FAIL + việc cần làm nếu FAIL; để trống "Final decision (Human)"
và phần trả lời 6 câu tổng kết. Không bao giờ kết luận PASS khi chưa có bằng chứng.
```

Bước 6.4 (bạn tự làm, khi PASS): `npm test && npm run lint` → commit → `git tag day3-activity1-done` → push lên remote của nhóm (**hỏi trước khi push**: đây là thao tác gửi ra ngoài).

---

## 4. Phiên P0: kiểm kết quả và làm slide (phiên ở thư mục cha)

Sau mỗi bước, nhắn ngắn ở P0, ví dụ “A2 xong” hay “P5 xong”. P0 kiểm bằng lệnh đếm và đối chiếu file, trả lời 1–2 dòng. Cuối cùng P0 dựng bộ slide theo khung 9 slide ở `HUONG-DAN-PROMPT.md` (mục “Mục tiêu đầu ra”).
