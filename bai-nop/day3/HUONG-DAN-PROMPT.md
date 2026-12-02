# Hướng dẫn viết prompt từng bước: Day 2 → Spec-Kit → Activity 1

> **Nguồn:** `HUONG-DAN-ACTIVITY-1.md` (repo khởi đầu Session 3, nằm ở thư mục gốc dự án) · slide Session 2 (31–33), Session 3 (5–14) · tài liệu WB-2 trong `bai-nop/day2/`.
> **Cách dùng:** mỗi bước có (1) mục tiêu, (2) **khung 6 câu** (§1.4 của hướng dẫn) với phần riêng cho dự án này, (3) **prompt nháp** để bạn sửa thành prompt của mình, (4) việc cần kiểm tra trước khi sang bước sau.
> Prompt nháp là điểm xuất phát, không phải đáp án. Đọc câu hỏi và báo cáo AI thực sự đưa ra rồi mới trả lời; mỗi lần chạy, AI ra kết quả khác nhau.

---

## Mục tiêu đầu ra

Có hai loại đầu ra: **(1) file output của từng phần** và **(2) bài thuyết trình** dựng từ các file đó, kèm bằng chứng.

| Phần | File output | Dùng trong thuyết trình ở |
| --- | --- | --- |
| A. Specification Package (Spec-Kit) | `.specify/memory/constitution.md`; `specs/001-waiting-list/` gồm `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `checklists/`, `tasks.md` | Slide 2 (đầu vào) |
| B1. Plan & Task Decomposition | `bai-nop/day3/activity1-dev/task-plan.md` | Slide 3 |
| B2. Build Context | `dev-context.md` | Slide 4 |
| B3. Implement | `src/`, `public/`, `tests/` + `coding-log.md` | Slide 5 |
| B4. Test | `tests/waitlist.test.js` + `unit-test-report.md` | Slide 6 |
| B5. AI Code Review | `review-report.md` | Slide 7 |
| B6. Quality Gate | `api-specification.md`, `dev-handoff.md`, `quality-gate.md` | Slide 8 |
| Thuyết trình | Bộ slide (dựng ở cuối, từ các file trên) | — |

**Khung bài thuyết trình** (theo slide “Activity 1 – Summary” của S3 slide 14 và 6 câu tổng kết ở §7 của hướng dẫn):

| # | Slide | Nội dung | Bằng chứng lấy từ |
| :-: | --- | --- | --- |
| 1 | Bài toán và mục tiêu | Tính năng danh sách chờ; luồng chính; phạm vi đã chọn | AI-Ready-Specification §4; task-plan “Team decision” |
| 2 | Từ Specification sang Spec-Kit | 5 khâu của Session 2 → `spec`/`plan`/`tasks`; analyze bắt được gì | Phần A; báo cáo analyze |
| 3 | Coding Plan | Số task, thứ tự tầng, 3 đợt, phạm vi được chọn và lý do | task-plan.md |
| 4 | Development Context | Ngữ cảnh đưa cho AI; giả định nào phải xác nhận | dev-context.md |
| 5 | Implement: vòng AI ↔ Developer | AI sinh gì, bạn sửa gì, vì sao (1–2 ví dụ diff thật) | coding-log.md |
| 6 | Test | Bảng AC → test, số pass/fail, coverage, test đồng thời | unit-test-report.md |
| 7 | AI Code Review | ≥ 3 issue, cái nào FIX NOW / TECH DEBT; AI bỏ sót gì | review-report.md |
| 8 | Quality Gate | 7 tiêu chí, bằng chứng, quyết định PASS/FAIL của Human | quality-gate.md |
| 9 | Lessons learned | Trả lời 6 câu §7 của hướng dẫn | Bảng “Nhật ký trao đổi prompt” cuối file này |

**Gom bằng chứng ngay trong lúc làm** (để cuối buổi không phải dựng lại): sau mỗi bước, ghi vào bảng nhật ký cuối file này 1 dòng gồm prompt đã dùng, điều AI làm sai, cách bạn sửa. Giữ lại các con số chính: số task, số AC có test, số pass/fail, coverage, số issue.

---

## 0. Trạng thái và cách chạy

| Việc | Trạng thái |
| --- | --- |
| Thư mục dự án `WB-3/medbook` (code giống hệt repo khởi đầu; đã kiểm bằng diff) | ✅ commit `b40d331` |
| Nhập `bai-nop/day2/` từ WB-2 | ✅ commit `9a3b42f` |
| Cài Spec-Kit v0.16.2 (`uv tool install`), `specify init --here --integration claude --script sh` | ✅ commit `fe31538` |
| PostgreSQL / Docker để chạy test (bước 0.2 và từ bước 3 trở đi) | ❌ **bạn cần cài** |

**Chạy lệnh `/speckit-*` ở đâu:** mở một cửa sổ VS Code mới tại `d:\cao_hoc\LLM in SE\WB-3\medbook` rồi mở Claude Code trong cửa sổ đó (hoặc gõ `claude` trong terminal tại thư mục này). Gõ `/` sẽ thấy các lệnh `speckit-*`. Phiên đang mở ở thư mục cha không thấy các lệnh này.

**Nhịp làm việc gợi ý:** chạy một bước → quay lại phiên này nhắn “xem bước X” → mình rà kết quả và chỉ chỗ cần sửa → bạn commit → sang bước sau.

**Khác biệt so với hướng dẫn gốc:** hướng dẫn gốc giả định nhóm đã có `specs/001-waiting-list/` từ Session 2 (làm bằng Spec-Kit). Mình làm Session 2 bằng prompt thường, nên **Phần A** dùng lệnh Spec-Kit để chuyển tài liệu WB-2 sang định dạng Spec-Kit. Khác với Phụ lục A của hướng dẫn: không làm lại từ đầu, mà **giữ nguyên quyết định, mã và AC đã duyệt**.

### Khung 6 câu (áp cho mọi prompt)

| # | Câu hỏi | Lỗi hay gặp nếu bỏ qua |
| :-: | --- | --- |
| 1 | Nhiệm vụ / vai trò | AI làm quá phạm vi |
| 2 | Đầu vào: đúng file nào | AI đọc cả repo, hoặc tự bịa |
| 3 | Đầu ra: file nào, mục nào | Ghi sai chỗ, thiếu mục mà QA cần |
| 4 | Ràng buộc: KHÔNG được làm gì | Sửa code khi chỉ được sửa tài liệu; xóa test |
| 5 | Phần của con người: để trống hoặc `[CẦN XÁC NHẬN]` | AI tự quyết thay bạn |
| 6 | Điểm dừng | AI chạy luôn sang bước sau |

Với lệnh Spec-Kit, phần mô tả sau `/speckit-<lệnh>` **chính là prompt**. Chỉ cần nêu phạm vi, thứ tự, trọng tâm và ràng buộc; không cần giải thích lệnh chạy thế nào.

---

## Phần A: Chuyển tài liệu WB-2 thành Specification Package dạng Spec-Kit (trên nhánh `main`)

**Cách đọc mỗi bước:** *Điều kiện* → *Bẫy* (phát hiện khi đọc file skill trong `.claude/skills/speckit-*/SKILL.md` và template trong `.specify/templates/`) → *Từ gợi ý thành câu prompt* → *Prompt* → *Kiểm tra*. Chỗ ghi **[Bạn quyết]** là quyết định của bạn; prompt nháp điền sẵn phương án mình đề xuất.

### A1. Constitution

- **Điều kiện:** không có.
- **Kết quả:** `.specify/memory/constitution.md`.

**Bẫy:**
- Template chỉ có **5 ô nguyên tắc**. Skill ghi “nếu người dùng nêu số lượng thì tôn trọng”: không nói “đúng 8” thì AI có thể gộp 8 nguyên tắc thành 5.
- **Ngày phê chuẩn** (`RATIFICATION_DATE`) không có trong nguồn, nên AI sẽ hỏi lại hoặc để `TODO`.
- Mục **Governance** là bắt buộc (quy trình sửa đổi, đánh version, rà tuân thủ), nhưng nguồn chỉ có đoạn cuối về hiệu lực và cách xử lý vi phạm. Không đưa sẵn thì AI tự đặt quy trình.

| Khung | Tự hỏi | Câu trong prompt |
| --- | --- | --- |
| ① Nhiệm vụ | Tạo mới hay sửa? | Tạo v1.0.0 từ một nguồn duy nhất |
| ② Đầu vào | Có nên thêm nguyên tắc riêng cho danh sách chờ (thứ tự khóa…)? | Không. Constitution là luật **toàn dự án**; quy ước riêng của tính năng thuộc `plan.md` |
| ③ Đầu ra | Giữ phần “Lý do” và mã nguồn (K-xx, HT-GAP-xx) để làm gì? | Để AI ở các bước sau biết **khi nào** áp nguyên tắc, và reviewer trích dẫn được. Giữ cả hai |
| ④ Ràng buộc | Hai mục còn lại của template điền gì? | Mục 2 = ràng buộc kỹ thuật; mục 3 = định nghĩa hoàn thành (lấy từ đoạn “Cách áp dụng” của nguồn) |
| ⑤ Phần của bạn | Governance và ngày phê chuẩn | **[Bạn quyết]** ngày phê chuẩn (đề xuất 2026-12-02); Governance lấy từ đoạn cuối của nguồn + Human duyệt mọi sửa đổi |
| ⑥ Điểm dừng | — | Chỉ ghi constitution |

```text
/speckit-constitution Tạo constitution v1.0.0 cho MedBook. Nguồn DUY NHẤT:
context/boi-canh-chung/10-nguyen-tac-va-rang-buoc.md. Có ĐÚNG 8 nguyên tắc (không gộp, không
thêm), mỗi nguyên tắc giữ phần "Lý do" và mã nguồn trích (K-xx, HT-GAP-xx, NT-xx):
I không phá 16 endpoint và 14 test cũ; II không thêm dependency runtime ngoài express, pg;
III route → service → repository, service không gọi service; IV SQL thuần tham số hóa, không ORM;
V đổi trạng thái slot trong giao dịch + khóa dòng, chuyển trạng thái khác bằng cập nhật có điều
kiện, unique index làm lớp phòng thủ cuối; VI mọi luật có mã + nguồn quyết định, thiếu thì gắn
[CẦN XÁC NHẬN], không tự bịa; VII tài liệu trước, code sau; VIII test suy từ AC, luồng chạm
unique index phải có test đồng thời.
Mục 2 "Ràng buộc kỹ thuật": Node 20, Express 4, PostgreSQL 16, frontend HTML/CSS/JS thuần không
build; xác thực demo giữ nguyên nhưng kiểm quyền sở hữu ở tầng service; lỗi tiếng Việt không lộ
SQL; seed chạy lại được và không ghi đè dữ liệu người dùng.
Mục 3 "Định nghĩa hoàn thành": lấy từ đoạn "Cách áp dụng" của nguồn (không thêm dependency, 14 test
cũ xanh, mọi luật có chỗ hiện thực và test, kiểm quyền sở hữu có test, mọi giả định đã xác nhận
hoặc ghi thành câu hỏi mở).
Governance: constitution có hiệu lực cao nhất khi mâu thuẫn về ràng buộc bất biến; vi phạm phải
ghi lý do và vì sao phương án đơn giản hơn bị loại (ghi vào Complexity Tracking của plan); mọi
sửa đổi do Human duyệt, đánh version theo semver. Ngày phê chuẩn: 2026-12-02.
Không đưa chi tiết riêng của tính năng danh sách chờ vào constitution.
```

**👤 Kiểm tra:**
- `grep -cE "^### (I|II|III|IV|V|VI|VII|VIII)\b" .specify/memory/constitution.md` ra 8 (nếu AI đặt tiêu đề khác thì đếm bằng mắt).
- `grep -nE "\[[A-Z_]{3,}\]" .specify/memory/constitution.md` không ra gì (không còn placeholder).
- Đầu file có Sync Impact Report, version 1.0.0.

Commit: `docs: constitution v1.0.0`.

### A2. Specify: dựng `spec.md` từ Requirement Context đã duyệt

- **Điều kiện:** xong A1.
- **Kết quả:** `specs/001-waiting-list/spec.md` + `checklists/requirements.md`.

**Bẫy:**
- Skill **tự đặt tên ngắn** cho thư mục. Không nói tên thì có thể ra `001-waitlist-offer-engine`, trong khi hướng dẫn Activity 1 dùng đúng `specs/001-waiting-list/`.
- Checklist tự kiểm của specify có mục *“No implementation details (languages, frameworks, APIs)”*, mà ít nhất 8 AC của mình nhắc endpoint (AC-08.1, 08.5, 08.6, 02.1, 02.6, 05.1, 05.5, 05.6). AI có thể tự viết lại hoặc bỏ các AC này. **[Bạn quyết]**, đề xuất: **giữ nguyên văn**, ghi ngoại lệ vì phải tương thích API cũ (nguyên tắc I). Viết lại AC đã duyệt là đổi yêu cầu sau khi Human duyệt.
- Skill dặn *“use reasonable defaults, document in Assumptions”*, nên AI có thể tự lấp chỗ trống bằng giả định mới. Chặn bằng câu: giả định chỉ lấy từ tài liệu nguồn.
- 78 AC rất dài, AI dễ tóm gọn hoặc gộp. Phải đòi **chép đủ, giữ mã**.
- Có thể hỏi tối đa 3 câu (`[NEEDS CLARIFICATION]`, trả lời kiểu `Q1: A`). Câu nào đã có quyết định thì trả lời bằng mã D-xx.

**Ánh xạ tài liệu WB-2 → mục của template spec:**

| Mục template | Lấy từ |
| --- | --- |
| User Stories (Priority P1/P2/P3) + Independent Test | UserStories.md + PrioritizedBacklog.md: Must → P1, Should → P2, Could → P3 |
| Acceptance Scenarios | AcceptanceCriteria.md: 78 AC, giữ mã AC-xx.y |
| Edge Cases | Các AC loại Exception / Timeout / Conflict / Dữ liệu không hợp lệ |
| Functional Requirements | BusinessRules.md: **FR-0xx ↔ WL-BR-xx cùng số** (FR-001 = WL-BR-01) để truy vết 1–1; WL-BR-27, 28 ghi là “không làm trong MVP” |
| Key Entities | Mục chờ, lịch sử sửa ưu tiên, chuỗi đề xuất, đề xuất: mô tả nghiệp vụ, không tên bảng |
| Success Criteria | Canvas (Success Criteria) + NFR-01, NFR-02; chưa có ngưỡng (D-26) |
| Assumptions | BusinessProblem §1.6 (AS-01 → 07), S-01 (code là nguồn sự thật) |
| Clarifications | Tóm tắt D-01 → D-40 kèm mã |
| Out of Scope | US-12 → 19; dòng Out of Scope của Canvas |

```text
/speckit-specify Tên ngắn của tính năng: waiting-list (thư mục specs/001-waiting-list).
Đây KHÔNG phải yêu cầu thô: dựng spec từ Requirement Package đã được Human duyệt ở Session 2,
trong bai-nop/day2/requirement-context/: BusinessProblem.md, UserStories.md,
PrioritizedBacklog.md, BusinessRules.md, AcceptanceCriteria.md, ClarificationLog.md.
Không đọc design-context/ (spec chỉ mô tả cái gì / vì sao).
Phạm vi 12 US: P1 (Must) US-01, 06, 07, 08, 09; P2 (Should) US-02, 03, 04, 05, 10, 20;
P3 (Could) US-11. US-12 → 19 (Won't) và Out of Scope của Canvas đưa vào mục Out of Scope.
Ánh xạ: Acceptance Scenarios = chép ĐỦ 78 AC, giữ mã AC-xx.y, không gộp, không đổi nghĩa;
Functional Requirements: FR-0xx tương ứng WL-BR-xx cùng số; Success Criteria = Canvas + NFR-01,
NFR-02 (chưa có ngưỡng, theo D-26); Assumptions chỉ lấy AS-01 → 07 và S-01, không tự thêm;
Clarifications tóm tắt D-01 → D-40 kèm mã.
Các AC nhắc endpoint (AC-08.1, 08.5, 08.6, 02.1, 02.6, 05.1, 05.5, 05.6) giữ NGUYÊN VĂN: đây là
ngoại lệ có chủ đích vì phải tương thích API cũ (nguyên tắc I); ghi ngoại lệ này trong
checklists/requirements.md thay vì viết lại AC.
Ràng buộc: không thêm luật nghiệp vụ mới; không gắn [NEEDS CLARIFICATION] cho nội dung đã có
quyết định D-xx; nếu hai tài liệu nguồn mâu thuẫn thì liệt kê cho tôi, không tự chọn.
```

**👤 Kiểm tra** (chạy trong Git Bash tại thư mục dự án):
- `grep -c "^### User Story" specs/001-waiting-list/spec.md` ra 12.
- `grep -oE "AC-[0-9]+\.[0-9]+" specs/001-waiting-list/spec.md | sort -u | wc -l` ra 78.
- `grep -oE "FR-[0-9]+" specs/001-waiting-list/spec.md | sort -u | wc -l` ra 33.
- `grep -c "NEEDS CLARIFICATION" specs/001-waiting-list/spec.md` ra 0.
- Mở `checklists/requirements.md`: mục “No implementation details” có ghi ngoại lệ, không bị đánh trượt im lặng.

Commit.

### A3. Clarify

- **Điều kiện:** xong A2. Skill ghi rõ phải chạy **trước** `/speckit-plan`.
- **Kết quả:** mục `## Clarifications` → `### Session <ngày>` trong `spec.md`.

**Bẫy:**
- Tối đa 5 câu, **hỏi từng câu**, mỗi câu có dòng `Recommended`. Rất dễ gõ “yes” theo quán tính, trong khi phương án AI đề xuất có thể **ngược quyết định WB-2**. Đối chiếu ClarificationLog trước khi trả lời.
- Câu trả lời giới hạn ≤ 5 từ hoặc một chữ cái. Câu nào đã có quyết định thì trả lời gọn, ví dụ `Short: theo D-15`.
- Lệnh báo *“no critical ambiguities”* là **kết quả tốt**: nó chứng minh Clarification Log ở WB-2 đã đủ. Ghi lại để đưa vào slide 2.
- Câu trả lời **mới** (WB-2 chưa có) là một quyết định mới. Theo nguyên tắc VI, cấp mã tiếp theo (D-41…) để không có luật nào thiếu nguồn.

| Khung | Tự hỏi | Câu trong prompt |
| --- | --- | --- |
| ① Trọng tâm | Vùng nào rủi ro nhất nếu còn mơ hồ? | Vòng đời đề xuất, đồng thời, quyền sở hữu, mốc thời gian |
| ④ Ràng buộc | Tránh hỏi lại điều đã quyết thế nào? | “Câu đã có D-xx thì không hỏi lại” |
| ⑤ Phần của bạn | Quyết định mới đánh mã ra sao? | “Ghi kèm mã D-41 trở đi” |

```text
/speckit-clarify Ưu tiên vùng rủi ro: vòng đời đề xuất (pending → accepted/declined/expired/
cancelled), tranh chấp đồng thời, quyền sở hữu dữ liệu, mốc thời gian (hạn 15 phút, lead time
30 phút, múi giờ). Câu nào đã có quyết định D-xx trong mục Clarifications thì không hỏi lại.
Quyết định mới tôi đưa ra trong phiên này ghi kèm mã, bắt đầu từ D-41.
```

**👤 Kiểm tra:** câu trả lời đã được ghi vào Clarifications. Nếu có quyết định mới thì FR hoặc AC liên quan cũng được cập nhật. Ghi vào nhật ký prompt: số câu hỏi, câu nào bạn **không** theo `Recommended` và vì sao.

### A4. Plan: dựng kế hoạch kỹ thuật từ Design Context đã duyệt

- **Điều kiện:** xong A3.
- **Kết quả:** `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`.

**Bẫy:**
- Ô nào trong Technical Context chưa rõ sẽ bị đánh `NEEDS CLARIFICATION`, rồi Phase 0 **cử agent đi nghiên cứu** từng ô đó. Hệ quả: tốn thời gian, và có thể **chọn lại kiến trúc**. Chặn: ngăn xếp đã cố định; `research.md` tổng hợp từ tài liệu Session 2, không nghiên cứu lại.
- **Cổng Constitution Check báo ERROR** nếu có vi phạm không được biện minh. K-07 sửa endpoint cũ (`PUT /api/slots/:id` thêm 409) đụng nguyên tắc I. Phải bắt ghi vào **Complexity Tracking**: lý do (WL-BR-31, D-29, sửa luôn HT-GAP-10) và vì sao phương án đơn giản hơn bị loại.
- Template có 3 kiểu cấu trúc thư mục; MedBook là **Single project**.
- **Đây là chỗ chốt H-01 và H-02** (chuyển từ A2 sang vì là chuyện kỹ thuật):
  - **[Bạn quyết] H-01:** thêm `WAITLIST_ENABLED` (mặc định `true`; `false` thì route không gọi Engine)? Đề xuất: **có**, vì K-05 đã lấy “tắt được bằng env” làm lý do chọn kiến trúc.
  - **[Bạn quyết] H-02:** AC giao diện (08.2, 08.4, nhãn của 10.1, đánh dấu của 05.1): test tự động phần dữ liệu API + kiểm tay có ghi kết quả? Đề xuất: **có**.

| Khung | Tự hỏi | Câu trong prompt |
| --- | --- | --- |
| ② Đầu vào | Plan nên “thiết kế” hay “chép lại”? | Dựng từ `design-context/` đã duyệt + đối chiếu code thật |
| ③ Đầu ra | Mỗi file lấy từ tài liệu nào? | Liệt kê từng file → nguồn |
| ④ Ràng buộc | Cái gì AI không được tự quyết? | Không chấm lại ma trận, không đổi kiến trúc, không nghiên cứu lại |
| ⑤ Phần của bạn | Chỗ tài liệu không nói gì? | `[CẦN XÁC NHẬN]`, liệt kê cho tôi |

```text
/speckit-plan Ngăn xếp CỐ ĐỊNH theo constitution: Node 20, Express 4, PostgreSQL 16, SQL thuần,
frontend thuần, KHÔNG thêm dependency runtime; cấu trúc Single project như repo hiện có. Không
cần nghiên cứu công nghệ: Technical Context không có ô NEEDS CLARIFICATION.
Dựng kế hoạch từ Design Context đã được Human duyệt ở Session 2 (bai-nop/day2/design-context/),
đối chiếu với code thật trong src/:
- research.md: tổng hợp (không nghiên cứu lại) 3 phương án trong ArchitectureAlternatives.md;
  ma trận + trọng số Human trong ArchitectureDecision.md §3, giữ nguyên điểm 121/110/87; phần
  phản biện §5; quyết định Option 1 (K-05) kèm K-06, K-07, K-08 và điều kiện chuyển Option 2 (K-04).
- data-model.md: theo DataModel.md + StateTransition.md.
- contracts/: theo ApiEventCatalogue.md (WL-API-01 → 11, câu chữ lỗi tiếng Việt, event nội bộ).
- plan.md: thành phần Reuse / Extend / Modify / New theo ComponentDesign.md; quy ước bắt buộc
  ComponentDesign §3 (khóa slot → chuỗi/đề xuất → mục chờ; cập nhật có điều kiện
  where status='pending'; Engine idempotent; không giữ trạng thái trong bộ nhớ); rủi ro theo
  SecurityReliabilityReview.md; Constitution Check cho từng nguyên tắc I–VIII. K-07 (thêm 409 ở
  PUT /api/slots/:id, đưa updateSlot vào giao dịch) ghi vào Complexity Tracking: lý do WL-BR-31,
  D-29, sửa luôn HT-GAP-10; phương án không sửa bị loại vì để lại khe hở đồng thời.
- quickstart.md: dữ liệu mẫu và kịch bản kiểm chứng theo bai-nop/day2/AI-Ready-Specification.md §5.3.
Quyết định của tôi: H-01 = thêm biến WAITLIST_ENABLED (mặc định true; false thì route không gọi
Engine). H-02 = AC giao diện 08.2, 08.4, 10.1, 05.1 kiểm bằng test tự động phần dữ liệu API
cộng kịch bản kiểm tay có ghi kết quả.
Ràng buộc: không đưa ra quyết định kiến trúc mới; không sửa code; chỗ nào tài liệu Session 2
không nói thì ghi [CẦN XÁC NHẬN] và liệt kê cho tôi.
```

**👤 Kiểm tra:**
- `research.md` có điểm 121 / 110 / 87 và chọn Option 1.
- `plan.md`: Constitution Check đạt; Complexity Tracking có K-07.
- `grep -oE "WL-API-[0-9]+" -r specs/001-waiting-list/contracts | sort -u | wc -l` ra 11.
- `data-model.md` có 4 bảng mới và 4 unique index (`one_waiting_entry…`, `one_open_run…`, `one_pending_offer_per_slot`, `one_pending_offer_per_patient`).
- `grep -rc "NEEDS CLARIFICATION" specs/001-waiting-list/` toàn 0; các mục `[CẦN XÁC NHẬN]` (nếu có) đã được liệt kê cho bạn.
- Có `WAITLIST_ENABLED` trong phần cấu hình.

Commit.

### A5. Checklist chất lượng yêu cầu

- **Điều kiện:** xong A4.
- **Kết quả:** `specs/001-waiting-list/checklists/offer-engine.md`.

**Bẫy:**
- Skill định nghĩa checklist là **“unit test cho yêu cầu”**: kiểm xem yêu cầu đã **viết** đủ, rõ, nhất quán, đo được chưa. Không phải *“Verify API returns 200”*. AI hay lẫn, nên nhắc lại trong prompt.
- Lệnh có thể **hỏi trước tối đa 3 câu** (độ sâu, ai dùng, phạm vi). Trả lời sẵn trong prompt để khỏi bị hỏi.
- File này là **cổng của `/speckit-implement`**: còn ô `[ ]` thì implement dừng lại và hỏi. Danh sách quá dài sẽ làm bước 2.1 rất nặng; giữ ở mức vừa đủ.

| Khung | Tự hỏi | Câu trong prompt |
| --- | --- | --- |
| ① Nhiệm vụ | Kiểm yêu cầu hay kiểm code? | Kiểm chất lượng yêu cầu |
| ③ Đầu ra | Tên file, độ sâu, ai dùng? | `offer-engine`; cổng chính thức trước implement; người review |
| ④ Trọng tâm | Vùng rủi ro nào? | Chọn ứng viên, vòng đời đề xuất, đồng thời, thời gian/múi giờ, thông báo, quyền sở hữu, tương thích API cũ |

```text
/speckit-checklist Tên checklist: offer-engine. Đây là checklist chất lượng YÊU CẦU ("unit test
cho yêu cầu"), KHÔNG kiểm code hay hành vi chạy. Độ sâu: cổng chính thức trước khi implement;
người dùng: reviewer. Đối tượng: spec.md, plan.md, data-model.md, contracts/. Trọng tâm: quy tắc
chọn ứng viên và phá hòa; vòng đời đề xuất (pending → accepted/declined/expired/cancelled);
tranh chấp đồng thời; mốc thời gian và múi giờ (HT-GAP-23); thông báo trong ứng dụng; quyền sở
hữu dữ liệu; tương thích API cũ. Mỗi mục dẫn tới mục cụ thể trong spec/plan. Khoảng 20–30 mục.
```

**👤 Kiểm tra:** các mục viết dạng câu hỏi về **yêu cầu** (ví dụ “Đã định nghĩa thứ tự phá hòa khi cùng mức ưu tiên chưa?”), không phải kiểm hành vi chạy; mỗi mục có tham chiếu mục trong spec/plan.

### Kết thúc Phần A

```bash
git add -A && git commit -m "spec package: chuyển từ Session 2 sang Spec-Kit"
git checkout -b feature/waitlist     # bước 0.3 của HUONG-DAN-ACTIVITY-1.md
```

---

## Phần B: Activity 1 (theo `HUONG-DAN-ACTIVITY-1.md`, trên nhánh `feature/waitlist`)

Đầu ra nằm trong `bai-nop/day3/activity1-dev/`, **giữ đúng tên file** vì Activity 2 (QA) sẽ đọc các file này.

### Bước 1.1 Tasks

**Điều kiện:** cần `spec.md` và `plan.md` trong `specs/001-waiting-list/` (script `setup-tasks.sh` báo lỗi nếu thiếu), nên làm xong Phần A trước.

**Hai bẫy, phát hiện khi đọc skill và template của Spec-Kit:**
- Template ghi *“Tests are OPTIONAL – only include them if explicitly requested”*: prompt không đòi rõ thì **không có task test nào**.
- Đường dẫn mẫu trong template là `src/models/*.py`, `tests/contract/...`: không chỉ đường dẫn thật thì AI dễ tạo thư mục MedBook không có.

**Từ gợi ý thành câu prompt:**

| Gợi ý (hướng dẫn) | Tự hỏi | Câu trong prompt |
| --- | --- | --- |
| ① Nhóm theo story, kiểm thử độc lập | Story có thật sự độc lập không? (US-09 cần đề xuất của US-06) | Phần dùng chung đưa vào Foundational; test mỗi story tự dựng dữ liệu bằng SQL |
| ② Thứ tự tầng | Tầng ứng với story nào? (đối chiếu `bai-nop/day2/README.md` §5) | Foundational → US-01 → US-06 (Engine, trigger sau commit, K-07) → US-09 → US-07 (sweeper) → US-08 → P2 → P3 |
| ③ Đường dẫn + AC | Template dùng đường dẫn gì? | Liệt kê thư mục thật; cấm `src/models/`; mỗi task ghi AC-xx.y |
| ④ Test mọi AC + đồng thời | Phải nói gì mới có task test? Vì sao cần test đồng thời? | Đòi TDD rõ ràng. Lý do đồng thời: nhiều tác nhân chạm một slot/đề xuất; tính đúng dựa vào khóa dòng + unique index nên test tuần tự không phát hiện được (nguyên tắc VIII, WL-BR-24); nêu AC-09.6, 09.9, 20.5 và kết quả mong đợi |
| ⑤⑥ Ràng buộc, điểm dừng | — | Không sửa spec/plan, không task ngoài plan, không đổi endpoint cũ ngoài K-07; chỉ sinh tasks.md |

```text
/speckit-tasks Nhóm task theo user story, thứ tự P1 → P2 → P3; 4 bảng mới, repository và
config.js đưa vào giai đoạn Foundational. Test của mỗi story tự dựng dữ liệu bằng SQL để story
kiểm thử được độc lập.
Thứ tự trong P1: US-01 (thêm mục chờ) → US-06 (chọn ứng viên + tạo đề xuất, rồi móc SAU COMMIT ở
route hủy lịch và mở lại slot, sửa updateSlot theo K-07) → US-09 (accept/decline, trùng giờ, tranh
chấp) → US-07 (hết hạn, chuyển người kế, offerSweeper) → US-08 (GET /api/my-offers + thẻ đề xuất).
Dùng đúng cấu trúc hiện có: src/db/migrate.js, src/repositories/, src/services/, src/routes/,
src/jobs/, server.js, public/js/views/; test trong tests/waitlist.test.js (node --test, theo mẫu
tests/api.test.js). Không tạo src/models/.
Mỗi task ghi đường dẫn file và mã AC-xx.y nó phục vụ.
TDD: mỗi AC trong phạm vi có task test viết TRƯỚC code của story đó. Bắt buộc có task test đồng
thời cho AC-09.6, 09.9, 20.5 (gửi song song; đúng một bên thành công; slot tối đa một lịch), vì
tính đúng dựa vào khóa dòng và unique index mà test tuần tự không phát hiện được (nguyên tắc VIII,
WL-BR-24). Có task hồi quy: 14 test cũ xanh khi bảng mới trống và khi có dữ liệu.
AC giao diện 08.2, 08.4, 10.1, 05.1: tạo task kiểm tay có ghi kết quả.
Ràng buộc: không sửa spec.md, plan.md; không tạo task ngoài thiết kế trong plan.md; không đổi
endpoint cũ ngoài 409 của K-07. Chỉ sinh tasks.md, chưa viết code.
```

**👤 Kiểm tra:**
- Mỗi story một nhóm, có “Independent Test”.
- `grep -c "src/models" specs/001-waiting-list/tasks.md` phải ra 0.
- `grep -oE "AC-[0-9]+\.[0-9]+" specs/001-waiting-list/tasks.md | sort -u | wc -l` so với số AC trong `spec.md`.
- Có task test cho 09.6, 09.9, 20.5.
- Trong từng story, test đứng trước code.

Thiếu chỗ nào thì không sửa tay: ghi vào nhật ký prompt, để 1.2 (analyze) bắt và 1.3 sửa.

### Bước 1.2 Analyze

```text
/speckit-analyze Chú ý: AC nào chưa có task; luật WL-BR nào viết khác nhau giữa spec và plan;
task nào vi phạm nguyên tắc I hoặc III.
```

**👤 Kiểm tra:** phải xử lý hết CRITICAL trước khi lập trình.

### Bước 1.3 Sửa finding (chỉ sửa tài liệu)

- **Khung 6 câu:** (2) báo cáo analyze vừa chạy · (3) chỉ được sửa `spec.md` / `plan.md` / `tasks.md` · (4) không sửa code, nêu nguyên tắc VII; không thêm luật ngoài Clarifications · (6) báo lại từng finding.

```text
Sửa mọi finding CRITICAL và HIGH trong báo cáo /speckit-analyze vừa rồi, CHỈ bằng cách sửa
specs/001-waiting-list/spec.md, plan.md, tasks.md. Không sửa code (nguyên tắc VII: tài liệu
trước, code sau). Không thêm luật nghiệp vụ ngoài mục Clarifications; nếu một finding cần quyết
định mới thì dừng và hỏi tôi. Báo lại theo bảng: finding → file → mục đã sửa. MEDIUM/LOW chỉ
liệt kê, chưa sửa.
```

### Bước 1.4 Coding Plan và Selected Task → `task-plan.md`

- **Các mục lấy từ slide “Lập kế hoạch” (S3 slide 6):** phân rã nhiệm vụ, module bị ảnh hưởng, thay đổi API / UI / cơ sở dữ liệu, phụ thuộc, rủi ro và giả định, chiến lược unit test.
- **Phần của bạn:** mục “Team decision” gồm phạm vi, thứ tự ưu tiên, người duyệt.

```text
Đóng vai Tech Lead. Đọc specs/001-waiting-list/tasks.md, plan.md, spec.md và
bai-nop/day2/design-context/ComponentDesign.md. Ghi bai-nop/day3/activity1-dev/task-plan.md gồm:
(1) bảng task: ID, story, AC, file, phụ thuộc, [P], ước lượng S/M/L; (2) module bị ảnh hưởng;
(3) thay đổi API / UI / cơ sở dữ liệu; (4) phụ thuộc giữa task; (5) rủi ro và giả định, bắt
buộc có: đồng thời, múi giờ (HT-GAP-23), trùng giờ (HT-GAP-03), máy chưa có PostgreSQL;
(6) chiến lược unit test; (7) ĐỀ XUẤT Selected Task: tối thiểu luồng P1 chạy từ đầu đến cuối,
chia 3 đợt (dữ liệu + Engine / trigger + accept-decline + đồng thời / quét + API + UI) kèm lý do.
Để trống mục "Team decision" (phạm vi, ưu tiên, người duyệt) cho tôi. Không tạo task ngoài
tasks.md; không sửa endpoint cũ.
```

### Bước 2.1 Duyệt checklist

```text
Duyệt mọi file trong specs/001-waiting-list/checklists/. Với từng mục, đối chiếu spec.md,
plan.md, data-model.md, contracts/. Đã đạt thì đánh [x] và ghi chú file#mục làm bằng chứng.
Thiếu sót nhỏ thì sửa tài liệu rồi mới đánh dấu. Cần quyết định thì giữ [ ] và liệt kê cho tôi.
KHÔNG đánh dấu mục nào khi chưa có bằng chứng.
```

### Bước 2.2 Quyết định của bạn

Viết sau khi đọc danh sách thật của bước 2.1. Viết theo chủ đề, không theo mã `CHK…` (mã đổi mỗi lần chạy). Nhiều chủ đề đã có câu trả lời trong WB-2, trả lời bằng mã quyết định:

| Chủ đề thường gặp | Câu trả lời đã có |
| --- | --- |
| SLA hiển thị / hết hạn | NFR-01 ≤ 30 giây, NFR-02 ≤ 60 giây (D-34) |
| Lịch sử từ chối/hết hạn cho staff | Chỉ có `expired_count` (D-32); không có lịch sử chi tiết |
| Đã đọc/chưa đọc | Không làm (không có trong WB-2): bạn quyết |
| Bệnh nhân đang giữ đề xuất trùng giờ | Bị bỏ qua (WL-BR-07, 09) |
| Chỉ số thành công | Canvas; ngưỡng sau 4 tuần baseline (D-26) |

Câu mặc định cho phần còn lại: “chọn phương án đơn giản nhất, không thêm luật nghiệp vụ mới, ghi vào Clarifications rồi đánh dấu checklist”.

### Bước 2.3 Development Context → `dev-context.md`

- **Các mục lấy từ slide “Hiểu ngữ cảnh” (S3 slide 5):** module bị ảnh hưởng, file mã nguồn liên quan, phụ thuộc, luật nghiệp vụ cần áp dụng, chiến lược coding, ràng buộc lập trình, quy ước lập trình. Thêm: mục tiêu / phạm vi, khoảng trống / giả định.
- **Điểm mấu chốt:** bắt AI **đọc code thật** và ghi đường dẫn + hàm/dòng (ví dụ `appointmentService.cancelAppointment`, `slotService.updateSlot`). Đây là chỗ AI hay đoán mò.

```text
Xây Development Context cho đúng phạm vi trong mục "Team decision" của
bai-nop/day3/activity1-dev/task-plan.md. Ghi bai-nop/day3/activity1-dev/dev-context.md, gồm:
mục tiêu/phạm vi; module bị ảnh hưởng; file liên quan kèm hàm + dòng (ĐỌC code thật trong src/,
không suy đoán; mẫu tốt: doc/backend-flows.md, src/services/appointmentService.js); phụ thuộc;
luật áp dụng gồm WL-BR trong spec VÀ HT-BR không được làm sai
(context/boi-canh-chung/02-quy-tac-nghiep-vu.md), mỗi luật có mã + nguồn; chiến lược coding
(Engine gọi ở đâu sau commit, giao dịch và khóa dòng theo thứ tự slot → đề xuất → mục chờ, tác vụ
quét chạy thế nào, test tắt quét ra sao); ràng buộc: từng nguyên tắc I–VIII áp CỤ THỂ vào phạm vi
này; quy ước rút từ code hiện có (định dạng lỗi, ngôn ngữ thông báo, phân tầng, cách viết SQL,
cách viết test). Ngắn gọn, mỗi mục dẫn nguồn. Giả định thì gắn [CẦN XÁC NHẬN], không tự trả lời.
Để dòng cuối "Approved — <tên> — <ngày>" trống cho tôi.
```

### Bước 3: Triển khai 3 đợt (cần PostgreSQL)

Câu chung cho cả 3 đợt (thêm vào mọi prompt): *“Ngữ cảnh: bai-nop/day3/activity1-dev/dev-context.md. Làm theo mẫu src/services/appointmentService.js. Chạy test bằng DATABASE_URL đã đặt sẵn, không đổi cổng, không đụng DB khác. Đánh [X] task đã xong. DỪNG sau đợt này.”*

```text
/speckit-implement Đợt 1: chỉ các task migration, repository, Offer Engine (chọn ứng viên + tạo
đề xuất) của <danh sách ID task>. Ràng buộc: SQL tham số hóa; giao dịch + khóa dòng; không thêm
dependency; test viết trước code. <câu chung>
```

```text
/speckit-implement Đợt 2: móc SAU COMMIT ở hủy lịch và mở lại slot (lỗi Engine không làm hỏng
phản hồi hủy lịch); accept / decline; trùng giờ lúc chấp nhận; tranh chấp đồng thời (hai lần
chấp nhận, chấp nhận đúng lúc hết hạn hoặc staff hủy: đúng một bên thắng); sửa updateSlot theo
K-07. <câu chung>
```

```text
/speckit-implement Đợt 3: tác vụ quét (setInterval trong start() của server.js, đọc DB mỗi lượt,
chu kỳ OFFER_SWEEP_INTERVAL_SECONDS, tắt bằng OFFER_SWEEPER_ENABLED, bỏ lượt nếu lượt trước chưa
xong); các API còn lại theo contracts/; giao diện tối thiểu: staff thêm/sửa/gỡ mục chờ, thấy trạng
thái đề xuất và số lần hết hạn, hủy đề xuất; bệnh nhân thấy thẻ đề xuất đếm ngược theo serverNow,
nút Chấp nhận (chọn hình thức) / Từ chối, lịch sử đề xuất. <câu chung>
```

**3.2 Test fail (deadlock):** *“Chạy npm test bằng DATABASE_URL đã đặt. Tìm nguyên nhân gốc (đọc kỹ lỗi, không đoán). CẤM xóa test, nới assertion, đổi hành vi 14 test cũ. Xong khi toàn bộ xanh và lint sạch; giải thích nguyên nhân trong 3 dòng.”* (Nguyên nhân hay gặp: `node --test` chạy các file song song trên cùng DB.)

**3.5 Nhật ký sau MỖI đợt:** *“Thêm mục ‘Batch N’ vào bai-nop/day3/activity1-dev/coding-log.md, không xóa mục cũ: task đã xong, file thêm/sửa (theo git diff), AI sinh gì → tôi phát hiện gì khi review → đã yêu cầu sửa gì và vì sao, lỗi + nguyên nhân gốc, kết quả test/lint (số pass/fail). Để trống ‘Developer decisions’. Chỉ ghi điều thật sự đã xảy ra.”*

### Bước 4–6

Bước 4.1 (test từ AC), 5.1 (review), 5.2 (sửa issue đã chấp nhận), 6.1 (`/speckit-converge`), 6.2 (`api-specification.md`, `dev-handoff.md`), 6.3 (`quality-gate.md`): mình sẽ viết prompt nháp khi tới bước đó. Nội dung prompt phụ thuộc kết quả thật của các bước trước (task nào xong, issue nào chấp nhận).

---

## Nhật ký trao đổi prompt

| Bước | Prompt bạn dùng (tóm tắt) | AI làm sai / thiếu gì | Đã sửa prompt thế nào |
| --- | --- | --- | --- |
| | | | |

> Bảng này phục vụ câu tổng kết số 6 của Activity 1 (“prompt nào phải viết lại nhiều nhất”).
