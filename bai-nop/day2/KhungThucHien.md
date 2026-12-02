# Khung thực hiện WB-2 — Dynamic Appointment Rescheduling & Waiting List Management

_Sinh từ workbook WB-2 lúc 19:35:03 25/11/2026. Người quyết định: Human (học viên). Mọi quyết định dưới đây có nguồn "Human, 2026-11-25, workbook WB-2"._

## 0. Vai trò và cách dùng

Bạn là AI thực hiện toàn bộ Day 2 theo đề **WB-2** (`d:/cao_hoc/LLM in SE/WB-2 1.md`, trích từ `WB-2 1.docx`), gồm Activity 1 (6 bước) và Activity 2 (5 bước). WB-2 là GỐC: thứ tự bước, bảng mẫu và Human checkpoint lấy theo WB-2. Khung này bổ sung các quyết định Human đã chốt trước, để AI không phải tự giả định. Đọc hết khung trước khi bắt đầu. Ngôn ngữ: Tiếng Việt có dấu; thuật ngữ và mã (US, AC, BR, MoSCoW, Given-When-Then) giữ tiếng Anh.

## 1. Môi trường và nơi lưu

- Sao chép `d:/cao_hoc/LLM in SE/medbook-speckit-hocvien/medbook/` sang `d:/cao_hoc/LLM in SE/WB-2/medbook/`, chạy `git init -b main` trong đó và commit baseline "baseline: MedBook đầu Day 2". Không sửa bản clone gốc.
- Thư mục đầu ra: `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/` (Activity 1), `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/` (Activity 2), `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/deliverables/` (nội dung trình bày).
- Phương pháp: chạy 11 bước WB-2 bằng prompt thường. KHÔNG cài hay chạy Spec-Kit ở Day 2; đầu ra là đầu vào cho bước AI-ready specification (Day 3).
- Không cần database hay chạy test: Day 2 không có code.
- Nguồn đọc: `WB-2 1.md` (đề gốc) · `medbook/context/boi-canh-chung/` (hiện trạng có dẫn chứng: 02 quy tắc, 04 dữ liệu, 05 API, 06 thành phần, 08 khoảng trống, 10 nguyên tắc) · `medbook/doc/` (ADR, data-model, backend-flows).

## 2. Luật cứng

- Không tự tạo Business Rule; nội dung thiếu căn cứ ghi “Cần xác nhận” / “Open Question”.
- Mỗi quyết định trích mã (S/D/P/K/R-xx) và nguồn “Human, workbook WB-2”.
- Mỗi tác động và thành phần thiết kế truy vết về US / AC / BR.
- Ở bước AI “đề xuất” (ưu tiên, kiến trúc): ghi đề xuất của AI TRƯỚC, rồi mới áp quyết định Human; giữ cả hai cột.
- Không sửa code trong src/, public/, tests/.
- Không sửa file trong context/ (nguồn sự thật).
- Không push lên remote, không tạo PR.
- Ghi nguồn từng ý khi tổng hợp ([WB2] [BC] [Human] [M] …).
- Commit cục bộ sau mỗi bước.
- Chế độ: HOTL, chỉ dừng ở checkpoint 🛑. Checkpoint dừng: A1-2 · Clarification Log (chỉ khi có câu hỏi chưa có quyết định); A1-3 · Phê duyệt User Story Backlog trước khi viết AC; A1-5 · Requirement Review: quyết các mục ☑; A1-6 · MoSCoW: Human quyết định cuối; A2-3 · Architecture Decision (Software Architect chốt); A2-5.1 · Security & Reliability: chấp nhận rủi ro; Cuối · trước khi commit và gắn tag.

## 3. Nguồn sự thật, phạm vi, actor (Human)

- **S-01 · Nguồn sự thật về hiện trạng**: Code và context/boi-canh-chung là nguồn sự thật về hiện trạng; mỗi điểm WB-2 lệch được ghi vào Clarification Log (Open/Assumption) và Requirement Review (Conflict).
- **S-02 · Phạm vi Rescheduling (MVP)**: MVP = danh sách chờ lấp slot trống. “Dời lịch sớm hơn cho bệnh nhân đã có lịch” và “xử lý khi bác sĩ đổi lịch” vẫn có User Story nhưng xếp Should/Could/Won't.
- **S-03 · Actor**: Actor có tài khoản: Patient, Medical Staff; thêm “Hệ thống” cho tác vụ tự động. Doctor và Admin là stakeholder, US của họ (nếu có) xếp Won't.
- **S-04 · Constraints**: Giữ nguyên 16 endpoint và 14 test hiện có; chỉ thêm, không sửa API cũ; Không thêm dependency runtime ngoài express, pg; Thông báo chỉ trong ứng dụng; không SMS/email; Không lưu thông tin bệnh án; mức ưu tiên chỉ là nhãn do staff gán; Chỉ 2 vai trò patient/staff; giữ xác thực demo; Làm trong 1 sprint; Kiến trúc phân lớp route → service → repository; SQL tham số hóa; Thông báo lỗi tiếng Việt, không lộ chi tiết kỹ thuật.
- **D-21 · Success Criteria**: Tỷ lệ slot bị hủy được lấp lại qua danh sách chờ (đo theo tuần); Thời gian từ lúc slot trống tới khi có lịch mới (trung vị); Tỷ lệ đề xuất được chấp nhận; Số lần staff phải liên hệ thủ công giảm (khảo sát staff); 0 sự cố trùng giờ hoặc 2 lịch trên một slot phát sinh từ luồng đề xuất. KHÔNG thuộc phạm vi: Xây dashboard đo các chỉ số này ngay trong phiên bản này.

**Các điểm WB-2 lệch hệ thống thật** (theo `context/boi-canh-chung/08-khoang-trong.md` §2, HT-GAP-21), xử lý theo S-01: quản lý bệnh nhân (chỉ có dữ liệu seed) · đổi lịch (không có) · thông báo lịch khám (không có) · actor Admin (không có) · luật "không đặt hai lịch trùng giờ" (không có, HT-GAP-03) · luật "lịch đã xác nhận phải thông báo cho bác sĩ" (không có; bác sĩ không đăng nhập) · "nhân viên có thể đổi lịch" (không có) · metrics "lịch chờ xác nhận" (không là chỉ số riêng).

## 4. Quyết định nghiệp vụ (Human): đáp án cho Clarification Log

Mỗi dòng là một câu trả lời đã chốt. Khi đưa vào log: Stakeholder = "Human (thay Medical Staff / Product Owner)", Status = Answered, ghi mã. Trong BusinessRules.md, mỗi luật mới lấy mã WL-BR-xx và ghi nguồn là mã D-xx tương ứng.

- **D-01 · Sự kiện kích hoạt**: Hủy một lịch đang chờ xác nhận (booked), do bệnh nhân hoặc staff hủy; Hủy một lịch đã xác nhận (confirmed); Staff mở lại một slot đang bị chặn (bác sĩ hết bận). KHÔNG thuộc phạm vi: Staff tạo slot mới; Dữ liệu mẫu nạp khi khởi động.
- **D-02 · Thời gian phản hồi X**: 15 phút, cấu hình bằng biến môi trường.
- **D-03 · Lead time tối thiểu**: 30 phút: slot bắt đầu trong dưới 30 phút thì không tạo đề xuất, kể cả lượt chuyển tiếp.
- **D-04 · Xử lý hết hạn**: Tác vụ quét định kỳ (chu kỳ cấu hình được, mặc định 30 giây) + kiểm tra hạn ngay khi bệnh nhân bấm chấp nhận.
- **D-05 · Múi giờ**: Giờ slot là giờ Việt Nam (Asia/Ho_Chi_Minh); mọi phép so của luật mới dùng múi giờ này, cấu hình bằng env.
- **D-06 · Vào hàng chờ**: Chỉ staff thêm. Mục chờ gồm: bệnh nhân, chuyên khoa, bác sĩ mong muốn (tùy chọn), mức ưu tiên, ghi chú không chứa bệnh án.
- **D-07 · Số mục chờ / bệnh nhân**: Tối đa 1 mục đang chờ cho mỗi cặp (bệnh nhân, chuyên khoa).
- **D-08 · Mức ưu tiên**: 3 mức: urgent > high > normal, staff gán khi thêm vào hàng chờ.
- **D-09 · Thứ tự chọn**: Ưu tiên giảm dần → thời điểm vào hàng chờ tăng dần → mã mục chờ tăng dần (không random).
- **D-10 · Thế nào là phù hợp**: Cùng chuyên khoa với bác sĩ của slot; nếu mục chờ ghi bác sĩ mong muốn thì phải đúng bác sĩ đó.
- **D-11 · Xung đột lịch**: Bỏ qua ứng viên đã có lịch đang hoạt động trùng giờ với slot; Bỏ qua ứng viên đang giữ một đề xuất chờ phản hồi trùng giờ; Kiểm tra lại trùng giờ lúc bệnh nhân bấm chấp nhận; trùng thì từ chối và chuyển người kế. KHÔNG thuộc phạm vi: Sửa luôn luồng đặt lịch chủ động để chặn trùng giờ.
- **D-12 · Số đề xuất / bệnh nhân**: Tối đa 1 đề xuất đang chờ; đang giữ một đề xuất thì bỏ qua, xét người kế.
- **D-19 · Nhiều slot trống cùng lúc**: Xử lý lần lượt từng slot theo giờ bắt đầu sớm nhất; mỗi slot chạy một chuỗi đề xuất riêng.
- **D-13 · Slot khi đang đề xuất**: Giữ chỗ: slot chuyển sang 'booked' (không có lịch hẹn, như staff chặn giờ) trong lúc chờ; về 'available' khi chuỗi đề xuất kết thúc mà không ai nhận.
- **D-14 · Khi chấp nhận**: Tạo lịch 'booked' (chờ staff xác nhận) như đặt thường; bệnh nhân chọn hình thức khám lúc chấp nhận (giá trị sai → báo lỗi); mục chờ chuyển 'đã xếp lịch' và rời hàng chờ.
- **D-15 · Từ chối / hết hạn**: Chuyển ngay sang người kế; người đó không được đề xuất lại đúng slot này nhưng vẫn ở hàng chờ cho slot khác; hết hạn xử lý như từ chối.
- **D-16 · Hết ứng viên**: Dừng chuỗi; slot về 'available' công khai; staff thấy ghi nhận “không có ứng viên phù hợp”.
- **D-17 · Thông báo**: Bệnh nhân: thẻ đề xuất trong app có đếm ngược, cập nhật bằng polling; Bệnh nhân: thấy kết quả đề xuất (đã nhận / hết hạn / bị hủy); Staff: màn hình danh sách chờ hiển thị trạng thái đề xuất từng mục; Staff: lịch hẹn tạo từ hàng chờ hiện trong danh sách lịch hẹn, có đánh dấu nguồn. KHÔNG thuộc phạm vi: SMS / email; Thông báo cho bác sĩ.
- **D-18 · Rút khỏi hàng chờ**: Staff gỡ được; bệnh nhân chỉ xem được mục chờ của mình.
- **D-20 · Quyền riêng tư & bảo mật**: Bệnh nhân chỉ xem và phản hồi đề xuất của chính mình (kiểm tra sở hữu ở tầng service); Đề xuất chỉ hiện thông tin slot (bác sĩ, chuyên khoa, giờ); không lộ bệnh nhân khác hay vị trí trong hàng; Ghi chú mục chờ không chứa chẩn đoán/bệnh án; mức ưu tiên chỉ là nhãn; Chỉ staff xem toàn bộ danh sách chờ; Lưu người tạo/gỡ mục chờ và thời điểm phản hồi ngay trên bản ghi (không xây audit log riêng).

**Open Question đã biết** (ghi Status = Open, nêu lại ở checkpoint gần nhất):
- Luồng đặt lịch chủ động vẫn cho đặt trùng giờ (HT-GAP-03), trong khi WB-2 ghi đây là luật hiện có. Có sửa không, ở phiên bản nào?
- Staff bấm “Mở lại” hoặc “Chặn giờ” trên slot đang được giữ cho một đề xuất thì xử lý thế nào?
- “Rescheduling” với bệnh viện nghĩa là dời lịch sớm hơn cho bệnh nhân đã có lịch, hay xử lý khi bác sĩ đổi lịch?
- Có thông báo cho bác sĩ không, khi bác sĩ không có tài khoản? (WB-2 ghi là luật hiện có.)

## 5. Quyết định MoSCoW và kiến trúc (Human)

- **P-02 · 3 US để viết AC**: (1) Hệ thống chọn ứng viên và gửi đề xuất khi slot trống · (2) Bệnh nhân phản hồi đề xuất (chấp nhận / từ chối / hết hạn) · (3) Staff thêm bệnh nhân vào danh sách chờ với mức ưu tiên.
- **P-01 · Chính sách MoSCoW**: Must = luồng lõi end-to-end (staff thêm vào hàng chờ; hệ thống chọn ứng viên & đề xuất; bệnh nhân chấp nhận/từ chối; hết hạn chuyển người kế; chặn xung đột lịch). Should = staff xem trạng thái/gỡ mục chờ; bệnh nhân xem kết quả. Could = bệnh nhân tự đăng ký/tự rút; chỉ số thành công. Won't = SMS/email, vai trò bác sĩ/admin, dời lịch, xử lý bác sĩ đổi lịch, dashboard.
- **K-00 · Cách sinh phương án**: AI tự đề xuất 3 phương án khác nhau về cách tổ chức; sau đó đối chiếu với 3 hướng tham khảo A/B/C, hướng nào không có mặt thì nêu lý do.
- **K-01 · Quyền chốt kiến trúc**: Hướng ưu tiên: in-process, DB là nguồn sự thật, có tác vụ kiểm hạn, không thêm dependency. AI ghi khuyến nghị, rồi 🛑 dừng để tôi chốt.
- **K-02 · Điểm gọi xử lý đề xuất**: Sau khi giao dịch hủy / mở lại đã commit, ngoài giao dịch đó; xử lý đề xuất lỗi thì việc hủy vẫn thành công, lượt quét sau thử lại.
- **K-03 · Lưu dữ liệu mới**: Hai entity mới: mục chờ và đề xuất (pending / accepted / declined / expired / cancelled); mỗi slot tối đa 1 đề xuất pending, chặn bằng unique index; không sửa bảng cũ.
- **K-04 · Điều kiện chuyển sang broker/worker**: Khi cần chạy nhiều bản app song song (tác vụ quét bị chạy chồng), hoặc cần SMS/email/push qua dịch vụ ngoài, hoặc số đề xuất mỗi phút vượt mức một tiến trình xử lý được trong một chu kỳ quét.
- **R-01 · Hai người chấp nhận cùng slot**: Mỗi slot tối đa 1 đề xuất pending (unique index); chấp nhận chạy trong giao dịch khóa dòng slot + cập nhật có điều kiện trên đề xuất; đúng 1 thành công, người còn lại nhận lỗi rõ ràng.
- **R-02 · Thông báo lỗi khi đang đếm giờ**: Hạn trả lời đếm từ lúc tạo đề xuất, không phụ thuộc bệnh nhân đã thấy; hết hạn thì chuyển người kế (D-15).
- **R-03 · Chấp nhận sau khi hết hạn**: Từ chối với lỗi rõ ràng (“Đề xuất đã hết hạn”), đánh dấu expired và chuyển người kế, dù tác vụ quét chưa chạy.

Trade-off Matrix: trọng số do Human đặt; điểm A/B/C là điểm tham chiếu cho 3 hướng của repo hướng dẫn (A đồng bộ trong service, B in-process + DB + tác vụ quét, C broker + worker):

| Tiêu chí | Trọng số | A | B | C |
| --- | --- | --- | --- | --- |
| Phù hợp kiến trúc hiện tại | 5 | 3 | 5 | 2 |
| Độ tin cậy | 5 | 1 | 4 | 4 |
| Thời gian triển khai | 4 | 4 | 3 | 1 |
| Độ đơn giản triển khai | 3 | 4 | 3 | 1 |
| Khả năng bảo trì | 3 | 2 | 4 | 3 |
| Security & Privacy | 3 | 4 | 4 | 3 |
| Khả năng rollback | 3 | 2 | 4 | 3 |
| Chi phí vận hành | 2 | 5 | 4 | 1 |
| Mức độ phù hợp với đội ngũ | 2 | 4 | 4 | 2 |
| Khả năng mở rộng | 1 | 2 | 3 | 5 |
| **Tổng** | | 92 | 121 | 75 |

## 6. Activity 1 — AI-Driven Requirement Discovery

### A1-1. Build Business Context → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/BusinessProblem.md`

Nội dung: Business Context (mục tiêu, quy trình hiện tại, pain points, stakeholder, phạm vi, giả định/thông tin thiếu) + Business Problem Canvas đủ 9 dòng như mẫu WB-2.

```text
Bạn là một Senior Business Analyst.
Task Goal: Hiểu bài toán nghiệp vụ của chức năng Dynamic Appointment Rescheduling & Waiting List Management.
Trước khi đề xuất yêu cầu, hãy: xây dựng Business Context từ hiện trạng hệ thống MedBook; xác định các thông tin liên quan trực tiếp tới bài toán; tóm tắt thành Business Problem Canvas (9 dòng: Business Problem, Pain Points, Business Goal, Stakeholders, Expected Value, In Scope, Out of Scope, Constraints, Success Criteria).
Yêu cầu: chỉ dùng thông tin trong case study (WB-2 1.md) và Current System Context (context/boi-canh-chung/); không tự tạo Business Rules mới; nội dung chưa đủ căn cứ đánh dấu "Cần xác nhận".
Áp dụng quyết định Human ở §3 của khung: S-01 (nguồn nào thắng khi WB-2 lệch code, liệt kê các điểm lệch thành Assumption cần xác nhận), S-02 (In/Out of Scope), S-03 (Stakeholders), S-04 (Constraints), D-21 (Success Criteria).
Pain Points phải tách theo bệnh nhân, nhân viên y tế và bác sĩ như WB-2 hỏi.
```

(Không dừng: AI tự kiểm theo các câu hỏi Human checkpoint của WB-2 ở bước này, ghi mục “Kết quả tự kiểm” cuối file.)

### A1-2. Requirement Clarification → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/ClarificationLog.md` và `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/BusinessRules.md`

Ghi chú: danh sách file Activity 1 của WB-2 không có ClarificationLog.md, nhưng Activity 2 dùng "Requirement Clarification Log" làm đầu vào, nên tách thành file riêng.

```text
Bạn là một Senior Business Analyst.
Task Goal: Làm rõ các yêu cầu còn thiếu của chức năng Dynamic Appointment Rescheduling & Waiting List Management trước khi xây dựng User Stories.
(i) Phân tích Business Context (BusinessProblem.md), xác định Information Gaps, đề xuất câu hỏi cần làm rõ với stakeholder. Ở bước (i) KHÔNG nhìn §4 của khung, để danh sách câu hỏi phản ánh đúng việc AI tự phát hiện. Không đề xuất giải pháp. Không sinh User Stories. Không giả định Business Rules chưa xác nhận. Phủ đủ các khía cạnh WB-2 gợi ý: quy tắc lựa chọn bệnh nhân; quyền và trách nhiệm của actor; phản hồi của bệnh nhân; thời gian chờ phản hồi; nhiều bệnh nhân cùng mức ưu tiên; nhiều khung giờ cùng khả dụng; xung đột lịch; thông báo; ngoại lệ; quyền riêng tư và bảo mật; tiêu chí đánh giá thành công. Với mỗi câu: thiếu thông tin gì, vì sao quan trọng, stakeholder nào xác nhận.
(ii) Đối chiếu từng câu với §3–§5 của khung: có quyết định thì điền cột "Câu trả lời / Quyết định" kèm mã (D-xx, S-xx…) và Status = Answered; không có thì Status = Open. Quyết định Human không khớp câu hỏi nào thì thêm dòng mới, đánh dấu "bổ sung từ Human".
Bảng: | ID | Thông tin còn thiếu | Câu hỏi cần làm rõ | Stakeholder | Câu trả lời / Quyết định | Status |
Cuối file: bảng thống kê câu AI tự phát hiện so với câu chỉ có ở quyết định Human (dùng cho thảo luận "AI hỗ trợ tốt nhất ở bước nào").
Sau đó tạo BusinessRules.md: (1) luật hiện có liên quan (mã HT-BR-xx từ context/boi-canh-chung/02); (2) luật mới WL-BR-01… suy ra từ các câu Answered, mỗi luật ghi nguồn (mã D-xx, "Human, 2026-11-25"); (3) mục "Luật WB-2 ghi là hiện có nhưng code không có", xử lý theo S-01.
```

🛑 **DỪNG — checkpoint “A1-2 · Clarification Log (chỉ khi có câu hỏi chưa có quyết định)”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

### A1-3. User Stories → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/UserStories.md`

```text
Bạn là Senior Business Analyst.
Dựa trên Business Problem Canvas và Requirement Clarification Log (đã xác nhận), xây dựng User Story Backlog cho chức năng Dynamic Appointment Rescheduling and Waiting List Management.
Yêu cầu: nhóm theo actor theo quyết định S-03 (prompt gốc của WB-2 gợi ý Patient, Doctor, Medical Staff, System Administrator; Doctor và Admin xử lý theo S-03, ghi rõ lý do); mỗi User Story chỉ một mục tiêu chính; cấu trúc "Là [actor] / Tôi muốn [khả năng] / Để [giá trị]"; không tự quyết Business Rules chưa xác nhận; đánh dấu US phụ thuộc Assumption hoặc Open Question; ưu tiên các US cần cho MVP nhưng VẪN liệt kê US ngoài MVP theo S-02 (rescheduling) để A1-6 xếp loại.
Bảng: | ID | Actor | User Story | Business Value | Assumption / Open Question |
Cuối file: tự kiểm theo 8 câu Human checkpoint của WB-2 bước 3.
```

🛑 **DỪNG — checkpoint “A1-3 · Phê duyệt User Story Backlog trước khi viết AC”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

### A1-4. Acceptance Criteria → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/AcceptanceCriteria.md`

```text
Bạn là Senior Business Analyst.
Chọn 3 User Stories theo quyết định P-02. Với mỗi US, xây dựng Acceptance Criteria Given – When – Then dựa trên Business Rules ĐÃ XÁC NHẬN (BusinessRules.md).
Bắt buộc mỗi US có đủ các dòng theo mẫu WB-2: AC-01 Happy Path · AC-02 Alternative · AC-03 Exception · AC-04 Timeout · AC-05 Conflict; thêm dòng khi cần để bao gồm: bệnh nhân từ chối, không phản hồi trong thời gian quy định, khung giờ không còn khả dụng, dữ liệu không hợp lệ. Trường hợp nào không áp dụng cho US đó thì ghi "Không áp dụng" kèm lý do, không bỏ trống.
Mã AC theo dạng AC-<số US>.<số> để truy vết. Mỗi AC ghi luật nguồn (WL-BR-xx / HT-BR-xx). Then phải quan sát và kiểm thử được (trạng thái, mã lỗi, dữ liệu hiển thị); có số cụ thể theo quyết định (ví dụ hạn phản hồi theo D-02).
Nội dung chưa rõ đánh dấu "Open Question", không suy diễn.
Bảng mỗi US: | AC ID | Loại tình huống | Given | When | Then | Luật nguồn |
```

(Không dừng: AI tự kiểm theo các câu hỏi Human checkpoint của WB-2 ở bước này, ghi mục “Kết quả tự kiểm” cuối file.)

### A1-5. Requirement Review và Gap Analysis → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/RequirementReview.md`

```text
Bạn là Senior Business Analyst và Software Architect.
Review toàn bộ Requirement Package: BusinessProblem.md, ClarificationLog.md, BusinessRules.md, UserStories.md, AcceptanceCriteria.md, mô tả hệ thống hiện tại và danh sách API (context/boi-canh-chung/05-api.md).
Kiểm tra: Missing Requirements; Ambiguous Requirements; Conflicting Requirements (gồm các điểm WB-2 lệch code); User Stories trùng lặp hoặc chồng chéo; Assumptions và Open Questions chưa xác nhận; Edge Cases chưa xử lý; yêu cầu chưa phù hợp với hệ thống / API hiện có; thiếu yêu cầu phi chức năng (Performance, Security, Privacy, Reliability); rủi ro Privacy, Security và Fairness; nội dung cần stakeholder quyết định.
KHÔNG tự sửa Business Rules hoặc Requirement. Chỉ nêu vấn đề, phân tích tác động, đề xuất câu hỏi hoặc nội dung cần xác nhận.
Bảng: | ID | Loại vấn đề (Missing / Ambiguous / Conflict / Assumption) | Mô tả | Mức độ ảnh hưởng | Đề xuất xử lý | Human cần quyết định (☐/☑) |
Sau checkpoint: chỉ áp vào UserStories.md / AcceptanceCriteria.md những mục Human đồng ý, ghi lại đã sửa gì ở cuối RequirementReview.md.
```

🛑 **DỪNG — checkpoint “A1-5 · Requirement Review: quyết các mục ☑”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

### A1-6. Prioritization (MoSCoW) → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/requirement-context/PrioritizedBacklog.md`

```text
Bạn là Senior Business Analyst.
(i) Dựa trên Requirement Package, đề xuất mức MoSCoW cho TỪNG User Story, xét: Business Value; mức cần thiết với luồng chính; phụ thuộc giữa các US; rủi ro nếu không làm; khả năng tận dụng API/Service hiện có; độ phức tạp ước tính. Điền cột "AI đề xuất" TRƯỚC, độc lập, KHÔNG nhìn P-01.
(ii) Sau đó áp chính sách P-01 của Human vào cột "Human quyết định", kèm lý do. Đánh dấu mọi dòng AI và Human khác nhau.
Bảng: | User Story | AI đề xuất | Human quyết định | Lý do |
Cuối file: trả lời 4 câu thảo luận của WB-2 (AI và Human có khác nhau không; nguyên nhân; quyết định nào phụ thuộc giá trị nghiệp vụ AI khó tự xác định; US nào AI đánh giá cao nhưng nhóm chưa nên làm) + danh sách Must Have cho MVP.
```

🛑 **DỪNG — checkpoint “A1-6 · MoSCoW: Human quyết định cuối”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

### Deliverable Activity 1 → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/deliverables/Slide-Activity1.md`

Viết nội dung một slide (dạng .md, chưa dựng slide) theo đúng 5 mục WB-2: (1) Business Problem: Business Goal, 2 pain points quan trọng nhất, stakeholder chính · (2) Requirement Clarification: 3 câu hỏi làm rõ quan trọng nhất, Assumptions / Open Questions còn lại · (3) Requirement Package: 3 US ưu tiên nhất, AC minh họa cho 1 US · (4) Requirement Review: 3 gap quan trọng nhất AI phát hiện và cách nhóm xử lý · (5) Prioritized Backlog: danh sách Must Have, 1 quyết định Human điều chỉnh khác AI và lý do. Kèm trả lời: AI hỗ trợ tốt nhất ở bước nào, vì sao; bước nào Human phải quyết định.

## 7. Activity 2 — AI-Driven Architecture and System Design

Nguyên tắc chung của WB-2: tận dụng module và API hiện có; giảm ảnh hưởng tới chức năng đang chạy; hạn chế thay đổi database và service hiện có; truy vết được từ requirement sang thiết kế; xét bảo mật, quyền riêng tư, khả năng phục hồi, vận hành. Trước mỗi bước, tự dựng Task-specific Context: chỉ lấy phần Requirement Context và Current System Context liên quan, liệt kê ở đầu file.

### A2-1. Impact Analysis → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/ImpactAnalysis.md`

```text
Bạn là Software Architect đang phân tích tác động của một requirement change đối với hệ thống MedBook.
Trước tiên xây dựng Task-specific Context: User Stories và AC liên quan (theo PrioritizedBacklog.md, ưu tiên Must); Business Rules liên quan; Existing Modules/Services (context/boi-canh-chung/06); Existing APIs và Database Entities (05, 04); Technical, Security, Privacy Constraints (10, S-04, D-20); Open Questions / Assumptions.
Sau đó xác định: thành phần Reuse; thành phần cần Extend/Modify; thành phần mới có thể cần; API hoặc dữ liệu bị ảnh hưởng; Business Flow và Integration Point bị ảnh hưởng (hủy lịch, mở lại slot); dependency, constraint, risk.
Mỗi tác động chỉ rõ US / AC / BR tương ứng. Không đề xuất phương án kiến trúc. Không thiết kế lại toàn bộ hệ thống. Không tạo Requirement hay Business Rule mới; thiếu thông tin ghi "Cần xác nhận".
Bảng: | Requirement | Module/Component Impact | Loại thay đổi (Reuse / Extend / New / Replace) | API/Data liên quan | Mức độ |
```

(Không dừng: AI tự kiểm theo các câu hỏi Human checkpoint của WB-2 ở bước này, ghi mục “Kết quả tự kiểm” cuối file.)

### A2-2. Architecture Exploration → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/ArchitectureAlternatives.md`

```text
Bạn là Software Architect đang khám phá các phương án mở rộng kiến trúc cho hệ thống MedBook.
Dựa trên Task-specific Context và Impact Analysis, đề xuất 03 phương án kiến trúc khác nhau về cách tổ chức hoặc phối hợp thành phần, không chỉ khác implementation detail. Áp dụng K-00 của khung khi đối chiếu với 3 hướng tham khảo A/B/C.
Với mỗi phương án: ý tưởng chính; component Reuse; component Extend/New; cách tích hợp với hệ thống hiện tại; thay đổi chính về API / interaction / data; Requirement / AC / BR chính được giải quyết; ưu điểm; hạn chế; trade-off và rủi ro chính.
Ưu tiên: Reuse khi phù hợp; giảm ảnh hưởng chức năng đang chạy; hạn chế thay đổi database và public API; backward compatibility; không tạo component/service nếu không có lý do rõ.
KHÔNG lựa chọn phương án cuối cùng. Không bổ sung Requirement hay Business Rule; phương án phụ thuộc thông tin chưa có thì ghi "Cần xác nhận".
Bảng: |  | Option A | Option B | Option C | với các dòng: Ý tưởng chính, Reuse, Extend/New, Integration Approach, Requirement (US/AC/BR), Trade-off, Risk/Assumption.
```

(Không dừng: AI tự kiểm theo các câu hỏi Human checkpoint của WB-2 ở bước này, ghi mục “Kết quả tự kiểm” cuối file.)

### A2-3. Architecture Evaluation and Decision → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/ArchitectureDecision.md`

```text
Bạn là Software Architect đang đánh giá các phương án ở ArchitectureAlternatives.md.
Trước tiên xác định tiêu chí thực sự quan trọng trong bối cảnh này (không dùng tiêu chí chỉ vì có trong danh sách). Với mỗi phương án: điểm mạnh, hạn chế, trade-off quan trọng (giải thích bằng Requirement, Impact Analysis hoặc Current System Context), Risk/Assumption ảnh hưởng quyết định, thông tin còn thiếu cần Human xác nhận. Sau đó đưa ra recommendation và rationale.
Trade-off Matrix: dùng đúng 10 tiêu chí và TRỌNG SỐ của Human ở §5. AI tự chấm điểm 1–5 cho 3 phương án của mình, ghi lý do; nếu phương án tương ứng với hướng tham khảo A/B/C, so với điểm tham chiếu ở §5 và giải thích chỗ lệch.
Rồi chạy prompt phản biện, ghi thành mục riêng: "Đóng vai một Software Architecture Reviewer độc lập: chỉ ra giả định chưa hợp lý; rủi ro bỏ sót; trường hợp phương án khác phù hợp hơn; câu hỏi Software Architect nên xét trước khi quyết định."
Bảng Architecture Decision: | Nội dung | Quyết định của nhóm | gồm: Phương án AI đề xuất cao nhất · Phương án nhóm lựa chọn · Lý do lựa chọn · Trade-off chấp nhận · Rủi ro còn lại (gồm điều kiện K-04).
Quyền chốt theo K-01: điền "Phương án AI đề xuất cao nhất" trước; dòng "Phương án nhóm lựa chọn" chỉ điền sau khi Human xác nhận (hoặc theo K-01 nếu K-01 cho phép không dừng).
```

🛑 **DỪNG — checkpoint “A2-3 · Architecture Decision (Software Architect chốt)”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

### A2-4. Component and Responsibility Design → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/ComponentDesign.md`, `InteractionFlow.md`, `ApiEventCatalogue.md`, `DataModel.md`, `StateTransition.md`

```text
Bạn là Software Architect chịu trách nhiệm chi tiết hóa Architecture Decision đã được phê duyệt.
Xây dựng Architecture Blueprint qua 03 views:
1. Structural View (ComponentDesign.md): | Component | Reuse / New / Extend | Responsibility | Requirement liên quan |. Ưu tiên Reuse → Extend → New. Tuân thủ route → service → repository, service không gọi service; điểm gọi xử lý đề xuất theo K-02.
2. Interaction View (InteractionFlow.md): critical flow "Khi một appointment slot trở nên khả dụng, hệ thống lựa chọn bệnh nhân phù hợp, gửi offer và xử lý phản hồi". | Step | Actor/Comp. | Action | API/Event | Input/Output | State thay đổi |. Tách Main Flow và các Exception/Alternative Flow (từ chối, hết hạn, chấp nhận sau hạn, xung đột lịch, hết ứng viên, nhiều slot cùng lúc theo D-19). Kèm sơ đồ Mermaid sequence. Ưu tiên API/Event hiện có trước khi đề xuất mới. Liệt kê mọi API/Event mới trong ApiEventCatalogue.md (method, path, vai trò, request, response, mã lỗi tiếng Việt); KHÔNG sửa endpoint cũ.
3. Data & State View (DataModel.md, StateTransition.md): Entity Reuse / Extend / New theo K-03; trạng thái cần quản lý (đề xuất, mục chờ, slot theo D-13); state transition (Mermaid stateDiagram); constraint về consistency, concurrency, idempotency (unique index, khóa dòng, cập nhật có điều kiện). | Entity | Reuse/Extend/New | Purpose | Requirement / Rule |.
Mọi quyết định thiết kế quan trọng chỉ rõ Requirement / AC / BR. Không tạo entity hoặc state mới nếu không cần. Không tự bổ sung Requirement hay Business Rule; thiếu thông tin ghi "Cần xác nhận".
```

(Không dừng: AI tự kiểm theo các câu hỏi Human checkpoint của WB-2 ở bước này, ghi mục “Kết quả tự kiểm” cuối file.)

### A2-5.1. Security and Reliability Review → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/SecurityReliabilityReview.md`

```text
Dựa trên Requirement Context và Design Context (ArchitectureDecision, ComponentDesign, InteractionFlow, ApiEventCatalogue, DataModel, StateTransition), review thiết kế theo bốn góc: Security & Privacy; Concurrency & Data Consistency; Failure Handling & Recovery; Business Risks.
Mỗi rủi ro: mô tả; thành phần hoặc luồng bị ảnh hưởng; mức độ (High / Medium / Low); biện pháp giảm thiểu; có cần Human quyết định không.
BẮT BUỘC xét ba tình huống, so với mitigation Human đã chọn (R-01, R-02, R-03 ở §5); đồng ý thì ghi lý do, thấy chưa ổn thì phản biện:
- Hai bệnh nhân chấp nhận cùng một slot gần như đồng thời.
- Notification gửi thất bại nhưng offer vẫn đang đếm thời gian.
- Bệnh nhân chấp nhận offer sau khi offer đã hết hạn.
Xét thêm: kiểm tra quyền sở hữu offer (bệnh nhân A có chấp nhận được offer của B không, vì header xác thực giả mạo được); tác vụ quét chạy chồng; ứng dụng khởi động lại giữa chuỗi đề xuất; múi giờ (D-05); staff thao tác trên slot đang giữ (Open Question).
Không thay đổi Business Rules; thiếu thông tin ghi Open Question.
Bảng Top Risk Review: | Tình huống rủi ro | Tác động | Mitigation đề xuất | Human cần quyết định? |
```

🛑 **DỪNG — checkpoint “A2-5.1 · Security & Reliability: chấp nhận rủi ro”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

### A2-5.2. Requirement Traceability Review → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/design-context/TraceabilityReview.md`

```text
Bạn là Software Architecture Reviewer.
Dựa trên Requirement Context và Design Context, đánh giá mức đáp ứng của thiết kế với các yêu cầu ban đầu. Với mỗi Requirement / User Story (ít nhất mọi US Must): component chịu trách nhiệm; đã đáp ứng chưa; AC đã được hỗ trợ chưa; Business Rules có bị bỏ sót không; có component nào không phục vụ requirement nào không.
Cuối cùng liệt kê: Missing Requirements, Missing Acceptance Criteria, Missing Business Rules, Unused Components, Open Questions, Improvement Suggestions.
Bảng: | Requirement | Component | Status (Có / Một phần / Chưa có) | Notes |
```

(Không dừng: AI tự kiểm theo các câu hỏi Human checkpoint của WB-2 ở bước này, ghi mục “Kết quả tự kiểm” cuối file.)

### Deliverable Activity 2 → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/deliverables/Slide-Activity2.md`

Viết nội dung trình bày 5 phút (dạng .md) theo WB-2: Requirement Impact (30s: 2–3 module bị ảnh hưởng nhiều nhất, thành phần tái sử dụng, thành phần bổ sung) · Architecture Decision (1,5': high-level architecture, vì sao chọn, trade-off chấp nhận) · Interaction Flow (1': luồng quan trọng nhất) · AI Review Findings (rủi ro AI phát hiện, nhóm có đồng ý không, điều chỉnh gì) · Nhận định: nếu giao tài liệu này cho AI Developer thì đã đủ ngữ cảnh chưa; tóm tắt thông tin đó và highlight những gì cần bổ sung.

### Kết thúc → `d:/cao_hoc/LLM in SE/WB-2/medbook/bai-nop/day2/README.md`

Tạo README.md: mục lục mọi file (Requirement Context và Design Context theo danh sách "Output cho Activity tiếp theo" của WB-2); checklist nghiệm thu §8 ✅/❌ kèm dẫn chứng file:mục; danh sách Open Question còn lại (không tự trả lời); bảng "Human quyết định khác AI ở đâu". Sau đó: `git add -A && git commit -m "Day 2: requirement & design context" && git tag day2-frozen` (chỉ cục bộ).

🛑 **DỪNG — checkpoint “Cuối · trước khi commit và gắn tag”**: báo tóm tắt (file đã tạo, mục cần tôi quyết) và chờ tôi trả lời "tiếp".

## 8. Nghiệm thu

- [ ] Business Problem Canvas đủ 9 dòng; điểm lệch WB-2 ↔ code ghi là Assumption/Conflict
- [ ] Clarification Log phủ 11 khía cạnh WB-2 gợi ý; mỗi câu có stakeholder và status
- [ ] BusinessRules.md: mọi luật mới có mã WL-BR-xx và nguồn quyết định
- [ ] User Story Backlog đủ actor / mục tiêu / giá trị, đánh dấu phụ thuộc Open Question
- [ ] 3 US có AC đủ Happy / Alternative / Exception / Timeout / Conflict + từ chối, không phản hồi, slot không còn khả dụng, dữ liệu không hợp lệ
- [ ] Requirement Review có Missing / Ambiguous / Conflict / Assumption, xét NFR và Privacy / Security / Fairness
- [ ] Prioritized Backlog có cột AI đề xuất và Human quyết định; có ít nhất 1 dòng khác nhau kèm lý do
- [ ] Impact Analysis phân loại Reuse / Extend / New, truy vết US / AC / BR
- [ ] 3 phương án thật sự khác nhau; Trade-off Matrix dùng trọng số Human; có phần phản biện; Human đã chốt phương án
- [ ] Blueprint đủ 3 view; API mới không sửa endpoint cũ
- [ ] Top Risk Review có đủ 3 tình huống bắt buộc
- [ ] Traceability: mọi US Must có component; không component thừa
- [ ] Nội dung trình bày Activity 1 và 2 theo đúng mục WB-2
- [ ] Mọi file đã commit, gắn tag day2-frozen

## 9. Ghi chú của Human

phần nội dung hôm nay chưa cần trình bày mà làm cá nhân, báo cáo sẽ dưới dạng file .md
