# Architecture Decision

> **Bước:** WB-2 Activity 2 · Bước 3 (Architecture Evaluation and Decision) · **Ngày:** 2026-12-01
> **Trạng thái:** Software Architect (Human) đã chốt tại checkpoint A2-3 (2026-12-01): Option 1, K-05 → K-08. AI chỉ phân tích và khuyến nghị (WB-2, K-01)
> **Đầu vào:** `ImpactAnalysis.md`, `ArchitectureAlternatives.md`, Requirement Context, trọng số Human (khung §5)

---

## 1. Tiêu chí nào thật sự quan trọng trong bối cảnh này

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

## 2. Đánh giá từng phương án

### Option 1 · In-process, gọi sau commit + tác vụ quét
- **Mạnh:** không sửa giao dịch cũ nào (chỉ thêm lời gọi ở route, F-01); đúng nguyên tắc III; tắt bằng env; đáp ứng đủ US Must, NFR-01, NFR-02.
- **Hạn chế:** RK-02, tức mất sự kiện kích hoạt nếu tiến trình dừng trong khoảng mili-giây giữa commit và lời gọi Engine. **Hậu quả khi xảy ra:** slot ở trạng thái *available* công khai, đúng như hệ thống hôm nay; không hỏng dữ liệu, không có 2 lịch trên 1 slot.
- **Giả định:** chạy một tiến trình (đúng với `docker-compose.yml` hiện tại).

### Option 2 · Outbox trong DB + vòng xử lý
- **Mạnh:** khắc phục RK-02; sẵn sàng chạy nhiều tiến trình.
- **Hạn chế:** phải sửa giao dịch `cancelAppointment` và `updateSlot` (RK-03, chạm luồng có 14 test bảo vệ); thêm bảng và vòng xử lý; mọi kích hoạt trễ thêm tối đa một chu kỳ.
- **Thông tin còn thiếu:** Human có cho phép sửa giao dịch hủy lịch không.

### Option 3 · Đồng bộ trong service + xử lý khi có request
- **Mạnh:** ít thành phần nhất.
- **Hạn chế:** **không đáp ứng NFR-02 và US-07** khi hệ thống vắng request; service cũ phải chứa hoặc gọi logic đề xuất (trái nguyên tắc III); lỗi Engine làm hủy lịch thất bại (đổi hành vi API cũ).

## 3. Trade-off Matrix (trọng số Human, điểm 1–5 do AI chấm)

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

## 4. Khuyến nghị của AI

**Option 1**, kèm ba điều kiện:
1. Chấp nhận RK-02, vì khi xảy ra hệ thống chỉ trở về hành vi hôm nay (slot công khai), không hỏng dữ liệu. Ghi điều kiện chuyển sang Option 2 vào “Rủi ro còn lại”.
2. Thứ tự khóa cố định ở mọi luồng mới: **slot trước, đề xuất sau** (giảm RK-01).
3. Chấp nhận sửa tối thiểu `updateSlot` cho WL-BR-31 (F-02). Điều này áp dụng cho cả ba phương án, không phải lý do để chọn phương án khác.

## 5. Phản biện độc lập (Software Architecture Reviewer)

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

## 6. Architecture Decision

| Nội dung | Quyết định của nhóm |
| --- | --- |
| Phương án AI đề xuất cao nhất | Option 1 · In-process, gọi sau commit + tác vụ quét hết hạn (121 điểm) |
| Phương án nhóm lựa chọn | **Option 1** · Offer Engine trong tiến trình, gọi sau commit + tác vụ quét. **K-05** (Human, 2026-12-01) |
| Lý do lựa chọn | Điểm cao nhất theo trọng số Human; không sửa giao dịch hủy lịch cũ; đúng nguyên tắc III; đáp ứng đủ US Must, NFR-01, NFR-02; tắt được bằng env |
| Trade-off chấp nhận | (1) RK-02: mất sự kiện kích hoạt trong khoảng rất nhỏ khi tiến trình dừng; hậu quả chỉ là slot về công khai như hôm nay. **K-06**. (2) `PUT /api/slots/:id` thêm một trường hợp 409 khi slot đang giữ, và `updateSlot` được đưa vào giao dịch có khóa dòng. **K-07**. (3) Nguồn lịch hẹn (US-05) suy ra qua API mới, không thêm trường vào `GET /api/appointments`. **K-08** |
| Rủi ro còn lại | RK-01 (thứ tự khóa, giảm bằng quy ước slot → đề xuất); RK-02. Chuyển sang Option 2 khi (K-04): chạy nhiều bản app, cần SMS/email/push qua dịch vụ ngoài, hoặc số đề xuất mỗi phút vượt mức một tiến trình xử lý được trong một chu kỳ quét |

**Quy ước thiết kế đi kèm (từ phần phản biện, Human chấp nhận):** mọi luồng mới khóa **slot trước, đề xuất sau**; mọi cập nhật trạng thái đề xuất là cập nhật có điều kiện `status = 'pending'`.
