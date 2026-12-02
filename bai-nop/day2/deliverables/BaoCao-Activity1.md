# Báo cáo Activity 1 — AI-Driven Requirement Discovery

> Bài cá nhân · 2026-11-25 · Chức năng: Dynamic Appointment Rescheduling & Waiting List Management (MedBook)
> Chi tiết: `../requirement-context/` (BusinessProblem, ClarificationLog, BusinessRules, UserStories, AcceptanceCriteria, RequirementReview, PrioritizedBacklog)

## 1. Business Problem
- **Business Goal:** tự động xác định bệnh nhân phù hợp khi có slot trống, đề xuất slot, giảm thời gian điều phối, tăng tỷ lệ sử dụng lịch khám.
- **Hai pain point quan trọng nhất:** (1) staff phải rà soát, gọi từng bệnh nhân bằng tay khi slot trống; (2) slot bị bỏ trống trong khi bệnh nhân vẫn phải chờ lâu.
- **Stakeholder chính:** bệnh nhân, nhân viên y tế (có tài khoản); bác sĩ, quản lý bệnh viện (không có tài khoản).

## 2. Requirement Clarification
- **Ba câu hỏi quan trọng nhất:** (Q01) chọn “bệnh nhân phù hợp nhất” theo thứ tự nào → ưu tiên y tế → thời điểm vào hàng chờ → mã mục chờ; (Q25) trong X phút chờ phản hồi, slot có bị người khác đặt mất không → giữ chỗ slot; (Q23) ứng viên đã có lịch trùng giờ thì sao → bỏ qua và kiểm tra lại lúc chấp nhận.
- **Open Question còn lại:** Q28 thông báo bác sĩ; Q37 nghĩa của “Rescheduling” (chờ PO). Q24 và Q26 đã được quyết ở bước Review.
- **Assumption:** đề WB-2 mô tả hệ thống có đổi lịch, thông báo, Admin, luật chống trùng giờ, nhưng code không có. Bài làm lấy code làm nguồn sự thật (S-01).

## 3. Requirement Package
- **Ba User Story ưu tiên nhất:** US-06 hệ thống chọn ứng viên và gửi đề xuất khi slot trống · US-09 bệnh nhân chấp nhận / từ chối trong thời hạn · US-01 staff thêm bệnh nhân vào danh sách chờ.
- **AC minh họa (US-09):**
  - AC-09.1 Happy: đề xuất còn hạn, bệnh nhân chấp nhận → tạo lịch *booked*, mục chờ “đã xếp lịch”.
  - AC-09.3 Timeout: không phản hồi sau 15 phút → đề xuất hết hạn, chuyển người kế.
  - AC-09.4 Chấp nhận sau hạn → lỗi “Đề xuất đã hết hạn”, không tạo lịch.
  - AC-09.6 Hai người chấp nhận cùng slot → đúng một thành công.

## 4. Requirement Review: ba gap quan trọng nhất
| Gap | Cách xử lý |
| --- | --- |
| R-01 Đề WB-2 lệch hệ thống thật (6/20 điểm) | Lấy code làm nguồn sự thật; ghi Conflict; hỏi giảng viên xác nhận (D-27) |
| R-03 Chưa có luật khi staff mở lại / chặn giờ slot đang giữ cho đề xuất | Chặn thao tác (409) khi slot đang giữ; staff hủy đề xuất trước. Thêm luật WL-BR-31, US-20 và AC-06.9 (D-29) |
| R-02 Ghi chú lý do sửa ưu tiên (D-22) va với luật không lưu chẩn đoán (D-20) | Lý do chọn từ danh sách cố định + ghi chú ngắn không chẩn đoán (WL-BR-30, D-28) |

Tổng cộng Review nêu 12 vấn đề; 7 mục cần Human quyết, đã quyết cả 7 (D-27 → D-33).

## 5. Prioritized Backlog
- **Must Have (MVP):** US-01, US-06, US-07, US-08, US-09.
- **Một quyết định Human khác AI:** US-15 “dời lịch sớm hơn cho bệnh nhân đã có lịch”. AI đề xuất Should vì khớp tên “Rescheduling”; Human xếp Won't vì MVP chỉ làm danh sách chờ (S-02), hệ thống chưa có chức năng đổi lịch và nghĩa “Rescheduling” chưa được xác nhận.
- Ở checkpoint A1-2, Human cũng quyết khác AI ở Q03: thêm yêu cầu bắt buộc ghi lý do khi sửa mức ưu tiên.

## Câu hỏi thảo luận
- **AI hỗ trợ tốt nhất ở bước nào?** Bước 2 (Clarification) và bước 5 (Review): AI liệt kê nhanh 38 câu hỏi theo 11 khía cạnh và đối chiếu được đề WB-2 với code thật để tìm điểm lệch.
- **Bước nào Human phải quyết định?** Câu trả lời trong Clarification Log (quy tắc chọn, thời hạn, giữ chỗ slot), phê duyệt backlog, và mức MoSCoW cuối cùng. Đây là các quyết định nghiệp vụ mà AI không có thẩm quyền.
