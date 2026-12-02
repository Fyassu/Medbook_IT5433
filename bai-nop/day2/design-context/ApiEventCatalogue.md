# API & Event Catalogue

> **Bước:** WB-2 Activity 2 · Bước 4 · **Ngày:** 2026-12-01
> **Quy ước chung (giữ như API cũ):** prefix `/api`; header `X-Demo-User-Id`; thành công `{ "data": … }`, tạo mới `201`; lỗi `{ "error": "<tiếng Việt>" }`. **Không sửa 16 endpoint cũ**, trừ một trường hợp 409 mới ở `PUT /api/slots/:id` (K-07).
> Câu chữ thông báo lỗi dưới đây là bản chốt cho Day 3 (AC chỉ ghi nội dung mong đợi).
> **Cập nhật 2026-12-02 (sau `day2-frozen`, khi truy vết 49 AC bổ sung):** cột US / AC trỏ tới AC mới; WL-API-03 ghi rõ không đụng đề xuất đang chờ (D-39); WL-API-04 có câu chữ 404; WL-API-08 thêm trường `closeReason` (D-40).

---

## 1. API mới: staff

| ID | Method · Path | Request | Response | Lỗi | US / AC |
| --- | --- | --- | --- | --- | --- |
| WL-API-01 | `POST /api/waitlist` · 201 | `{ patientId, specializationId, preferredDoctorId?, priority, note? }` | Mục chờ vừa tạo | 400 `Thiếu <trường>` · 400 `Mức ưu tiên không hợp lệ` · 400 `Bác sĩ không thuộc chuyên khoa đã chọn` · 404 `Không tìm thấy bệnh nhân` · 409 `Bệnh nhân chưa có tài khoản, không nhận được đề xuất trong ứng dụng` · 409 `Bệnh nhân đã có mục đang chờ ở chuyên khoa này` | US-01 · AC-01.1 → 01.8 |
| WL-API-02 | `GET /api/waitlist?specializationId=&status=` | — | Mục chờ kèm: tên bệnh nhân, chuyên khoa, bác sĩ mong muốn, ưu tiên, `joinedAt`, `expiredCount`, đề xuất hiện tại (nếu có: trạng thái, hạn, slot). Sắp theo thứ tự chọn (WL-BR-05) | — | US-02 · AC-02.1 → 02.6 |
| WL-API-03 | `PATCH /api/waitlist/:id/priority` | `{ priority, reasonCode, reasonNote? }` | Mục chờ đã cập nhật; `joinedAt` giữ nguyên. **Không** đổi đề xuất đang chờ của mục này; mức mới áp dụng từ lượt chọn ứng viên kế tiếp (D-39) | 400 `Mức ưu tiên không hợp lệ` · 400 `Lý do sửa không hợp lệ` · 400 `Cần ghi chú khi chọn lý do “Khác”` · 404 `Không tìm thấy mục chờ` · 409 `Mục chờ không còn ở trạng thái đang chờ` | US-03 · AC-03.1 → 03.7 |
| WL-API-04 | `DELETE /api/waitlist/:id` | — | Mục chờ (`removed`). Nếu đang giữ đề xuất: đề xuất `cancelled/entry_removed`, chuỗi chạy tiếp | 404 `Không tìm thấy mục chờ` · 409 `Mục chờ không còn ở trạng thái đang chờ` | US-04 · AC-04.1 → 04.6, AC-06.10 |
| WL-API-05 | `POST /api/offers/:id/cancel` | — | Đề xuất `cancelled/staff_cancel`; chuỗi `aborted`; slot `available` | 404 `Không tìm thấy đề xuất` · 409 `Đề xuất không còn chờ phản hồi` | US-20 · AC-20.1 → 20.5, AC-06.12 · WL-BR-31 |
| WL-API-06 | `GET /api/offer-runs?date=` | — | Chuỗi đề xuất theo ngày của slot: slot, trigger, trạng thái (`no_candidate`, `too_late`…), các đề xuất | — | US-05 · AC-05.3, 05.4, 05.6, AC-06.3, AC-07.3 |
| WL-API-07 | `GET /api/offers/accepted?date=` | — | `[{ appointmentId, offerId, entryId }]` để giao diện đánh dấu lịch tạo từ hàng chờ | — | US-05 · AC-05.1, 05.2, 05.6 · K-08 |

## 2. API mới: patient

| ID | Method · Path | Request | Response | Lỗi | US / AC |
| --- | --- | --- | --- | --- | --- |
| WL-API-08 | `GET /api/my-offers` | — | Đề xuất của chính bệnh nhân, mới nhất trước: `{ id, status, closeReason, expiresAt, serverNow, slot: { date, startTime, endTime, doctorName, specialization, room } }`. Danh sách rỗng trả `[]`. **Không** có thông tin bệnh nhân khác hay vị trí trong hàng. `serverNow` để giao diện đếm ngược đúng (D-38). `closeReason` = `"conflict"` khi đề xuất bị hủy vì trùng giờ lúc chấp nhận; mọi trường hợp khác là `null` (không lộ `staff_cancel`, `entry_removed`: D-40) | 401 `Thiếu tài khoản demo` · 403 `Không đủ quyền` | US-08, 10 · AC-08.1 → 08.7, AC-10.1 → 10.4 · WL-BR-22 · NFR-01 |
| WL-API-09 | `POST /api/offers/:id/accept` | `{ type }` (`in_person` \| `online`) | Lịch hẹn vừa tạo (cùng hình dạng HT-API-12) | 400 `Hình thức khám không hợp lệ` · 403 `Không đủ quyền` · 404 `Không tìm thấy đề xuất` · 409 `Đề xuất đã hết hạn` · 409 `Đề xuất không còn chờ phản hồi` · 409 `Bạn đã có lịch khám trùng giờ` | US-09 · AC-09.1, 09.4 → 09.9 |
| WL-API-10 | `POST /api/offers/:id/decline` | — | Đề xuất `declined` | 403 · 404 · 409 `Đề xuất không còn chờ phản hồi` | US-09 · AC-09.2, AC-07.1, 07.3, 07.5, 07.6 |
| WL-API-11 | `GET /api/my-waitlist` | — | Mục chờ của chính bệnh nhân (chuyên khoa, trạng thái); không có vị trí | — | US-11 (Could; làm sau nếu thiếu thời gian) |

**Phân quyền:** WL-API-01 → 07 `requireRole("staff")`; WL-API-08 → 11 `requireRole("patient")`. Kiểm **quyền sở hữu** đề xuất ở `offerService` (so `offer.patient_id` với `req.user.patientId`), không dựa vào vai trò (WL-BR-22, AC-09.8).

## 3. API cũ bị ảnh hưởng

| API cũ | Request / response | Thay đổi | Quyết định |
| --- | --- | --- | --- |
| HT-API-16 `POST /api/appointments/:id/cancel` | Không đổi | Sau khi hủy thành công, route gọi Engine (kích hoạt nội bộ). Engine lỗi thì vẫn trả kết quả hủy như cũ | K-02, K-06 |
| HT-API-11 `PUT /api/slots/:id` | Không đổi | **Thêm** 409 `Khung giờ đang được giữ cho một đề xuất, hãy hủy đề xuất trước` khi slot có chuỗi `active`; mở lại thành công thì kích hoạt Engine | K-07 · AC-06.9 |
| HT-API-12 `POST /api/appointments` | Không đổi | Slot đang giữ là `booked` nên tự nhiên trả 409 `Khung giờ đã được đặt` như hiện nay | — |
| Các API còn lại | Không đổi | — | — |

## 4. Event nội bộ (gọi hàm trong tiến trình, không có broker)

| Event | Phát ra từ | Xử lý bởi | Kết quả |
| --- | --- | --- | --- |
| `SlotFreed(slotId, trigger)` | Route hủy lịch, route mở lại slot | `offerService.onSlotFreed` | Chuỗi `queued` → xử lý hàng đợi |
| `RunQueued` | `onSlotFreed`; tác vụ quét nhặt chuỗi sót | `offerService.processQueuedRuns` | Theo giờ bắt đầu slot tăng dần: tạo đề xuất hoặc kết thúc chuỗi |
| `OfferClosed(offerId, reason)` | Từ chối, hết hạn, conflict, gỡ mục | Xử lý trong cùng giao dịch: chạy tiếp chuỗi | Đề xuất mới hoặc chuỗi kết thúc |
| `OfferDue` | `offerSweeper` mỗi chu kỳ | `offerService.expireDue` | Đề xuất quá hạn → `expired`, chuỗi chạy tiếp |
