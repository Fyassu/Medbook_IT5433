# Requirement Review Report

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

## Đã áp dụng sau checkpoint

| Quyết định | Đã sửa |
| --- | --- |
| D-28 (R-02) | BusinessRules: thêm WL-BR-30; WL-BR-26 trỏ tới WL-BR-30. UserStories: bỏ Open của US-03 |
| D-29 (R-03) | BusinessRules: thêm WL-BR-31. ClarificationLog: Q26 → Answered. UserStories: bỏ Open Q26 ở US-06, thêm US-20 (staff hủy đề xuất đang chờ). AC: thêm AC-06.9. Backlog: thêm US-20 |
| D-30 (R-04) | ClarificationLog: Q24 → Answered cho MVP (nợ kỹ thuật) |
| D-32 (R-07) | BusinessRules: thêm WL-BR-32; liên quan US-02 |
| D-33 (R-09) | BusinessRules: thêm WL-BR-33. AC: thêm AC-06.10 |
| D-27, D-31 | Không đổi requirement; hai việc cần hỏi: giảng viên (R-01), PO (R-05 / Q37) |
