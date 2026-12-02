# Architecture Alternatives

> **Bước:** WB-2 Activity 2 · Bước 2 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft. **Không chọn phương án ở bước này** (theo WB-2)
> **Đầu vào:** `ImpactAnalysis.md` (Task-specific Context, F-01 → F-07, RK-01 → RK-04)
> **Cách sinh phương án (K-00):** AI tự đề xuất 3 phương án khác nhau về **cách tổ chức và phối hợp**, rồi đối chiếu với 3 hướng tham khảo A/B/C của repo hướng dẫn.

Điểm chung của cả ba phương án (bắt buộc theo ràng buộc, không phải lựa chọn kiến trúc): không thêm dependency; dữ liệu mới ở 2 bảng mới (mục chờ, đề xuất) theo K-03; API mới không sửa API cũ (trừ F-02, chờ quyết định); kiểm tra sở hữu ở service; khóa dòng + unique index cho tranh chấp.

---

## 1. Ba phương án

### Option 1 · Offer Engine trong tiến trình, gọi trực tiếp sau commit + tác vụ quét hết hạn

**Ý tưởng:** một module nghiệp vụ mới (Offer Engine) sống trong cùng tiến trình Express. Database là nguồn sự thật duy nhất, không giữ trạng thái trong bộ nhớ. Hai cách kích hoạt:
- **Sự kiện:** route hủy lịch / mở lại slot gọi Offer Engine **sau khi** service cũ trả về (đã commit).
- **Thời gian:** một tác vụ `setInterval` trong `start()` quét đề xuất quá hạn, đánh dấu hết hạn và gọi Engine để chuyển người kế.

**Luồng:** hủy lịch (giao dịch cũ, không đổi) → route gọi `offerEngine.onSlotFreed(slotId)` → giao dịch mới: khóa slot, chọn ứng viên, tạo đề xuất, giữ slot → bệnh nhân polling → chấp nhận / từ chối / hết hạn → Engine chuyển tiếp hoặc trả slot.

### Option 2 · Hộp thư sự kiện trong database (transactional outbox) + vòng xử lý trong tiến trình

**Ý tưởng:** luồng hủy lịch và mở lại slot **ghi thêm một dòng “slot vừa trống” vào bảng sự kiện trong cùng giao dịch** với thao tác cũ. Một vòng xử lý (`setInterval`) trong cùng tiến trình đọc bảng sự kiện, xử lý từng sự kiện (chọn ứng viên, tạo đề xuất) rồi đánh dấu đã xử lý. Cùng vòng đó quét đề xuất hết hạn.

**Luồng:** hủy lịch (giao dịch cũ **+ insert sự kiện**) → commit → vòng xử lý lấy sự kiện (khóa dòng, bỏ qua dòng đang bị xử lý) → tạo đề xuất → phần còn lại như Option 1.

### Option 3 · Xử lý đồng bộ trong service hiện có + kiểm tra hết hạn khi có request (không có tác vụ nền)

**Ý tưởng:** chọn ứng viên và tạo đề xuất **ngay trong giao dịch** hủy lịch / mở lại slot. Không có tác vụ nền: mỗi request liên quan tới đề xuất (bệnh nhân xem, chấp nhận, staff xem danh sách) đều kiểm tra và xử lý các đề xuất đã quá hạn trước khi trả kết quả.

**Luồng:** hủy lịch → trong cùng giao dịch: slot available → chọn ứng viên → tạo đề xuất → giữ slot → commit. Hết hạn chỉ được xử lý khi có ai đó gọi API.

---

## 2. Bảng so sánh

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

## 3. Đối chiếu với 3 hướng tham khảo (K-00)

| Hướng tham khảo của repo | Tương ứng | Ghi chú |
| --- | --- | --- |
| A · Xử lý đồng bộ trong appointmentService/slotService | **Option 3** | Option 3 thêm “xử lý hết hạn khi có request” để giảm điểm yếu của A, nhưng vẫn không tự chuyển người kế khi vắng request |
| B · Offer Engine in-process, DB là nguồn sự thật, sweeper setInterval | **Option 1** | Trùng ý tưởng |
| C · Message broker + worker riêng | **Không có mặt** | Loại vì vi phạm nguyên tắc II (thêm dependency, thêm dịch vụ), phá cam kết “một lệnh docker compose up”, và WB-2 dặn không tạo component mới nếu không có lý do rõ. **Option 2 đạt được lợi ích chính của C** (xử lý bất đồng bộ, không mất sự kiện) mà không cần broker |
| *(mới, không có trong repo)* | **Option 2** | Outbox trong DB là hướng AI bổ sung để khắc phục RK-02 của B |

## 4. Kết quả tự kiểm (Human checkpoint WB-2, bước 2)

| Câu hỏi | Kết quả |
| --- | --- |
| Các phương án có thật sự khác nhau về architectural approach? | Có: kích hoạt trực tiếp (1), sự kiện bền trong DB (2), đồng bộ trong giao dịch cũ (3). Khác nhau ở điểm tích hợp và cách xử lý thời gian |
| Mỗi phương án giải quyết Requirement quan trọng? | Option 1, 2 đáp ứng đủ US Must và NFR. **Option 3 không đáp ứng NFR-02 / US-07** khi vắng request |
| AI có bỏ sót khả năng Reuse? | Cả ba dùng lại repository, mẫu giao dịch, unique index, middleware xác thực |
| Có component mới chưa thật sự cần? | Option 2 thêm bảng sự kiện; chỉ đáng nếu Human coi RK-02 là nghiêm trọng |
| Có phương án thay đổi quá lớn so với Requirement? | Option 2 sửa hai giao dịch cũ; Option 3 sửa logic hai service cũ |
| Assumption / Open Question ảnh hưởng tính khả thi? | F-02 (409 mới cho API cũ) áp dụng cho **cả ba**; RK-02 quyết định Option 1 hay 2 |
