# Acceptance Criteria

> **Bước:** WB-2 Activity 1 · Bước 4 · **Ngày:** 2026-11-25 · **Trạng thái:** Human đã duyệt tại checkpoint A1-4 (2026-12-01), kèm 5 chỉnh sửa (xem cuối file). 29 AC (thêm AC-06.12 sau A2-5.1) trong bản nộp WB-2; **cộng 49 AC bổ sung trước WB-3 (Human duyệt 2026-12-01) = 78 AC**, xem mục “Bổ sung trước WB-3”
> **US được chọn (P-02):** US-06, US-09, US-01. Luật nguồn: `BusinessRules.md`. Giá trị thời gian theo D-02 (15 phút), D-03 (30 phút), giờ Việt Nam (D-05).

## US-06 · Hệ thống chọn ứng viên và gửi đề xuất khi slot trống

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

## US-09 · Bệnh nhân phản hồi đề xuất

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

## US-01 · Staff thêm bệnh nhân vào danh sách chờ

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

## Bổ sung trước WB-3 (2026-12-01, sau tag `day2-frozen`)

> **Lý do:** TraceabilityReview §4 chỉ ra US-07, US-08 (Must) và các US Should chưa có AC. Theo nguyên tắc VIII (test suy từ AC), cần có AC trước khi code ở WB-3.
> **Trạng thái:** Human đã duyệt toàn bộ 49 AC ngày 2026-12-01. Dòng đánh dấu ⚑ là hành vi AI suy ra, Human đã xác nhận: AC-08.4 → **D-38**, AC-03.6 → **D-39**, AC-10.2 → **D-40**.
> Câu chữ lỗi lấy từ `design-context/ApiEventCatalogue.md`.

### US-07 · Hệ thống chuyển người kế / trả slot (Must)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-07.1 | Happy Path | Chuỗi của slot S đang giữ đề xuất của A; B là người kế; slot còn > 30 phút | A từ chối | Đề xuất mới cho B, hạn = lúc tạo + 15 phút; slot S vẫn giữ (*booked*, không có lịch) | WL-BR-12, 14, 17, 25 |
| AC-07.2 | Timeout | Như AC-07.1, A không phản hồi | Hạn của A trôi qua | Chậm nhất 60 giây sau hạn: đề xuất của A `expired`; `expired_count` của mục chờ A tăng 1; đề xuất mới cho B | WL-BR-12, 17, 32 · NFR-02 |
| AC-07.3 | Exception (hết ứng viên) | A là ứng viên cuối cùng | A từ chối (hoặc hết hạn) | Chuỗi kết thúc `no_candidate`; slot S về *available* công khai; staff thấy “Không có ứng viên phù hợp” | WL-BR-19 |
| AC-07.4 | Timeout (sát giờ) | A hết hạn khi slot S chỉ còn 25 phút nữa bắt đầu; B là người kế | Hệ thống chạy tiếp chuỗi | Không đề xuất cho B; chuỗi `too_late`; slot S về *available* | WL-BR-11 |
| AC-07.5 | Conflict | B (người kế) vừa tự đặt một lịch trùng giờ slot S trong lúc A đang giữ đề xuất; C sau B | A từ chối | B bị bỏ qua; đề xuất cho C | WL-BR-07 |
| AC-07.6 | Alternative | A đã từ chối, B đã hết hạn cho slot S; không còn ai khác | Hệ thống chạy tiếp chuỗi | Không quay lại A hay B; chuỗi `no_candidate` | WL-BR-17 |
| AC-07.7 | Reliability | Đề xuất của A đang chờ; ứng dụng khởi động lại; hạn của A trôi qua trong lúc ứng dụng tắt | Ứng dụng chạy lại | Chậm nhất 60 giây sau khi chạy lại: đề xuất của A `expired`, chuyển cho người kế (trạng thái nằm trong DB) | WL-BR-25 · NFR-02 · F-2 |
| AC-07.8 | Reliability | Chuỗi của slot S đã ghi `queued` nhưng Engine lỗi trước khi xử lý | Tác vụ quét chạy lượt kế | Chuỗi được xử lý như bình thường (đề xuất hoặc kết thúc) | ComponentDesign · E14 |

### US-08 · Bệnh nhân xem đề xuất (Must)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-08.1 | Happy Path | A có một đề xuất `pending` | A mở ứng dụng | `GET /api/my-offers` trả đề xuất kèm ngày, giờ, bác sĩ, chuyên khoa, phòng, `expiresAt`, `serverNow`; giao diện hiện thẻ đề xuất có đếm ngược và hai nút Chấp nhận / Từ chối | WL-BR-20, 25 |
| AC-08.2 | Alternative | A đang mở ứng dụng, chưa có đề xuất | Hệ thống tạo đề xuất cho A | Thẻ đề xuất xuất hiện trong ≤ 30 giây, không cần tải lại trang | NFR-01 |
| AC-08.3 | Alternative | A không có đề xuất nào | A mở ứng dụng | Danh sách rỗng, không lỗi; giao diện hiện “Chưa có đề xuất” | — |
| AC-08.4 ⚑ | Timeout | Thẻ đề xuất đang đếm ngược | Đồng hồ về 0 | Thẻ chuyển “Đã hết hạn”, hai nút bị vô hiệu. Đồng hồ đếm theo `serverNow` (không theo giờ máy bệnh nhân) | WL-BR-25 |
| AC-08.5 | Exception (quyền riêng tư) | Có đề xuất của nhiều bệnh nhân | A gọi `GET /api/my-offers` | Chỉ trả đề xuất của A; không có tên hay thông tin bệnh nhân khác, mức ưu tiên, vị trí trong hàng chờ | WL-BR-22 |
| AC-08.6 | Exception (quyền) | — | Staff gọi `GET /api/my-offers`; hoặc gọi không có header | 403 `Không đủ quyền`; hoặc 401 `Thiếu tài khoản demo` | HT-BR-02, 03 |
| AC-08.7 | Alternative | A đang xem thẻ đề xuất | Staff hủy đề xuất hoặc gỡ mục chờ của A | Ở lần cập nhật kế tiếp (≤ 30 giây), thẻ chuyển “Đã bị hủy”, nút bị vô hiệu | WL-BR-31, 33 · NFR-01 |

### US-02 · Staff xem danh sách chờ và trạng thái (Should)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-02.1 | Happy Path | Có 3 mục đang chờ ở Tim mạch | Staff mở danh sách chờ | `GET /api/waitlist` trả mỗi mục: tên bệnh nhân, chuyên khoa, bác sĩ mong muốn, mức ưu tiên, thời điểm vào hàng chờ, số lần hết hạn, đề xuất hiện tại (nếu có) | WL-BR-20, 22 |
| AC-02.2 | Alternative | Có urgent (vào 09:00), high (08:00), urgent (08:30) | Staff xem danh sách | Thứ tự: urgent 08:30 → urgent 09:00 → high 08:00 (đúng thứ tự chọn ứng viên) | WL-BR-05 |
| AC-02.3 | Alternative | Có mục ở nhiều chuyên khoa và nhiều trạng thái | Staff lọc theo chuyên khoa và trạng thái | Chỉ hiện mục khớp bộ lọc | — |
| AC-02.4 | Alternative | Mục của A đang giữ đề xuất | Staff xem danh sách | Mục của A hiện đề xuất “Đang chờ phản hồi”, hạn và slot | WL-BR-20 |
| AC-02.5 | Alternative | Đề xuất của A đã hết hạn 2 lần (ở 2 slot khác nhau) | Staff xem danh sách | Mục của A hiện số lần hết hạn = 2 | WL-BR-32 |
| AC-02.6 | Exception (quyền) | — | Bệnh nhân gọi `GET /api/waitlist` | 403 `Không đủ quyền` | WL-BR-22 |

### US-03 · Staff sửa mức ưu tiên kèm lý do (Should)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-03.1 | Happy Path | Mục của A: normal, vào 08:00 | Staff đổi sang urgent, lý do “Tình trạng nặng lên” | Mức ưu tiên = urgent; thời điểm vào hàng chờ **giữ 08:00**; lịch sử lưu mức cũ, mức mới, lý do, người sửa, thời điểm | WL-BR-26, 30, 23 |
| AC-03.2 | Alternative | Như trên | Staff chọn lý do “Khác” kèm ghi chú ngắn | Cập nhật thành công, lưu ghi chú | WL-BR-30 |
| AC-03.3 | Dữ liệu không hợp lệ | Như trên | Staff chọn “Khác” nhưng không ghi chú | 400 `Cần ghi chú khi chọn lý do “Khác”`; không đổi gì | WL-BR-30 |
| AC-03.4 | Dữ liệu không hợp lệ | Như trên | Staff gửi mức ưu tiên hoặc mã lý do không có trong danh sách | 400 `Mức ưu tiên không hợp lệ` / `Lý do sửa không hợp lệ` | WL-BR-04, 30 |
| AC-03.5 | Exception | Mục của A đã `scheduled` hoặc `removed` | Staff sửa ưu tiên | 409 `Mục chờ không còn ở trạng thái đang chờ` | WL-BR-26 |
| AC-03.6 ⚑ | Alternative | Mục của A đang giữ đề xuất cho slot S | Staff sửa mức ưu tiên của A | Đề xuất hiện tại của A **không đổi**; mức mới áp dụng từ lượt chọn ứng viên kế tiếp | WL-BR-05, 26 |
| AC-03.7 | Exception (quyền) | — | Bệnh nhân gọi API sửa ưu tiên | 403 `Không đủ quyền` | WL-BR-02 |

### US-04 · Staff gỡ mục chờ (Should)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-04.1 | Happy Path | Mục của A đang chờ, không giữ đề xuất | Staff gỡ | Mục → `removed`, lưu người gỡ và thời điểm; A không còn được chọn ở các lượt sau | WL-BR-21, 23 |
| AC-04.2 | Alternative | Mục của A đang giữ đề xuất | Staff gỡ | Như AC-06.10: đề xuất hủy, chuyển người kế | WL-BR-33 |
| AC-04.3 | Exception | Mục đã `removed` hoặc `scheduled` | Staff gỡ | 409 `Mục chờ không còn ở trạng thái đang chờ` | WL-BR-21 |
| AC-04.4 | Exception | Mã mục không tồn tại | Staff gỡ | 404 `Không tìm thấy mục chờ` | — |
| AC-04.5 | Alternative | Mục Tim mạch của A đã bị gỡ | Staff thêm lại A vào Tim mạch | Thành công; mục mới có thời điểm vào hàng chờ mới (không thừa hưởng thời điểm cũ) | WL-BR-03, 05 |
| AC-04.6 | Exception (quyền) | — | Bệnh nhân gọi API gỡ mục | 403 `Không đủ quyền` | WL-BR-21 |

### US-05 · Staff nhận biết lịch từ hàng chờ và slot không có ứng viên (Should)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-05.1 | Happy Path | Lịch L được tạo khi A chấp nhận đề xuất | Staff mở danh sách lịch hẹn | Lịch L được đánh dấu “Từ danh sách chờ” (giao diện lấy từ `GET /api/offers/accepted`) | WL-BR-16, 20 · K-08 |
| AC-05.2 | Alternative | Lịch M do bệnh nhân tự đặt | Staff mở danh sách lịch hẹn | Lịch M **không** có đánh dấu | K-08 |
| AC-05.3 | Alternative | Chuỗi của slot S kết thúc `no_candidate` | Staff mở mục chuỗi đề xuất theo ngày | Hiện slot S với “Không có ứng viên phù hợp” | WL-BR-19 |
| AC-05.4 | Alternative | Chuỗi của slot T kết thúc `too_late` | Như trên | Hiện slot T với “Quá sát giờ khám” | WL-BR-11, 19 |
| AC-05.5 | Ràng buộc | — | Gọi `GET /api/appointments` (API cũ) | Response giữ nguyên các trường như trước; không thêm trường mới | K-08 · Nguyên tắc I |
| AC-05.6 | Exception (quyền) | — | Bệnh nhân gọi `GET /api/offer-runs` hoặc `GET /api/offers/accepted` | 403 `Không đủ quyền` | HT-BR-03 |

### US-10 · Bệnh nhân xem kết quả các đề xuất đã qua (Should)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-10.1 | Happy Path | A có 4 đề xuất đã kết thúc: accepted, declined, expired, cancelled | A mở lịch sử đề xuất | Hiện cả 4, mới nhất trước, mỗi mục có slot và trạng thái: “Đã nhận”, “Đã từ chối”, “Đã hết hạn”, “Đã bị hủy” | WL-BR-20 |
| AC-10.2 ⚑ | Alternative | Một đề xuất của A bị hủy vì trùng giờ lúc chấp nhận | A mở lịch sử | Mục đó hiện “Đã bị hủy do trùng giờ”. Hai lý do hủy khác (staff hủy, gỡ mục) chỉ hiện “Đã bị hủy” | WL-BR-08, 22 |
| AC-10.3 | Exception (quyền riêng tư) | B cũng có đề xuất | A mở lịch sử | Chỉ thấy đề xuất của A | WL-BR-22 |
| AC-10.4 | Alternative | A chưa từng có đề xuất | A mở lịch sử | Danh sách rỗng, không lỗi | — |

### US-20 · Staff hủy đề xuất đang chờ (Should)

| AC ID | Loại | Given | When | Then | Luật nguồn |
| --- | --- | --- | --- | --- | --- |
| AC-20.1 | Happy Path | Như AC-06.12 | Staff hủy đề xuất của A | Như AC-06.12: chuỗi dừng, slot về *available* | WL-BR-31 |
| AC-20.2 | Exception | Đề xuất đã `accepted`, `declined`, `expired` hoặc `cancelled` | Staff hủy | 409 `Đề xuất không còn chờ phản hồi`; không đổi gì | WL-BR-31 |
| AC-20.3 | Exception | Mã đề xuất không tồn tại | Staff hủy | 404 `Không tìm thấy đề xuất` | — |
| AC-20.4 | Exception (quyền) | — | Bệnh nhân gọi API hủy đề xuất | 403 `Không đủ quyền` | HT-BR-03 |
| AC-20.5 | Slot không còn khả dụng (tranh chấp) | A đang bấm chấp nhận | Staff hủy đúng lúc đó | Chỉ một bên thắng (như AC-09.9): hoặc lịch được tạo và staff nhận 409, hoặc đề xuất bị hủy và A nhận 409 | WL-BR-24, 31 |

### Tổng hợp phần bổ sung

| US | Số AC | Dòng ⚑ (Human đã xác nhận, D-38 → D-40) |
| --- | ---: | --- |
| US-07 | 8 | — |
| US-08 | 7 | AC-08.4 (đồng hồ theo giờ máy chủ, vô hiệu nút khi hết giờ) |
| US-02 | 6 | — |
| US-03 | 7 | AC-03.6 (sửa ưu tiên khi đang giữ đề xuất không ảnh hưởng đề xuất hiện tại) |
| US-04 | 6 | — |
| US-05 | 6 | — |
| US-10 | 4 | AC-10.2 (chỉ lý do “trùng giờ” được hiện cho bệnh nhân) |
| US-20 | 5 | — |
| **Cộng** | **49** | 3 dòng |

**Tổng toàn bộ AC:** 29 (WB-2) + 49 (bổ sung) = **78 AC** cho 11 User Story. US-01, 06, 09 có AC từ WB-2; US-11 (Could) chưa có AC.
