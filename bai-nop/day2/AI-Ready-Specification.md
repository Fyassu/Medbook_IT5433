# AI-Ready Specification Package: Waiting List (MedBook)

> **Ngày:** 2026-12-02 · **Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management, phạm vi MVP là danh sách chờ lấp slot trống
> **Định nghĩa dùng ở đây (Session 2, slide 31–33):** chuỗi 5 tài liệu liên kết *Business Requirement → User Stories → Acceptance Criteria → Architecture Decisions → Architecture Blueprint*, đủ ngữ cảnh và có cấu trúc để mọi AI trong SDLC (Developer, Tester, Reviewer, Architect) dùng chung. Session 3 (slide 5) dùng gói này làm **đầu vào** để xây Development Context và Coding Plan.
> **Trạng thái:** nội dung ở các file nguồn đã được Human duyệt trong WB-2 (tag `day2-frozen`), cộng 49 AC bổ sung trước WB-3. Riêng **§5 của file này là phần mới**, chờ Human xem.

---

## 0. Cách dùng gói

- **File này là điểm vào.** Nó gồm chỉ mục, tóm tắt một trang và phần bổ sung cho các mục slide yêu cầu mà WB-2 chưa có. Nội dung chi tiết nằm ở file nguồn và **không chép lại**, để chỉ có một nguồn sự thật.
- **Sửa yêu cầu hay thiết kế (từ WB-3 trở đi):** sửa ở file nguồn, qua Human xác nhận, rồi mới sửa code (nguyên tắc VII).
- **Gặp mâu thuẫn giữa các tài liệu:** dừng lại, ghi câu hỏi, không tự chọn một bên (nguyên tắc VI). Riêng hiện trạng hệ thống đang chạy thì code là nguồn sự thật (S-01).
- **Không đưa cả gói cho AI khi không cần.** §2 liệt kê phần mỗi vai trò cần đọc (Session 3, slide 18: “chỉ cung cấp đúng thông tin cần thiết cho nhiệm vụ”).

## 1. Bản đồ gói: 5 khâu → mục slide → file nguồn

Đường dẫn tính từ `bai-nop/day2/`. RC = `requirement-context/`, DC = `design-context/`.

| Khâu (slide 31) | Mục slide yêu cầu | File nguồn | Có |
| --- | --- | --- | :---: |
| **1. Business Requirement** | Mục tiêu và bối cảnh | RC/BusinessProblem.md §1.1–1.3, §2 (Canvas) | ✅ |
| | Các bên liên quan và mục tiêu | RC/BusinessProblem.md §1.4 | ✅ |
| | Quy tắc nghiệp vụ và ràng buộc | RC/BusinessRules.md (HT-BR liên quan, WL-BR-01 → 33); Canvas dòng *Constraints*; `context/boi-canh-chung/10-nguyen-tac-va-rang-buoc.md` | ✅ |
| | Phạm vi và giả định | Canvas *In / Out of Scope*; BusinessProblem §1.6 (AS-01 → 07); RC/ClarificationLog.md (38 câu) | ✅ |
| **2. User Stories** | Vai trò người dùng và nhu cầu | RC/UserStories.md (actor, giá trị) | ✅ |
| | User Story có ưu tiên | RC/UserStories.md; RC/PrioritizedBacklog.md (MoSCoW) | ✅ |
| | Luồng nghiệp vụ chính | RC/UserStories.md §1 (thứ tự vòng nghiệp vụ); **§5.1 file này** (luồng to-be) | ✅ (bổ sung) |
| **3. Acceptance Criteria** | Điều kiện chấp nhận rõ, đo được | RC/AcceptanceCriteria.md: 78 AC Given-When-Then cho 11 US | ✅ |
| | Tiêu chí kiểm thử và dữ liệu mẫu | **§5.3 file này** | ✅ (bổ sung) |
| | Ràng buộc chất lượng (NFR) | NFR-01, NFR-02 (AcceptanceCriteria); **§5.2 file này** (10 thuộc tính chất lượng) | ✅ (bổ sung) |
| **4. Architecture Decisions** | Quyết định kiến trúc chính | DC/ArchitectureDecision.md §6 (K-05 → K-08) | ✅ |
| | Lựa chọn công nghệ và lý do | Ngăn xếp cố định theo nguyên tắc II và ràng buộc kỹ thuật (10-nguyen-tac); `doc/adr/001 → 007` cho hệ thống cũ; DC/ArchitectureAlternatives.md | ✅ |
| | Trade-off và rủi ro | DC/ArchitectureDecision.md §3, §5, §6; DC/ImpactAnalysis.md (RK-01 → 04) | ✅ |
| **5. Architecture Blueprint** | Sơ đồ kiến trúc tổng quan (C4 / Component) | **§5.4 file này** (C4 Context, Container); DC/ComponentDesign.md (Component) | ✅ (bổ sung) |
| | Luồng tương tác, API / Event | DC/InteractionFlow.md (luồng chính + E1 → E15); DC/ApiEventCatalogue.md (WL-API-01 → 11, event nội bộ) | ✅ |
| | Mô hình dữ liệu và quyền sở hữu | DC/DataModel.md; DC/StateTransition.md; **§5.5 file này** (quyền sở hữu) | ✅ (bổ sung) |
| | Security & Reliability đã đánh giá | DC/SecurityReliabilityReview.md | ✅ |
| *(liên kết các khâu)* | Truy vết | DC/TraceabilityReview.md: US → component, luật → component, 78/78 AC → thiết kế (§6) | ✅ |

## 2. Mỗi vai trò AI đọc gì

| Vai trò (slide 33) | Việc | Đọc bắt buộc | Đọc khi cần |
| --- | --- | --- | --- |
| **AI Developer** | Sinh code | §4, §5.5 file này · 10-nguyen-tac · BusinessRules §2 · AcceptanceCriteria (US đang làm) · ComponentDesign (gồm §3 quy ước bắt buộc) · DataModel · ApiEventCatalogue · StateTransition · InteractionFlow | ImpactAnalysis (F-01 → 07), `context/boi-canh-chung/05-api.md`, `06-thanh-phan-va-luong.md` |
| **AI Tester** | Sinh test | AcceptanceCriteria · §5.2, §5.3 file này · ApiEventCatalogue (câu chữ lỗi) · StateTransition | InteractionFlow (E1 → E15), SecurityReliabilityReview (C-1 → C-6) |
| **AI Reviewer** | Review thay đổi | 10-nguyen-tac · ComponentDesign §3 · SecurityReliabilityReview · TraceabilityReview · §5.2, §5.5 file này | ArchitectureDecision (K-06, K-07 là ngoại lệ đã duyệt) |
| **AI Architect** | Hỗ trợ thiết kế | ArchitectureDecision · ArchitectureAlternatives · ImpactAnalysis · §5.4 file này | Điều kiện chuyển sang Option 2 (K-04) |

## 3. Tra mã

| Mã | Ý nghĩa | Định nghĩa ở |
| --- | --- | --- |
| `D-01 → D-26` | Quyết định Human khi làm rõ yêu cầu | RC/ClarificationLog.md (cột câu trả lời) |
| `D-27 → D-34` | Quyết định Human ở Requirement Review | RC/RequirementReview.md |
| `D-35 → D-37` | Quyết định Human ở Security & Reliability Review | DC/SecurityReliabilityReview.md |
| `D-38 → D-40` | Xác nhận 3 AC do AI suy ra | RC/AcceptanceCriteria.md (mục “Bổ sung trước WB-3”) |
| `S-01 → 04`, `P-01 → 02`, `K-00 → 04`, `R-01 → 03`, `M-01 → 05` | Quyết định Human trong khung thực hiện | `KhungThucHien.md` |
| `K-05 → K-08` | Quyết định kiến trúc | DC/ArchitectureDecision.md §6 |
| `WL-BR-xx` | Luật nghiệp vụ mới | RC/BusinessRules.md §2 |
| `HT-BR`, `HT-API`, `HT-GAP` | Luật, API, khoảng trống của hệ thống hiện có | `context/boi-canh-chung/02`, `05`, `08` |
| `US-xx`, `AC-xx.y`, `NFR-0x` | User Story, AC, yêu cầu phi chức năng | RC/UserStories.md, RC/AcceptanceCriteria.md |
| `WL-API-xx`, `E1 → E15` | API mới; luồng ngoại lệ | DC/ApiEventCatalogue.md; DC/InteractionFlow.md |
| `F-0x`, `RK-0x` | Phát hiện từ code; rủi ro kiến trúc | DC/ImpactAnalysis.md |
| `S-x`, `C-x`, `F-x`, `B-x`, `T1 → T3` | Rủi ro theo 4 góc nhìn; 3 tình huống bắt buộc | DC/SecurityReliabilityReview.md |
| `QA-xx`, `TD-xx`, `H-xx` | Thuộc tính chất lượng, dữ liệu mẫu, việc chờ Human | File này (§5.2, §5.3, §6) |

## 4. Tóm tắt một trang

- **Bài toán:** slot trống do hủy lịch hoặc staff mở lại slot đang bị bỏ phí; staff phải gọi điện từng bệnh nhân trong danh sách chờ làm tay.
- **Actor:** Medical Staff, Patient (có tài khoản), Hệ thống (tác vụ tự động). Không có vai trò bác sĩ hay admin.
- **MVP (12 US):** Must US-01, 06, 07, 08, 09 · Should US-02, 03, 04, 05, 10, 20 · Could US-11. Won't: US-12 → 19.
- **Luồng lõi:** slot trống → chọn ứng viên → giữ slot (*booked*, không có lịch) → đề xuất hạn **15 phút** → chấp nhận thì tạo lịch *booked* chờ staff xác nhận; từ chối hoặc hết hạn thì chuyển người kế; hết người hoặc còn **< 30 phút** thì trả slot về *available*.
- **Thứ tự chọn:** mức ưu tiên (urgent > high > normal) → thời điểm vào hàng chờ → mã mục chờ. Loại người trùng giờ, người đang giữ đề xuất khác, người đã từ chối hoặc để hết hạn đúng slot này, người chọn bác sĩ khác.
- **Kiến trúc (K-05):** Offer Engine chạy trong tiến trình, được gọi **sau commit** ở route hủy lịch / mở lại slot. Tác vụ quét chạy mỗi 30 giây. Database là nguồn sự thật. Thêm 4 bảng mới, không sửa bảng cũ. Có 11 API mới. API cũ chỉ đổi một chỗ: thêm 409 ở `PUT /api/slots/:id` (K-07).
- **Bất biến:** 16 endpoint và 14 test cũ giữ nguyên · chỉ dùng `express`, `pg` · route → service → repository, service không gọi service · SQL tham số hóa · đổi trạng thái slot trong giao dịch có khóa dòng, cập nhật có điều kiện, unique index · kiểm quyền sở hữu ở service · lỗi tiếng Việt, không lộ SQL.
- **Thứ tự khóa:** slot → chuỗi/đề xuất → mục chờ. Mọi chuyển trạng thái đề xuất dùng `where status = 'pending'`.

## 5. Phần bổ sung (mục slide yêu cầu mà WB-2 chưa có)

> Chỉ tổng hợp từ luật và quyết định đã có; không thêm luật nghiệp vụ mới. Chỗ nào phát hiện thiếu thì ghi vào §6, không tự chốt.

### 5.1 Luồng nghiệp vụ to-be

```mermaid
flowchart TD
    A[Staff thêm bệnh nhân vào danh sách chờ<br/>US-01] --> W[(Hàng chờ theo chuyên khoa)]
    T1[Bệnh nhân / staff hủy lịch] --> F{Slot trống<br/>WL-BR-01}
    T2[Staff mở lại slot đang chặn] --> F
    F --> L{Còn ≥ 30 phút?<br/>WL-BR-11}
    L -- Không --> P[Slot về available công khai<br/>staff thấy kết quả · US-05]
    L -- Có --> C{Có ứng viên phù hợp?<br/>WL-BR-05 → 09, 17}
    W -.-> C
    C -- Không --> P
    C -- Có --> O[Giữ slot, gửi đề xuất hạn 15 phút<br/>US-06]
    O --> V[Bệnh nhân thấy thẻ đề xuất ≤ 30 giây<br/>US-08]
    V --> R{Bệnh nhân phản hồi<br/>US-09}
    R -- Chấp nhận, hợp lệ --> B[Lịch booked, mục chờ đã xếp lịch]
    B --> S[Staff xác nhận như luồng cũ]
    R -- Từ chối / hết hạn / trùng giờ --> L
    X[Staff hủy đề xuất<br/>US-20] --> P
    G[Staff gỡ mục chờ đang giữ đề xuất<br/>US-04] --> L
```

### 5.2 Thuộc tính chất lượng (đo được)

| Mã | Thuộc tính | Mục tiêu đo được | Kiểm chứng bằng | Nguồn |
| --- | --- | --- | --- | --- |
| QA-01 | Kịp thời hiển thị | Bệnh nhân thấy đề xuất mới ≤ 30 giây sau khi tạo | Chu kỳ polling ≤ 30 giây; AC-08.2, 08.7 | NFR-01 (D-34) |
| QA-02 | Kịp thời hết hạn | Đề xuất quá hạn được xử lý ≤ 60 giây sau hạn | Chu kỳ quét 30 giây; AC-07.2, 09.3 | NFR-02 (D-34) |
| QA-03 | Đúng đắn khi đồng thời | 0 slot có 2 lịch hoạt động; 0 bệnh nhân giữ 2 đề xuất `pending`; 0 slot có 2 đề xuất `pending` | Test đồng thời AC-09.6, 09.9, 20.5; 3 unique index | WL-BR-09, 15, 24; nguyên tắc V, VIII |
| QA-04 | Bền khi khởi động lại | Không mất đề xuất `pending` hay chuỗi `queued` khi tiến trình dừng | AC-07.7, 07.8 | F-2, K-05 |
| QA-05 | Tương thích ngược | 16 endpoint và 14 test cũ không đổi (trừ 409 của K-07); Engine lỗi không làm hỏng API hủy lịch | `npm test` khi bảng mới trống và có dữ liệu; AC-05.5; E14 | Nguyên tắc I; F-3 |
| QA-06 | Bảo mật và riêng tư | Bệnh nhân chỉ đọc và phản hồi đề xuất của mình; không lộ bệnh nhân khác, mức ưu tiên, vị trí trong hàng; lỗi không lộ SQL | AC-08.5, 09.8, 10.3, 02.6; review S-1 → S-6 | WL-BR-22; ràng buộc kỹ thuật |
| QA-07 | Công bằng, tất định | Cùng dữ liệu cho cùng kết quả chọn; không ngẫu nhiên | AC-06.2, 06.5, 02.2 | WL-BR-05 (D-09) |
| QA-08 | Đúng múi giờ | Mọi so sánh thời gian của luật mới dùng `now()` của PostgreSQL và `APP_TIMEZONE` | AC-06.4, 07.4 | WL-BR-13; F-5 |
| QA-09 | Cấu hình và rollback | Hạn, lead time, chu kỳ quét, bật/tắt quét, múi giờ đổi bằng env, không sửa code | DataModel §4 | WL-BR-11 → 13; K-05 · **xem H-01** |
| QA-10 | Bảo trì | Không thêm dependency; đúng phân lớp; không giữ trạng thái trong bộ nhớ | Review theo ComponentDesign §3 | Nguyên tắc II, III |

### 5.3 Tiêu chí kiểm thử và dữ liệu mẫu

**Nhân vật trong AC → dữ liệu seed** (`src/db/seed.js`, nạp lại trước mỗi test bằng `migrateAndSeed({ reset: true })`):

| Trong AC | Dữ liệu | `X-Demo-User-Id` | Ghi chú |
| --- | --- | :---: | --- |
| Bệnh nhân A | Nguyễn Minh An, `patient_id` 1 | 1 | Seed có lịch *booked* ở slot 2 (hôm nay 08:30, BS. Hùng) |
| Bệnh nhân B | Trần Hà Linh, `patient_id` 2 | 3 | Seed có lịch *confirmed* ở slot 7 (hôm nay 15:00, BS. Tuấn) |
| Bệnh nhân C | Lê Quang Huy, `patient_id` 3 | 4 | Không có lịch |
| Bệnh nhân X (người hủy lịch) | Đỗ Hoàng Nam, `patient_id` 5 | 6 | Không có lịch |
| Staff | Điều phối viên Mai | 2 | Staff khác: 7, 8 |
| Chuyên khoa Tim mạch | `specialization_id` 1 | — | Có 2 bác sĩ: BS. Hùng (`doctor_id` 1, A-201), BS. Tuấn (`doctor_id` 4, A-204), dùng cho AC-06.6 |

**Dữ liệu cần tạo thêm trong test** (không thêm vào seed chung, trừ mục chờ mẫu theo DataModel §6):

| Mã | Dữ liệu | Dùng cho | Lưu ý |
| --- | --- | --- | --- |
| TD-01 | Bệnh nhân **không có tài khoản** (thêm dòng `patients`, không thêm `users`) | AC-01.5 | Seed hiện không có ca này |
| TD-02 | Slot “xa”: BS. Hùng, **ngày mai** 10:00–10:30, *available* | Đa số AC của US-06, 07, 09 | Slot seed đặt `current_date` với giờ cố định nên kết quả phụ thuộc giờ chạy test; không dùng chúng cho luật thời gian |
| TD-03 | Hai slot ngày mai 09:00 và 10:00 cùng BS. Hùng | AC-06.8 | |
| TD-04 | Slot BS. Tuấn ngày mai 11:00 | AC-06.6 | |
| TD-05 | Slot bắt đầu sau **20 phút** và sau **25 phút** (tính theo `APP_TIMEZONE`) | AC-06.4, 07.4 | Khi chạy gần nửa đêm, slot có thể vắt sang ngày hôm sau; test phải xử lý ca này |
| TD-06 | Mục chờ có `joined_at` đặt tường minh (ví dụ 07:00, 08:00, 08:30) | AC-06.1, 06.2, 02.2 | API gán `now()`; muốn thứ tự tất định thì chèn bằng SQL trong test |
| TD-07 | Đề xuất `pending` có `expires_at` **đã qua** | AC-07.2, 07.7, 09.3, 09.4 | Đổi `expires_at` bằng SQL thay cho chờ thật 15 phút |
| TD-08 | Lịch hoạt động trùng giờ slot TD-02 của bệnh nhân A hoặc B | AC-06.5, 07.5, 09.5 | |
| TD-09 | Giá trị sai: mức ưu tiên `"cao lắm"`, hình thức khám `"abc"`, mã lý do `"xyz"`, lý do `other` không có ghi chú, thiếu `patientId` hoặc `specializationId`, mã không tồn tại `999999` | AC-01.4, 01.8, 03.3, 03.4, 04.4, 09.7, 20.3 | Câu chữ lỗi lấy đúng từ ApiEventCatalogue |

**Tiêu chí kiểm chứng theo loại AC:**

| Loại AC | Cách kiểm chứng |
| --- | --- |
| Happy / Alternative / Exception qua API | Gọi HTTP như `tests/api.test.js`; kiểm mã HTTP, câu chữ lỗi chính xác, trạng thái DB sau khi gọi |
| Luồng của Engine không qua HTTP (hết hạn, chạy tiếp chuỗi) | Tắt quét (`OFFER_SWEEPER_ENABLED=false`); gọi trực tiếp hàm của Engine (`expireDue`, `processQueuedRuns`) sau khi chuẩn bị dữ liệu TD-07 |
| Đồng thời (AC-09.6, 09.9, 20.5) | Gửi các yêu cầu bằng `Promise.all`; kiểm đúng một bên thành công, bên kia nhận lỗi rõ ràng, DB nhất quán. Mẫu có sẵn: test “concurrent booking” trong `tests/api.test.js` |
| Thời gian (NFR-01, NFR-02) | Kiểm cấu hình chu kỳ (polling ≤ 30 giây, quét 30 giây); không đo thời gian thực trong test tự động |
| Giao diện (AC-08.2, 08.4, 10.1 nhãn, 05.1 đánh dấu) | Repo không có công cụ test giao diện, và nguyên tắc II không cho thêm dependency. Phần dữ liệu kiểm qua API; phần hiển thị cần cách kiểm khác: **xem H-02** |
| Hồi quy | 14 test cũ xanh khi 4 bảng mới trống **và** khi có dữ liệu danh sách chờ |

### 5.4 Sơ đồ C4: Context và Container

**Mức 1: Context**

```mermaid
flowchart LR
    P([Bệnh nhân<br/>có tài khoản]) -->|xem và phản hồi đề xuất| MB[MedBook<br/>đặt lịch khám + danh sách chờ]
    S([Medical Staff]) -->|quản lý danh sách chờ, slot, lịch hẹn| MB
    D([Bác sĩ · PO / Quản lý]):::out -.->|không có tài khoản, không nhận thông báo| MB
    classDef out stroke-dasharray: 4 3
```

Không có hệ thống bên ngoài: không SMS/email/push (WL-BR-20), không broker (K-05).

**Mức 2: Container**

```mermaid
flowchart LR
    subgraph Browser
      UI[SPA HTML/CSS/JS thuần<br/>patient.js · staff.js<br/>polling my-offers ≤ 30 giây]
    end
    subgraph "Tiến trình Node 20 (một bản chạy)"
      API[Express API<br/>16 endpoint cũ + 11 WL-API mới]
      OE[Offer Engine<br/>offerService, gọi sau commit]
      SW[offerSweeper<br/>setInterval 30 giây]
      API --> OE
      SW --> OE
    end
    DB[(PostgreSQL 16<br/>bảng cũ + 4 bảng mới<br/>nguồn sự thật)]
    UI -->|HTTP JSON + X-Demo-User-Id| API
    API --> DB
    OE --> DB
```

Mức 3 (Component) nằm ở DC/ComponentDesign.md §2. Điều kiện để tách Engine/quét ra tiến trình riêng (Option 2) nằm ở K-04.

### 5.5 Quyền sở hữu dữ liệu

| Dữ liệu | Ai tạo | Ai đổi (và đổi gì) | Ai đọc | Component được ghi |
| --- | --- | --- | --- | --- |
| `waitlist_entries` | Staff (WL-API-01) | Staff: mức ưu tiên, gỡ mục · Hệ thống: `status = scheduled` khi chấp nhận, `expired_count + 1` khi hết hạn | Staff: toàn bộ (WL-API-02) · Bệnh nhân: mục của mình (WL-API-11, Could) | `waitlistService` (tạo, sửa ưu tiên, gỡ); `offerService` (`scheduled`, `expired_count`) |
| `waitlist_priority_changes` | Staff, qua sửa ưu tiên | Không ai (chỉ ghi thêm) | Chưa có API đọc; dùng làm vết kiểm tra | `waitlistService` |
| `offer_runs` | Hệ thống (trigger hủy / mở lại) | Hệ thống: chuyển trạng thái · Staff: `aborted` khi hủy đề xuất | Staff (WL-API-06) | `offerService` |
| `appointment_offers` | Hệ thống | Bệnh nhân chủ đề xuất: chấp nhận / từ chối · Staff: hủy · Hệ thống: hết hạn, hủy do trùng giờ hoặc gỡ mục | Bệnh nhân: **chỉ đề xuất của mình**, dữ liệu slot tối thiểu, `closeReason` chỉ lộ `conflict` (WL-API-08) · Staff: đề xuất hiện tại, chuỗi, nguồn lịch (WL-API-02, 06, 07) | `offerService`; `waitlistService` (hủy `entry_removed` trong giao dịch gỡ mục) |
| `slots` (cũ) | Staff | Staff (luồng cũ, thêm 409 khi đang giữ) · Hệ thống: giữ chỗ / trả slot | Như cũ | `slotService` (cũ); `offerService` qua `slotRepository` |
| `appointments` (cũ) | Bệnh nhân (luồng cũ) · Hệ thống khi chấp nhận đề xuất | Như cũ | Như cũ; nguồn “từ danh sách chờ” suy ra qua WL-API-07 (K-08) | `appointmentService` (cũ); `offerService` qua `appointmentRepository` |

**Quy tắc sở hữu bắt buộc:** kiểm `offer.patient_id = req.user.patientId` ở `offerService`, không dựa vào vai trò hay header (WL-BR-22). Ghi chú mục chờ và lý do sửa ưu tiên không chứa chẩn đoán hay bệnh án; đây là quy ước nghiệp vụ, không kiểm được bằng máy (S-3).

**Lưu ý cho Reviewer:** nguyên tắc VI yêu cầu mỗi luật có *một* thành phần chịu trách nhiệm, nhưng hai bảng có hai component cùng ghi (`waitlist_entries`, `appointment_offers`). Lý do: thay đổi phải nằm trong cùng giao dịch với việc đóng đề xuất. Mỗi trường vẫn chỉ có một component ghi, theo cột cuối của bảng.

## 6. Việc chờ Human, câu hỏi mở và giới hạn đã biết

| Mã | Nội dung | Chặn WB-3? | Ai |
| --- | --- | --- | --- |
| **H-01** | K-05 ghi lý do chọn là “tắt được bằng biến môi trường”, nhưng DataModel §4 chỉ có `OFFER_SWEEPER_ENABLED` (tắt quét). **Chưa có biến tắt hẳn Engine** (không tạo đề xuất khi slot trống). Đề xuất: thêm `WAITLIST_ENABLED` (mặc định `true`); khi `false`, route không gọi Engine | Không, nhưng nên chốt trước khi code phần móc trigger | Human |
| **H-02** | Bốn AC giao diện (08.2, 08.4, 10.1 phần nhãn, 05.1 phần đánh dấu) không tự động hóa được nếu không thêm công cụ. Đề xuất: test tự động phần dữ liệu API + kịch bản kiểm tay có ghi kết quả (theo kịch bản nghiệm thu ở `HUONG-DAN-DAY-DU.md` §6 của repo khóa học) | Không | Human |
| L-01 | `node --test` chạy các file test song song trên cùng một DB, có thể gây deadlock khi thêm file test mới (repo hướng dẫn §7 đã ghi nhận). Cách xử lý là quyết định của WB-3 | Không | WB-3 |
| L-02 | Máy chưa có PostgreSQL / Docker, nên chưa chạy lại được 14 test cũ (baseline) | **Có**, chặn bước chạy test | Human cài |
| Q28, Q37, R-01 | Thông báo bác sĩ; nghĩa của “Rescheduling”; các điểm đề WB-2 lệch code | Không (ngoài MVP, đã lấy code làm nguồn sự thật) | PO, giảng viên |
| L-03 | US-11 (Could) chưa có AC | Không | Làm nếu còn thời gian |
| L-04 | Success Criteria chưa có ngưỡng (D-26: đo baseline 4 tuần rồi PO đặt) | Không | PO |

## 7. Kiểm tra sẵn sàng của gói

| Tiêu chí | Kết quả |
| --- | --- |
| Đủ 5 khâu và mọi mục slide 31 có nguồn | ✅ §1 |
| Mọi US Must/Should có AC Given-When-Then | ✅ 11/11 US (chỉ US-11 Could chưa có) |
| Mọi AC truy vết được tới thiết kế | ✅ 78/78 (TraceabilityReview §5, §6) |
| Mọi luật có mã, nguồn quyết định, component | ✅ BusinessRules §2; TraceabilityReview §2 |
| Ràng buộc bất biến và thuộc tính chất lượng đo được | ✅ 10-nguyen-tac; §5.2 |
| Có dữ liệu mẫu và tiêu chí kiểm thử | ✅ §5.3 |
| Không còn câu hỏi mở chặn MVP | ✅ về yêu cầu. Còn H-01, H-02 nên chốt sớm, L-02 chặn chạy test |
