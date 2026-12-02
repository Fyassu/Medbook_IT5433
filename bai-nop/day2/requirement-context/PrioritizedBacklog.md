# Prioritized Backlog (MoSCoW)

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

## Câu hỏi thảo luận (WB-2)

1. **AI và Human có lựa chọn khác nhau không?** Có, 8/19 dòng (US-02, 05, 10, 11, 12, 14, 15, 18).
2. **Nguyên nhân:** AI chấm theo giá trị chung (US-15 khớp tên tính năng “Rescheduling”), còn Human chấm theo phạm vi MVP đã cam kết, nguồn lực 1 sprint và các câu hỏi chưa xác nhận.
3. **Quyết định phụ thuộc giá trị nghiệp vụ mà AI khó tự xác định:** dời lịch sớm hơn (US-15) có đáng làm ngay không; bệnh nhân tự đăng ký (US-12) có hợp quy trình bệnh viện không.
4. **US AI đánh giá cao nhưng nhóm chưa nên làm:** US-15 (AI: Should, Human: Won't) và US-02 (AI: Must, Human: Should).
