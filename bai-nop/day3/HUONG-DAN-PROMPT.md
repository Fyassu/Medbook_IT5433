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

### Quyết định cần chốt trước (từ AI-Ready-Specification §6)

Hai mục này là của bạn. Chốt trước bước A2 để `specify` không phải hỏi lại:

- **H-01:** có thêm biến `WAITLIST_ENABLED` (mặc định `true`; `false` thì không gọi Engine) không?
- **H-02:** AC giao diện (08.2, 08.4, nhãn của 10.1, đánh dấu của 05.1): test tự động phần dữ liệu API + kiểm tay có ghi kết quả?

### A1. Constitution

- **Mục tiêu:** chuyển 8 nguyên tắc của dự án vào `.specify/memory/constitution.md` để mọi lệnh sau tự kiểm theo.
- **Khung 6 câu:** (2) nguồn duy nhất là `context/boi-canh-chung/10-nguyen-tac-va-rang-buoc.md` · (3) đủ 8 nguyên tắc I–VIII + ràng buộc kỹ thuật, version 1.0.0 · (4) không thêm nguyên tắc mới, không đưa chi tiết riêng của tính năng danh sách chờ (thứ tự khóa… thuộc `plan.md`) · (6) dừng sau khi ghi file.

```text
/speckit-constitution Tạo constitution v1.0.0 cho MedBook, nguồn DUY NHẤT là
context/boi-canh-chung/10-nguyen-tac-va-rang-buoc.md. Giữ đủ 8 nguyên tắc, mỗi nguyên tắc
giữ phần "Lý do": I không phá 16 endpoint và 14 test cũ; II không thêm dependency runtime
ngoài express, pg; III route → service → repository, service không gọi service; IV SQL thuần
tham số hóa, không ORM; V đổi trạng thái slot trong giao dịch + khóa dòng, chuyển trạng thái
khác bằng cập nhật có điều kiện, unique index làm lớp phòng thủ cuối; VI mọi luật có mã + nguồn
quyết định, thiếu thì gắn [CẦN XÁC NHẬN], không tự bịa; VII tài liệu trước, code sau;
VIII test suy từ AC, luồng chạm unique index phải có test đồng thời. Thêm mục ràng buộc kỹ
thuật: Node 20, Express 4, PostgreSQL 16, frontend thuần không build, xác thực demo giữ
nguyên nhưng kiểm quyền sở hữu ở tầng service, lỗi tiếng Việt không lộ SQL, seed chạy lại
được và không ghi đè dữ liệu người dùng. Không thêm nguyên tắc ngoài tệp nguồn; không đưa
chi tiết riêng của tính năng danh sách chờ vào constitution.
```

**👤 Kiểm tra:** đủ I–VIII, không còn `[PLACEHOLDER]`, version 1.0.0. Commit: `docs: constitution v1.0.0`.

### A2. Specify: dựng `spec.md` từ Requirement Context đã duyệt

- **Mục tiêu:** `specs/001-waiting-list/spec.md` chứa US có ưu tiên, FR, AC Given-When-Then, edge case, tiêu chí thành công. Chỉ mô tả *cái gì / vì sao*.
- **Khung 6 câu, chỗ dễ sai nhất:**
  - (2) Nêu đúng file trong `bai-nop/day2/requirement-context/`, không để AI đọc `design-context/` (specify không bàn công nghệ).
  - (4) **Giữ mã gốc**: US-xx, AC-xx.y, WL-BR-xx. Nguyên tắc VI nói mã chỉ cấp một lần. Nếu template cần FR-xxx thì ghi kèm mã WL-BR tương ứng.
  - (4) Không đổi nội dung AC hay luật đã duyệt; không thêm luật mới.
  - (5) Các mục đã có quyết định (D-xx) **không** được gắn `[NEEDS CLARIFICATION]`.
- **Ánh xạ ưu tiên:** Must → P1, Should → P2, Could → P3; Won't → Out of Scope.

```text
/speckit-specify Tên ngắn của tính năng: waiting-list. Đây KHÔNG phải yêu cầu thô: dựng spec
từ Requirement Package đã được Human duyệt ở Session 2, nằm trong bai-nop/day2/requirement-context/:
BusinessProblem.md (bối cảnh, canvas, phạm vi, giả định), UserStories.md, PrioritizedBacklog.md
(MoSCoW), BusinessRules.md (WL-BR-01 → 33 kèm nguồn quyết định), AcceptanceCriteria.md (78 AC,
NFR-01, NFR-02), ClarificationLog.md (câu hỏi + quyết định D-xx).
Phạm vi MVP gồm 12 US: Must (P1) US-01, 06, 07, 08, 09; Should (P2) US-02, 03, 04, 05, 10, 20;
Could (P3) US-11. Các US Won't (US-12 → 19) đưa vào Out of Scope.
Yêu cầu: giữ nguyên mã US-xx và AC-xx.y; mỗi FR ghi kèm mã WL-BR tương ứng; chép đủ 78 AC
dạng Given-When-Then, giữ nguyên nghĩa; mục Clarifications tóm tắt các quyết định D-01 → D-40
kèm mã; Success Criteria lấy từ Canvas (chưa có ngưỡng theo D-26).
Quyết định của tôi cho hai mục mới: H-01 = <điền>; H-02 = <điền>.
Ràng buộc: chỉ mô tả cái gì / vì sao, không bàn công nghệ; không thêm luật nghiệp vụ mới; không
gắn [NEEDS CLARIFICATION] cho nội dung đã có quyết định D-xx. Nếu thấy hai tài liệu nguồn mâu
thuẫn thì liệt kê ra cho tôi, không tự chọn.
```

**👤 Kiểm tra:** đủ 12 US, 78 AC đúng mã; không còn `[NEEDS CLARIFICATION]`; `checklists/requirements.md` qua. Đối chiếu nhanh: số AC theo từng US có khớp bảng “Tổng hợp” ở cuối AcceptanceCriteria.md không. Commit.

### A3. Clarify

- **Mục tiêu:** để Spec-Kit tự dò chỗ còn mơ hồ. Clarification Log đã có 38 câu nên kỳ vọng còn rất ít.
- **Gợi ý:** chỉ cần gõ lệnh, rồi trả lời từng câu Spec-Kit hỏi. Câu hỏi nào đã có quyết định thì trả lời bằng mã: “đã quyết ở D-xx: …”.

```text
/speckit-clarify Ưu tiên các vùng rủi ro: vòng đời đề xuất, tranh chấp đồng thời, quyền sở
hữu dữ liệu, mốc thời gian (15 phút, 30 phút, múi giờ). Câu nào đã có quyết định D-xx trong
mục Clarifications thì không hỏi lại.
```

**👤 Kiểm tra:** mỗi câu trả lời được ghi vào Clarifications; câu trả lời mới (không có trong WB-2) phải là quyết định của bạn và nên ghi chú vào mục Clarifications.

### A4. Plan: dựng kế hoạch kỹ thuật từ Design Context đã duyệt

- **Mục tiêu:** `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`.
- **Khung 6 câu, chỗ dễ sai nhất:**
  - (2) Nguồn là `bai-nop/day2/design-context/` **và** code thật (`src/`). Không thiết kế lại.
  - (4) `research.md` phải dùng **ma trận và trọng số Human đã chốt** (ArchitectureDecision §3: Option 1 121 · Option 2 110 · Option 3 87), không chấm lại; kiến trúc chọn là Option 1 (K-05).
  - (4) Không sửa endpoint cũ, trừ một 409 đã duyệt (K-07).

```text
/speckit-plan Ngăn xếp cố định theo constitution: Node 20, Express 4, PostgreSQL 16, SQL thuần,
frontend thuần, KHÔNG thêm dependency runtime. Kế hoạch dựng từ Design Context đã được Human
duyệt ở Session 2 (bai-nop/day2/design-context/) và đối chiếu với code thật trong src/:
- research.md: 3 phương án trong ArchitectureAlternatives.md, ma trận + trọng số Human trong
  ArchitectureDecision.md §3 (giữ nguyên điểm, không chấm lại), phần phản biện §5, quyết định
  Option 1 (K-05) kèm trade-off K-06, K-07, K-08 và điều kiện chuyển Option 2 (K-04).
- data-model.md: theo DataModel.md + StateTransition.md (4 bảng mới, unique index, truy vấn
  chọn ứng viên, biến env).
- contracts/: theo ApiEventCatalogue.md (WL-API-01 → 11, câu chữ lỗi tiếng Việt, event nội bộ);
  API cũ chỉ thêm 409 ở PUT /api/slots/:id.
- plan.md: thành phần Reuse / Extend / Modify / New theo ComponentDesign.md; quy ước bắt buộc ở
  ComponentDesign §3 (khóa slot → chuỗi/đề xuất → mục chờ; cập nhật có điều kiện
  where status='pending'; Engine idempotent; không giữ trạng thái trong bộ nhớ); rủi ro theo
  SecurityReliabilityReview.md; Constitution Check cho từng nguyên tắc I–VIII.
- quickstart.md: dữ liệu mẫu và kịch bản kiểm chứng theo AI-Ready-Specification.md §5.3.
Ràng buộc: không đưa ra quyết định kiến trúc mới; chỗ nào tài liệu Session 2 không nói thì ghi
[CẦN XÁC NHẬN] và liệt kê cho tôi; không sửa code.
```

**👤 Kiểm tra:** Constitution Check đạt (K-07 được ghi là ngoại lệ đã duyệt); điểm ma trận khớp 121/110/87; `contracts/` đủ 11 API. Commit.

### A5. Checklist chất lượng yêu cầu

- **Mục tiêu:** `checklists/<tên>.md` để soát chất lượng **yêu cầu** (đầy đủ, rõ, nhất quán, đo được), không phải soát code. Bước 2.1 sẽ duyệt checklist này, và `/speckit-implement` từ chối chạy nếu checklist còn ô trống.

```text
/speckit-checklist Checklist chất lượng YÊU CẦU (không phải review code) cho spec.md và
plan.md, tên offer-engine. Tập trung vào vùng rủi ro: quy tắc chọn ứng viên và phá hòa, vòng
đời đề xuất (pending → accepted/declined/expired/cancelled), tranh chấp đồng thời, mốc thời gian
và múi giờ (HT-GAP-23), thông báo trong ứng dụng, quyền sở hữu dữ liệu, tương thích API cũ.
```

**Kết thúc Phần A:** `git add -A && git commit -m "spec package: chuyển từ Session 2 sang Spec-Kit"`, sau đó `git checkout -b feature/waitlist` (bước 0.3 của hướng dẫn).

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
