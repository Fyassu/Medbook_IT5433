# Business Rules

> **Bước:** WB-2 Activity 1 · Bước 2 (đầu ra phụ của Requirement Clarification)
> **Ngày:** 2026-11-25 · **Trạng thái:** Mọi luật WL-BR-01 → 33 đã có nguồn “Human” (WL-BR-26 → 29 chốt tại checkpoint A1-2; WL-BR-30 → 33 tại checkpoint A1-5)
> **Quy ước (nguyên tắc VI của bối cảnh chung):** mỗi luật có mã ổn định, nguồn quyết định, và thành phần chịu trách nhiệm duy nhất. Thành phần sẽ được gán ở Activity 2 (A2-4), nên tạm ghi “→ A2-4”. Mã chỉ cấp một lần; luật bị bỏ thì đánh dấu bỏ, không xóa mã.

---

## 1. Luật hiện có liên quan (hệ thống đang thực thi)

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

## 2. Luật mới cho danh sách chờ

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

## 3. Luật WB-2 ghi là “hiện có” nhưng code không có

Xử lý theo **S-01** [Human]: code là nguồn sự thật. Các luật dưới đây **không** được coi là luật đang chạy và **không** được thiết kế dựa vào chúng. Mỗi dòng là một Conflict, mang sang Requirement Review.

| WB-2 ghi [WB2] | Thực tế [BC] | Xử lý trong phiên bản này |
| --- | --- | --- |
| Một bệnh nhân không được đặt hai lịch trùng giờ | Không có (HT-GAP-03) | Chỉ áp cho luồng đề xuất (WL-BR-07, 08). Luồng đặt chủ động giữ nguyên, câu hỏi mở Q24 |
| Lịch đã xác nhận phải thông báo cho bác sĩ | Không có thông báo; bác sĩ không đăng nhập | Không làm; câu hỏi mở Q28 |
| Nhân viên có thể đổi lịch | Không có chức năng đổi lịch | Không làm; thuộc nhánh rescheduling (S-02), câu hỏi mở Q37 |
| Một lịch khám chỉ thuộc 1 bác sĩ | Đúng, qua slot | Giữ nguyên |
| Một slot tối đa một bệnh nhân | Đúng (HT-BR-07) | Giữ nguyên; là nền cho WL-BR-24 |
