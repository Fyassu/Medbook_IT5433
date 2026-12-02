# WB-2 — AI-Driven Requirement Engineering & Architecture

> Bài cá nhân · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)

## Phần 0. Tổng quan và bàn giao

> **Trạng thái:** hoàn tất 2026-12-01, đóng băng bằng tag `day2-frozen`. Đây là **đầu vào cho WB-3** (dùng AI hiện thực tính năng).
> **Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management · **Phạm vi MVP:** danh sách chờ lấp slot trống
> **Cách làm:** đề WB-2 làm gốc (`WB-2-de-bai.md`); khung thực hiện (`KhungThucHien.md`) gom quyết định Human trước, AI chạy 11 bước, dừng ở checkpoint Human.

### 1. Mục lục

**Requirement Context** (`requirement-context/`)

| File | Nội dung |
| --- | --- |
| BusinessProblem.md | Business Context, Canvas 9 dòng, 7 điểm WB-2 lệch code (AS-01 → 07) |
| ClarificationLog.md | 38 câu hỏi, 36 Answered, 2 Open (Q28, Q37) |
| BusinessRules.md | 10 luật hiện có (HT-BR) + 33 luật mới (WL-BR-01 → 33), mỗi luật có nguồn quyết định |
| UserStories.md | 20 User Story (12 MVP, 8 ngoài MVP), truy vết luật → US |
| AcceptanceCriteria.md | 29 AC Given-When-Then cho US-06, US-09, US-01; NFR-01, NFR-02 |
| RequirementReview.md | 12 vấn đề, 8 mục Human đã quyết |
| PrioritizedBacklog.md | MoSCoW: AI đề xuất và Human quyết; Must = US-01, 06, 07, 08, 09 |

**Design Context** (`design-context/`): đúng danh sách “Output cho Activity tiếp theo” của WB-2

| File | Nội dung |
| --- | --- |
| ImpactAnalysis.md | Task-specific Context, phát hiện từ code (F-01 → 07), ma trận Reuse / Extend / Modify / New |
| ArchitectureAlternatives.md | 3 phương án, đối chiếu với hướng A/B/C của repo |
| ArchitectureDecision.md | Trade-off Matrix (trọng số Human), phản biện, **Option 1** (K-05 → K-08) |
| ComponentDesign.md | Structural View, phụ thuộc, quy ước bắt buộc cho Day 3 |
| InteractionFlow.md | Luồng chính + 15 luồng ngoại lệ, sequence diagram |
| ApiEventCatalogue.md | 11 API mới, thay đổi API cũ, event nội bộ |
| DataModel.md | 4 bảng mới, chỉ mục, truy vấn chọn ứng viên, biến env |
| StateTransition.md | Trạng thái đề xuất, chuỗi, mục chờ, slot |
| SecurityReliabilityReview.md | 3 tình huống bắt buộc + 4 góc nhìn; Top Risk Review |
| TraceabilityReview.md | US → component, luật → component, AC còn thiếu |

**Nộp bài** (`deliverables/`): `BaoCao-Activity1.md`, `BaoCao-Activity2.md`, `Activity1_NopBai.md`, `Activity2_NopBai.md`, `WB-2_NopBai.md` (gộp toàn bộ).

### 2. Checklist nghiệm thu (khung §8)

| Mục | Kết quả | Dẫn chứng |
| --- | :---: | --- |
| Canvas đủ 9 dòng; điểm lệch WB-2 ↔ code ghi Assumption/Conflict | ✅ | BusinessProblem §1.6, §2 |
| Clarification Log phủ 11 khía cạnh; có stakeholder, status | ✅ | ClarificationLog §1, §4 |
| Luật mới có mã và nguồn quyết định | ✅ | BusinessRules §2 |
| Backlog đủ actor / mục tiêu / giá trị; đánh dấu Open Question | ✅ | UserStories §1, §2 |
| 3 US có AC đủ Happy / Alternative / Exception / Timeout / Conflict + từ chối, không phản hồi, slot không còn khả dụng, dữ liệu sai | ✅ | AcceptanceCriteria |
| Review có Missing / Ambiguous / Conflict / Assumption; xét NFR, Privacy, Security, Fairness | ✅ | RequirementReview |
| MoSCoW có cột AI và Human, có dòng khác nhau kèm lý do | ✅ | PrioritizedBacklog (8/20 dòng khác) |
| Impact Analysis phân loại Reuse / Extend / New, truy vết US / AC / BR | ✅ | ImpactAnalysis §3 |
| 3 phương án khác nhau; matrix dùng trọng số Human; có phản biện; Human chốt | ✅ | ArchitectureAlternatives; ArchitectureDecision §3, §5, §6 |
| Blueprint đủ 3 view; API mới không sửa endpoint cũ (trừ một 409 đã được duyệt) | ✅ | ComponentDesign, InteractionFlow, DataModel, StateTransition, ApiEventCatalogue |
| Top Risk Review có đủ 3 tình huống bắt buộc | ✅ | SecurityReliabilityReview §1, §3 |
| Traceability: mọi US Must có component; không component thừa | ✅ | TraceabilityReview §1, §3 |
| Nội dung trình bày Activity 1, 2 | ✅ | deliverables/BaoCao-Activity1.md, BaoCao-Activity2.md (dạng báo cáo .md theo ghi chú Human) |
| Commit và gắn tag `day2-frozen` | ✅ | git |

### 3. Câu hỏi còn mở (không tự trả lời)

| ID | Câu hỏi | Người trả lời | Chặn WB-3? |
| --- | --- | --- | --- |
| R-01 / D-27 | Các điểm WB-2 mô tả hệ thống có đổi lịch, thông báo, Admin, luật trùng giờ… có đúng không | Giảng viên | Không (đã lấy code làm nguồn sự thật) |
| Q28 | Có thông báo cho bác sĩ không | PO | Không (ngoài MVP) |
| Q37 | “Rescheduling” nghĩa là dời lịch sớm hơn hay xử lý khi bác sĩ đổi lịch | PO | Không (ngoài MVP) |

### 4. Human quyết định khác AI ở đâu

| Chỗ | AI đề xuất | Human quyết |
| --- | --- | --- |
| Q03 sửa mức ưu tiên | Có sửa, giữ thời điểm vào hàng chờ | Thêm: **bắt buộc ghi lý do** (D-22) |
| Q06 khung giờ mong muốn | Không trong MVP | Thêm: **đưa vào nhóm dự kiến / có thể thực hiện** (D-23) |
| MoSCoW (8 dòng) | Ví dụ US-15 dời lịch: Should; US-02: Must | US-15: Won't; US-02: Should (P-01) |
| 35 quyết định trong workbook, các checkpoint còn lại | — | Human chấp nhận đề xuất của AI. Ghi nhận trung thực: phần lớn quyết định là **duyệt**, không phải tự đề ra |

### 5. Bàn giao cho WB-3

1. **Viết AC còn thiếu trước khi code:** US-07, US-08 (Must); US-02, 03, 04, 05, 10, 20 (Should). Nguyên tắc VIII: test suy từ AC.
2. **Môi trường:** cài PostgreSQL 16 (hoặc Docker), chạy 14 test cũ cho xanh trước khi sửa code; cài Spec-Kit nếu WB-3 dùng.
3. **Thứ tự hiện thực gợi ý:** migration + repository → Offer Engine (chọn ứng viên, tạo đề xuất) → móc kích hoạt ở route hủy lịch / mở lại slot → accept / decline + tranh chấp → sửa `updateSlot` (K-07) → tác vụ quét → API danh sách chờ, đề xuất → giao diện.
4. **Quy ước bắt buộc:** ComponentDesign §3 (thứ tự khóa, cập nhật có điều kiện, không lộ lỗi DB, không giữ state trong bộ nhớ).

---

# PHẦN A · ACTIVITY 1

---

## Báo cáo Activity 1 — AI-Driven Requirement Discovery

> Bài cá nhân · 2026-11-25 · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)
> Chi tiết: `../requirement-context/` (BusinessProblem, ClarificationLog, BusinessRules, UserStories, AcceptanceCriteria, RequirementReview, PrioritizedBacklog)

### 1. Business Problem
- **Business Goal:** tự động xác định bệnh nhân phù hợp khi có slot trống, đề xuất slot, giảm thời gian điều phối, tăng tỷ lệ sử dụng lịch khám.
- **Hai pain point quan trọng nhất:** (1) staff phải rà soát, gọi từng bệnh nhân bằng tay khi slot trống; (2) slot bị bỏ trống trong khi bệnh nhân vẫn phải chờ lâu.
- **Stakeholder chính:** bệnh nhân, nhân viên y tế (có tài khoản); bác sĩ, quản lý bệnh viện (không có tài khoản).

### 2. Requirement Clarification
- **Ba câu hỏi quan trọng nhất:** (Q01) chọn “bệnh nhân phù hợp nhất” theo thứ tự nào → ưu tiên y tế → thời điểm vào hàng chờ → mã mục chờ; (Q25) trong X phút chờ phản hồi, slot có bị người khác đặt mất không → giữ chỗ slot; (Q23) ứng viên đã có lịch trùng giờ thì sao → bỏ qua và kiểm tra lại lúc chấp nhận.
- **Open Question còn lại:** Q28 thông báo bác sĩ; Q37 nghĩa của “Rescheduling” (chờ PO). Q24 và Q26 đã được quyết ở bước Review.
- **Assumption:** đề WB-2 mô tả hệ thống có đổi lịch, thông báo, Admin, luật chống trùng giờ, nhưng code không có. Bài làm lấy code làm nguồn sự thật (S-01).

### 3. Requirement Package
- **Ba User Story ưu tiên nhất:** US-06 hệ thống chọn ứng viên và gửi đề xuất khi slot trống · US-09 bệnh nhân chấp nhận / từ chối trong thời hạn · US-01 staff thêm bệnh nhân vào danh sách chờ.
- **AC minh họa (US-09):**
  - AC-09.1 Happy: đề xuất còn hạn, bệnh nhân chấp nhận → tạo lịch *booked*, mục chờ “đã xếp lịch”.
  - AC-09.3 Timeout: không phản hồi sau 15 phút → đề xuất hết hạn, chuyển người kế.
  - AC-09.4 Chấp nhận sau hạn → lỗi “Đề xuất đã hết hạn”, không tạo lịch.
  - AC-09.6 Hai người chấp nhận cùng slot → đúng một thành công.

### 4. Requirement Review: ba gap quan trọng nhất
| Gap | Cách xử lý |
| --- | --- |
| R-01 Đề WB-2 lệch hệ thống thật (6/20 điểm) | Lấy code làm nguồn sự thật; ghi Conflict; hỏi giảng viên xác nhận (D-27) |
| R-03 Chưa có luật khi staff mở lại / chặn giờ slot đang giữ cho đề xuất | Chặn thao tác (409) khi slot đang giữ; staff hủy đề xuất trước. Thêm luật WL-BR-31, US-20 và AC-06.9 (D-29) |
| R-02 Ghi chú lý do sửa ưu tiên (D-22) va với luật không lưu chẩn đoán (D-20) | Lý do chọn từ danh sách cố định + ghi chú ngắn không chẩn đoán (WL-BR-30, D-28) |

Tổng cộng Review nêu 12 vấn đề; 7 mục cần Human quyết, đã quyết cả 7 (D-27 → D-33).

### 5. Prioritized Backlog
- **Must Have (MVP):** US-01, US-06, US-07, US-08, US-09.
- **Một quyết định Human khác AI:** US-15 “dời lịch sớm hơn cho bệnh nhân đã có lịch”. AI đề xuất Should vì khớp tên “Rescheduling”; Human xếp Won't vì MVP chỉ làm danh sách chờ (S-02), hệ thống chưa có chức năng đổi lịch và nghĩa “Rescheduling” chưa được xác nhận.
- Ở checkpoint A1-2, Human cũng quyết khác AI ở Q03: thêm yêu cầu bắt buộc ghi lý do khi sửa mức ưu tiên.

### Câu hỏi thảo luận
- **AI hỗ trợ tốt nhất ở bước nào?** Bước 2 (Clarification) và bước 5 (Review): AI liệt kê nhanh 38 câu hỏi theo 11 khía cạnh và đối chiếu được đề WB-2 với code thật để tìm điểm lệch.
- **Bước nào Human phải quyết định?** Câu trả lời trong Clarification Log (quy tắc chọn, thời hạn, giữ chỗ slot), phê duyệt backlog, và mức MoSCoW cuối cùng. Đây là các quyết định nghiệp vụ mà AI không có thẩm quyền.

---

## Business Problem — Dynamic Appointment Rescheduling & Waiting List Management

> **Bước:** WB-2 Activity 1 · Bước 1 (Build Business Context)
> **Ngày:** 2026-11-25 · **Trạng thái:** Draft, chờ Human xác nhận ở checkpoint A1-3
> **Nguồn:** [WB2] đề WB-2 (`../WB-2-de-bai.md`) · [BC] `context/boi-canh-chung/` (hiện trạng có dẫn chứng code) · [Human] quyết định trong `../KhungThucHien.md` (mã S-xx, D-xx) · [M] suy luận của AI, cần xác nhận

---

### 1. Business Context

#### 1.1 Mục tiêu nghiệp vụ

Bệnh viện muốn có chức năng **Dynamic Appointment Rescheduling & Waiting List Management** để [WB2]:

- tự động xác định bệnh nhân phù hợp khi có khung giờ trống;
- đề xuất khung giờ khám phù hợp cho bệnh nhân;
- giảm thời gian điều phối của nhân viên;
- tăng tỷ lệ sử dụng lịch khám;
- cải thiện trải nghiệm bệnh nhân.

#### 1.2 Quy trình hiện tại liên quan

**Khi bệnh nhân đặt lịch** (đúng với code [BC 01 §3, 02]): bệnh nhân tìm bác sĩ theo tên hoặc chuyên khoa → xem slot còn trống → đặt (trực tiếp hoặc online) → lịch ở trạng thái *booked* (chờ xác nhận), slot chuyển *booked* trong cùng giao dịch → staff xác nhận (*booked → confirmed*).

**Khi lịch bị hủy hoặc slot trống đột ngột:**

| Bước | WB-2 mô tả [WB2] | Hệ thống thật [BC] |
| --- | --- | --- |
| 1 | Bệnh nhân hủy lịch | Có: bệnh nhân hủy lịch của mình, staff hủy mọi lịch (HT-BR-09) |
| 2 | Slot trống | Có: slot về *available* trong cùng giao dịch hủy |
| 3 | Nhân viên gọi điện | **Ngoài hệ thống**: không có danh sách chờ, không có thông báo |
| 4 | Tìm bệnh nhân khác | **Ngoài hệ thống**: staff rà soát và so sánh từng người bằng tay |
| 5 | Đổi lịch | **Không có** chức năng đổi lịch; chỉ hủy rồi đặt lại |
| 6 | Thông báo | **Không có** thông báo dưới bất kỳ hình thức nào |

Theo WB-2, khi có slot trống staff phải: rà soát danh sách chờ → so sánh từng bệnh nhân → liên hệ từng người → xử lý phản hồi → cập nhật lịch khám [WB2].

Ngoài hủy lịch, WB-2 còn nêu hai nguồn gây slot trống: **bác sĩ thay đổi lịch làm việc** và **bệnh viện điều chỉnh kế hoạch khám** [WB2]. Trong hệ thống, hai việc này ứng với staff mở lại hoặc chặn slot qua `PUT /api/slots/:id` (HT-BR-15, HT-BR-16) [BC].

#### 1.3 Pain points

| Đối tượng | Khó khăn | Nguồn |
| --- | --- | --- |
| **Bệnh nhân** | Phải chờ lâu dù có slot trống; phụ thuộc việc staff có gọi tới mình không; không biết vị trí của mình trong hàng chờ | [WB2] |
| **Nhân viên y tế (staff)** | Khối lượng việc tăng (rà soát, so sánh, gọi từng người, xử lý phản hồi, cập nhật lịch); dễ sai sót khi điều phối, nhất là giờ cao điểm | [WB2] |
| **Bác sĩ** | Khung giờ khám bị bỏ trống, lãng phí thời gian làm việc. Bác sĩ không có tài khoản nên không tự xử lý được (HT-BR-03) | [WB2] · [BC] |
| **Bệnh viện** | Tỷ lệ sử dụng lịch khám thấp; chất lượng dịch vụ không ổn định | [WB2] |

#### 1.4 Stakeholder

Theo quyết định **S-03** [Human]: actor có tài khoản là **Patient** và **Medical Staff**; thêm **Hệ thống** cho các tác vụ tự động. **Doctor** và **Admin** là stakeholder không có tài khoản trong phiên bản này (hệ thống chỉ có 2 vai trò, HT-BR-03).

| Stakeholder | Vai trò với chức năng mới | Có tài khoản |
| --- | --- | :---: |
| Bệnh nhân (Patient) | Nhận đề xuất slot, chấp nhận hoặc từ chối | ✅ |
| Nhân viên y tế (Medical Staff) | Đưa bệnh nhân vào danh sách chờ, gán mức ưu tiên, theo dõi kết quả | ✅ |
| Hệ thống | Phát hiện slot trống, chọn ứng viên, gửi đề xuất, xử lý hết hạn | — |
| Bác sĩ (Doctor) | Hưởng lợi khi lịch được lấp; chủ thể của “thay đổi lịch làm việc” | ❌ |
| Quản lý bệnh viện / Product Owner | Đặt mục tiêu, phê duyệt quy tắc nghiệp vụ, theo dõi chỉ số | ❌ |
| Admin (WB-2 nêu) | Không tồn tại trong hệ thống | ❌ |

#### 1.5 Phạm vi thay đổi

Theo quyết định **S-02** [Human]: **MVP là danh sách chờ để lấp slot trống**. Hai nhánh “rescheduling” (dời lịch sớm hơn cho bệnh nhân đã có lịch; xử lý khi bác sĩ đổi lịch) vẫn được viết User Story nhưng xếp Should/Could/Won't ở bước MoSCoW.

#### 1.6 Giả định và thông tin còn thiếu

**Điểm WB-2 lệch hệ thống thật** (xử lý theo **S-01** [Human]: code và `context/boi-canh-chung` là nguồn sự thật; mỗi điểm lệch là một giả định cần xác nhận):

| ID | WB-2 nói hệ thống đang có [WB2] | Hệ thống thật [BC 08 §2, HT-GAP-21] | Trạng thái |
| --- | --- | --- | --- |
| AS-01 | Quản lý bệnh nhân | Chỉ có bảng `patients` do seed nạp; không có endpoint thêm/sửa | Cần xác nhận |
| AS-02 | Quản lý bác sĩ | Chỉ đọc (tìm, xem) | Cần xác nhận |
| AS-03 | Đổi lịch; “nhân viên có thể đổi lịch” | Không có | Cần xác nhận |
| AS-04 | Thông báo lịch khám; “lịch đã xác nhận phải thông báo cho bác sĩ” | Không có thông báo; bác sĩ không đăng nhập | Cần xác nhận |
| AS-05 | Actor Admin | Chỉ có patient và staff | Cần xác nhận |
| AS-06 | “Một bệnh nhân không được đặt hai lịch trùng giờ” | Không có luật này; đặt trùng giờ được (HT-GAP-03) | Cần xác nhận |
| AS-07 | Metrics bệnh nhân có “lịch chờ xác nhận” | Không phải chỉ số riêng | Cần xác nhận |

**Thông tin còn thiếu trong đề** (sẽ được làm rõ ở bước 2, Clarification Log) [M]:

- “Bệnh nhân phù hợp nhất” được xác định theo quy tắc nào; “ưu tiên y tế” do ai gán, có mấy mức.
- “X phút” phản hồi là bao nhiêu; hết hạn thì xử lý thế nào.
- Sự kiện nào làm slot “trở nên khả dụng”.
- “Xử lý xung đột lịch” và “thông báo cho tất cả các bên” cụ thể là gì.
- “Rescheduling” với bệnh viện nghĩa là gì.
- Đo thành công bằng chỉ số nào.

---

### 2. Business Problem Canvas

| Nội dung | Kết quả |
| --- | --- |
| **Business Problem**: vấn đề nghiệp vụ hiện tại là gì? | Khi một khung giờ khám trống đột ngột (bệnh nhân hủy lịch, bác sĩ đổi lịch, bệnh viện điều chỉnh kế hoạch), không có cơ chế nào trong hệ thống để lấp slot đó cho bệnh nhân đang chờ. Staff phải rà soát danh sách chờ ngoài hệ thống, so sánh, gọi từng người và tự đặt lại lịch. Việc này chậm, dễ sai và làm slot bị bỏ trống. [WB2] [BC] |
| **Pain Points**: khó khăn chính của bệnh nhân, nhân viên y tế và bác sĩ? | **Bệnh nhân:** chờ lâu dù có slot trống; phụ thuộc vào việc được gọi. **Nhân viên y tế:** khối lượng việc lớn, phải liên hệ từng người, dễ sai khi điều phối. **Bác sĩ:** khung giờ bị bỏ trống. [WB2] |
| **Business Goal**: bệnh viện muốn đạt được điều gì? | Tự động xác định bệnh nhân phù hợp và đề xuất khung giờ phù hợp; giảm thời gian điều phối; tăng tỷ lệ sử dụng lịch khám; cải thiện trải nghiệm bệnh nhân. [WB2] |
| **Stakeholders**: những bên nào bị ảnh hưởng? | Bệnh nhân, nhân viên y tế (có tài khoản); hệ thống (tác vụ tự động); bác sĩ, quản lý bệnh viện / Product Owner (không có tài khoản). Admin không tồn tại trong hệ thống. [Human S-03] [BC] |
| **Expected Value**: chức năng mới mang lại giá trị gì? | Slot trống được lấp nhanh, không cần staff gọi điện; bệnh nhân ưu tiên cao được khám sớm hơn theo quy tắc minh bạch, tất định; staff chuyển từ “làm tay” sang “theo dõi”; dữ liệu đề xuất cho phép đo tỷ lệ lấp slot. [WB2] [M] |
| **In Scope**: nội dung nằm trong phạm vi thay đổi | Danh sách chờ do staff quản lý (thêm, gỡ, gán mức ưu tiên); hệ thống tự chọn ứng viên khi slot trống do hủy lịch hoặc mở lại slot; gửi đề xuất trong ứng dụng; bệnh nhân chấp nhận / từ chối trong thời hạn; tự chuyển người kế khi từ chối hoặc hết hạn; chặn xung đột lịch của ứng viên; staff và bệnh nhân thấy kết quả. [Human S-02, D-01, D-06, D-11, D-17] |
| **Out of Scope**: chưa xử lý trong phiên bản này | Dời lịch sớm hơn cho bệnh nhân đã có lịch; xử lý tự động khi bác sĩ đổi lịch (cả hai vẫn có User Story, xếp sau MVP); chức năng đổi lịch chung; SMS / email / push; thông báo cho bác sĩ; vai trò bác sĩ và admin; bệnh nhân tự đăng ký vào danh sách chờ; dashboard chỉ số; sửa luồng đặt lịch chủ động để chặn trùng giờ. [Human S-02, S-03, D-06, D-11, D-17, D-21] |
| **Constraints**: ràng buộc cần tuân thủ | Giữ nguyên 16 endpoint và 14 test hiện có, chỉ thêm API mới · không thêm dependency runtime ngoài express, pg · thông báo chỉ trong ứng dụng · không lưu thông tin bệnh án, mức ưu tiên chỉ là nhãn do staff gán · chỉ 2 vai trò patient/staff, giữ xác thực demo · làm trong 1 sprint · kiến trúc route → service → repository, SQL tham số hóa · thông báo lỗi tiếng Việt, không lộ chi tiết kỹ thuật. [Human S-04] [BC 10] |
| **Success Criteria**: làm thế nào để biết giải pháp đã thành công | Tỷ lệ slot bị hủy được lấp lại qua danh sách chờ (theo tuần) · thời gian trung vị từ lúc slot trống tới khi có lịch mới · tỷ lệ đề xuất được chấp nhận · số lần staff phải liên hệ thủ công giảm (khảo sát staff) · 0 sự cố trùng giờ hoặc 2 lịch trên một slot phát sinh từ luồng đề xuất. Chưa đặt ngưỡng mục tiêu (Cần xác nhận). [Human D-21] |

---

### 3. Kết quả tự kiểm (Human checkpoint của WB-2, bước 1)

Bước này không phải điểm dừng; AI tự kiểm và ghi lại để Human xem ở checkpoint A1-3.

| Câu hỏi checkpoint [WB2] | Kết quả tự kiểm |
| --- | --- |
| Business Context đã phản ánh đúng bài toán chưa? | Có. Đã tách rõ phần WB-2 mô tả và phần hệ thống thật có; quy trình khi slot trống được đối chiếu từng bước. |
| Có thông tin nghiệp vụ quan trọng nào AI bỏ sót không? | Có thể bỏ sót: ngưỡng mục tiêu cho Success Criteria (chưa có số); quy mô thực tế (số bệnh nhân chờ, số slot hủy mỗi ngày); đề WB-2 không cung cấp. Ghi “Cần xác nhận”. |
| Có giả định nào cần xác nhận với stakeholder? | 7 giả định AS-01 → AS-07 (điểm WB-2 lệch code) và nghĩa của “Rescheduling”. Chuyển sang Clarification Log. |
| Canvas đã đủ để chuyển sang Requirement Clarification chưa? | Đủ: 9/9 dòng có nội dung và nguồn. |

---

## Requirement Clarification Log

> **Bước:** WB-2 Activity 1 · Bước 2 (Requirement Clarification)
> **Ngày:** 2026-11-25 · **Trạng thái:** Đã qua checkpoint A1-2 (Human trả lời 5 câu Open mới). Còn 4 câu Open đã biết, xử lý ở A1-5
> **Đầu vào:** `BusinessProblem.md`, đề WB-2, `context/boi-canh-chung/`
> **Cách làm:** (i) AI lập danh sách câu hỏi từ Business Context theo 11 khía cạnh WB-2 gợi ý, chưa dùng quyết định Human. (ii) Đối chiếu với quyết định Human trong `../KhungThucHien.md` §3–§5: câu có quyết định thì Answered và ghi mã; câu chưa có thì Open.
> **Stakeholder:** câu đã Answered ghi “Human (thay Medical Staff / PO)”, vì trong bài tập học viên đóng vai người quyết định thay stakeholder thật.

---

### 1. Log

| ID | Khía cạnh | Thông tin còn thiếu | Câu hỏi cần làm rõ | Vì sao quan trọng | Stakeholder | Câu trả lời / Quyết định | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q01 | Quy tắc chọn | Cách kết hợp các tiêu chí “phù hợp nhất” | Khi nhiều bệnh nhân phù hợp, xếp thứ tự theo tiêu chí nào trước, sau? | Không có quy tắc thì AI hoặc dev tự bịa; không viết được AC tất định | Medical Staff, PO | Ưu tiên giảm dần → thời điểm vào hàng chờ tăng dần → mã mục chờ tăng dần; không random. **D-09** | Answered |
| Q02 | Quy tắc chọn | Mức ưu tiên y tế | Có mấy mức ưu tiên? Ai gán, gán lúc nào? | Là tiêu chí số 1; ảnh hưởng dữ liệu và quyền | Medical Staff | 3 mức urgent > high > normal; staff gán khi thêm vào hàng chờ. **D-08** | Answered |
| Q03 | Quy tắc chọn | Thay đổi mức ưu tiên | Sau khi thêm, staff có sửa được mức ưu tiên không? Sửa thì “thời điểm vào hàng chờ” có tính lại không? | Tình trạng bệnh thay đổi theo thời gian; sửa mà tính lại thời điểm thì bệnh nhân mất lượt | Medical Staff | Có sửa được; thời điểm vào hàng chờ giữ nguyên; **mỗi lần sửa phải kèm ghi chú về tình trạng / lý do sửa**. **D-22** (Human, 2026-11-25, checkpoint A1-2). *Lưu ý: “tình trạng” có thể va với D-20 (ghi chú không chứa chẩn đoán), mang sang Requirement Review.* | Answered |
| Q04 | Quy tắc chọn | Mốc tính “thời gian chờ” | Thời gian chờ tính từ lúc nào? | Quyết định thứ tự khi cùng mức ưu tiên | Medical Staff | Từ thời điểm mục được thêm vào hàng chờ. **D-09** | Answered |
| Q05 | Quy tắc chọn | Sự phù hợp chuyên khoa / bác sĩ | Bệnh nhân muốn đúng một bác sĩ thì sao? Không chọn bác sĩ thì sao? | Hai bác sĩ cùng chuyên khoa (dữ liệu mẫu Tim mạch) | Medical Staff | Cùng chuyên khoa với bác sĩ của slot; có bác sĩ mong muốn thì phải đúng bác sĩ đó. **D-10** | Answered |
| Q06 | Quy tắc chọn | Khung thời gian mong muốn | Bệnh nhân có giới hạn ngày/buổi muốn khám (chỉ buổi sáng, trước ngày X) không? | Không có thì bệnh nhân nhận đề xuất giờ không đi được, tăng tỷ lệ từ chối | Patient, Medical Staff | Không trong MVP. Đưa vào nhóm **dự kiến / có thể thực hiện** của backlog, vì tính năng này có khả năng phát sinh trong quá trình phát triển hoặc mở rộng sản phẩm, tùy mô hình và dịch vụ (Human làm rõ tại checkpoint A1-3). **D-23** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q07 | Quy tắc chọn | Hình thức khám | Trực tiếp / online có ảnh hưởng việc chọn ứng viên không? | Slot hiện không gắn hình thức; lịch hẹn thì có | Medical Staff | Không ảnh hưởng việc chọn; bệnh nhân chọn hình thức lúc chấp nhận, giá trị sai báo lỗi. **D-14** | Answered |
| Q08 | Quyền & trách nhiệm | Ai tạo mục chờ | Ai đưa bệnh nhân vào danh sách chờ? Bệnh nhân có tự đăng ký không? | Quyết định màn hình, API và quyền | Medical Staff, PO | Chỉ staff thêm; bệnh nhân không tự đăng ký. Mục chờ gồm bệnh nhân, chuyên khoa, bác sĩ mong muốn (tùy chọn), mức ưu tiên, ghi chú không chứa bệnh án. **D-06** | Answered |
| Q09 | Quyền & trách nhiệm | Số mục chờ của một bệnh nhân | Một bệnh nhân được chờ ở bao nhiêu hàng? | Rủi ro một người chiếm nhiều chỗ (Fairness) | PO | Tối đa 1 mục đang chờ cho mỗi cặp (bệnh nhân, chuyên khoa). **D-07** | Answered |
| Q10 | Quyền & trách nhiệm | Gỡ mục chờ | Ai gỡ bệnh nhân khỏi danh sách chờ? | Người đã khám nơi khác vẫn nhận đề xuất | Medical Staff | Staff gỡ được; bệnh nhân chỉ xem được mục chờ của mình. **D-18** | Answered |
| Q11 | Quyền & trách nhiệm | Mục chờ tự hết hạn | Mục chờ có tự hết hiệu lực sau một thời gian (ví dụ 30 ngày) không? | Hàng chờ phình ra bởi người không còn nhu cầu | Medical Staff, PO | Không trong MVP; staff gỡ thủ công (WL-BR-21). **D-24** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q12 | Quyền & trách nhiệm | Bệnh nhân không có tài khoản | Bệnh nhân có hồ sơ nhưng không có tài khoản đăng nhập có được vào hàng chờ không? | Kênh thông báo duy nhất là trong ứng dụng; không có tài khoản thì không bao giờ thấy đề xuất | Medical Staff | Không: không có tài khoản thì không thông báo trong ứng dụng được. **D-25** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q13 | Phản hồi | Cách phản hồi | Bệnh nhân phản hồi đề xuất bằng cách nào, có những lựa chọn gì? | Quyết định API và giao diện | Patient | Thẻ đề xuất trong ứng dụng, có nút chấp nhận / từ chối. **D-17, D-14, D-15** | Answered |
| Q14 | Phản hồi | Kết quả khi chấp nhận | Chấp nhận thì lịch ở trạng thái nào, có cần staff xác nhận không? Mục chờ ra sao? | Tái dùng hay bỏ qua quy trình xác nhận hiện có | Medical Staff | Tạo lịch *booked* (chờ staff xác nhận) như đặt thường; mục chờ chuyển “đã xếp lịch”, rời hàng chờ. **D-14** | Answered |
| Q15 | Phản hồi | Hậu quả khi từ chối | Từ chối có bị loại khỏi hàng chờ hay bị hạ ưu tiên không? | Phạt bệnh nhân là business rule cần thẩm quyền | PO | Chuyển ngay người kế; người từ chối không được đề xuất lại đúng slot đó nhưng vẫn ở hàng chờ. **D-15** | Answered |
| Q16 | Thời gian phản hồi | Giá trị X | X phút là bao nhiêu? Có cấu hình được không? | Cân bằng giữa “kịp thấy” và “slot không treo lâu” | Medical Staff, PO | 15 phút, cấu hình bằng biến môi trường. **D-02** | Answered |
| Q17 | Thời gian phản hồi | Phát hiện hết hạn | Hết hạn được phát hiện thế nào, trễ tối đa bao lâu? | Hệ thống chưa có tác vụ nền | Tech Lead | Tác vụ quét định kỳ (mặc định 30 giây, cấu hình được) + kiểm tra hạn ngay lúc chấp nhận. **D-04** | Answered |
| Q18 | Thời gian phản hồi | Slot sát giờ | Có tạo đề xuất cho slot sắp bắt đầu không? | Bệnh nhân không kịp tới; đề xuất hết hạn sau giờ khám | Medical Staff | Không tạo nếu slot bắt đầu trong dưới 30 phút, kể cả lượt chuyển tiếp. **D-03** | Answered |
| Q19 | Thời gian phản hồi | Múi giờ | Giờ slot hiểu theo múi giờ nào khi so với hiện tại? | DB chạy UTC; lệch 7 tiếng (HT-GAP-23) | Tech Lead | Giờ Việt Nam (Asia/Ho_Chi_Minh), cấu hình bằng env; chỉ áp cho luật mới. **D-05** | Answered |
| Q20 | Cùng mức ưu tiên | Phá hòa | Hai người cùng mức và cùng thời điểm vào hàng chờ? | Cần tất định để kiểm thử | Medical Staff | Mã mục chờ tăng dần. **D-09** | Answered |
| Q21 | Nhiều khung giờ | Phân slot | Nhiều slot trống cùng lúc thì phân thế nào? | Staff có thể mở lại cả buổi | Medical Staff | Xử lý lần lượt theo giờ bắt đầu sớm nhất; mỗi slot một chuỗi đề xuất riêng. **D-19** | Answered |
| Q22 | Nhiều khung giờ | Số đề xuất / người | Một bệnh nhân giữ bao nhiêu đề xuất cùng lúc? | Một người có thể chặn nhiều slot | PO | Tối đa 1 đề xuất đang chờ; đang giữ thì bỏ qua, xét người kế. **D-12** | Answered |
| Q23 | Xung đột lịch | Trùng giờ của ứng viên | Ứng viên đã có lịch trùng giờ thì sao? | WB-2 nói có luật chống trùng nhưng code không có (HT-GAP-03) | Medical Staff | Bỏ qua ứng viên có lịch hoạt động trùng giờ hoặc đang giữ đề xuất trùng giờ; kiểm tra lại lúc chấp nhận, trùng thì từ chối và chuyển người kế. **D-11** | Answered |
| Q24 | Xung đột lịch | Đặt trùng giờ ở luồng chủ động | Luồng đặt lịch thường vẫn cho đặt trùng giờ. Có sửa không, ở phiên bản nào? | Đổi hành vi API cũ (nguyên tắc I) | PO, Tech Lead | Không sửa trong MVP; ghi nợ kỹ thuật. **D-30** (Human, checkpoint A1-5, R-04) | Answered (MVP) |
| Q25 | Xung đột lịch | Slot trong lúc chờ phản hồi | Trong X phút chờ, người khác có đặt trực tiếp được slot không? | Quyết định danh sách chờ có thật sự được ưu tiên | PO, Tech Lead | Giữ chỗ: slot chuyển *booked* (không có lịch hẹn) trong lúc chờ; về *available* khi chuỗi kết thúc mà không ai nhận. **D-13** | Answered |
| Q26 | Xung đột lịch | Staff thao tác trên slot đang giữ | Staff bấm “Mở lại”, “Chặn giờ” hoặc đổi giờ trên slot đang giữ cho đề xuất thì sao? | Hệ quả của D-13; có thể làm đề xuất sai hoặc kích hoạt lại chuỗi | Medical Staff, Tech Lead | Chặn thao tác (409) khi slot đang giữ; staff hủy đề xuất trước rồi mới thao tác. **D-29** (Human, checkpoint A1-5, R-03) | Answered |
| Q27 | Thông báo | Kênh và người nhận | Thông báo qua kênh nào, cho ai? | Hệ thống chưa có thông báo | PO | Bệnh nhân: thẻ đề xuất trong ứng dụng (polling), thấy kết quả. Staff: trạng thái trên màn hình danh sách chờ; lịch tạo từ hàng chờ có đánh dấu nguồn. Không SMS/email. **D-17** | Answered |
| Q28 | Thông báo | Thông báo cho bác sĩ | Có thông báo cho bác sĩ không? WB-2 ghi đây là luật hiện có. | Bác sĩ không có tài khoản | PO | Không trong phiên bản này (D-17 loại). Luật WB-2 có cần thực hiện về sau không thì chưa quyết. | **Open (đã biết)** |
| Q29 | Ngoại lệ | Sự kiện kích hoạt | Sự kiện nào làm slot “trở nên khả dụng”? | Hủy lịch đã xác nhận còn chưa rõ ý định (HT-GAP-19) | Medical Staff | Hủy lịch booked hoặc confirmed; staff mở lại slot. Không kích hoạt: slot mới tạo, dữ liệu mẫu. **D-01** | Answered |
| Q30 | Ngoại lệ | Hết ứng viên | Không còn ai phù hợp thì slot ra sao? | Slot không được “chết” | Medical Staff | Dừng chuỗi; slot về *available* công khai; staff thấy “không có ứng viên phù hợp”. **D-16** | Answered |
| Q31 | Ngoại lệ | Chấp nhận sau hạn | Bệnh nhân bấm chấp nhận sau khi đã hết hạn? | Tác vụ quét có thể chưa chạy | Tech Lead | Từ chối với lỗi rõ ràng, đánh dấu hết hạn, chuyển người kế. **R-03** | Answered |
| Q32 | Quyền riêng tư & bảo mật | Ai thấy dữ liệu gì | Ai xem được danh sách chờ, đề xuất? Đề xuất hiện thông tin gì? | Xác thực demo giả mạo được; dữ liệu liên quan sức khỏe | PO, Tech Lead | Bệnh nhân chỉ xem/phản hồi đề xuất của mình (kiểm tra ở service); đề xuất chỉ hiện thông tin slot; chỉ staff xem toàn bộ danh sách. **D-20** | Answered |
| Q33 | Quyền riêng tư & bảo mật | Dữ liệu y tế | Ghi chú và mức ưu tiên có chứa thông tin bệnh án không? | Hệ thống không có quyền lưu bệnh án | PO | Không; mức ưu tiên chỉ là nhãn, ghi chú không chứa chẩn đoán. **D-20, D-06** | Answered |
| Q34 | Quyền riêng tư & bảo mật | Truy vết | Có lưu ai tạo/gỡ mục chờ, khi nào phản hồi không? | Trả lời câu hỏi Fairness “vì sao tôi không được chọn” | PO | Lưu ngay trên bản ghi, không xây audit log riêng. **D-20** | Answered |
| Q35 | Tiêu chí thành công | Chỉ số | Đo thành công bằng chỉ số nào? | Business Goal chưa đo được | PO | Tỷ lệ lấp slot hủy (theo tuần); thời gian trung vị slot trống → có lịch; tỷ lệ chấp nhận; số lần liên hệ thủ công; 0 sự cố trùng giờ / 2 lịch một slot. Không xây dashboard. **D-21** | Answered |
| Q36 | Tiêu chí thành công | Ngưỡng mục tiêu | Mỗi chỉ số cần đạt bao nhiêu thì coi là thành công? | Có chỉ số mà không có ngưỡng thì không kết luận được | PO | Chưa đặt ngưỡng; đo baseline 4 tuần đầu sau khi chạy rồi PO đặt. **D-26** (Human, 2026-11-25, checkpoint A1-2) | Answered |
| Q37 | Phạm vi | Nghĩa của “Rescheduling” | “Rescheduling” là dời lịch sớm hơn cho bệnh nhân đã có lịch, hay xử lý khi bác sĩ đổi lịch? | Quyết định phạm vi các phiên bản sau | PO | MVP chỉ gồm danh sách chờ; hai nhánh rescheduling có User Story, xếp sau MVP (**S-02**). Nghĩa mà bệnh viện muốn thì chưa xác nhận. | **Open (đã biết)** |
| Q38 | Phạm vi | WB-2 lệch hệ thống thật | Các điểm AS-01 → AS-07 (đổi lịch, thông báo, Admin, luật trùng giờ…) có đúng là đã có không? | Thiết kế dựa trên chức năng không tồn tại sẽ sai | Giảng viên / PO | Code và context là nguồn sự thật; các điểm lệch ghi là Assumption/Conflict. **S-01** | Answered (cần giảng viên xác nhận) |

**Thống kê:** 38 câu · 36 Answered · 2 Open (Q28 thông báo bác sĩ, Q37 nghĩa “Rescheduling”; chờ PO). Q24, Q26 được quyết tại checkpoint A1-5.

---

### 2. Câu hỏi Open mới tại checkpoint A1-2 và quyết định của Human

AI đề xuất phương án mặc định; Human quyết ngày 2026-11-25.

| ID | Đề xuất của AI | Human quyết | Khác đề xuất? |
| --- | --- | --- | --- |
| Q03 | Có sửa; giữ nguyên thời điểm vào hàng chờ | Có sửa; giữ thời điểm; **thêm: bắt buộc ghi chú tình trạng / lý do sửa** (D-22) | **Có**: Human thêm yêu cầu ghi lý do |
| Q06 | Không trong MVP | Không trong MVP; **đưa vào nhóm dự kiến / có thể thực hiện, vì có thể phát sinh khi phát triển hoặc mở rộng sản phẩm** (D-23) | Có bổ sung hướng phát triển |
| Q11 | Không tự hết hạn; staff gỡ tay | Như đề xuất (D-24) | Không |
| Q12 | Chỉ bệnh nhân có tài khoản | Như đề xuất (D-25) | Không |
| Q36 | Chưa đặt; đo baseline 4 tuần | Như đề xuất (D-26) | Không |

Bảng phương án AI đã đưa ra lúc dừng (giữ lại để đối chiếu):

| ID | Câu hỏi | Phương án đề xuất [M] | Lý do |
| --- | --- | --- | --- |
| Q03 | Staff có sửa được mức ưu tiên sau khi thêm không? | **Có sửa được; thời điểm vào hàng chờ giữ nguyên** | Tình trạng bệnh đổi là chuyện thường. Giữ nguyên thời điểm để bệnh nhân không mất lượt khi được nâng ưu tiên. Thêm luật mới nên cần Human chốt |
| Q06 | Bệnh nhân có khung ngày/buổi mong muốn không? | **Không trong MVP**; bệnh nhân từ chối nếu giờ không hợp (vẫn ở hàng chờ theo D-15) | Thêm điều kiện lọc làm AC phức tạp. D-15 đã bảo vệ quyền lợi bệnh nhân khi từ chối |
| Q11 | Mục chờ có tự hết hạn không? | **Không tự hết hạn trong MVP**; staff gỡ thủ công (D-18) | Hết hạn tự động cần thêm tác vụ và thông báo; đưa vào backlog Could |
| Q12 | Bệnh nhân không có tài khoản có vào hàng chờ được không? | **Không**: chỉ thêm được bệnh nhân có tài khoản đăng nhập | Kênh duy nhất là trong ứng dụng; không có tài khoản thì đề xuất luôn hết hạn, giữ slot vô ích (D-13) |
| Q36 | Ngưỡng mục tiêu cho từng chỉ số? | **Chưa đặt ngưỡng**; đo baseline 4 tuần đầu sau khi chạy rồi PO đặt ngưỡng | Không có số liệu hiện tại để đặt ngưỡng có căn cứ |

**Câu Open đã biết** (Q24, Q26, Q28, Q37) giữ nguyên Open và mang sang Requirement Review (A1-5). Riêng **Q26** ảnh hưởng thiết kế ở Activity 2, nên cần quyết trước A2-4.

---

### 3. Thống kê: AI tự phát hiện so với quyết định Human

| Nhóm | Số lượng | Ghi chú |
| --- | ---: | --- |
| Câu AI tự đặt ra và có sẵn quyết định Human | 29 | Mọi quyết định D-xx đều khớp ít nhất một câu hỏi |
| Câu AI tự đặt ra mà workbook chưa quyết (Open mới, Human quyết tại checkpoint A1-2) | 5 | Q03, Q06, Q11, Q12, Q36 → D-22 … D-26. Hai câu Human quyết khác/thêm so với AI (Q03, Q06) |
| Câu Open đã có trong khung từ trước | 4 | Q24, Q26, Q28, Q37 |
| Quyết định Human không khớp câu hỏi nào | 0 | — |

**Hạn chế cần ghi nhận:** các quyết định trong workbook do cùng AI này đề xuất và Human đã chấp nhận cả 35/35. Vì vậy việc “AI tự phát hiện” trùng gần hết với quyết định Human không chứng minh AI phát hiện tốt; nó phản ánh việc cả hai đến từ cùng một nguồn. Một đối chứng độc lập hơn là cho một phiên AI khác (không có workbook) lập danh sách câu hỏi rồi so.

---

### 4. Kết quả tự kiểm (Human checkpoint của WB-2, bước 2)

| Câu hỏi checkpoint [WB2] | Kết quả |
| --- | --- |
| Review và hoàn thiện log | 38 câu, phủ đủ 11 khía cạnh WB-2 gợi ý (mỗi khía cạnh ≥ 1 câu) |
| Bổ sung câu còn thiếu, loại câu không phù hợp | Đã thêm Q12 (bệnh nhân không có tài khoản) và Q38 (WB-2 lệch code), hai câu không có trong gợi ý của WB-2 |
| Xác định stakeholder và thu thập Answer/Decision | Mỗi câu có stakeholder; 29 câu có quyết định kèm mã |
| Cập nhật log để chuyển sang User Stories | **Đã**: 5 câu Open mới được Human trả lời tại checkpoint A1-2 (D-22 … D-26). Còn 4 câu Open đã biết, mang sang A1-5 |

---

## Business Rules

> **Bước:** WB-2 Activity 1 · Bước 2 (đầu ra phụ của Requirement Clarification)
> **Ngày:** 2026-11-25 · **Trạng thái:** Mọi luật WL-BR-01 → 33 đã có nguồn “Human” (WL-BR-26 → 29 chốt tại checkpoint A1-2; WL-BR-30 → 33 tại checkpoint A1-5)
> **Quy ước (nguyên tắc VI của bối cảnh chung):** mỗi luật có mã ổn định, nguồn quyết định, và thành phần chịu trách nhiệm duy nhất. Thành phần sẽ được gán ở Activity 2 (A2-4), nên tạm ghi “→ A2-4”. Mã chỉ cấp một lần; luật bị bỏ thì đánh dấu bỏ, không xóa mã.

---

### 1. Luật hiện có liên quan (hệ thống đang thực thi)

Nguồn: `context/boi-canh-chung/02-quy-tac-nghiep-vu.md` [BC]. Chỉ liệt kê luật mà chức năng mới chạm tới hoặc dựa vào.

| Mã | Nội dung tóm tắt | Liên quan tới chức năng mới |
| --- | --- | --- |
| HT-BR-03 | Chỉ 2 vai trò patient/staff; bệnh nhân chỉ hủy lịch của mình; staff hủy mọi lịch | Phân quyền cho API mới theo cùng mô hình |
| HT-BR-05 | Chỉ đặt được slot *available*; đã đặt → 409 | Slot đang giữ cho đề xuất (WL-BR-14) phải không đặt trực tiếp được |
| HT-BR-06 | Đặt thành công: lịch *booked*, slot *booked*, cùng giao dịch | Chấp nhận đề xuất tạo lịch theo đúng luật này (WL-BR-16) |
| HT-BR-07 | Một slot tối đa một lịch đang hoạt động; khóa dòng + unique index | Lớp phòng thủ cuối khi chấp nhận đề xuất (WL-BR-24) |
| HT-BR-08 | Hai người đặt đồng thời một slot: đúng một thành công | Mẫu cho kiểm thử đồng thời của luồng chấp nhận |
| HT-BR-09 | Hủy lịch (booked hoặc confirmed): lịch *cancelled*, slot *available*, cùng giao dịch | Là sự kiện kích hoạt chính (WL-BR-01) |
| HT-BR-10 | Chỉ staff xác nhận booked → confirmed | Lịch tạo từ đề xuất vẫn qua bước này |
| HT-BR-12 | Bệnh nhân chỉ thấy slot *available* từ hôm nay | Slot đang giữ tự động ẩn khỏi danh sách công khai |
| HT-BR-15 | Staff sửa slot; không mở lại slot đang có lịch hoạt động | Mở lại slot là sự kiện kích hoạt (WL-BR-01); tương tác với slot đang giữ còn Open (Q26) |
| HT-BR-16 | Staff “chặn giờ” = slot *booked* không có lịch hẹn | WL-BR-14 dùng lại đúng trạng thái này để giữ chỗ |

---

### 2. Luật mới cho danh sách chờ

| Mã | Luật | Nguồn quyết định | Câu log | Thành phần |
| --- | --- | --- | --- | --- |
| WL-BR-01 | Hệ thống tìm ứng viên khi một slot trở về *available* do: (a) hủy lịch *booked*; (b) hủy lịch *confirmed*; (c) staff mở lại slot đang chặn. Slot mới tạo và dữ liệu mẫu **không** kích hoạt. | D-01 · Human, 2026-11-25 | Q29 | → A2-4 |
| WL-BR-02 | Chỉ staff thêm bệnh nhân vào danh sách chờ. Mục chờ gồm: bệnh nhân, chuyên khoa, bác sĩ mong muốn (tùy chọn), mức ưu tiên, ghi chú. | D-06 · Human, 2026-11-25 | Q08 | → A2-4 |
| WL-BR-03 | Mỗi bệnh nhân có tối đa 1 mục **đang chờ** cho mỗi chuyên khoa. | D-07 · Human, 2026-11-25 | Q09 | → A2-4 |
| WL-BR-04 | Mức ưu tiên có 3 giá trị theo thứ tự urgent > high > normal; staff gán khi thêm. | D-08 · Human, 2026-11-25 | Q02 | → A2-4 |
| WL-BR-05 | Thứ tự chọn ứng viên: mức ưu tiên giảm dần → thời điểm vào hàng chờ tăng dần → mã mục chờ tăng dần. Không dùng ngẫu nhiên. | D-09 · Human, 2026-11-25 | Q01, Q04, Q20 | → A2-4 |
| WL-BR-06 | Ứng viên phù hợp với slot khi cùng chuyên khoa với bác sĩ của slot; nếu mục chờ ghi bác sĩ mong muốn thì phải đúng bác sĩ đó. | D-10 · Human, 2026-11-25 | Q05 | → A2-4 |
| WL-BR-07 | Loại khỏi danh sách ứng viên người đang có lịch hoạt động trùng giờ với slot, hoặc đang giữ một đề xuất chờ phản hồi trùng giờ. *Luật mới, hệ thống hiện không có luật chống trùng giờ (HT-GAP-03).* | D-11 · Human, 2026-11-25 | Q23 | → A2-4 |
| WL-BR-08 | Khi bệnh nhân chấp nhận, kiểm tra lại trùng giờ; trùng thì từ chối việc chấp nhận và chuyển sang ứng viên kế. | D-11 · Human, 2026-11-25 | Q23 | → A2-4 |
| WL-BR-09 | Mỗi bệnh nhân giữ tối đa 1 đề xuất đang chờ phản hồi; đang giữ thì bị bỏ qua, xét người kế. | D-12 · Human, 2026-11-25 | Q22 | → A2-4 |
| WL-BR-10 | Nhiều slot trống cùng lúc: xử lý lần lượt theo giờ bắt đầu sớm nhất; mỗi slot một chuỗi đề xuất riêng. “Cùng lúc” nghĩa là các slot cùng đang chờ xử lý khi hệ thống chạy lượt chọn ứng viên; slot trống sau đó được xử lý theo thứ tự đến (làm rõ theo **D-37**, 2026-12-01). | D-19 · Human, 2026-11-25 | Q21 | → A2-4 |
| WL-BR-11 | Không tạo đề xuất (kể cả lượt chuyển tiếp) khi slot bắt đầu trong dưới 30 phút nữa. | D-03 · Human, 2026-11-25 | Q18 | → A2-4 |
| WL-BR-12 | Hạn phản hồi đề xuất là 15 phút, cấu hình bằng biến môi trường. | D-02 · Human, 2026-11-25 | Q16 | → A2-4 |
| WL-BR-13 | Mọi phép so “giờ khám” với “hiện tại” của luật mới dùng múi giờ Asia/Ho_Chi_Minh (cấu hình bằng env). Không đổi cách lọc của endpoint cũ. | D-05 · Human, 2026-11-25 | Q19 | → A2-4 |
| WL-BR-14 | Trong lúc có đề xuất chờ phản hồi, slot được giữ ở trạng thái *booked* không có lịch hẹn; về *available* khi chuỗi đề xuất kết thúc mà không ai nhận. | D-13 · Human, 2026-11-25 | Q25 | → A2-4 |
| WL-BR-15 | Mỗi slot có tối đa 1 đề xuất đang chờ phản hồi tại một thời điểm. | K-03, R-01 · Human, 2026-11-25 | Q25 | → A2-4 |
| WL-BR-16 | Chấp nhận đề xuất tạo lịch *booked* (chờ staff xác nhận) cho đúng slot; bệnh nhân chọn hình thức khám lúc chấp nhận, giá trị không hợp lệ bị báo lỗi (không đổi âm thầm); mục chờ chuyển “đã xếp lịch” và rời hàng chờ. | D-14 · Human, 2026-11-25 | Q07, Q14 | → A2-4 |
| WL-BR-17 | Từ chối hoặc hết hạn: chuyển ngay sang ứng viên kế. Người đó không được đề xuất lại đúng slot này, nhưng vẫn ở hàng chờ cho slot khác. | D-15 · Human, 2026-11-25 | Q15 | → A2-4 |
| WL-BR-18 | Chấp nhận sau khi hết hạn bị từ chối với lỗi rõ ràng (“Đề xuất đã hết hạn”); đề xuất được đánh dấu hết hạn và chuỗi chuyển người kế, dù tác vụ quét chưa chạy. | R-03, D-04 · Human, 2026-11-25 | Q17, Q31 | → A2-4 |
| WL-BR-19 | Hết ứng viên phù hợp (hoặc chạm WL-BR-11): dừng chuỗi; slot về *available* công khai; staff thấy ghi nhận “không có ứng viên phù hợp”. | D-16 · Human, 2026-11-25 | Q30 | → A2-4 |
| WL-BR-20 | Thông báo chỉ trong ứng dụng: bệnh nhân thấy thẻ đề xuất có đếm ngược và kết quả; staff thấy trạng thái đề xuất trên danh sách chờ và nguồn của lịch hẹn. Không SMS/email, không thông báo cho bác sĩ. | D-17 · Human, 2026-11-25 | Q27 | → A2-4 |
| WL-BR-21 | Staff gỡ được mục chờ; bệnh nhân chỉ xem được mục chờ của mình. | D-18 · Human, 2026-11-25 | Q10 | → A2-4 |
| WL-BR-22 | Bệnh nhân chỉ xem và phản hồi đề xuất của chính mình (kiểm tra ở tầng service). Đề xuất chỉ hiện thông tin slot, không lộ bệnh nhân khác hay vị trí trong hàng. Chỉ staff xem toàn bộ danh sách chờ. Ghi chú không chứa chẩn đoán/bệnh án. | D-20 · Human, 2026-11-25 | Q32, Q33 | → A2-4 |
| WL-BR-23 | Lưu người tạo/gỡ mục chờ và thời điểm tạo/phản hồi đề xuất ngay trên bản ghi. | D-20 · Human, 2026-11-25 | Q34 | → A2-4 |
| WL-BR-24 | Hai lần chấp nhận gần như đồng thời trên cùng slot: đúng một thành công, lần còn lại nhận lỗi rõ ràng. | R-01 · Human, 2026-11-25 | Q25 | → A2-4 |
| WL-BR-25 | Hạn phản hồi tính từ lúc tạo đề xuất, không phụ thuộc bệnh nhân đã thấy đề xuất hay chưa. | R-02 · Human, 2026-11-25 | Q16 | → A2-4 |
| WL-BR-26 | Staff sửa được mức ưu tiên của mục chờ; thời điểm vào hàng chờ giữ nguyên; mỗi lần sửa bắt buộc kèm lý do theo WL-BR-30 (lưu người sửa và thời điểm theo WL-BR-23). | D-22 · Human, 2026-11-25 | Q03 | → A2-4 |
| WL-BR-30 | Lý do sửa mức ưu tiên (WL-BR-26) được chọn từ danh sách cố định: tình trạng nặng lên / nhẹ đi / theo chỉ định bác sĩ / khác, kèm ghi chú ngắn không chứa chẩn đoán hay bệnh án. Giải quyết xung đột giữa WL-BR-26 và WL-BR-22. | D-28 · Human, 2026-11-25 (checkpoint A1-5, R-02) | Q03, Q33 | → A2-4 |
| WL-BR-31 | Khi slot đang được giữ cho một đề xuất chờ phản hồi, staff không mở lại, chặn giờ hay đổi giờ slot đó được (lỗi 409). Muốn thao tác thì staff hủy đề xuất trước; **staff hủy đề xuất thì chuỗi đề xuất dừng và slot về *available***, sau đó staff thao tác như bình thường. *(Sửa 2026-12-01: bản cũ ghi “chuỗi chuyển người kế”, làm slot bị giữ lại ngay, trái mục đích của luật.)* | D-29 · Human, 2026-11-25 (A1-5, R-03); sửa theo **D-35** · Human, 2026-12-01 (A2-5.1, B-4) | Q26 | offerService.cancelByStaff, slotService.updateSlot |
| WL-BR-32 | Mục chờ ghi số lần đề xuất của bệnh nhân bị hết hạn; staff thấy con số này để chủ động liên hệ. | D-32 · Human, 2026-11-25 (checkpoint A1-5, R-07) | — | → A2-4 |
| WL-BR-33 | Gỡ một mục chờ đang giữ đề xuất chờ phản hồi thì đề xuất đó bị hủy và chuỗi chuyển người kế. | D-33 · Human, 2026-11-25 (checkpoint A1-5, R-09) | Q10 | → A2-4 |
| WL-BR-27 | Mục chờ không có khung ngày/buổi mong muốn trong MVP. Tính năng này thuộc nhóm dự kiến / có thể thực hiện khi phát triển hoặc mở rộng sản phẩm. | D-23 · Human, 2026-11-25 | Q06 | — |
| WL-BR-28 | Mục chờ không tự hết hạn trong MVP; staff gỡ thủ công. | D-24 · Human, 2026-11-25 | Q11 | — |
| WL-BR-29 | Chỉ bệnh nhân có tài khoản đăng nhập mới được thêm vào danh sách chờ (vì kênh thông báo duy nhất là trong ứng dụng). | D-25 · Human, 2026-11-25 | Q12 | → A2-4 |

---

### 3. Luật WB-2 ghi là “hiện có” nhưng code không có

Xử lý theo **S-01** [Human]: code là nguồn sự thật. Các luật dưới đây **không** được coi là luật đang chạy và **không** được thiết kế dựa vào chúng. Mỗi dòng là một Conflict, mang sang Requirement Review.

| WB-2 ghi [WB2] | Thực tế [BC] | Xử lý trong phiên bản này |
| --- | --- | --- |
| Một bệnh nhân không được đặt hai lịch trùng giờ | Không có (HT-GAP-03) | Chỉ áp cho luồng đề xuất (WL-BR-07, 08). Luồng đặt chủ động giữ nguyên, câu hỏi mở Q24 |
| Lịch đã xác nhận phải thông báo cho bác sĩ | Không có thông báo; bác sĩ không đăng nhập | Không làm; câu hỏi mở Q28 |
| Nhân viên có thể đổi lịch | Không có chức năng đổi lịch | Không làm; thuộc nhánh rescheduling (S-02), câu hỏi mở Q37 |
| Một lịch khám chỉ thuộc 1 bác sĩ | Đúng, qua slot | Giữ nguyên |
| Một slot tối đa một bệnh nhân | Đúng (HT-BR-07) | Giữ nguyên; là nền cho WL-BR-24 |

---

## User Story Backlog

> **Bước:** WB-2 Activity 1 · Bước 3 (Xây dựng User Stories)
> **Ngày:** 2026-11-25 · **Trạng thái:** Human đã phê duyệt tại checkpoint A1-3 (2026-11-25), giữ nguyên 11 US MVP và 3 US viết AC
> **Đầu vào:** `BusinessProblem.md`, `ClarificationLog.md` (34 Answered), `BusinessRules.md` (WL-BR-01 → 29)
> **Actor (S-03):** Medical Staff, Patient (có tài khoản); Hệ thống (tác vụ tự động). Prompt WB-2 gợi ý thêm Doctor và System Administrator; hai actor này không có tài khoản trong hệ thống (HT-BR-03), nên User Story của họ được liệt kê ở mục 2 để A1-6 xếp loại, không thuộc luồng MVP.
> **Cấu trúc:** Là [actor] / Tôi muốn [khả năng] / Để [giá trị]. Mỗi US một mục tiêu; không chứa giải pháp kỹ thuật.

---

### 1. Các User Story cho luồng chính

Thứ tự trong bảng là thứ tự cần cho một vòng nghiệp vụ chạy được từ đầu tới cuối: có người trong hàng chờ → hệ thống đề xuất → bệnh nhân phản hồi → hệ thống chuyển tiếp hoặc kết thúc → các bên thấy kết quả.

#### Medical Staff

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-01 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** đưa một bệnh nhân vào danh sách chờ với chuyên khoa, bác sĩ mong muốn (nếu có), mức ưu tiên và ghi chú, **để** hệ thống tự đề xuất slot phù hợp cho bệnh nhân thay vì tôi phải gọi điện. | Bỏ danh sách chờ làm tay; là đầu vào của mọi đề xuất | WL-BR-02, 03, 04, 29 | — |
| US-02 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** xem danh sách chờ cùng trạng thái đề xuất của từng mục, **để** theo dõi việc lấp slot mà không phải liên hệ từng người. | Staff chuyển từ “làm tay” sang “theo dõi”; giảm sai sót điều phối | WL-BR-20, 22 | — |
| US-03 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** sửa mức ưu tiên của một mục chờ và ghi lý do sửa, **để** thứ tự đề xuất phản ánh tình trạng hiện tại của bệnh nhân. | Ưu tiên y tế đúng với thực tế; có vết giải thích khi bị hỏi về công bằng | WL-BR-26, 23, 30 | Đã giải quyết tại A1-5: lý do chọn từ danh sách cố định (D-28) |
| US-04 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** gỡ một bệnh nhân khỏi danh sách chờ, **để** hệ thống không đề xuất cho người không còn nhu cầu. | Giảm đề xuất vô ích, giảm thời gian slot bị giữ | WL-BR-21, 28 | — |
| US-05 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** nhận biết lịch hẹn nào được tạo từ danh sách chờ và slot nào kết thúc mà không có ứng viên phù hợp, **để** xác nhận lịch kịp thời và tự xử lý các slot còn trống. | Giữ quy trình xác nhận hiện có; không để slot bị bỏ quên | WL-BR-16, 19, 20 | — |
| US-20 | Medical Staff | **Là** nhân viên y tế, **tôi muốn** hủy một đề xuất đang chờ phản hồi, **để** có thể điều chỉnh slot đang được giữ khi lịch làm việc của bác sĩ thay đổi. | Staff vẫn kiểm soát được lịch khi slot đang giữ bị khóa thao tác | WL-BR-31, 17 | Thêm sau checkpoint A1-5 (hệ quả của D-29) |

#### Hệ thống

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-06 | Hệ thống | **Là** hệ thống, **tôi muốn** khi một slot trở nên khả dụng thì chọn bệnh nhân phù hợp nhất trong danh sách chờ, giữ chỗ slot và gửi đề xuất cho họ, **để** slot được lấp nhanh mà không cần nhân viên điều phối. | Lõi của Business Goal: tự động xác định bệnh nhân phù hợp, tăng tỷ lệ sử dụng lịch | WL-BR-01, 05, 06, 07, 09, 10, 11, 13, 14, 15, 31 | Q26 đã quyết tại A1-5: chặn thao tác của staff trên slot đang giữ (D-29) |
| US-07 | Hệ thống | **Là** hệ thống, **tôi muốn** khi đề xuất bị từ chối hoặc hết hạn thì chuyển sang ứng viên kế tiếp, và khi hết ứng viên thì trả slot về trạng thái công khai, **để** slot không bị treo và không bị bỏ trống. | Không để slot chết; công bằng với người kế tiếp | WL-BR-11, 12, 17, 18, 19, 25 | — |

#### Patient

| ID | Actor | User Story | Business Value | Luật liên quan | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-08 | Patient | **Là** bệnh nhân trong danh sách chờ, **tôi muốn** thấy đề xuất slot dành cho tôi cùng thời hạn còn lại, **để** quyết định kịp trước khi hết hạn. | Bệnh nhân biết có slot mà không cần chờ cuộc gọi | WL-BR-20, 22, 25 | Bệnh nhân phải tự mở ứng dụng mới thấy (không có push), đã chấp nhận ở R-02 |
| US-09 | Patient | **Là** bệnh nhân, **tôi muốn** chấp nhận hoặc từ chối đề xuất trong thời hạn, **để** có lịch khám mà không phải tự tìm và đặt lại, hoặc nhường slot mà vẫn giữ chỗ trong hàng chờ. | Lấp slot; bệnh nhân không bị phạt khi giờ không hợp | WL-BR-08, 16, 17, 18, 24 | — |
| US-10 | Patient | **Là** bệnh nhân, **tôi muốn** xem kết quả các đề xuất đã qua (đã nhận, hết hạn, bị hủy), **để** biết chuyện gì đã xảy ra với từng đề xuất. | Minh bạch, giảm câu hỏi gửi tới staff | WL-BR-20 | — |
| US-11 | Patient | **Là** bệnh nhân, **tôi muốn** xem các mục chờ của mình (chuyên khoa, trạng thái), **để** biết mình đang được xếp chờ ở đâu. | Trải nghiệm bệnh nhân; không lộ vị trí trong hàng | WL-BR-21, 22 | — |

---

### 2. Các User Story ngoài phạm vi MVP (giữ để A1-6 xếp loại)

| ID | Actor | User Story | Business Value | Lý do chưa vào MVP | Assumption / Open Question |
| --- | --- | --- | --- | --- | --- |
| US-12 | Patient | **Là** bệnh nhân, **tôi muốn** tự đăng ký vào danh sách chờ, **để** không phải nhờ nhân viên. | Giảm việc cho staff | D-06: chỉ staff thêm | Mức ưu tiên ai gán khi bệnh nhân tự đăng ký? |
| US-13 | Patient | **Là** bệnh nhân, **tôi muốn** tự rút khỏi danh sách chờ, **để** không nhận đề xuất khi đã khám nơi khác. | Giảm đề xuất vô ích | D-18: chỉ staff gỡ | — |
| US-14 | Patient | **Là** bệnh nhân, **tôi muốn** đặt khung ngày/buổi mong muốn cho mục chờ, **để** chỉ nhận đề xuất vào giờ tôi đi được. | Giảm tỷ lệ từ chối | D-23: không trong MVP; thuộc nhóm dự kiến / có thể thực hiện khi phát triển hoặc mở rộng sản phẩm | — |
| US-15 | Patient | **Là** bệnh nhân đã có lịch khám muộn, **tôi muốn** được đề xuất dời lên slot sớm hơn khi có slot trống, **để** được khám sớm hơn. | Đúng nghĩa “Rescheduling”; tăng sử dụng slot | S-02: nhánh rescheduling xếp sau MVP; cần chức năng đổi lịch chưa có | **Open Q37:** “Rescheduling” có phải nghĩa này không? |
| US-16 | Hệ thống | **Là** hệ thống, **tôi muốn** khi bác sĩ thay đổi lịch làm việc thì đề xuất slot khác cho các bệnh nhân bị ảnh hưởng, **để** không bệnh nhân nào mất lịch mà không được sắp xếp lại. | Xử lý nguyên nhân thứ hai gây slot trống (WB-2) | S-02: xếp sau MVP; hệ thống chưa có khái niệm “bác sĩ đổi lịch” ngoài staff sửa slot | **Open Q37**; **Open Q26** |
| US-17 | Doctor | **Là** bác sĩ, **tôi muốn** được thông báo khi lịch của tôi được lấp hoặc thay đổi, **để** chuẩn bị cho buổi khám. | WB-2 ghi “lịch đã xác nhận phải thông báo bác sĩ” | S-03, D-17: bác sĩ không có tài khoản, không có thông báo | **Open Q28** |
| US-18 | Quản lý bệnh viện / Admin | **Là** quản lý bệnh viện, **tôi muốn** xem các chỉ số lấp slot (tỷ lệ lấp, thời gian lấp, tỷ lệ chấp nhận), **để** đánh giá hiệu quả và đặt ngưỡng mục tiêu. | Đo Success Criteria | D-21: không xây dashboard; S-03: không có vai trò admin | D-26: ngưỡng đặt sau 4 tuần baseline |
| US-19 | Patient | **Là** bệnh nhân, **tôi muốn** nhận đề xuất qua SMS hoặc email, **để** không bỏ lỡ khi không mở ứng dụng. | Giảm đề xuất hết hạn | D-17: ngoài phạm vi; cần dependency mới (nguyên tắc II) | — |

---

### 3. Truy vết: luật mới → User Story

Mọi luật WL-BR có ít nhất một User Story; không US nào dùng luật chưa được xác nhận.

| Luật | US | Luật | US | Luật | US |
| --- | --- | --- | --- | --- | --- |
| WL-BR-01 | US-06 | WL-BR-11 | US-06, 07 | WL-BR-21 | US-04, 11 |
| WL-BR-02 | US-01 | WL-BR-12 | US-07 | WL-BR-22 | US-02, 08, 11 |
| WL-BR-03 | US-01 | WL-BR-13 | US-06 | WL-BR-23 | US-03 |
| WL-BR-04 | US-01 | WL-BR-14 | US-06 | WL-BR-24 | US-09 |
| WL-BR-05 | US-06 | WL-BR-15 | US-06 | WL-BR-25 | US-07, 08 |
| WL-BR-06 | US-06 | WL-BR-16 | US-05, 09 | WL-BR-26 | US-03 |
| WL-BR-07 | US-06 | WL-BR-17 | US-07, 09 | WL-BR-27 | US-14 (ngoài MVP) |
| WL-BR-08 | US-09 | WL-BR-18 | US-07, 09 | WL-BR-28 | US-04 |
| WL-BR-09 | US-06 | WL-BR-19 | US-05, 07 | WL-BR-29 | US-01 |
| WL-BR-10 | US-06 | WL-BR-20 | US-02, 05, 08, 10 | WL-BR-30 | US-03 |
| WL-BR-31 | US-06, 20 | WL-BR-32 | US-02 | WL-BR-33 | US-04, 07 |

---

### 4. Kết quả tự kiểm (Human checkpoint của WB-2, bước 3)

| Câu hỏi checkpoint [WB2] | Kết quả |
| --- | --- |
| Actor đã rõ ràng | Có. Mỗi US đúng một actor trong S-03; Doctor và Admin chỉ xuất hiện ở mục 2 |
| Nhu cầu không bị trộn với giải pháp kỹ thuật | Có. Không US nào nhắc API, bảng, polling hay tác vụ quét. “Giữ chỗ slot” trong US-06 là luật nghiệp vụ (WL-BR-14), không phải chi tiết kỹ thuật |
| Giá trị nghiệp vụ đã được thể hiện | Có. Mỗi US có cột Business Value nối về Business Goal |
| Không chứa Business Rule chưa được xác nhận | Có. Luật dùng đều là WL-BR đã chốt; chỗ còn mở ghi rõ (US-03, US-06, US-14 → 17) |
| Có thể phát triển và kiểm thử độc lập | Phần lớn có. **Ngoại lệ:** US-07, US-08, US-09 cần US-06 tạo đề xuất trước; khi kiểm thử độc lập phải dựng sẵn đề xuất làm dữ liệu đầu vào |
| Không trùng lặp với User Story khác | Có. US-06 (chọn và gửi) và US-07 (chuyển tiếp và kết thúc) tách theo hai sự kiện khác nhau; US-08 (xem) và US-09 (phản hồi) tách theo mục tiêu |
| Phù hợp với phạm vi phiên bản hiện tại | Có. 12 US ở mục 1 (gồm US-20 thêm sau A1-5) nằm trong In Scope; 8 US ở mục 2 khớp Out of Scope của Canvas |
| Phê duyệt User Story Backlog trước khi xây dựng AC | **Đã phê duyệt** (Human, checkpoint A1-3, 2026-11-25) |

**Ba US sẽ viết AC theo P-02:** US-06 (hệ thống chọn ứng viên và gửi đề xuất) · US-09 (bệnh nhân phản hồi đề xuất) · US-01 (staff thêm bệnh nhân vào danh sách chờ).

---

## Acceptance Criteria

> **Bước:** WB-2 Activity 1 · Bước 4 · **Ngày:** 2026-11-25 · **Trạng thái:** Human đã duyệt tại checkpoint A1-4 (2026-12-01), kèm 5 chỉnh sửa (xem cuối file). 29 AC (thêm AC-06.12 sau A2-5.1)
> **US được chọn (P-02):** US-06, US-09, US-01. Luật nguồn: `BusinessRules.md`. Giá trị thời gian theo D-02 (15 phút), D-03 (30 phút), giờ Việt Nam (D-05).

### US-06 · Hệ thống chọn ứng viên và gửi đề xuất khi slot trống

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-06.1 | Happy Path | Slot của bác sĩ Tim mạch bắt đầu sau 2 giờ; hàng chờ Tim mạch có A (urgent, vào lúc 08:00) và B (normal, 07:00), cả hai không trùng giờ | Lịch đang giữ slot bị hủy | Đề xuất được tạo cho A, hạn = lúc tạo + 15 phút; slot chuyển *booked* không có lịch hẹn; A thấy đề xuất | WL-BR-01, 05, 12, 14 |
| AC-06.2 | Alternative | A và B cùng mức high; A vào hàng chờ 08:00, B 07:00 | Slot trống | Đề xuất cho B (vào sớm hơn) | WL-BR-05 |
| AC-06.3 | Exception | Hàng chờ của chuyên khoa không có ai phù hợp | Slot trống | Không tạo đề xuất; slot giữ *available*; staff thấy “không có ứng viên phù hợp” | WL-BR-19 |
| AC-06.4 | Timeout (sát giờ) | Slot bắt đầu sau 20 phút | Lịch bị hủy | Không tạo đề xuất; slot về *available* | WL-BR-11 |
| AC-06.5 | Conflict | A (urgent) có lịch hoạt động trùng giờ slot; B (high) không trùng | Slot trống | A bị bỏ qua; đề xuất cho B | WL-BR-07 |
| AC-06.6 | Alternative | A đã ghi bác sĩ mong muốn X; slot thuộc bác sĩ Y cùng chuyên khoa | Slot trống | A không được chọn; xét người kế | WL-BR-06 |
| AC-06.7 | Alternative | Staff tạo slot mới | Slot mới được lưu | Không tạo đề xuất | WL-BR-01 |
| AC-06.8 | Alternative | Hai slot (09:00 và 10:00) cùng đang chờ xử lý trong một lượt chọn ứng viên; A đứng đầu | Hệ thống chạy lượt xử lý | A nhận đề xuất slot 09:00; slot 10:00 đề xuất cho người kế (A đang giữ 1 đề xuất). Slot trống ở lượt sau được xử lý theo thứ tự đến | WL-BR-09, 10 (D-37) |
| AC-06.9 | Conflict (staff) | Slot đang được giữ cho đề xuất của A | Staff mở lại, chặn giờ hoặc đổi giờ slot | Lỗi 409 “khung giờ đang được giữ cho một đề xuất”; slot và đề xuất không đổi | WL-BR-31 |
| AC-06.10 | Alternative | A đang giữ đề xuất; B là người kế | Staff gỡ mục chờ của A | Đề xuất của A bị hủy; đề xuất mới cho B | WL-BR-33 |
| AC-06.11 | Alternative (sự kiện kích hoạt) | Hàng chờ có A phù hợp; slot bắt đầu sau 2 giờ | (a) Một lịch **đã xác nhận** trên slot bị hủy; hoặc (b) staff **mở lại** slot đang chặn | Cả hai trường hợp: đề xuất được tạo cho A như AC-06.1 | WL-BR-01 |

### US-09 · Bệnh nhân phản hồi đề xuất

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-09.1 | Happy Path | A có đề xuất còn hạn | A chấp nhận, chọn “online” | Tạo lịch *booked* type online cho A; slot có lịch; mục chờ của A “đã xếp lịch”; staff thấy lịch có đánh dấu nguồn danh sách chờ | WL-BR-16, 20 |
| AC-09.2 | Alternative (từ chối) | A có đề xuất còn hạn; B là người kế | A từ chối | Đề xuất của A “declined”; A vẫn ở hàng chờ; đề xuất mới cho B; A không bao giờ được đề xuất lại slot này | WL-BR-17 |
| AC-09.3 | Timeout | Đề xuất của A tạo lúc 10:00 (hạn 10:15), A không phản hồi | Thời gian trôi qua hạn | Chậm nhất 60 giây sau hạn (trước 10:16): đề xuất ở trạng thái “expired” và đã có đề xuất mới cho người kế | WL-BR-12, 17, 25, NFR-02 |
| AC-09.4 | Exception (sau hạn) | Đề xuất của A đã quá hạn, tác vụ quét chưa chạy | A bấm chấp nhận | Từ chối với lỗi “Đề xuất đã hết hạn”; không tạo lịch; chuyển người kế | WL-BR-18 |
| AC-09.5 | Conflict | Trong lúc chờ, A tự đặt một lịch khác trùng giờ slot | A chấp nhận | Từ chối với lỗi trùng giờ; không tạo lịch; chuyển người kế | WL-BR-08 |
| AC-09.6 | Slot không còn khả dụng (gửi trùng) | A có đề xuất còn hạn | A gửi chấp nhận hai lần gần như đồng thời | Đúng một lần thành công; lần còn lại nhận lỗi rõ ràng; slot có đúng một lịch | WL-BR-24, HT-BR-07 |
| AC-09.7 | Dữ liệu không hợp lệ | A có đề xuất còn hạn | A chấp nhận với hình thức khám “abc” | Lỗi 400; không tạo lịch; đề xuất vẫn chờ | WL-BR-16 |
| AC-09.8 | Exception (quyền) | Đề xuất thuộc A | B gửi chấp nhận đề xuất của A | Bị từ chối (không đủ quyền); đề xuất không đổi | WL-BR-22 |
| AC-09.9 | Slot không còn khả dụng (tranh chấp) | Đề xuất của A vừa chạm hạn, hoặc staff đang hủy đề xuất | A chấp nhận đúng lúc tác vụ quét đánh dấu hết hạn / staff hủy | Chỉ một kết quả thắng: hoặc lịch được tạo và đề xuất “accepted”, hoặc đề xuất “expired”/“cancelled” và A nhận lỗi. Không bao giờ có cả hai; slot có tối đa một lịch | WL-BR-18, 24, 31 |

> **Ghi chú về tình huống bắt buộc “hai bệnh nhân chấp nhận cùng một slot”:** theo WL-BR-15, mỗi slot chỉ có tối đa một đề xuất đang chờ, nên hai bệnh nhân khác nhau không thể cùng giữ đề xuất cho một slot. Tình huống này bị chặn ngay từ thiết kế; các tranh chấp còn lại là AC-09.6 và AC-09.9.

### US-01 · Staff thêm bệnh nhân vào danh sách chờ

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-01.1 | Happy Path | Bệnh nhân An có tài khoản, chưa chờ ở Tim mạch | Staff thêm An, Tim mạch, mức urgent, ghi chú | Mục chờ được tạo, trạng thái đang chờ, lưu người tạo và thời điểm | WL-BR-02, 04, 23 |
| AC-01.2 | Alternative | Như trên | Staff thêm kèm bác sĩ mong muốn | Mục chờ lưu bác sĩ mong muốn | WL-BR-02, 06 |
| AC-01.3 | Exception (trùng) | An đã có mục đang chờ ở Tim mạch | Staff thêm An vào Tim mạch lần nữa | Bị từ chối, báo đã có mục đang chờ | WL-BR-03 |
| AC-01.4 | Dữ liệu không hợp lệ | — | Staff gửi mức ưu tiên “cao lắm” | Lỗi 400 tiếng Việt; không tạo mục | WL-BR-04 |
| AC-01.5 | Exception (không tài khoản) | Bệnh nhân có hồ sơ nhưng không có tài khoản | Staff thêm | Bị từ chối | WL-BR-29 |
| AC-01.6 | Exception (quyền) | Người gọi là bệnh nhân | Gửi yêu cầu thêm mục chờ | 403 “Không đủ quyền” | WL-BR-02, HT-BR-03 |
| AC-01.7 | Timeout / Conflict | Không áp dụng: thêm mục chờ không có thời hạn hay tranh chấp slot | — | — | — |
| AC-01.8 | Dữ liệu không hợp lệ | — | Staff gửi thiếu bệnh nhân hoặc thiếu chuyên khoa | Lỗi 400 “Thiếu <tên trường>”; không tạo mục | WL-BR-02 |

**Cập nhật sau checkpoint A1-5:** thêm AC-06.9 (D-29, staff thao tác trên slot đang giữ) và AC-06.10 (D-33, gỡ mục chờ đang giữ đề xuất).

**Cập nhật sau checkpoint A1-4 (Human duyệt, 2026-12-01):**
- Viết lại AC-09.6 và thêm AC-09.9: bản cũ mâu thuẫn với WL-BR-15 (hai bệnh nhân không thể cùng giữ đề xuất một slot).
- Thêm AC-06.11: phủ hai sự kiện kích hoạt còn thiếu (hủy lịch đã xác nhận, staff mở lại slot).
- AC-09.3 đo bằng NFR-02 (≤ 60 giây sau hạn) thay cho mốc chính xác.
- Tách AC-01.4 thành AC-01.4 và AC-01.8.
- Câu chữ chính xác của thông báo lỗi sẽ chốt trong API & Event Catalogue (Activity 2); câu trong bảng chỉ là nội dung mong đợi.

**Cập nhật sau checkpoint A2-5.1 (2026-12-01):** AC-06.8 ghi rõ nghĩa “cùng lúc” (D-37). Thêm AC-06.12 cho WL-BR-31 đã sửa (D-35).

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-06.12 | Alternative (staff hủy đề xuất) | Slot đang giữ cho đề xuất của A; B là người kế | Staff hủy đề xuất của A | Đề xuất `cancelled`; chuỗi dừng (**không** đề xuất cho B); slot về *available*; sau đó staff chặn giờ được | WL-BR-31 (D-35) |

**Yêu cầu phi chức năng dùng trong AC (D-34, Human chốt từ R-06):** NFR-01: bệnh nhân thấy đề xuất mới trong ≤ 30 giây kể từ khi được tạo. NFR-02: đề xuất quá hạn được xử lý (đánh dấu hết hạn, chuyển người kế) trong ≤ 60 giây sau hạn.

---

## Requirement Review Report

> **Bước:** WB-2 Activity 1 · Bước 5 · **Ngày:** 2026-11-25 · **Trạng thái:** Đã qua checkpoint A1-5. AI chỉ nêu vấn đề và đề xuất (theo WB-2); 7 mục ☑ được Human quyết ngày 2026-11-25 (“theo đề xuất”), mã D-27 → D-33.

| ID | Loại | Mô tả | Mức độ | Đề xuất xử lý | Human cần quyết định | Human quyết |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | Conflict | WB-2 ghi hệ thống đã có đổi lịch, thông báo, Admin, luật chống trùng giờ, thông báo bác sĩ; code không có (AS-01 → AS-07) | High | Giữ S-01: code là nguồn sự thật; hỏi giảng viên xác nhận | ☑ | Theo đề xuất. **D-27**. Việc mở: học viên hỏi giảng viên |
| R-02 | Conflict | D-22 bắt buộc ghi chú “tình trạng / lý do sửa” ưu tiên, nhưng D-20 cấm ghi chú chứa chẩn đoán | Medium | Lý do chọn từ danh sách cố định (nặng lên / nhẹ đi / theo chỉ định bác sĩ / khác) + ghi chú ngắn không chẩn đoán | ☑ | Theo đề xuất. **D-28** → WL-BR-30 |
| R-03 | Missing | Staff mở lại / chặn giờ / đổi giờ slot đang giữ cho đề xuất chưa có luật (Q26) | High | Chặn thao tác (409) khi slot đang giữ; muốn đổi thì staff hủy đề xuất trước | ☑ | Theo đề xuất. **D-29** → WL-BR-31, US-20 |
| R-04 | Conflict | Luồng đặt lịch chủ động vẫn cho đặt trùng giờ, trong khi luồng đề xuất chặn trùng (Q24) | Medium | Giữ nguyên trong MVP (nguyên tắc I); ghi nợ kỹ thuật | ☑ | Theo đề xuất. **D-30**: nợ kỹ thuật |
| R-05 | Ambiguous | Nghĩa của “Rescheduling” chưa xác nhận (Q37); US-15, US-16 dựa trên phỏng đoán | Medium | Hỏi PO; giữ US-15/16 ngoài MVP | ☑ | Theo đề xuất. **D-31**. Q37 vẫn Open, chờ PO |
| R-06 | Missing (NFR) | Chưa có yêu cầu độ trễ: bệnh nhân thấy đề xuất sau bao lâu | Low | Ghi NFR: thấy ở lần cập nhật kế tiếp (≤ 30 giây); tác vụ quét xử lý hết hạn ≤ 60 giây | (phát sinh ở A1-4) | Theo đề xuất. **D-34** → NFR-01, NFR-02 (2026-12-01) |
| R-07 | Risk (Fairness) | Bệnh nhân không mở ứng dụng thường xuyên luôn bị hết hạn, bị “trượt” lặp lại | Medium | Chấp nhận trong MVP; staff thấy số lần hết hạn trên mục chờ | ☑ | Theo đề xuất. **D-32** → WL-BR-32 |
| R-08 | Risk (Security) | Xác thực demo giả mạo được; ai cũng có thể giả bệnh nhân khác để chấp nhận đề xuất | Medium | Kiểm tra sở hữu ở service (WL-BR-22, AC-09.8); chấp nhận giới hạn của bản demo | — | — |
| R-09 | Edge case | Bệnh nhân bị gỡ khỏi hàng chờ trong lúc đang giữ đề xuất | Low | Đề xuất bị hủy, chuyển người kế | ☑ | Theo đề xuất. **D-33** → WL-BR-33 |
| R-10 | Edge case | Lịch tạo từ đề xuất bị hủy sau đó: slot lại kích hoạt chuỗi đề xuất (WL-BR-01) | Low | Đúng ý đồ; ghi rõ trong AC ở Day 3 | — | — |
| R-11 | Dependency | US-07, 08, 09 phụ thuộc US-06 | Low | Kiểm thử dựng sẵn dữ liệu đề xuất | — | — |
| R-12 | Thiếu ngưỡng | Success Criteria chưa có ngưỡng | Low | Đã quyết D-26: đo baseline 4 tuần | — | — |

**Tóm tắt:** 12 vấn đề (2 High, 5 Medium, 5 Low); 7 mục cần Human quyết, đã quyết cả 7 (bản trước ghi nhầm là 6).

### Đã áp dụng sau checkpoint

| Quyết định | Đã sửa |
| --- | --- |
| D-28 (R-02) | BusinessRules: thêm WL-BR-30; WL-BR-26 trỏ tới WL-BR-30. UserStories: bỏ Open của US-03 |
| D-29 (R-03) | BusinessRules: thêm WL-BR-31. ClarificationLog: Q26 → Answered. UserStories: bỏ Open Q26 ở US-06, thêm US-20 (staff hủy đề xuất đang chờ). AC: thêm AC-06.9. Backlog: thêm US-20 |
| D-30 (R-04) | ClarificationLog: Q24 → Answered cho MVP (nợ kỹ thuật) |
| D-32 (R-07) | BusinessRules: thêm WL-BR-32; liên quan US-02 |
| D-33 (R-09) | BusinessRules: thêm WL-BR-33. AC: thêm AC-06.10 |
| D-27, D-31 | Không đổi requirement; hai việc cần hỏi: giảng viên (R-01), PO (R-05 / Q37) |

---

## Prioritized Backlog (MoSCoW)

> **Bước:** WB-2 Activity 1 · Bước 6 · **Ngày:** 2026-11-25
> **Cách làm:** cột “AI đề xuất” ghi trước, chỉ dựa trên Business Value, phụ thuộc, rủi ro, khả năng tái dùng API, độ phức tạp. Cột “Human quyết định” áp chính sách **P-01** của Human (chốt trong workbook). 7 dòng P-01 không nói rõ (US-03, 05, 08, 11, 14, 18, 20) do AI suy ra rồi Human xác nhận.
> **Trạng thái:** Human đã xác nhận toàn bộ bảng tại checkpoint A1-6 (2026-11-25).

| User Story | AI đề xuất | Human quyết định | Lý do |
| --- | --- | --- | --- |
| US-01 Staff thêm vào hàng chờ | Must | Must | Không có thì hàng chờ trống |
| US-02 Staff xem danh sách & trạng thái | Must | **Should** | AI: staff cần theo dõi ngay. Human (P-01): luồng lõi chạy được không cần màn hình theo dõi |
| US-03 Staff sửa ưu tiên kèm lý do | Should | Should | Còn vướng R-02 |
| US-04 Staff gỡ mục chờ | Should | Should | Có thể làm tay qua dữ liệu trong MVP |
| US-05 Staff nhận biết lịch từ hàng chờ / slot không ứng viên | Could | Should | Human: cần để xác nhận lịch kịp thời |
| US-06 Hệ thống chọn & gửi đề xuất | Must | Must | Lõi Business Goal |
| US-07 Hệ thống chuyển người kế / trả slot | Must | Must | Không có thì slot treo |
| US-08 Bệnh nhân xem đề xuất | Must | Must | Không thấy thì không phản hồi được |
| US-09 Bệnh nhân chấp nhận / từ chối | Must | Must | Lấp slot |
| US-10 Bệnh nhân xem kết quả đã qua | Could | Should | Human (P-01) xếp Should |
| US-11 Bệnh nhân xem mục chờ của mình | Should | **Could** | Human (P-01): ít ảnh hưởng luồng lõi |
| US-20 Staff hủy đề xuất đang chờ | Should | Should | Thêm sau A1-5 (hệ quả D-29): không có thì staff không chỉnh được slot đang giữ. Mức Human suy ra từ D-29, Human đã xác nhận |
| US-12 Tự đăng ký hàng chờ | Won't | Could | P-01 |
| US-13 Tự rút khỏi hàng chờ | Could | Could | — |
| US-14 Khung ngày/buổi mong muốn | Won't | Could | D-23: nhóm dự kiến / có thể thực hiện |
| US-15 Dời lịch sớm hơn | Should | **Won't** | AI: đúng nghĩa “Rescheduling”. Human (P-01, S-02): ngoài MVP, chờ Q37 |
| US-16 Xử lý khi bác sĩ đổi lịch | Could | Won't | P-01 |
| US-17 Thông báo bác sĩ | Won't | Won't | Bác sĩ không có tài khoản |
| US-18 Xem chỉ số | Could | Won't | D-21 không xây dashboard |
| US-19 SMS/email | Won't | Won't | D-17 |

**Must Have cho MVP:** US-01, US-06, US-07, US-08, US-09.

### Câu hỏi thảo luận (WB-2)

1. **AI và Human có lựa chọn khác nhau không?** Có, 8/19 dòng (US-02, 05, 10, 11, 12, 14, 15, 18).
2. **Nguyên nhân:** AI chấm theo giá trị chung (US-15 khớp tên tính năng “Rescheduling”), còn Human chấm theo phạm vi MVP đã cam kết, nguồn lực 1 sprint và các câu hỏi chưa xác nhận.
3. **Quyết định phụ thuộc giá trị nghiệp vụ mà AI khó tự xác định:** dời lịch sớm hơn (US-15) có đáng làm ngay không; bệnh nhân tự đăng ký (US-12) có hợp quy trình bệnh viện không.
4. **US AI đánh giá cao nhưng nhóm chưa nên làm:** US-15 (AI: Should, Human: Won't) và US-02 (AI: Must, Human: Should).

---

# PHẦN B · ACTIVITY 2

---

## Báo cáo Activity 2 — AI-Driven Architecture and System Design

> Bài cá nhân · 2026-12-01 · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)
> Chi tiết: `../design-context/` (ImpactAnalysis, ArchitectureAlternatives, ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition, SecurityReliabilityReview, TraceabilityReview)

### 1. Requirement Impact: chức năng mới ảnh hưởng hệ thống thế nào

- **Module bị ảnh hưởng nhiều nhất:**
  1. **Luồng hủy lịch** (`appointments.routes`): thêm lời gọi Offer Engine **sau** khi giao dịch hủy đã commit; request/response không đổi.
  2. **Sửa slot** (`slotService.updateSlot`): thay đổi duy nhất chạm hợp đồng cũ. Thêm 409 khi slot đang giữ cho đề xuất, và đưa vào giao dịch có khóa dòng (sửa luôn khe hở HT-GAP-10).
  3. **Giao diện** staff và bệnh nhân: thêm màn hình danh sách chờ, thẻ đề xuất có đếm ngược.
- **Tái sử dụng:** repository slot / lịch hẹn / user, mẫu giao dịch khóa dòng, unique index “một lịch / một slot”, middleware xác thực và phân quyền, trạng thái *booked* của slot để giữ chỗ.
- **Bổ sung:** 4 bảng (mục chờ, lịch sử ưu tiên, chuỗi đề xuất, đề xuất), Offer Engine, waitlist service, 2 repository, tác vụ quét, 11 API mới.

### 2. Architecture Decision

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

### 3. Interaction Flow quan trọng nhất

Hủy lịch → route gọi Engine → khóa slot, kiểm lead time 30 phút, chọn ứng viên (ưu tiên → thời điểm vào hàng chờ → mã) → tạo đề xuất hạn 15 phút, giữ slot → bệnh nhân thấy qua polling → chấp nhận: khóa slot → khóa đề xuất → kiểm sở hữu, hạn, trùng giờ → tạo lịch *booked*, đóng chuỗi → staff xác nhận như cũ. Có 15 luồng ngoại lệ (từ chối, hết hạn, chấp nhận sau hạn, trùng giờ, tranh chấp, hết ứng viên, staff hủy đề xuất…), mỗi luồng trỏ về AC.

### 4. AI Review Findings

| AI phát hiện | Nhóm có đồng ý? | Điều chỉnh |
| --- | --- | --- |
| Đọc code thấy luật “chặn staff thao tác trên slot đang giữ” buộc phải sửa endpoint cũ `PUT /api/slots/:id` (Activity 1 chưa lộ ra) | Đồng ý | Chấp nhận sửa tối thiểu: thêm 409, đưa vào giao dịch (K-07) |
| Luật WL-BR-31 do chính AI viết ở Activity 1 mâu thuẫn mục đích: staff hủy đề xuất mà chuỗi lại chuyển người kế, giữ slot ngay | Đồng ý | Sửa luật: staff hủy đề xuất thì dừng chuỗi, slot về trống (D-35); thêm AC-06.12 |
| AC cũ “hai bệnh nhân cùng chấp nhận một slot” mâu thuẫn với luật “mỗi slot một đề xuất đang chờ” | Đồng ý | Viết lại AC-09.6, thêm AC-09.9; tình huống bắt buộc của WB-2 bị chặn ngay từ thiết kế |
| Code không phân biệt slot *booked* do staff chặn hay do đang giữ | Đồng ý | Thêm thực thể “chuỗi đề xuất” thay vì sửa bảng `slots` |
| Bệnh nhân urgent có thể mất slot vì không có thông báo đẩy | Chấp nhận rủi ro | Giữ trong MVP; staff thấy số lần hết hạn để chủ động gọi (D-36) |

### 5. AI Developer đã đủ ngữ cảnh để phát triển chưa?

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

---

## Impact Analysis

> **Bước:** WB-2 Activity 2 · Bước 1 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft (không phải điểm dừng; Human xem ở checkpoint A2-3)
> **Nguồn:** [RC] Requirement Context (`../requirement-context/`) · [BC] `context/boi-canh-chung/` · [Code] đọc trực tiếp `src/` ngày 2026-12-01
> **Quy tắc:** không đề xuất kiến trúc ở bước này; không tạo requirement mới; thiếu thông tin ghi “Cần xác nhận”.

---

### 1. Task-specific Context

Chỉ lấy phần liên quan trực tiếp tới việc phân tích tác động.

| Nhóm | Lấy gì | Từ đâu |
| --- | --- | --- |
| User Story | 5 US Must: US-01, 06, 07, 08, 09. US Should có ảnh hưởng dữ liệu: US-02, 03, 04, 05, 10, 20 | [RC] PrioritizedBacklog |
| Acceptance Criteria | 28 AC của US-06, US-09, US-01 | [RC] AcceptanceCriteria |
| Business Rules | WL-BR-01 → 33; HT-BR-03, 05, 06, 07, 09, 10, 12, 15, 16 | [RC] BusinessRules |
| NFR | NFR-01 (thấy đề xuất ≤ 30 giây), NFR-02 (xử lý hết hạn ≤ 60 giây) | [RC] AC, D-34 |
| Module / service hiện có | `appointmentService` (đặt, hủy trong giao dịch có khóa dòng), `slotService` (sửa slot, **không** giao dịch), 4 repository, `server.js` (khởi động), `public/js/views/*` | [Code] [BC 06] |
| API hiện có | 16 endpoint; liên quan: HT-API-11 `PUT /api/slots/:id`, HT-API-12 `POST /api/appointments`, HT-API-14 `GET /api/appointments`, HT-API-16 `POST /api/appointments/:id/cancel` | [BC 05] |
| Dữ liệu hiện có | `slots.status` ∈ {available, booked}; `appointments` + unique index `one_active_appointment_per_slot`; `patients` không có dữ liệu y tế; `users.patient_id` | [BC 04] |
| Ràng buộc | Nguyên tắc I–VIII; không dependency mới; không giữ state trong bộ nhớ; lỗi tiếng Việt; múi giờ D-05 | [BC 10] [RC] Canvas |
| Open Question | Q28 (thông báo bác sĩ), Q37 (nghĩa Rescheduling), ngoài MVP, không ảnh hưởng thiết kế MVP | [RC] ClarificationLog |

---

### 2. Phát hiện quan trọng khi đọc code

| ID | Phát hiện | Bằng chứng | Ảnh hưởng |
| --- | --- | --- | --- |
| F-01 | Hủy lịch đặt slot về *available* **bên trong** giao dịch của `cancelAppointment`; service trả về sau commit | `appointmentService.js:54–80` | Điểm móc kích hoạt (WL-BR-01 a, b) phải nằm **sau** lời gọi service, tức ở tầng route (K-02, nguyên tắc III) |
| F-02 | `updateSlot` cho mở lại slot khi **không có lịch hoạt động**; kiểm tra rồi ghi ở hai lệnh, không giao dịch (HT-GAP-10) | `slotService.js:28–49` | Slot đang giữ cho đề xuất (WL-BR-14) có trạng thái *booked* nhưng **không có lịch hẹn**, nên hiện tại staff mở lại được ngay. Muốn thực thi WL-BR-31 thì **phải sửa `updateSlot`**, tức thêm một trường hợp 409 mới cho `PUT /api/slots/:id`. Điều này chạm nguyên tắc I (giữ nguyên hợp đồng endpoint cũ). **Cần Human quyết ở A2-3** |
| F-03 | `bookAppointment` yêu cầu slot *available*; slot đang giữ là *booked* | `appointmentService.js:15–17` | Chấp nhận đề xuất **không** dùng lại được `bookAppointment`; cần luồng tạo lịch riêng, dùng lại `appointmentRepository.create` và cùng mẫu giao dịch + khóa dòng |
| F-04 | `bookAppointment` đổi âm thầm `type` sai thành `in_person` | `appointmentService.js:9` | Luồng chấp nhận phải tự kiểm tra `type` và trả 400 (WL-BR-16, AC-09.7), không dùng lại cách cũ |
| F-05 | `server.js` chỉ gọi `start()` khi chạy trực tiếp; test import `app` mà không gọi `start()` | `server.js:51–64` | Tác vụ nền đặt trong `start()` sẽ không chạy trong 14 test cũ. Vẫn nên có công tắc env (HT-GAP-13) |
| F-06 | Không có trường nào ghi lý do slot *booked*: do staff chặn hay do giữ cho đề xuất | `migrate.js` (slots) | Phân biệt “slot đang giữ” phải dựa vào việc có đề xuất *pending* của slot đó (đọc bảng đề xuất), không dựa vào `slots.status` |
| F-07 | Hệ thống không có tác vụ nền, không có thông báo, không có cột ưu tiên | [BC 01 §4] | Tác vụ quét, danh sách chờ, đề xuất đều là thành phần **mới** |

---

### 3. Impact Matrix

| Requirement | Module / Component Impact | Loại thay đổi | API / Data liên quan | Mức độ |
| --- | --- | --- | --- | --- |
| US-01 / AC-01.1–01.8 · WL-BR-02, 03, 04, 29 | Thành phần quản lý danh sách chờ (staff thêm mục) | **New** | API mới: thêm mục chờ (staff). Dữ liệu mới: mục chờ (bệnh nhân, chuyên khoa, bác sĩ mong muốn, mức ưu tiên, ghi chú, trạng thái, thời điểm vào, người tạo) + ràng buộc duy nhất (bệnh nhân, chuyên khoa) khi đang chờ. Đọc `patients`, `users`, `specializations`, `doctors` | High |
| US-01 · WL-BR-29 | Kiểm tra bệnh nhân có tài khoản | **Reuse** `userRepository` (hoặc truy vấn mới cùng repository) | `users.patient_id` | Low |
| US-02, 05 · WL-BR-20, 32 | Xem danh sách chờ, trạng thái đề xuất, số lần hết hạn | **New** (API + màn hình staff); **Extend** `public/js/views/staff.js` | API mới: danh sách chờ (staff) | Medium |
| US-03 · WL-BR-26, 30 | Sửa mức ưu tiên kèm lý do | **New** | API mới; dữ liệu: lịch sử sửa (lý do, người, thời điểm) | Medium |
| US-04 · WL-BR-21, 33 | Gỡ mục chờ; hủy đề xuất đang giữ nếu có | **New** | API mới | Medium |
| US-06 / AC-06.1–06.11 · WL-BR-01, 05, 06, 07, 09, 10, 11, 13, 14, 15 | Chọn ứng viên và tạo đề xuất (Offer Engine) | **New** | Dữ liệu mới: đề xuất (slot, mục chờ, bệnh nhân, trạng thái, hạn, thời điểm) + ràng buộc duy nhất “một đề xuất pending mỗi slot”. Đọc `slots`, `doctors`, `appointments` (trùng giờ) | High |
| US-06 · WL-BR-14 | Giữ chỗ slot: đổi `slots.status` available ↔ booked | **Reuse** `slotRepository.findForUpdate`, `updateStatus` | `slots.status` (không đổi CHECK) | High (đồng thời) |
| US-06 · WL-BR-01 (a, b) · F-01 | Móc kích hoạt sau khi hủy lịch | **Extend** `routes/appointments.routes.js` (gọi thêm sau `cancelAppointment`) | HT-API-16: request/response **không đổi** | High (đụng luồng đang chạy) |
| US-06 · WL-BR-01 (c) | Móc kích hoạt khi staff mở lại slot | **Extend** `routes/doctors.routes.js` (`PUT /slots/:id`) | HT-API-11: request/response không đổi | High |
| WL-BR-31 · AC-06.9 · F-02 | Chặn staff mở lại / chặn giờ / đổi giờ slot đang giữ | **Modify** `slotService.updateSlot` (thêm kiểm tra có đề xuất pending) | HT-API-11: **thêm một trường hợp 409 mới**. Cần xác nhận | High (hợp đồng cũ) |
| US-07 / AC-09.2–09.3 · WL-BR-11, 12, 17, 18, 19, 25 | Chuyển người kế, kết thúc chuỗi, trả slot | **New** (Offer Engine) | Dữ liệu đề xuất; `slots.status` | High |
| NFR-02 · WL-BR-18, 25 | Tác vụ quét đề xuất hết hạn | **New**; **Extend** `server.js` `start()` để khởi động | Env mới: chu kỳ quét, công tắc bật/tắt, hạn phản hồi, múi giờ | Medium |
| US-08 · NFR-01 · WL-BR-20, 22 | Bệnh nhân xem đề xuất của mình (polling) | **New** API; **Extend** `public/js/views/patient.js` | API mới: đề xuất của tôi | Medium |
| US-09 / AC-09.1–09.9 · WL-BR-08, 16, 18, 24 · F-03, F-04 | Chấp nhận / từ chối đề xuất | **New** (luồng tạo lịch riêng); **Reuse** `appointmentRepository.create`, khóa dòng slot, unique index | API mới: chấp nhận, từ chối. Ghi `appointments` (status booked) | High (đồng thời) |
| US-09 · AC-09.8 · WL-BR-22 | Kiểm tra quyền sở hữu đề xuất | **New** ở tầng service; **Reuse** `demoAuth`, `requireRole` | — | High (bảo mật) |
| US-05 · WL-BR-20 | Đánh dấu nguồn của lịch hẹn tạo từ danh sách chờ | **Cần xác nhận cách làm**: suy ra từ bảng đề xuất (không đổi `appointments`) hay thêm cột vào `appointments` | HT-API-14: nếu thêm trường vào response là đổi hợp đồng | Medium |
| US-20 · WL-BR-31 | Staff hủy đề xuất đang chờ | **New** API | — | Medium |
| Toàn bộ · WL-BR-13 | Múi giờ cho phép so “giờ khám” với “hiện tại” | **New** (chỉ trong luật mới) | `slots.date + start_time` theo Asia/Ho_Chi_Minh | Medium |
| Toàn bộ | Migration thêm bảng và chỉ mục | **Extend** `src/db/migrate.js` (chỉ thêm, idempotent) | Không sửa bảng cũ | Medium |
| Toàn bộ | Dữ liệu mẫu cho danh sách chờ | **Extend** `src/db/seed.js`, **không** ghi đè dữ liệu người dùng (HT-GAP-01) | — | Low |

---

### 4. Business flow và integration point bị ảnh hưởng

| Luồng | Trước | Sau | Integration point |
| --- | --- | --- | --- |
| Hủy lịch | Lịch cancelled, slot available | Như cũ, **sau đó** tìm ứng viên; có thể giữ slot ngay | Route hủy lịch (sau commit) |
| Staff mở lại slot | Slot available | Như cũ, sau đó tìm ứng viên | Route sửa slot |
| Staff sửa slot đang giữ | Được phép | **Bị chặn 409** (WL-BR-31) | `slotService.updateSlot` |
| Bệnh nhân đặt trực tiếp | Đặt slot available | Như cũ; slot đang giữ hiện là booked nên bị từ chối 409 như hiện nay | Không đổi code |
| Xác nhận lịch | booked → confirmed | Như cũ, áp cho cả lịch tạo từ đề xuất | Không đổi code |

### 5. Dependency, constraint, risk

| ID | Nội dung | Liên quan |
| --- | --- | --- |
| K-01 | Không thêm dependency: tác vụ quét dùng `setInterval` của Node; không broker, không thư viện lịch | Nguyên tắc II |
| K-02 | Service không gọi service: điều phối “hủy rồi tìm ứng viên” đặt ở route | Nguyên tắc III |
| K-03 | Mọi đổi `slots.status` mới phải trong giao dịch có khóa dòng | Nguyên tắc V, HT-GAP-10 |
| RK-01 | Thứ tự khóa: hủy lịch khóa *lịch hẹn → slot*; luồng chấp nhận nên khóa *đề xuất → slot*. Thêm luồng mới có thể tạo bế tắc nếu thứ tự ngược nhau | [BC 07 §4] |
| RK-02 | Tiến trình dừng giữa lúc hủy lịch đã commit và lúc tìm ứng viên → slot trống nhưng không ai được đề xuất (mất sự kiện kích hoạt) | F-01 |
| RK-03 | Sửa `updateSlot` (F-02) có thể làm lệch 14 test cũ nếu viết sai; các test hiện tại không tạo đề xuất nên về lý thuyết không đổi kết quả | Nguyên tắc I |
| RK-04 | Seed chạy mỗi lần khởi động; dữ liệu mẫu danh sách chờ không được ghi đè dữ liệu người dùng | HT-GAP-01 |

### 6. Cần xác nhận trước khi thiết kế

1. **F-02:** chấp nhận thêm trường hợp 409 cho `PUT /api/slots/:id` để thực thi WL-BR-31? (Checkpoint A2-3)
2. **US-05:** đánh dấu nguồn lịch hẹn bằng cách suy ra từ bảng đề xuất (không đổi API cũ), hay thêm trường vào `appointments`?
3. **RK-02:** chấp nhận rủi ro mất sự kiện kích hoạt, hay chọn phương án kiến trúc khắc phục được? (A2-2, A2-3)

### 7. Kết quả tự kiểm (Human checkpoint WB-2, bước 1)

| Câu hỏi | Kết quả |
| --- | --- |
| Task-specific Context đúng và đủ? | Có. Chỉ lấy US Must và US Should có ảnh hưởng dữ liệu, kèm module, API, dữ liệu liên quan |
| Bỏ sót Requirement, AC, BR quan trọng? | Không thấy bỏ sót. Mọi US Must có dòng trong ma trận; WL-BR-31 được tách riêng vì đụng hợp đồng cũ |
| Module/service/API/data bị ảnh hưởng chính xác? | Đã đối chiếu với code ngày 2026-12-01 (F-01 → F-07) |
| Phân loại Reuse/Extend/New hợp lý? | Có. Chỉ một dòng **Modify** (F-02) và đã đánh dấu cần xác nhận |
| Constraint/risk bị bỏ sót? | Thêm RK-01 (thứ tự khóa) và RK-02 (mất sự kiện), hai rủi ro chưa có trong Requirement Review |
| Open Question cần làm rõ trước thiết kế? | 3 mục ở §6 |

---

## Architecture Alternatives

> **Bước:** WB-2 Activity 2 · Bước 2 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft. **Không chọn phương án ở bước này** (theo WB-2)
> **Đầu vào:** `ImpactAnalysis.md` (Task-specific Context, F-01 → F-07, RK-01 → RK-04)
> **Cách sinh phương án (K-00):** AI tự đề xuất 3 phương án khác nhau về **cách tổ chức và phối hợp**, rồi đối chiếu với 3 hướng tham khảo A/B/C của repo hướng dẫn.

Điểm chung của cả ba phương án (bắt buộc theo ràng buộc, không phải lựa chọn kiến trúc): không thêm dependency; dữ liệu mới ở 2 bảng mới (mục chờ, đề xuất) theo K-03; API mới không sửa API cũ (trừ F-02, chờ quyết định); kiểm tra sở hữu ở service; khóa dòng + unique index cho tranh chấp.

---

### 1. Ba phương án

#### Option 1 · Offer Engine trong tiến trình, gọi trực tiếp sau commit + tác vụ quét hết hạn

**Ý tưởng:** một module nghiệp vụ mới (Offer Engine) sống trong cùng tiến trình Express. Database là nguồn sự thật duy nhất, không giữ trạng thái trong bộ nhớ. Hai cách kích hoạt:
- **Sự kiện:** route hủy lịch / mở lại slot gọi Offer Engine **sau khi** service cũ trả về (đã commit).
- **Thời gian:** một tác vụ `setInterval` trong `start()` quét đề xuất quá hạn, đánh dấu hết hạn và gọi Engine để chuyển người kế.

**Luồng:** hủy lịch (giao dịch cũ, không đổi) → route gọi `offerEngine.onSlotFreed(slotId)` → giao dịch mới: khóa slot, chọn ứng viên, tạo đề xuất, giữ slot → bệnh nhân polling → chấp nhận / từ chối / hết hạn → Engine chuyển tiếp hoặc trả slot.

#### Option 2 · Hộp thư sự kiện trong database (transactional outbox) + vòng xử lý trong tiến trình

**Ý tưởng:** luồng hủy lịch và mở lại slot **ghi thêm một dòng “slot vừa trống” vào bảng sự kiện trong cùng giao dịch** với thao tác cũ. Một vòng xử lý (`setInterval`) trong cùng tiến trình đọc bảng sự kiện, xử lý từng sự kiện (chọn ứng viên, tạo đề xuất) rồi đánh dấu đã xử lý. Cùng vòng đó quét đề xuất hết hạn.

**Luồng:** hủy lịch (giao dịch cũ **+ insert sự kiện**) → commit → vòng xử lý lấy sự kiện (khóa dòng, bỏ qua dòng đang bị xử lý) → tạo đề xuất → phần còn lại như Option 1.

#### Option 3 · Xử lý đồng bộ trong service hiện có + kiểm tra hết hạn khi có request (không có tác vụ nền)

**Ý tưởng:** chọn ứng viên và tạo đề xuất **ngay trong giao dịch** hủy lịch / mở lại slot. Không có tác vụ nền: mỗi request liên quan tới đề xuất (bệnh nhân xem, chấp nhận, staff xem danh sách) đều kiểm tra và xử lý các đề xuất đã quá hạn trước khi trả kết quả.

**Luồng:** hủy lịch → trong cùng giao dịch: slot available → chọn ứng viên → tạo đề xuất → giữ slot → commit. Hết hạn chỉ được xử lý khi có ai đó gọi API.

---

### 2. Bảng so sánh

|  | Option 1 · In-process, gọi sau commit + quét | Option 2 · Outbox trong DB + vòng xử lý | Option 3 · Đồng bộ trong service + xử lý khi có request |
| --- | --- | --- | --- |
| **Ý tưởng chính** | Engine mới, kích hoạt trực tiếp từ route sau commit; `setInterval` xử lý hết hạn | Ghi sự kiện “slot trống” trong cùng giao dịch cũ; vòng xử lý đọc sự kiện và hết hạn | Logic đề xuất chạy trong giao dịch hủy / mở lại; hết hạn xử lý “lười” khi có request |
| **Reuse** | `slotRepository.findForUpdate/updateStatus`, `appointmentRepository.create`, mẫu giao dịch, `demoAuth`, `requireRole`, unique index | Như Option 1 | Như Option 1 + chính `cancelAppointment`, `updateSlot` |
| **Extend / New** | **New:** offerService, waitlistService, 2 repository, sweeper, 2 route file, 2 bảng. **Extend:** 2 route cũ (gọi thêm sau service), `server.js` start, `migrate.js`, 2 view. **Modify:** `updateSlot` (F-02) | **New:** như Option 1 + bảng sự kiện + vòng xử lý sự kiện. **Modify:** `cancelAppointment` và `updateSlot` (thêm insert sự kiện vào giao dịch cũ) | **New:** offerService (thư viện hàm), waitlist, 2 repository, 2 bảng. **Modify:** `cancelAppointment`, `updateSlot` chứa luôn logic đề xuất; mọi API đọc liên quan phải gọi “xử lý hết hạn” |
| **Integration approach** | Route điều phối: service cũ → Engine (đúng nguyên tắc III) | Ghi sự kiện trong giao dịch cũ; xử lý bất đồng bộ trong cùng tiến trình | Gọi trực tiếp trong service cũ, nên service gọi service (trái nguyên tắc III), hoặc phải chép logic vào service cũ |
| **Thay đổi API / data** | API mới cho danh sách chờ, đề xuất; `PUT /api/slots/:id` thêm 409 (F-02) | Như Option 1 + bảng sự kiện | Như Option 1; thời gian phản hồi của API hủy lịch tăng |
| **Requirement chính** | US-01, 06, 07, 08, 09; WL-BR-01, 12, 14, 18, 25; NFR-01, 02 | Như Option 1, thêm bảo đảm không mất sự kiện kích hoạt | US-06, 09 đáp ứng; **US-07 / NFR-02 không đáp ứng** khi không có request (chuỗi không tự chuyển người kế) |
| **Ưu điểm** | Ít đụng code cũ nhất; giao dịch cũ không đổi; tắt được bằng env; dễ kiểm thử từng phần | Không mất sự kiện kích hoạt khi tiến trình chết giữa chừng (khắc phục RK-02); dễ mở rộng nhiều tiến trình (khóa + bỏ qua dòng đang xử lý) | Ít thành phần nhất; không có tác vụ nền; dữ liệu nhất quán ngay trong một giao dịch |
| **Hạn chế** | **RK-02:** tiến trình dừng sau commit, trước khi gọi Engine → slot trống không ai được đề xuất. Một tiến trình duy nhất (nhiều bản cần khóa tác vụ quét) | Sửa hai giao dịch cũ (rủi ro cho 14 test); thêm một bảng và một vòng xử lý; trễ thêm tối đa một chu kỳ (vẫn trong NFR-01 nếu chu kỳ ≤ 30 giây) | Vi phạm NFR-02 và WL-BR-17 khi hệ thống vắng request; trái nguyên tắc III; giao dịch hủy lịch dài hơn, giữ khóa lâu; lỗi Engine làm hỏng việc hủy lịch (đổi hành vi API cũ) |
| **Trade-off** | Đơn giản và ít đụng chạm, đổi lấy rủi ro mất sự kiện hiếm gặp | Tin cậy cao, đổi lấy việc sửa giao dịch cũ và nhiều thành phần hơn | Ít thành phần, đổi lấy việc không đáp ứng hết hạn tự động và vi phạm ràng buộc |
| **Risk / Assumption** | RK-01 thứ tự khóa; RK-02; giả định chạy 1 tiến trình (đúng với `docker compose` hiện tại) | RK-01; RK-03 (sửa giao dịch cũ); cần xác nhận được phép sửa giao dịch hủy lịch | RK-03 nặng nhất; Cần xác nhận: có chấp nhận chuỗi “đứng yên” khi không ai dùng hệ thống không |

---

### 3. Đối chiếu với 3 hướng tham khảo (K-00)

| Hướng tham khảo của repo | Tương ứng | Ghi chú |
| --- | --- | --- |
| A · Xử lý đồng bộ trong appointmentService/slotService | **Option 3** | Option 3 thêm “xử lý hết hạn khi có request” để giảm điểm yếu của A, nhưng vẫn không tự chuyển người kế khi vắng request |
| B · Offer Engine in-process, DB là nguồn sự thật, sweeper setInterval | **Option 1** | Trùng ý tưởng |
| C · Message broker + worker riêng | **Không có mặt** | Loại vì vi phạm nguyên tắc II (thêm dependency, thêm dịch vụ), phá cam kết “một lệnh docker compose up”, và WB-2 dặn không tạo component mới nếu không có lý do rõ. **Option 2 đạt được lợi ích chính của C** (xử lý bất đồng bộ, không mất sự kiện) mà không cần broker |
| *(mới, không có trong repo)* | **Option 2** | Outbox trong DB là hướng AI bổ sung để khắc phục RK-02 của B |

### 4. Kết quả tự kiểm (Human checkpoint WB-2, bước 2)

| Câu hỏi | Kết quả |
| --- | --- |
| Các phương án có thật sự khác nhau về architectural approach? | Có: kích hoạt trực tiếp (1), sự kiện bền trong DB (2), đồng bộ trong giao dịch cũ (3). Khác nhau ở điểm tích hợp và cách xử lý thời gian |
| Mỗi phương án giải quyết Requirement quan trọng? | Option 1, 2 đáp ứng đủ US Must và NFR. **Option 3 không đáp ứng NFR-02 / US-07** khi vắng request |
| AI có bỏ sót khả năng Reuse? | Cả ba dùng lại repository, mẫu giao dịch, unique index, middleware xác thực |
| Có component mới chưa thật sự cần? | Option 2 thêm bảng sự kiện; chỉ đáng nếu Human coi RK-02 là nghiêm trọng |
| Có phương án thay đổi quá lớn so với Requirement? | Option 2 sửa hai giao dịch cũ; Option 3 sửa logic hai service cũ |
| Assumption / Open Question ảnh hưởng tính khả thi? | F-02 (409 mới cho API cũ) áp dụng cho **cả ba**; RK-02 quyết định Option 1 hay 2 |

---

## Architecture Decision

> **Bước:** WB-2 Activity 2 · Bước 3 (Architecture Evaluation and Decision) · **Ngày:** 2026-12-01
> **Trạng thái:** Software Architect (Human) đã chốt tại checkpoint A2-3 (2026-12-01): Option 1, K-05 → K-08. AI chỉ phân tích và khuyến nghị (WB-2, K-01)
> **Đầu vào:** `ImpactAnalysis.md`, `ArchitectureAlternatives.md`, Requirement Context, trọng số Human (khung §5)

---

### 1. Tiêu chí nào thật sự quan trọng trong bối cảnh này

WB-2 dặn không dùng tiêu chí chỉ vì có trong danh sách. Mười tiêu chí của mẫu WB-2 được giữ, nhưng sức nặng đặt theo trọng số Human:

| Tiêu chí | Trọng số Human | Vì sao quan trọng ở đây |
| --- | ---: | --- |
| Phù hợp kiến trúc hiện tại | 5 | Nguyên tắc I, III: không phá 16 endpoint, 14 test; route → service → repository |
| Độ tin cậy | 5 | Slot treo hoặc 2 lịch trên 1 slot là lỗi nghiệp vụ nặng; NFR-02 |
| Thời gian triển khai | 4 | 1 sprint (S-04) |
| Độ đơn giản triển khai | 3 | Demo dạy học, WB-3 code bằng AI |
| Khả năng bảo trì | 3 | Phần mới tách khỏi phần cũ |
| Security & Privacy | 3 | Xác thực demo giả mạo được; dữ liệu liên quan sức khỏe |
| Khả năng rollback | 3 | Tắt được khi lỗi |
| Chi phí vận hành | 2 | Một bệnh viện, một máy chủ |
| Mức độ phù hợp với đội ngũ | 2 | Stack JS thuần + PostgreSQL |
| Khả năng mở rộng | 1 | Quy mô nhỏ, chưa có NFR về tải. Giữ trọng số thấp để không chi phối |

### 2. Đánh giá từng phương án

#### Option 1 · In-process, gọi sau commit + tác vụ quét
- **Mạnh:** không sửa giao dịch cũ nào (chỉ thêm lời gọi ở route, F-01); đúng nguyên tắc III; tắt bằng env; đáp ứng đủ US Must, NFR-01, NFR-02.
- **Hạn chế:** RK-02, tức mất sự kiện kích hoạt nếu tiến trình dừng trong khoảng mili-giây giữa commit và lời gọi Engine. **Hậu quả khi xảy ra:** slot ở trạng thái *available* công khai, đúng như hệ thống hôm nay; không hỏng dữ liệu, không có 2 lịch trên 1 slot.
- **Giả định:** chạy một tiến trình (đúng với `docker-compose.yml` hiện tại).

#### Option 2 · Outbox trong DB + vòng xử lý
- **Mạnh:** khắc phục RK-02; sẵn sàng chạy nhiều tiến trình.
- **Hạn chế:** phải sửa giao dịch `cancelAppointment` và `updateSlot` (RK-03, chạm luồng có 14 test bảo vệ); thêm bảng và vòng xử lý; mọi kích hoạt trễ thêm tối đa một chu kỳ.
- **Thông tin còn thiếu:** Human có cho phép sửa giao dịch hủy lịch không.

#### Option 3 · Đồng bộ trong service + xử lý khi có request
- **Mạnh:** ít thành phần nhất.
- **Hạn chế:** **không đáp ứng NFR-02 và US-07** khi hệ thống vắng request; service cũ phải chứa hoặc gọi logic đề xuất (trái nguyên tắc III); lỗi Engine làm hủy lịch thất bại (đổi hành vi API cũ).

### 3. Trade-off Matrix (trọng số Human, điểm 1–5 do AI chấm)

| Tiêu chí | Trọng số | Option 1 | Option 2 | Option 3 | Lý do điểm |
| --- | ---: | :---: | :---: | :---: | --- |
| Phù hợp kiến trúc hiện tại | 5 | 5 | 4 | 2 | O2 sửa giao dịch cũ; O3 trái nguyên tắc III |
| Độ tin cậy | 5 | 4 | 5 | 1 | O1 có RK-02; O3 không tự chuyển người kế |
| Thời gian triển khai | 4 | 3 | 2 | 4 | O2 thêm bảng, vòng xử lý sự kiện |
| Độ đơn giản triển khai | 3 | 3 | 2 | 4 | |
| Khả năng bảo trì | 3 | 4 | 4 | 2 | O3 trộn logic mới vào service cũ |
| Security & Privacy | 3 | 4 | 4 | 4 | Như nhau: kiểm tra sở hữu ở service |
| Khả năng rollback | 3 | 4 | 3 | 2 | O1 tắt bằng env, không đụng giao dịch cũ |
| Chi phí vận hành | 2 | 4 | 4 | 5 | O3 không có tác vụ nền |
| Mức độ phù hợp với đội ngũ | 2 | 4 | 3 | 4 | Outbox là mẫu ít quen hơn |
| Khả năng mở rộng | 1 | 3 | 4 | 2 | |
| **Tổng** | | **121** | **110** | **87** | |

**So với điểm tham chiếu (khung §5):** Option 1 trùng hướng B (121 = 121). Option 3 tương ứng hướng A nhưng thấp hơn 5 điểm (87 so với 92): AI hạ “phù hợp kiến trúc” từ 3 xuống 2, vì phải đặt logic đề xuất trong service cũ. Option 2 không có điểm tham chiếu.

### 4. Khuyến nghị của AI

**Option 1**, kèm ba điều kiện:
1. Chấp nhận RK-02, vì khi xảy ra hệ thống chỉ trở về hành vi hôm nay (slot công khai), không hỏng dữ liệu. Ghi điều kiện chuyển sang Option 2 vào “Rủi ro còn lại”.
2. Thứ tự khóa cố định ở mọi luồng mới: **slot trước, đề xuất sau** (giảm RK-01).
3. Chấp nhận sửa tối thiểu `updateSlot` cho WL-BR-31 (F-02). Điều này áp dụng cho cả ba phương án, không phải lý do để chọn phương án khác.

### 5. Phản biện độc lập (Software Architecture Reviewer)

> Đóng vai reviewer độc lập: chỉ ra giả định chưa hợp lý, rủi ro bỏ sót, khi nào phương án khác hợp hơn, và câu hỏi Architect nên xét.

**Giả định chưa hợp lý**
- “RK-02 hiếm nên chấp nhận được”: đúng với một tiến trình ổn định. Nhưng `start()` chạy migrate + seed mỗi lần khởi động, và HT-GAP-01 cho thấy khởi động lại có thể lỗi. Mỗi lần khởi động lại giữa giờ cao điểm đều là một cửa sổ mất sự kiện.
- “Một tiến trình”: đúng với compose hiện tại, nhưng CI chạy test song song trên cùng DB (repo hướng dẫn đã gặp deadlock). Nếu tác vụ quét lỡ bật trong test, hai tiến trình sẽ quét chồng.

**Rủi ro bỏ sót**
- Tác vụ quét gọi Engine trong khi một request chấp nhận đang chạy: cần cập nhật có điều kiện trên đề xuất (`where status = 'pending'`) để chỉ một bên thắng (AC-09.9). Khuyến nghị đã nêu khóa nhưng chưa nêu điều kiện này.
- `updateSlot` hiện kiểm tra rồi ghi không giao dịch (HT-GAP-10). Thêm kiểm tra “có đề xuất pending” theo cùng kiểu sẽ lặp lại khe hở: staff mở lại slot đúng lúc Engine vừa tạo đề xuất. Sửa F-02 thì phải đưa `updateSlot` vào giao dịch khóa dòng slot.
- Đánh dấu nguồn lịch hẹn (US-05) chưa có quyết định; nếu thêm trường vào response của `GET /api/appointments` là đổi hợp đồng.

**Khi nào phương án khác hợp hơn**
- **Option 2** hợp hơn nếu: chạy nhiều bản app; bệnh viện yêu cầu “không bỏ sót slot nào”; hoặc khởi động lại thường xuyên.
- **Option 3** chỉ hợp nếu bỏ yêu cầu tự chuyển người kế khi vắng request (bỏ NFR-02). Hiện không có lý do.

**Câu hỏi Architect nên xét trước khi chốt**
1. Có chấp nhận một khoảng nhỏ mất sự kiện kích hoạt (RK-02) để không phải sửa giao dịch hủy lịch không?
2. Có chấp nhận `PUT /api/slots/:id` có thêm trường hợp 409 và được đưa vào giao dịch (F-02) không?
3. Nguồn lịch hẹn (US-05) suy ra qua API mới hay thêm trường vào API cũ?

### 6. Architecture Decision

| Nội dung | Quyết định của nhóm |
| --- | --- |
| Phương án AI đề xuất cao nhất | Option 1 · In-process, gọi sau commit + tác vụ quét hết hạn (121 điểm) |
| Phương án nhóm lựa chọn | **Option 1** · Offer Engine trong tiến trình, gọi sau commit + tác vụ quét. **K-05** (Human, 2026-12-01) |
| Lý do lựa chọn | Điểm cao nhất theo trọng số Human; không sửa giao dịch hủy lịch cũ; đúng nguyên tắc III; đáp ứng đủ US Must, NFR-01, NFR-02; tắt được bằng env |
| Trade-off chấp nhận | (1) RK-02: mất sự kiện kích hoạt trong khoảng rất nhỏ khi tiến trình dừng; hậu quả chỉ là slot về công khai như hôm nay. **K-06**. (2) `PUT /api/slots/:id` thêm một trường hợp 409 khi slot đang giữ, và `updateSlot` được đưa vào giao dịch có khóa dòng. **K-07**. (3) Nguồn lịch hẹn (US-05) suy ra qua API mới, không thêm trường vào `GET /api/appointments`. **K-08** |
| Rủi ro còn lại | RK-01 (thứ tự khóa, giảm bằng quy ước slot → đề xuất); RK-02. Chuyển sang Option 2 khi (K-04): chạy nhiều bản app, cần SMS/email/push qua dịch vụ ngoài, hoặc số đề xuất mỗi phút vượt mức một tiến trình xử lý được trong một chu kỳ quét |

**Quy ước thiết kế đi kèm (từ phần phản biện, Human chấp nhận):** mọi luồng mới khóa **slot trước, đề xuất sau**; mọi cập nhật trạng thái đề xuất là cập nhật có điều kiện `status = 'pending'`.

---

## Component Design (Structural View)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01 · **Kiến trúc:** Option 1 (K-05)
> **Ưu tiên:** Reuse → Extend → New. Kiến trúc phân lớp giữ nguyên: route (HTTP) → service (nghiệp vụ, giao dịch) → repository (SQL tham số hóa). **Service không gọi service**; điều phối nhiều service đặt ở route (K-02, nguyên tắc III).

---

### 1. Danh sách component

| Component | Reuse / New / Extend | Responsibility | Requirement liên quan |
| --- | --- | --- | --- |
| `db/pool.js` | Reuse | Kết nối, `getClient()` cho giao dịch | — |
| `errors.js`, `utils/validate.js` | Reuse | `httpError`, `required`; **không** dùng `toInt` cho giá trị cần báo lỗi khi sai (HT-GAP-11) | WL-BR-16 |
| `middleware/demoAuth.js`, `requireRole.js` | Reuse | Xác thực demo, phân vai trò | HT-BR-03 |
| `repositories/slotRepository.js` | Reuse | `findForUpdate`, `updateStatus`, `findDetailedById` | WL-BR-14 |
| `repositories/appointmentRepository.js` | Reuse | `create(client, …)`, `findDetailedById` | WL-BR-16 |
| `repositories/userRepository.js` | Reuse (+1 hàm tra tài khoản theo `patient_id` nếu chưa có) | Kiểm bệnh nhân có tài khoản | WL-BR-29 |
| `repositories/waitlistRepository.js` | **New** | SQL cho `waitlist_entries`, `waitlist_priority_changes`; truy vấn chọn ứng viên | WL-BR-02 → 07, 09, 17, 26, 30 |
| `repositories/offerRepository.js` | **New** | SQL cho `offer_runs`, `appointment_offers`; cập nhật có điều kiện `status = 'pending'`; lấy đề xuất quá hạn, chuỗi `queued` | WL-BR-09, 12, 15, 18, 24, 25 |
| `services/waitlistService.js` | **New** | Thêm, liệt kê, sửa ưu tiên (kèm lý do), gỡ mục chờ. Khi gỡ mục đang giữ đề xuất: hủy đề xuất (`entry_removed`) **trong cùng giao dịch** và trả về `slotId` để route gọi Engine chạy tiếp | US-01 → 04; WL-BR-02, 03, 04, 21, 26, 29, 30, 33 |
| `services/offerService.js` (**Offer Engine**) | **New** | `onSlotFreed(slotId, trigger)`: ghi chuỗi `queued` rồi xử lý hàng đợi · `processQueuedRuns()`: theo giờ bắt đầu tăng dần · `continueRun(slotId)`: chạy tiếp sau gỡ mục · `accept(offerId, user, type)` · `decline(offerId, user)` · `cancelByStaff(offerId, user)` · `expireDue()`: cho tác vụ quét · `listMine(patientId)` · `listRuns()`, `listAcceptedSources()` cho staff | US-05 → 10, 20; WL-BR-01, 05 → 19, 22 → 25, 31; NFR-01, 02 |
| `jobs/offerSweeper.js` | **New** | `setInterval` mỗi `OFFER_SWEEP_INTERVAL_SECONDS`: gọi `offerService.expireDue()` rồi `processQueuedRuns()`; không giữ trạng thái; bỏ qua lượt nếu lượt trước chưa xong | NFR-02; WL-BR-18, 25; RK-02 |
| `config.js` | **New** | Đọc 5 biến env (DataModel §4) và giá trị mặc định | WL-BR-11 → 13 |
| `routes/waitlist.routes.js` | **New** | API danh sách chờ (staff) và `my-waitlist` (patient) | US-01 → 04, 11 |
| `routes/offers.routes.js` | **New** | API đề xuất: `my-offers`, accept, decline (patient); cancel, offer-runs, accepted sources (staff) | US-05, 08 → 10, 20 |
| `routes/appointments.routes.js` | **Extend** | Sau `cancelAppointment` thành công: gọi `offerService.onSlotFreed(slotId, 'cancel')`. Lỗi của Engine được ghi log, **không** làm hỏng phản hồi hủy lịch (request/response cũ giữ nguyên) | WL-BR-01 (a, b); K-02, K-06 |
| `routes/doctors.routes.js` (`PUT /slots/:id`) | **Extend** | Sau `updateSlot` thành công với `status = 'available'`: gọi `onSlotFreed(slotId, 'reopen')` | WL-BR-01 (c) |
| `services/slotService.js` · `updateSlot` | **Modify** (K-07) | Chạy trong giao dịch: khóa dòng slot → nếu có chuỗi `active` thì 409 → kiểm lịch hoạt động như cũ → ghi. Sửa luôn khe hở HT-GAP-10 | WL-BR-31; AC-06.9 |
| `server.js` | **Extend** | Gắn 2 router mới; trong `start()` (không phải khi test import `app`) khởi động `offerSweeper` nếu `OFFER_SWEEPER_ENABLED` | NFR-02; F-05 |
| `db/migrate.js` | **Extend** | Thêm 4 bảng, các chỉ mục (DataModel §2) | — |
| `db/seed.js` | **Extend** | Thêm mục chờ mẫu chỉ khi bảng trống | HT-GAP-01 |
| `public/js/views/staff.js` + `index.html` | **Extend** | Màn hình danh sách chờ: thêm, sửa ưu tiên (chọn lý do), gỡ; trạng thái đề xuất, số lần hết hạn; danh sách chuỗi không có ứng viên; nút hủy đề xuất; đánh dấu lịch từ hàng chờ | US-01 → 05, 20 |
| `public/js/views/patient.js` + `index.html` | **Extend** | Thẻ đề xuất có đếm ngược, nút chấp nhận (chọn hình thức) / từ chối; polling `GET /api/my-offers` mỗi ≤ 30 giây khi đã đăng nhập; lịch sử đề xuất | US-08 → 10; NFR-01 |
| `tests/waitlist.test.js` (Day 3) | **New** | Test trỏ về từng AC, gồm test đồng thời AC-09.6, 09.9 | Nguyên tắc VIII |

### 2. Sơ đồ phụ thuộc

```mermaid
flowchart LR
    subgraph Routes
      AR[appointments.routes<br/>Extend]
      DR[doctors.routes<br/>Extend]
      WR[waitlist.routes<br/>New]
      OR[offers.routes<br/>New]
    end
    subgraph Services
      AS[appointmentService<br/>Reuse]
      SS[slotService<br/>Modify updateSlot]
      WS[waitlistService<br/>New]
      OS[offerService = Offer Engine<br/>New]
    end
    subgraph Repositories
      SR[slotRepository<br/>Reuse]
      APR[appointmentRepository<br/>Reuse]
      UR[userRepository<br/>Reuse]
      WLR[waitlistRepository<br/>New]
      OFR[offerRepository<br/>New]
    end
    SW[jobs/offerSweeper<br/>New] --> OS
    AR --> AS
    AR -- "sau commit" --> OS
    DR --> SS
    DR -- "sau commit, nếu mở lại" --> OS
    WR --> WS
    WR -- "sau gỡ mục đang giữ" --> OS
    OR --> OS
    AS --> SR & APR
    SS --> SR & APR & OFR
    WS --> WLR & OFR & UR
    OS --> OFR & WLR & SR & APR
```

### 3. Quy ước bắt buộc cho Day 3

| Quy ước | Lý do |
| --- | --- |
| Khóa theo thứ tự **slot → chuỗi/đề xuất → mục chờ** ở mọi giao dịch mới | RK-01, tránh bế tắc với luồng hủy lịch (khóa lịch hẹn → slot) |
| Cập nhật trạng thái đề xuất luôn `where status = 'pending' returning id`; không có dòng trả về nghĩa là đã thua tranh chấp | AC-09.6, 09.9; nguyên tắc V |
| Engine idempotent: `onSlotFreed` gọi hai lần cho cùng slot không tạo hai chuỗi (unique index `one_open_run_per_slot`) | RK-02, trigger lặp |
| Lỗi tiếng Việt qua `httpError`; không lộ thông báo PostgreSQL ra API mới (bắt lỗi vi phạm unique index, chuyển thành 409 có nghĩa) | Ràng buộc bối cảnh chung, HT-GAP-06 |
| Không giữ trạng thái nghiệp vụ trong bộ nhớ; tác vụ quét chỉ đọc DB mỗi lượt | K-05 |

---

## Interaction Flow (Interaction View)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Critical flow (WB-2):** Khi một appointment slot trở nên khả dụng, hệ thống lựa chọn bệnh nhân phù hợp, gửi offer và xử lý phản hồi.

---

### 1. Main flow: hủy lịch → đề xuất → chấp nhận

| Step | Actor / Comp. | Action | API / Event | Input / Output | State thay đổi |
| --- | --- | --- | --- | --- | --- |
| 1 | Bệnh nhân X (hoặc staff) | Hủy lịch | `POST /api/appointments/:id/cancel` (HT-API-16, không đổi) | appointmentId → lịch đã hủy | Lịch `cancelled`; slot S `available` (giao dịch cũ, đã commit) |
| 2 | `appointments.routes` | Sau khi service trả về, phát sự kiện | `SlotFreed(S, 'cancel')` → `offerService.onSlotFreed` | slotId | Chuỗi R `queued` |
| 3 | Offer Engine | Xử lý chuỗi `queued` theo giờ bắt đầu slot | `processQueuedRuns` | — | Giao dịch mới: khóa slot S |
| 4 | Offer Engine | Kiểm slot còn `available`, đủ lead time (WL-BR-11, 13) | — | S | (nếu không đạt → luồng E3, E7) |
| 5 | Offer Engine → `waitlistRepository` | Chọn ứng viên (WL-BR-05, 06, 07, 09, 17) | truy vấn chọn | S → mục chờ của A | — |
| 6 | Offer Engine → `offerRepository`, `slotRepository` | Tạo đề xuất, giữ slot | — | đề xuất O (hạn = now + 15') | O `pending`; R `active`; S `booked` (giữ). Commit |
| 7 | Route | Trả kết quả hủy lịch cho X như cũ | — | — | — |
| 8 | Bệnh nhân A (giao diện) | Polling ≤ 30 giây | `GET /api/my-offers` (WL-API-08) | → O kèm `expiresAt`, `serverNow` | — (NFR-01) |
| 9 | Bệnh nhân A | Chấp nhận, chọn hình thức khám | `POST /api/offers/O/accept` (WL-API-09) | `{ type }` | — |
| 10 | Offer Engine | Giao dịch: khóa S → khóa O; kiểm sở hữu, `pending`, còn hạn, không trùng giờ, `type` hợp lệ | — | — | — |
| 11 | Offer Engine → `appointmentRepository.create` | Tạo lịch, đóng đề xuất, cập nhật mục chờ, đóng chuỗi | — | → lịch hẹn mới | Lịch `booked`; O `accepted` + `appointment_id`; mục chờ `scheduled`; R `filled`; S giữ `booked`. Commit |
| 12 | Staff | Xem lịch hẹn, thấy lịch có nguồn danh sách chờ, xác nhận | `GET /api/appointments` + `GET /api/offers/accepted` (WL-API-07) → `POST /api/appointments/:id/confirm` | — | Lịch `confirmed` (luồng cũ) |

```mermaid
sequenceDiagram
    autonumber
    actor X as Bệnh nhân X
    actor A as Bệnh nhân A
    actor ST as Staff
    participant R as Routes
    participant AS as appointmentService
    participant OE as Offer Engine (offerService)
    participant DB as PostgreSQL
    participant SW as offerSweeper

    X->>R: POST /appointments/:id/cancel
    R->>AS: cancelAppointment()
    AS->>DB: tx: lịch cancelled, slot available, commit
    AS-->>R: lịch đã hủy
    R->>OE: SlotFreed(S, cancel)
    OE->>DB: chuỗi R queued
    OE->>DB: tx: khóa S, kiểm lead time, chọn ứng viên A, tạo đề xuất O (hạn +15'), S booked (giữ), commit
    R-->>X: 200 (như cũ)
    loop mỗi ≤ 30 giây
        A->>R: GET /my-offers
        R->>OE: listMine(A)
        OE-->>A: O, expiresAt, serverNow
    end
    A->>R: POST /offers/O/accept {type}
    R->>OE: accept(O, A, type)
    OE->>DB: tx: khóa S → khóa O; kiểm sở hữu, pending, còn hạn, không trùng giờ
    OE->>DB: tạo lịch booked; O accepted; mục chờ scheduled; R filled; commit
    OE-->>A: 201 lịch hẹn
    ST->>R: GET /appointments + GET /offers/accepted
    ST->>R: POST /appointments/:id/confirm
    Note over SW,DB: Song song: mỗi 30 giây sweeper xử lý đề xuất quá hạn và chuỗi queued còn sót
```

### 2. Exception / Alternative flows

| ID | Tình huống | Khác với main flow | Kết quả | AC / Luật |
| --- | --- | --- | --- | --- |
| E1 | **Từ chối** | Bước 9: `POST /offers/O/decline` | Tx: khóa S → O `declined`; chọn người kế (loại A khỏi slot này) → đề xuất mới hoặc kết thúc chuỗi | AC-09.2 · WL-BR-17 |
| E2 | **Hết hạn** | Không có bước 9 | Sweeper: tx khóa S → O `expired` (có điều kiện `pending`), `expired_count + 1` → chạy tiếp chuỗi; trong ≤ 60 giây sau hạn | AC-09.3 · WL-BR-12, 25, 32 · NFR-02 |
| E3 | **Hết ứng viên** | Bước 5 không có ai | R `no_candidate`; S `available` (nếu đang giữ); staff thấy qua WL-API-06 | AC-06.3 · WL-BR-19 |
| E4 | **Chấp nhận sau hạn** | Bước 10: `expires_at ≤ now()` | O `expired`, chạy tiếp chuỗi, **commit**, rồi trả 409 `Đề xuất đã hết hạn` | AC-09.4 · WL-BR-18 |
| E5 | **Trùng giờ lúc chấp nhận** | Bước 10: A có lịch hoạt động trùng giờ | O `cancelled/conflict`, chạy tiếp chuỗi, commit, trả 409 `Bạn đã có lịch khám trùng giờ` | AC-09.5 · WL-BR-08 |
| E6 | **Tranh chấp cùng lúc** (gửi trùng; chấp nhận đúng lúc sweeper / staff hủy) | Bước 10–11 chạy song song | Khóa slot S tuần tự hóa các giao dịch; cập nhật O có điều kiện `pending`: bên đến sau không có dòng trả về → 409 `Đề xuất không còn chờ phản hồi`. Slot tối đa 1 lịch (unique index cũ) | AC-09.6, 09.9 · WL-BR-24 |
| E7 | **Quá sát giờ** | Bước 4 (hoặc khi chạy tiếp chuỗi) | R `too_late`; S `available` | AC-06.4 · WL-BR-11 |
| E8 | **Nhiều slot trống cùng lúc** | Bước 3: hàng đợi có nhiều chuỗi `queued` | Xử lý theo giờ bắt đầu tăng dần; người đứng đầu nhận slot sớm nhất; slot sau bỏ qua họ (đang giữ 1 đề xuất) | AC-06.8 · WL-BR-09, 10 |
| E9 | **Staff mở lại slot** (trigger thứ hai) | Bước 1: `PUT /api/slots/:id` `{status:'available'}` | Như main flow từ bước 2 với trigger `reopen` | AC-06.11 · WL-BR-01 |
| E10 | **Staff thao tác trên slot đang giữ** | `PUT /api/slots/:id` khi R `active` | `updateSlot` (trong giao dịch, khóa S) trả 409 `Khung giờ đang được giữ cho một đề xuất, hãy hủy đề xuất trước` | AC-06.9 · WL-BR-31 · K-07 |
| E11 | **Staff hủy đề xuất** | `POST /api/offers/O/cancel` | O `cancelled/staff_cancel`; R `aborted`; S `available`, sau đó staff thao tác tùy ý | US-20 · AC-06.12 · WL-BR-31 (D-35) |
| E12 | **Staff gỡ mục chờ đang giữ đề xuất** | `DELETE /api/waitlist/:id` | `waitlistService`: tx khóa S → O `cancelled/entry_removed`, mục `removed`; route gọi `continueRun(S)` → người kế | AC-06.10 · WL-BR-33 |
| E13 | **Bệnh nhân khác thao tác đề xuất của A** | B gọi accept/decline O | 403 `Không đủ quyền`; O không đổi | AC-09.8 · WL-BR-22 |
| E14 | **Engine lỗi sau khi hủy lịch** | Bước 2–6 ném lỗi | Route ghi log, vẫn trả kết quả hủy (bước 7). Chuỗi `queued` (nếu đã ghi) được sweeper nhặt lại; nếu chưa kịp ghi thì mất sự kiện (RK-02, đã chấp nhận K-06) | K-06 |
| E15 | **Slot bị đặt trực tiếp trước khi chuỗi chạy** | Bước 4: S không còn `available` | R `skipped` | — |

---

## API & Event Catalogue

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Quy ước chung (giữ như API cũ):** prefix `/api`; header `X-Demo-User-Id`; thành công `{ "data": … }`, tạo mới `201`; lỗi `{ "error": "<tiếng Việt>" }`. **Không sửa 16 endpoint cũ**, trừ một trường hợp 409 mới ở `PUT /api/slots/:id` (K-07).
> Câu chữ thông báo lỗi dưới đây là bản chốt cho Day 3 (AC chỉ ghi nội dung mong đợi).

---

### 1. API mới: staff

| ID | Method · Path | Request | Response | Lỗi | US / AC |
| --- | --- | --- | --- | --- | --- |
| WL-API-01 | `POST /api/waitlist` · 201 | `{ patientId, specializationId, preferredDoctorId?, priority, note? }` | Mục chờ vừa tạo | 400 `Thiếu <trường>` · 400 `Mức ưu tiên không hợp lệ` · 400 `Bác sĩ không thuộc chuyên khoa đã chọn` · 404 `Không tìm thấy bệnh nhân` · 409 `Bệnh nhân chưa có tài khoản, không nhận được đề xuất trong ứng dụng` · 409 `Bệnh nhân đã có mục đang chờ ở chuyên khoa này` | US-01 · AC-01.1 → 01.8 |
| WL-API-02 | `GET /api/waitlist?specializationId=&status=` | — | Mục chờ kèm: tên bệnh nhân, chuyên khoa, bác sĩ mong muốn, ưu tiên, `joinedAt`, `expiredCount`, đề xuất hiện tại (nếu có: trạng thái, hạn, slot). Sắp theo thứ tự chọn (WL-BR-05) | — | US-02 |
| WL-API-03 | `PATCH /api/waitlist/:id/priority` | `{ priority, reasonCode, reasonNote? }` | Mục chờ đã cập nhật | 400 `Mức ưu tiên không hợp lệ` · 400 `Lý do sửa không hợp lệ` · 400 `Cần ghi chú khi chọn lý do “Khác”` · 404 `Không tìm thấy mục chờ` · 409 `Mục chờ không còn ở trạng thái đang chờ` | US-03 |
| WL-API-04 | `DELETE /api/waitlist/:id` | — | Mục chờ (`removed`). Nếu đang giữ đề xuất: đề xuất `cancelled/entry_removed`, chuỗi chạy tiếp | 404 · 409 `Mục chờ không còn ở trạng thái đang chờ` | US-04 · AC-06.10 |
| WL-API-05 | `POST /api/offers/:id/cancel` | — | Đề xuất `cancelled/staff_cancel`; chuỗi `aborted`; slot `available` | 404 `Không tìm thấy đề xuất` · 409 `Đề xuất không còn chờ phản hồi` | US-20 · WL-BR-31 |
| WL-API-06 | `GET /api/offer-runs?date=` | — | Chuỗi đề xuất theo ngày của slot: slot, trigger, trạng thái (`no_candidate`, `too_late`…), các đề xuất | — | US-05 · AC-06.3 |
| WL-API-07 | `GET /api/offers/accepted?date=` | — | `[{ appointmentId, offerId, entryId }]` để giao diện đánh dấu lịch tạo từ hàng chờ | — | US-05 · K-08 |

### 2. API mới: patient

| ID | Method · Path | Request | Response | Lỗi | US / AC |
| --- | --- | --- | --- | --- | --- |
| WL-API-08 | `GET /api/my-offers` | — | Đề xuất của chính bệnh nhân, mới nhất trước: `{ id, status, expiresAt, serverNow, slot: { date, startTime, endTime, doctorName, specialization, room } }`. **Không** có thông tin bệnh nhân khác hay vị trí trong hàng. `serverNow` để giao diện đếm ngược đúng | — | US-08, 10 · WL-BR-22 · NFR-01 |
| WL-API-09 | `POST /api/offers/:id/accept` | `{ type }` (`in_person` \| `online`) | Lịch hẹn vừa tạo (cùng hình dạng HT-API-12) | 400 `Hình thức khám không hợp lệ` · 403 `Không đủ quyền` · 404 `Không tìm thấy đề xuất` · 409 `Đề xuất đã hết hạn` · 409 `Đề xuất không còn chờ phản hồi` · 409 `Bạn đã có lịch khám trùng giờ` | US-09 · AC-09.1, 09.4 → 09.9 |
| WL-API-10 | `POST /api/offers/:id/decline` | — | Đề xuất `declined` | 403 · 404 · 409 `Đề xuất không còn chờ phản hồi` | US-09 · AC-09.2 |
| WL-API-11 | `GET /api/my-waitlist` | — | Mục chờ của chính bệnh nhân (chuyên khoa, trạng thái); không có vị trí | — | US-11 (Could; làm sau nếu thiếu thời gian) |

**Phân quyền:** WL-API-01 → 07 `requireRole("staff")`; WL-API-08 → 11 `requireRole("patient")`. Kiểm **quyền sở hữu** đề xuất ở `offerService` (so `offer.patient_id` với `req.user.patientId`), không dựa vào vai trò (WL-BR-22, AC-09.8).

### 3. API cũ bị ảnh hưởng

| API cũ | Request / response | Thay đổi | Quyết định |
| --- | --- | --- | --- |
| HT-API-16 `POST /api/appointments/:id/cancel` | Không đổi | Sau khi hủy thành công, route gọi Engine (kích hoạt nội bộ). Engine lỗi thì vẫn trả kết quả hủy như cũ | K-02, K-06 |
| HT-API-11 `PUT /api/slots/:id` | Không đổi | **Thêm** 409 `Khung giờ đang được giữ cho một đề xuất, hãy hủy đề xuất trước` khi slot có chuỗi `active`; mở lại thành công thì kích hoạt Engine | K-07 · AC-06.9 |
| HT-API-12 `POST /api/appointments` | Không đổi | Slot đang giữ là `booked` nên tự nhiên trả 409 `Khung giờ đã được đặt` như hiện nay | — |
| Các API còn lại | Không đổi | — | — |

### 4. Event nội bộ (gọi hàm trong tiến trình, không có broker)

| Event | Phát ra từ | Xử lý bởi | Kết quả |
| --- | --- | --- | --- |
| `SlotFreed(slotId, trigger)` | Route hủy lịch, route mở lại slot | `offerService.onSlotFreed` | Chuỗi `queued` → xử lý hàng đợi |
| `RunQueued` | `onSlotFreed`; tác vụ quét nhặt chuỗi sót | `offerService.processQueuedRuns` | Theo giờ bắt đầu slot tăng dần: tạo đề xuất hoặc kết thúc chuỗi |
| `OfferClosed(offerId, reason)` | Từ chối, hết hạn, conflict, gỡ mục | Xử lý trong cùng giao dịch: chạy tiếp chuỗi | Đề xuất mới hoặc chuỗi kết thúc |
| `OfferDue` | `offerSweeper` mỗi chu kỳ | `offerService.expireDue` | Đề xuất quá hạn → `expired`, chuỗi chạy tiếp |

---

## Data Model (Data & State View · phần dữ liệu)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01 · **Kiến trúc:** Option 1 (K-05)
> **Nguyên tắc:** chỉ thêm bảng mới, **không sửa bảng cũ** (K-03, nguyên tắc I); mọi ràng buộc sống còn có unique index (nguyên tắc V); migration idempotent (`create … if not exists`).

---

### 1. Entity: Reuse / Extend / New

| Entity | Reuse / Extend / New | Purpose | Requirement / Rule |
| --- | --- | --- | --- |
| `patients` | Reuse | Bệnh nhân của mục chờ, đề xuất | WL-BR-02 |
| `users` | Reuse | Kiểm tra bệnh nhân có tài khoản; người tạo / sửa / gỡ | WL-BR-23, 29 |
| `specializations`, `doctors` | Reuse | Chuyên khoa, bác sĩ mong muốn; đối chiếu sự phù hợp | WL-BR-06 |
| `slots` | Reuse (**không đổi cấu trúc**) | Giữ chỗ bằng `status = 'booked'` không có lịch hẹn (giống chặn giờ) | WL-BR-14, HT-BR-16 |
| `appointments` | Reuse (**không đổi cấu trúc**) | Lịch hẹn tạo khi chấp nhận; trạng thái *booked* | WL-BR-16, HT-BR-06 |
| `waitlist_entries` | **New** | Mục chờ do staff tạo | WL-BR-02 → 04, 21, 26, 28, 29, 32 |
| `waitlist_priority_changes` | **New** | Lịch sử sửa mức ưu tiên kèm lý do | WL-BR-26, 30, 23 |
| `offer_runs` | **New** | Một “chuỗi đề xuất” cho một lần slot trống: cho biết slot đang được giữ và chuỗi kết thúc thế nào | WL-BR-14, 19, 31; F-06; D-19 |
| `appointment_offers` | **New** | Từng đề xuất gửi cho một bệnh nhân | WL-BR-09, 12, 15 → 18, 24, 25; K-08 |

**Vì sao cần `offer_runs`** (WB-2: không tạo entity nếu không cần): (1) code hiện không phân biệt slot *booked* do staff chặn hay do giữ cho đề xuất (F-06); bản ghi chuỗi đang chạy là cách phân biệt duy nhất mà không sửa bảng `slots`. (2) WL-BR-19 cần lưu kết quả “không có ứng viên phù hợp”, kể cả khi chưa từng có đề xuất nào (AC-06.3). (3) Hàng đợi ngắn của chuỗi giúp xử lý nhiều slot trống theo giờ bắt đầu (D-19) và cho tác vụ quét nhặt lại chuỗi bị bỏ dở (giảm RK-02).

---

### 2. Bảng mới

#### 2.1 `waitlist_entries`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | Dùng làm tiêu chí phá hòa cuối (WL-BR-05) |
| `patient_id` | int → `patients` | ✗ | Bệnh nhân phải có tài khoản (WL-BR-29), kiểm ở service |
| `specialization_id` | int → `specializations` | ✗ | |
| `preferred_doctor_id` | int → `doctors` | ✓ | Nếu có, bác sĩ phải thuộc đúng chuyên khoa (kiểm ở service) |
| `priority` | varchar(10) | ✗ | CHECK `in ('urgent','high','normal')` (WL-BR-04) |
| `note` | varchar(300) | ✓ | Không chứa chẩn đoán / bệnh án (WL-BR-22); chỉ là quy ước nghiệp vụ, không kiểm bằng máy |
| `status` | varchar(20) | ✗ | Mặc định `'waiting'`; CHECK `in ('waiting','scheduled','removed')` |
| `joined_at` | timestamptz | ✗ | `now()`; **không đổi khi sửa ưu tiên** (WL-BR-26); tiêu chí thứ hai (WL-BR-05) |
| `expired_count` | int | ✗ | Mặc định 0; tăng mỗi lần đề xuất hết hạn (WL-BR-32) |
| `created_by` | int → `users` | ✗ | WL-BR-23 |
| `removed_by` | int → `users` | ✓ | WL-BR-21, 23 |
| `removed_at`, `scheduled_at` | timestamptz | ✓ | |

**Ràng buộc**
- `create unique index one_waiting_entry_per_patient_specialization on waitlist_entries(patient_id, specialization_id) where status = 'waiting';` (WL-BR-03, AC-01.3)
- `create index waitlist_pick_idx on waitlist_entries(specialization_id, status, joined_at);` (truy vấn chọn ứng viên)

#### 2.2 `waitlist_priority_changes`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `entry_id` | int → `waitlist_entries` | ✗ | |
| `old_priority`, `new_priority` | varchar(10) | ✗ | CHECK như trên |
| `reason_code` | varchar(20) | ✗ | CHECK `in ('worse','better','doctor_order','other')` (WL-BR-30) |
| `reason_note` | varchar(200) | ✓ | Bắt buộc khi `reason_code = 'other'` (kiểm ở service) |
| `changed_by` | int → `users` | ✗ | |
| `changed_at` | timestamptz | ✗ | `now()` |

#### 2.3 `offer_runs`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `slot_id` | int → `slots` | ✗ | |
| `trigger` | varchar(20) | ✗ | CHECK `in ('cancel','reopen')` (WL-BR-01) |
| `status` | varchar(20) | ✗ | CHECK `in ('queued','active','filled','no_candidate','too_late','aborted','skipped')` |
| `queued_at` | timestamptz | ✗ | `now()` |
| `ended_at` | timestamptz | ✓ | |

**Ràng buộc**
- `create unique index one_open_run_per_slot on offer_runs(slot_id) where status in ('queued','active');`. Mỗi slot có tối đa một chuỗi đang mở. Chặn hai trigger chồng nhau.
- **Slot “đang được giữ”** ⇔ tồn tại `offer_runs` của slot với `status = 'active'` (dùng cho WL-BR-31).

#### 2.4 `appointment_offers`

| Cột | Kiểu | Null | Ghi chú |
| --- | --- | :---: | --- |
| `id` | serial PK | ✗ | |
| `run_id` | int → `offer_runs` | ✗ | |
| `slot_id` | int → `slots` | ✗ | Lặp lại từ run để đặt chỉ mục |
| `entry_id` | int → `waitlist_entries` | ✗ | |
| `patient_id` | int → `patients` | ✗ | Lặp lại để kiểm quyền sở hữu nhanh (WL-BR-22) |
| `status` | varchar(20) | ✗ | CHECK `in ('pending','accepted','declined','expired','cancelled')` |
| `close_reason` | varchar(30) | ✓ | Với `cancelled`: `'staff_cancel'`, `'entry_removed'`, `'conflict'` |
| `created_at` | timestamptz | ✗ | `now()` |
| `expires_at` | timestamptz | ✗ | `created_at + OFFER_TTL_MINUTES` (WL-BR-12, 25) |
| `responded_at` | timestamptz | ✓ | WL-BR-23 |
| `appointment_id` | int → `appointments` | ✓ | Có khi `accepted`. **Đây là “nguồn” của lịch hẹn** (K-08, US-05) |

**Ràng buộc**
- `create unique index one_pending_offer_per_slot on appointment_offers(slot_id) where status = 'pending';` (WL-BR-15, AC-09.6)
- `create unique index one_pending_offer_per_patient on appointment_offers(patient_id) where status = 'pending';` (WL-BR-09)
- `create index offers_due_idx on appointment_offers(status, expires_at);` (tác vụ quét)
- `create index offers_patient_idx on appointment_offers(patient_id, created_at desc);` (`GET /api/my-offers`)

---

### 3. Quy tắc dữ liệu quan trọng

| Quy tắc | Cách thực thi | Luật |
| --- | --- | --- |
| Chọn ứng viên | Một truy vấn: mục `waiting` cùng chuyên khoa với bác sĩ của slot; `preferred_doctor_id` rỗng hoặc bằng bác sĩ của slot; bệnh nhân **không** có đề xuất `pending`; **không** có lịch `booked/confirmed` trùng giờ (cùng ngày, khoảng giờ giao nhau); **không** có đề xuất `declined/expired` cho chính slot này; sắp xếp `priority` (urgent=3, high=2, normal=1) giảm dần → `joined_at` tăng dần → `id` tăng dần; lấy 1 | WL-BR-05, 06, 07, 09, 17 |
| Lead time | `(slots.date + slots.start_time) at time zone APP_TIMEZONE − now() ≥ OFFER_LEAD_MINUTES` | WL-BR-11, 13 |
| Hạn phản hồi | `expires_at = now() + OFFER_TTL_MINUTES` khi tạo; kiểm `expires_at > now()` khi chấp nhận | WL-BR-12, 18, 25 |
| Trùng giờ khi chấp nhận | Kiểm lại cùng điều kiện “trùng giờ” trong giao dịch chấp nhận | WL-BR-08 |
| Ghi chú WL-BR-07 (b) | “Đang giữ đề xuất trùng giờ” đã được WL-BR-09 bao trùm (mỗi người tối đa 1 đề xuất pending) | WL-BR-07, 09 |

### 4. Cấu hình mới (biến môi trường)

| Biến | Mặc định | Luật |
| --- | --- | --- |
| `OFFER_TTL_MINUTES` | 15 | WL-BR-12 |
| `OFFER_LEAD_MINUTES` | 30 | WL-BR-11 |
| `OFFER_SWEEP_INTERVAL_SECONDS` | 30 | NFR-02 (≤ 60 giây với chu kỳ 30 giây) |
| `OFFER_SWEEPER_ENABLED` | `true` (đặt `false` khi test) | HT-GAP-13 |
| `APP_TIMEZONE` | `Asia/Ho_Chi_Minh` | WL-BR-13 |

### 5. Sơ đồ

```mermaid
erDiagram
    PATIENTS ||--o{ WAITLIST_ENTRIES : "chờ"
    SPECIALIZATIONS ||--o{ WAITLIST_ENTRIES : "chuyên khoa"
    DOCTORS |o--o{ WAITLIST_ENTRIES : "bác sĩ mong muốn"
    USERS ||--o{ WAITLIST_ENTRIES : "created_by / removed_by"
    WAITLIST_ENTRIES ||--o{ WAITLIST_PRIORITY_CHANGES : "lịch sử ưu tiên"
    SLOTS ||--o{ OFFER_RUNS : "chuỗi đề xuất"
    OFFER_RUNS ||--o{ APPOINTMENT_OFFERS : "gồm"
    WAITLIST_ENTRIES ||--o{ APPOINTMENT_OFFERS : "nhận"
    APPOINTMENT_OFFERS |o--o| APPOINTMENTS : "accepted → appointment_id"
    SLOTS ||--o{ APPOINTMENTS : "đặt"
```

### 6. Migration và seed

- Thêm các câu `create table if not exists` và `create … index if not exists` vào cuối `src/db/migrate.js`; không sửa câu cũ.
- `seed.js`: thêm 2–3 mục chờ mẫu (bệnh nhân có tài khoản, chuyên khoa Tim mạch có 2 bác sĩ) chỉ khi bảng `waitlist_entries` **đang trống**, không ghi đè dữ liệu người dùng (HT-GAP-01, ràng buộc seed của bối cảnh chung).

---

## State Transition (Data & State View · phần trạng thái)

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Quy ước:** mọi chuyển trạng thái của đề xuất là cập nhật có điều kiện `where status = 'pending'` (chỉ một bên thắng). Mọi luồng khóa **slot trước, đề xuất sau** (ArchitectureDecision §6).

---

### 1. Đề xuất (`appointment_offers.status`)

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

### 2. Chuỗi đề xuất (`offer_runs.status`)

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

### 3. Mục chờ (`waitlist_entries.status`)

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

### 4. Slot (`slots.status`, dùng lại giá trị cũ)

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

### 5. Điểm phát hiện khi vẽ trạng thái (đã xử lý)

> **Đã quyết:** Human chấp nhận đề xuất tại checkpoint A2-5.1 (**D-35**, 2026-12-01); WL-BR-31 đã được sửa trong `BusinessRules.md`, thêm AC-06.12.

**WL-BR-31 mâu thuẫn với chính mục đích của nó.** Văn bản hiện tại ghi “hủy đề xuất thì chuỗi chuyển người kế theo WL-BR-17”. Nhưng staff hủy đề xuất là để **thao tác trên slot** (ví dụ chặn giờ vì bác sĩ bận). Nếu chuỗi chuyển người kế thì slot lại bị giữ ngay, staff vẫn không thao tác được.
**Đề xuất:** staff hủy đề xuất thì **dừng chuỗi** (`aborted`), slot về *available*, sau đó staff thao tác như bình thường. Sơ đồ trên vẽ theo đề xuất này. Cần Human xác nhận để sửa WL-BR-31 (nguyên tắc VII: sửa tài liệu trước).

---

## Security & Reliability Review

> **Bước:** WB-2 Activity 2 · Bước 5.1 · **Ngày:** 2026-12-01 · **Trạng thái:** Human đã quyết tại checkpoint A2-5.1 (2026-12-01): chấp nhận theo đề xuất. B-4 → **D-35** (sửa WL-BR-31), T2/B-1 → **D-36** (chấp nhận rủi ro bỏ lỡ đề xuất trong MVP, kể cả bệnh nhân urgent), B-5 → **D-37** (cách hiểu “cùng lúc”)
> **Đầu vào:** Requirement Context (BusinessRules, AC, NFR) + Design Context (ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition)
> **Quy tắc:** không đổi Business Rules; thiếu thông tin ghi Open Question.

---

### 1. Ba tình huống bắt buộc (WB-2), đối chiếu mitigation Human đã chọn

| Tình huống rủi ro | Tác động | Mitigation trong thiết kế | So với lựa chọn Human | Human cần quyết định? |
| --- | --- | --- | --- | --- |
| **T1 · Hai bệnh nhân chấp nhận cùng một slot gần như đồng thời** | Hai lịch trên một slot, hoặc một bệnh nhân tưởng đã có lịch | (1) **Không thể xảy ra** giữa hai bệnh nhân khác nhau: unique index `one_pending_offer_per_slot` (WL-BR-15). (2) Ca còn lại (một bệnh nhân gửi trùng; chấp nhận đúng lúc sweeper / staff hủy): giao dịch khóa slot trước, cập nhật đề xuất có điều kiện `pending`; bên thua nhận 409. (3) Lớp cuối: unique index cũ `one_active_appointment_per_slot` | **Đồng ý R-01.** Thiết kế còn mạnh hơn R-01: chặn từ gốc nhờ WL-BR-15 | Không |
| **T2 · Notification gửi thất bại nhưng offer vẫn đang đếm thời gian** | Bệnh nhân bỏ lỡ đề xuất; slot bị giữ vô ích tối đa 15 phút; người kế phải chờ | Hạn tính từ lúc tạo (WL-BR-25), sweeper chuyển người kế ≤ 60 giây sau hạn (NFR-02). “Thất bại” ở đây là bệnh nhân không mở app; không có kênh ngoài. Staff thấy `expired_count` (WL-BR-32) để chủ động gọi | **Đồng ý R-02.** **Phản biện:** với bệnh nhân urgent, 15 phút + không có push nghĩa là có thể mất slot phù hợp nhất. Thiết kế không giải quyết được nếu không có kênh ngoài (ngoài phạm vi D-17) | **Có:** chấp nhận rủi ro bỏ lỡ với bệnh nhân urgent trong MVP? |
| **T3 · Bệnh nhân chấp nhận offer sau khi offer đã hết hạn** | Lịch tạo trái luật; bất công với người kế | Giao dịch chấp nhận kiểm `expires_at > now()` **bằng đồng hồ DB**, không phụ thuộc sweeper; quá hạn thì đánh dấu `expired`, chạy tiếp chuỗi, commit, rồi trả 409 (E4) | **Đồng ý R-03** | Không |

### 2. Review theo 4 góc nhìn

#### 2.1 Security & Privacy

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| S-1 | Giả mạo header `X-Demo-User-Id` để chấp nhận / từ chối đề xuất của người khác | WL-API-09, 10 | Medium (demo), High nếu chạy thật | Kiểm sở hữu ở service (`offer.patient_id = user.patientId`), test AC-09.8. Không chống được giả mạo danh tính; đó là giới hạn có chủ ý của xác thực demo (ADR-002) | Không (đã chấp nhận ở R-08) |
| S-2 | Lộ thông tin bệnh nhân khác qua `GET /api/my-offers` | WL-API-08 | Medium | Chỉ trả slot (bác sĩ, chuyên khoa, phòng, giờ); không có tên bệnh nhân khác, vị trí trong hàng | Không |
| S-3 | Ghi chú mục chờ / lý do sửa chứa chẩn đoán | WL-API-01, 03 | Medium | Lý do chọn từ danh sách (WL-BR-30); ghi chú giới hạn độ dài; quy ước nghiệp vụ, **không kiểm được bằng máy** | Không (đã quyết R-02) |
| S-4 | Lỗi PostgreSQL lộ ra API mới (HT-GAP-06 vẫn còn ở bộ xử lý lỗi chung) | Mọi API mới | Medium | Service mới bắt vi phạm unique index / khóa ngoại, chuyển thành `httpError` tiếng Việt. Không sửa bộ xử lý lỗi chung (ngoài phạm vi) | Không |
| S-5 | `id` trong body ghi đè `id` trên đường dẫn ở `PUT /api/slots/:id` (HT-GAP-07): staff có thể vô tình mở lại / sửa nhầm slot đang giữ | HT-API-11 | Low | Kiểm WL-BR-31 dùng đúng id mà service nhận; route mới không dùng mẫu `...req.body` | Không |
| S-6 | Staff (vai trò) được xem toàn bộ danh sách chờ, gồm mức ưu tiên y tế | WL-API-02 | Low | Đúng thiết kế (WL-BR-22); không có phân quyền tinh hơn trong hệ thống | Không |

#### 2.2 Concurrency & Data Consistency

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| C-1 | Bế tắc giữa luồng hủy lịch (khóa lịch hẹn → slot) và luồng mới | Engine, accept | Medium | Luồng mới chỉ khóa slot → chuỗi/đề xuất → mục chờ, không khóa lịch hẹn trước slot. Engine chạy **sau** commit của hủy lịch nên không lồng khóa | Không |
| C-2 | Hai trigger cùng slot (hủy rồi mở lại rất nhanh) tạo hai chuỗi | `onSlotFreed` | Low | Unique index `one_open_run_per_slot`; trigger thứ hai bỏ qua | Không |
| C-3 | Staff mở lại slot đúng lúc Engine vừa giữ slot | `updateSlot` | Medium | K-07: `updateSlot` chạy trong giao dịch khóa slot, kiểm chuỗi `active` sau khi có khóa (sửa luôn HT-GAP-10) | Không |
| C-4 | Một bệnh nhân bị chọn cho hai slot cùng lúc | Engine | Low | Unique index `one_pending_offer_per_patient` (WL-BR-09); vi phạm thì Engine chọn người kế | Không |
| C-5 | Sweeper chạy chồng lượt (lượt trước chưa xong) hoặc hai tiến trình cùng quét | offerSweeper | Low (1 tiến trình) | Cờ “đang chạy” trong tiến trình; khóa slot + cập nhật có điều kiện bảo đảm đúng ngay cả khi chồng. Nhiều tiến trình → điều kiện chuyển Option 2 (K-04) | Không |
| C-6 | Bệnh nhân tự đặt lịch trùng giờ sau khi được chọn (luồng đặt chủ động không chặn trùng, D-30) | accept | Low | Kiểm lại trùng giờ khi chấp nhận (WL-BR-08, E5) | Không |

#### 2.3 Failure Handling & Recovery

| ID | Rủi ro | Thành phần / luồng | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- | --- |
| F-1 | Tiến trình dừng sau khi hủy lịch commit, trước khi ghi chuỗi → mất sự kiện | Route hủy lịch | Low | Đã chấp nhận (K-06): slot về công khai như hiện nay. Sau khi ghi chuỗi `queued`, sweeper nhặt lại | Không (đã quyết) |
| F-2 | Tiến trình dừng khi đề xuất đang `pending` | Toàn bộ | Low | Trạng thái nằm trong DB; khởi động lại, sweeper tiếp tục xử lý hết hạn | Không |
| F-3 | Engine lỗi làm API hủy lịch trả lỗi (đổi hành vi API cũ) | Route hủy lịch | Medium | Bắt lỗi Engine trong route, ghi log, vẫn trả kết quả hủy (E14). **Test bắt buộc:** 14 test cũ vẫn xanh khi bảng mới trống | Không |
| F-4 | Seed chạy lại khi khởi động ghi đè dữ liệu danh sách chờ | `seed.js` | Medium | Chỉ chèn dữ liệu mẫu khi bảng trống (DataModel §6) | Không |
| F-5 | Lệch giờ: sweeper dùng giờ ứng dụng, chấp nhận dùng giờ DB | Sweeper, accept | Low | Mọi so sánh thời gian dùng `now()` của PostgreSQL; múi giờ qua `APP_TIMEZONE` | Không |
| F-6 | API hủy lịch chậm hơn vì Engine chạy trước khi trả về | HT-API-16 | Low | Engine chỉ chạy một truy vấn chọn + vài lệnh ghi. Nếu chậm: chuyển sang chạy ngay sau khi trả phản hồi (`setImmediate`), chuỗi `queued` bảo đảm không mất | Không |

#### 2.4 Business Risks

| ID | Rủi ro | Mức | Mitigation | Human quyết? |
| --- | --- | --- | --- | --- |
| B-1 | Slot bị giữ tới 15 phút mỗi lượt; chuỗi dài làm slot trong ngày bị bỏ trống | Medium | Lead time 30 phút dừng chuỗi; slot về công khai | **Có:** chấp nhận? (gắn với T2) |
| B-2 | Bệnh nhân ít mở app luôn bị trượt (Fairness) | Medium | `expired_count` hiển thị cho staff (D-32) | Không (đã quyết) |
| B-3 | Staff không thấy slot đang giữ khác slot bị chặn (cả hai là `booked` trên màn hình slot cũ) | Low | Màn hình danh sách chờ / chuỗi đề xuất cho thấy slot đang giữ; màn hình slot cũ không đổi (giữ hợp đồng) | Không |
| B-4 | **WL-BR-31 mâu thuẫn mục đích** (staff hủy đề xuất mà chuỗi lại chuyển người kế, giữ slot ngay) | High (sai luật) | Sửa WL-BR-31: staff hủy đề xuất → **dừng chuỗi**, slot về *available* (StateTransition §5) | **Có:** xác nhận sửa WL-BR-31 |
| B-5 | **Cách hiểu “nhiều slot cùng lúc” (D-19)**: thiết kế coi “cùng lúc” là các chuỗi cùng nằm trong hàng đợi khi Engine xử lý; hai slot trống cách nhau vài giây được xử lý theo thứ tự đến | Low | Ghi rõ vào AC-06.8 | **Có:** xác nhận cách hiểu |

### 3. Top Risk Review (tóm tắt cho Human)

| Tình huống rủi ro | Tác động | Mitigation đề xuất | Human cần quyết định? |
| --- | --- | --- | --- |
| T1 Hai bệnh nhân chấp nhận cùng slot | 2 lịch / 1 slot | Chặn từ gốc (WL-BR-15) + khóa slot + cập nhật có điều kiện + unique index cũ | Không |
| T2 Thông báo không tới khi đang đếm giờ | Bỏ lỡ đề xuất, slot giữ vô ích ≤ 15' | Hạn từ lúc tạo; sweeper ≤ 60 giây; staff thấy số lần hết hạn | **Đã quyết: chấp nhận trong MVP (D-36)** |
| T3 Chấp nhận sau hạn | Lịch trái luật | Kiểm hạn bằng đồng hồ DB trong giao dịch chấp nhận | Không |
| B-4 WL-BR-31 sai mục đích | Staff không chỉnh được slot đang giữ | Sửa luật: hủy đề xuất → dừng chuỗi | **Đã quyết: sửa (D-35)**, thêm AC-06.12 |
| B-5 Cách hiểu D-19 | AC-06.8 có thể bị hiểu khác | “Cùng lúc” = cùng trong hàng đợi khi xử lý | **Đã quyết (D-37)**, AC-06.8 và WL-BR-10 ghi rõ |
| C-3 Staff mở lại đúng lúc giữ slot | Slot lệch trạng thái | `updateSlot` trong giao dịch khóa slot (K-07) | Không |
| F-3 Engine lỗi làm hỏng API hủy lịch | Đổi hành vi API cũ | Bắt lỗi trong route; test 14 test cũ | Không |

---

## Requirement Traceability Review

> **Bước:** WB-2 Activity 2 · Bước 5.2 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft (không phải điểm dừng; Human xem ở checkpoint cuối)
> **Đầu vào:** Requirement Context (UserStories, AC 29 dòng, BusinessRules WL-BR-01 → 33, NFR-01/02) + Design Context (ComponentDesign, ApiEventCatalogue, DataModel, StateTransition, InteractionFlow)

---

### 1. Requirement Traceability Matrix (theo User Story)

| Requirement | Component chịu trách nhiệm | Status | Notes |
| --- | --- | --- | --- |
| **US-01** Staff thêm vào hàng chờ (Must) | waitlist.routes (WL-API-01) → waitlistService → waitlistRepository, userRepository; bảng `waitlist_entries` | Có | AC-01.1 → 01.8 đều có chỗ thực thi (validate ở service, unique index cho AC-01.3) |
| **US-06** Hệ thống chọn & gửi đề xuất (Must) | appointments.routes / doctors.routes (trigger) → offerService (`onSlotFreed`, `processQueuedRuns`) → offerRepository, waitlistRepository, slotRepository; bảng `offer_runs`, `appointment_offers` | Có | AC-06.1 → 06.12 |
| **US-07** Chuyển người kế / trả slot (Must) | offerService (chạy tiếp chuỗi trong giao dịch đóng đề xuất), offerSweeper (`expireDue`) | Có | Không thuộc 3 US có AC; hành vi đã nằm trong AC-09.2, 09.3, 06.3, 06.4 |
| **US-08** Bệnh nhân xem đề xuất (Must) | offers.routes (WL-API-08) → offerService.listMine; patient.js (polling, đếm ngược theo `serverNow`) | Có | NFR-01; **chưa có AC riêng** |
| **US-09** Bệnh nhân phản hồi (Must) | offers.routes (WL-API-09, 10) → offerService.accept / decline → appointmentRepository.create, offerRepository, waitlistRepository | Có | AC-09.1 → 09.9 |
| US-02 Staff xem danh sách & trạng thái (Should) | WL-API-02 → waitlistService; staff.js | Có | Chưa có AC |
| US-03 Sửa ưu tiên kèm lý do (Should) | WL-API-03 → waitlistService; `waitlist_priority_changes` | Có | Chưa có AC; WL-BR-26, 30 chưa được kiểm bằng AC |
| US-04 Gỡ mục chờ (Should) | WL-API-04 → waitlistService (+ route gọi `continueRun`) | Có | AC-06.10 phủ ca đang giữ đề xuất; ca gỡ thường chưa có AC |
| US-05 Nhận biết lịch từ hàng chờ / slot không ứng viên (Should) | WL-API-06, 07 → offerService; staff.js | Có | K-08: suy ra từ `appointment_offers.appointment_id`, không đổi API cũ |
| US-10 Xem kết quả đã qua (Should) | WL-API-08 (cả lịch sử) | Có | Chưa có AC |
| US-20 Staff hủy đề xuất (Should) | WL-API-05 → offerService.cancelByStaff | Có | AC-06.12 |
| US-11 Bệnh nhân xem mục chờ (Could) | WL-API-11 → waitlistService | Một phần | API có trong catalogue; giao diện làm nếu còn thời gian |
| US-12 → 19 (Could / Won't) | — | Chưa có (đúng phạm vi) | Ngoài MVP theo P-01 |
| NFR-01 (thấy đề xuất ≤ 30 giây) | patient.js polling ≤ 30 giây; WL-API-08 | Có | Kiểm bằng cấu hình chu kỳ polling |
| NFR-02 (hết hạn xử lý ≤ 60 giây) | offerSweeper (chu kỳ 30 giây) | Có | AC-09.3 |

### 2. Business Rule → Component

| Luật | Component | Luật | Component |
| --- | --- | --- | --- |
| WL-BR-01 | appointments.routes, doctors.routes → offerService.onSlotFreed | WL-BR-18 | offerService.accept (kiểm hạn), offerSweeper |
| WL-BR-02, 04, 29 | waitlistService (validate), userRepository | WL-BR-19 | offerService (chuỗi `no_candidate`), WL-API-06 |
| WL-BR-03 | unique index `one_waiting_entry_per_patient_specialization` | WL-BR-20 | WL-API-02, 06, 07, 08; staff.js, patient.js |
| WL-BR-05, 06, 07, 17 | waitlistRepository (truy vấn chọn ứng viên) | WL-BR-21, 33 | waitlistService.remove + offerService.continueRun |
| WL-BR-08 | offerService.accept (kiểm trùng giờ) | WL-BR-22 | offerService (kiểm sở hữu), WL-API-08 trả dữ liệu tối thiểu |
| WL-BR-09 | unique index `one_pending_offer_per_patient` | WL-BR-23 | Cột `created_by`, `removed_by`, `responded_at`, `changed_by` |
| WL-BR-10 | offerService.processQueuedRuns (theo giờ bắt đầu) | WL-BR-24 | Khóa slot + cập nhật có điều kiện + 2 unique index |
| WL-BR-11, 13 | offerService (lead time theo `APP_TIMEZONE`), config | WL-BR-25 | `expires_at` tính lúc tạo |
| WL-BR-12 | config `OFFER_TTL_MINUTES`, offerRepository | WL-BR-26, 30 | waitlistService.changePriority, `waitlist_priority_changes` |
| WL-BR-14 | offerService + slotRepository.updateStatus | WL-BR-27, 28 | Không cần component (luật “không làm” trong MVP) |
| WL-BR-15 | unique index `one_pending_offer_per_slot` | WL-BR-31 | slotService.updateSlot (409), offerService.cancelByStaff |
| WL-BR-16 | offerService.accept → appointmentRepository.create | WL-BR-32 | Cột `expired_count`, offerSweeper |

Mọi luật WL-BR-01 → 33 đều có component; WL-BR-27, 28 là luật phạm vi nên không cần component.

### 3. Component → Requirement (tìm thành phần thừa)

| Component | Requirement phục vụ | Thừa? |
| --- | --- | --- |
| waitlistRepository, waitlistService, waitlist.routes | US-01 → 04, 11 | Không |
| offerRepository, offerService, offers.routes | US-05 → 10, 20 | Không |
| offerSweeper | US-07, NFR-02, WL-BR-18, 25, 32 | Không |
| config | WL-BR-11 → 13 | Không |
| `offer_runs` | WL-BR-14, 19, 31; WL-BR-10 | Không (lý do ở DataModel §1) |
| `waitlist_priority_changes` | US-03, WL-BR-26, 30 | Không, nhưng chỉ phục vụ US Should |
| WL-API-11 `my-waitlist` | US-11 (Could) | Không thừa; có thể hoãn |
| slotService.updateSlot (Modify) | WL-BR-31 | Không |

Không có component nào không phục vụ requirement.

### 4. Kết luận

| Nhóm | Nội dung |
| --- | --- |
| **Missing Requirements** | Không có với phạm vi MVP. Ngoài MVP: Q28 (thông báo bác sĩ), Q37 (nghĩa Rescheduling) chờ PO |
| **Missing Acceptance Criteria** | WB-2 chỉ yêu cầu AC cho 3 US, nên **US-02, 03, 04 (ca thường), 05, 07, 08, 10 chưa có AC riêng**. Theo nguyên tắc VIII (test suy từ AC), **nên viết AC cho các US Must/Should này trước khi code ở WB-3**, ưu tiên US-07, US-08 (Must) |
| **Missing Business Rules** | Không thấy. Hai luật đã được sửa / làm rõ trong Activity 2: WL-BR-31 (D-35), WL-BR-10 (D-37) |
| **Unused Components** | Không có |
| **Open Questions** | Q28, Q37 (ngoài MVP); R-01 cần giảng viên xác nhận |
| **Improvement Suggestions** | (1) Viết AC cho US-07, US-08 trước WB-3. (2) Nếu API hủy lịch chậm, chạy Engine sau khi trả phản hồi (F-6). (3) Khi chạy nhiều bản app: chuyển Option 2 (K-04) |

### 5. Kết quả tự kiểm (Human checkpoint WB-2, bước 5.2)

| Câu hỏi | Kết quả |
| --- | --- |
| Mọi Requirement có ít nhất một component hỗ trợ | Có, mọi US Must/Should (§1) |
| Mọi AC truy vết được tới thiết kế | Có, 29/29 AC có luồng trong InteractionFlow (E1 → E15) hoặc ràng buộc dữ liệu |
| Không có Business Rule quan trọng bị bỏ sót | Có (§2) |
| Không có component hoặc API dư thừa | Có (§3) |
| Khoảng trống đã được xác nhận hoặc lên kế hoạch | AC còn thiếu cho US Should/Must ngoài 3 US được chọn: đề xuất làm đầu WB-3 |
