# Day 2 (WB-2): Requirement & Design Context

> **Trạng thái:** hoàn tất 2026-12-01, đóng băng bằng tag `day2-frozen`. Đây là **đầu vào cho WB-3** (dùng AI hiện thực tính năng).
> **Chức năng:** Dynamic Appointment Rescheduling & Waiting List Management · **Phạm vi MVP:** danh sách chờ lấp slot trống
> **Cách làm:** đề WB-2 làm gốc (`WB-2-de-bai.md`); khung thực hiện (`KhungThucHien.md`) gom quyết định Human trước, AI chạy 11 bước, dừng ở checkpoint Human.

## 1. Mục lục

**Điểm vào cho WB-3:** [`AI-Ready-Specification.md`](AI-Ready-Specification.md). File này gom gói đặc tả theo 5 khâu của Session 2 (slide 31–33): bản đồ tới file nguồn, phần mỗi vai trò AI cần đọc, tóm tắt một trang, cùng 4 mục bổ sung (luồng to-be, thuộc tính chất lượng, dữ liệu mẫu cho test, C4 và quyền sở hữu dữ liệu). Thêm ngày 2026-12-02, sau tag `day2-frozen`.

**Requirement Context** (`requirement-context/`)

| File | Nội dung |
| --- | --- |
| BusinessProblem.md | Business Context, Canvas 9 dòng, 7 điểm WB-2 lệch code (AS-01 → 07) |
| ClarificationLog.md | 38 câu hỏi, 36 Answered, 2 Open (Q28, Q37) |
| BusinessRules.md | 10 luật hiện có (HT-BR) + 33 luật mới (WL-BR-01 → 33), mỗi luật có nguồn quyết định |
| UserStories.md | 20 User Story (12 MVP, 8 ngoài MVP), truy vết luật → US |
| AcceptanceCriteria.md | 78 AC Given-When-Then cho 11 US (29 AC của bản nộp cho US-06, 09, 01 + 49 AC bổ sung trước WB-3); NFR-01, NFR-02 |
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

## 2. Checklist nghiệm thu (khung §8)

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

## 3. Câu hỏi còn mở (không tự trả lời)

| ID | Câu hỏi | Người trả lời | Chặn WB-3? |
| --- | --- | --- | --- |
| R-01 / D-27 | Các điểm WB-2 mô tả hệ thống có đổi lịch, thông báo, Admin, luật trùng giờ… có đúng không | Giảng viên | Không (đã lấy code làm nguồn sự thật) |
| Q28 | Có thông báo cho bác sĩ không | PO | Không (ngoài MVP) |
| Q37 | “Rescheduling” nghĩa là dời lịch sớm hơn hay xử lý khi bác sĩ đổi lịch | PO | Không (ngoài MVP) |

## 4. Human quyết định khác AI ở đâu

| Chỗ | AI đề xuất | Human quyết |
| --- | --- | --- |
| Q03 sửa mức ưu tiên | Có sửa, giữ thời điểm vào hàng chờ | Thêm: **bắt buộc ghi lý do** (D-22) |
| Q06 khung giờ mong muốn | Không trong MVP | Thêm: **đưa vào nhóm dự kiến / có thể thực hiện** (D-23) |
| MoSCoW (8 dòng) | Ví dụ US-15 dời lịch: Should; US-02: Must | US-15: Won't; US-02: Should (P-01) |
| 35 quyết định trong workbook, các checkpoint còn lại | — | Human chấp nhận đề xuất của AI. Ghi nhận trung thực: phần lớn quyết định là **duyệt**, không phải tự đề ra |

## 5. Bàn giao cho WB-3

1. **Viết AC còn thiếu trước khi code:** US-07, US-08 (Must); US-02, 03, 04, 05, 10, 20 (Should). Nguyên tắc VIII: test suy từ AC. **Đã viết 2026-12-01** (49 AC, tổng 78), sau tag `day2-frozen`; Human đã duyệt cả 49 AC (AC-08.4, 03.6, 10.2 → D-38 → D-40). **2026-12-02:** truy vết 49/49 AC tới thiết kế (TraceabilityReview §6); bổ sung 3 chỗ thiết kế còn thiếu (`closeReason` ở WL-API-08, sửa ưu tiên không đụng đề xuất, câu chữ 404 ở WL-API-04).
2. **Môi trường:** cài PostgreSQL 16 (hoặc Docker), chạy 14 test cũ cho xanh trước khi sửa code; cài Spec-Kit nếu WB-3 dùng.
3. **Thứ tự hiện thực gợi ý:** migration + repository → Offer Engine (chọn ứng viên, tạo đề xuất) → móc kích hoạt ở route hủy lịch / mở lại slot → accept / decline + tranh chấp → sửa `updateSlot` (K-07) → tác vụ quét → API danh sách chờ, đề xuất → giao diện.
4. **Quy ước bắt buộc:** ComponentDesign §3 (thứ tự khóa, cập nhật có điều kiện, không lộ lỗi DB, không giữ state trong bộ nhớ).
