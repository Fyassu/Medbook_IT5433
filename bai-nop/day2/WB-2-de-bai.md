| **DAY 2**<br>**AI-Driven Requirement Engineering &** **Architecture** **-** **System Design**<br>Workshop: Human-AI Collaboration for RE and SD — 80 phút |
| --- |

# Hiện trạng hệ thống

#### Các chức năng cơ bản của hệ thống

Hệ thống MedBook hiện tại đang hỗ trợ :

- Quản lý bệnh nhân

- Quản lý bác sĩ

- Đặt lịch khám

- Huỷ lịch

- Đổi lịch

- Quản lý lịch làm việc của bác sĩ

- Thông báo lịch khám

#### Quy trình nghiệp vụ hiện tại

Mô tả quy trình hiện tại như sau:

- Bệnh nhân tìm bác sĩ

- Chọn ngày khám

- Đặt lịch

- Hệ thống kiểm tra

- Xác nhận

- Thông báo

Nếu huỷ lịch:

- Bệnh nhân thực hiện huỷ lịch

- Slot trống

- Nhân viên gọi điện

- Tìm bệnh nhân khác

- Đổi lịch

- Thông báo

#### Actors

Patient, Medical Staff, Admin

#### Business Rules

- Một lịch khám chỉ thuộc 1 bác sĩ

- Một bệnh nhân không được đặt hai lịch trùng giờ

- Một slot tối đa một bệnh nhân

- Lịch đã xác nhận phải thông báo cho bác sĩ

- Nhân viên có thể đổi lịch

- Bệnh nhân chỉ có thể huỷ lịch

- Chỉ đặt được slot đang ở trạng thái "available"; slot đã đặt sẽ bị từ chối (lỗi 409)

- Đặt lịch thành công: appointment = "booked", slot chuyển sang "booked". Huỷ lịch: appointment = "cancelled", slot trở lại "available"

- Bệnh nhân chỉ được huỷ lịch của chính mình; nhân viên được huỷ lịch của bất kỳ bệnh nhân nào

- Chỉ nhân viên mới xác nhận lịch (booked → confirmed); không thao tác trên lịch đã "cancelled" (trạng thái cuối)

- Không mở lại (available) slot đang còn lịch hẹn hoạt động; muốn giải phóng slot phải huỷ lịch

- Hệ thống chỉ có 2 vai trò: bệnh nhân (patient) và nhân viên (staff); bác sĩ là dữ liệu, không đăng nhập

#### Các Usecase hiện có

**Bệnh nhân (patient):**

- Đăng nhập demo bằng tài khoản seed

- Tìm kiếm bác sĩ theo tên hoặc chuyên khoa; xem danh sách chuyên khoa

- Xem slot còn trống của bác sĩ theo ngày

- Đặt lịch khám (trực tiếp - in_person hoặc online)

- Xem "Lịch của tôi" và trạng thái từng lịch

- Huỷ lịch hẹn của mình

- Xem metrics dashboard: số lịch của tôi, lịch chờ xác nhận, slot còn trống

**Nhân viên (staff):**

- Đăng nhập demo bằng tài khoản seed

- Xem danh sách lịch hẹn theo ngày

- Xác nhận lịch (booked → confirmed)

- Huỷ lịch của bất kỳ bệnh nhân

- Quản lý slot: xem theo ngày, thêm slot mới, mở lại slot hoặc đánh dấu bận

- Xem metrics dashboard: lịch hẹn trong ngày, slot còn trống, số bác sĩ

#### Database và APIs hiện có:

**Database - 6 bảng PostgreSQL:**

- patients - hồ sơ bệnh nhân (name, phone)

- users - tài khoản đăng nhập (email, demo_password, role: patient/staff, patient_id)

- specializations - chuyên khoa (name)

- doctors - bác sĩ (name, title, room, specialization_id)

- slots - khung giờ khám (doctor_id, date, start_time, end_time, status: available/booked)

- appointments - lịch hẹn (patient_id, slot_id, status: booked/confirmed/cancelled, type: in_person/online, created_at)

- Ràng buộc chính: partial unique index "one_active_appointment_per_slot" - mỗi slot chỉ có 1 lịch đang hoạt động

**APIs REST (prefix /api):**

- Auth demo: GET /demo-users, POST /demo-login, GET /me

- Bác sĩ & slot: GET /specializations, GET /doctors, GET /doctors/:id/slots, GET /slots/available, GET /slots (staff), POST /slots (staff), PUT /slots/:id (staff)

- Lịch hẹn: POST /appointments (patient), GET /my-appointments (patient), GET /appointments (staff), POST /appointments/:id/confirm (staff), POST /appointments/:id/cancel (patient & staff)

# Business Problem

Bệnh viện hiện đang vận hành hệ thống quản lý lịch khám và hỗ trợ bệnh nhân với các chức năng cơ bản như tìm kiếm bác sĩ, đặt lịch, thay đổi hoặc hủy lịch khám và theo dõi trạng thái lịch hẹn. Trong các giai đoạn cao điểm, lịch khám thường xuyên thay đổi do:

- Bệnh nhân hủy lịch

- Bác sĩ thay đổi lịch làm việc

- Bệnh viện điều chỉnh kế hoạch khám

Các thay đổi này tạo ra nhiều khung giờ khám trống trong khi vẫn còn nhiều bệnh nhân đang chờ khám.

Khi xuất hiện một khung giờ khám trống, nhân viên bệnh viện phải:

- rà soát danh sách chờ

- so sánh từng bệnh nhân

- liên hệ từng người

- xử lý phản hồi

- cập nhật lịch khám

Quá trình này được thực hiện thủ công và mất nhiều thời gian. Dẫn tới hệ quả:

- Khung giờ khám bị bỏ trống

- Bệnh nhân phải chờ lâu

- Khối lượng công việc của nhân viên tăng

- Dễ xảy ra sai sót khi điều phối

- Chất lượng dịch vụ không ổn định

# Business Goal

Bệnh viện mong muốn xây dựng chức năng: **Dynamic Appointment Rescheduling & Waiting List Management** để:

- Tự động xác định bệnh nhân phù hợp

- Đề xuất khung giờ khám phù hợp

- Giảm thời gian điều phối

- Tăng tỷ lệ sử dụng lịch khám

- Cải thiện trải nghiệm bệnh nhân

<br>

## Activity 1 – AI-Driven Requirement Discovery (35p)

Khám phá và xây dựng yêu cầu cho chức năng mới của **MedBook**

#### Mục tiêu

Sau activity này, học viên có thể:

- Phân tích một yêu cầu thay đổi trên hệ thống phần mềm đang vận hành.

- Xác định những thông tin còn thiếu trước khi yêu cầu AI hỗ trợ.

- Sử dụng AI để đặt câu hỏi làm rõ yêu cầu thay vì sinh yêu cầu ngay lập tức.

- Xây dựng **User Stories** và **Acceptance Criteria** có cấu trúc.

- Phát hiện các yêu cầu còn thiếu, mơ hồ, mâu thuẫn hoặc dựa trên giả định chưa được xác nhận.

- Phân biệt phần việc AI có thể hỗ trợ và phần quyết định con người vẫn phải chịu trách nhiệm.

- Tạo một **Requirement Package** làm đầu vào cho hoạt động thiết kế hệ thống tiếp theo.

#### Vai trò của AI trong Activity

Trong activity này, AI đóng vai trò như AI-Assisted Business Analyst. AI có thể hỗ trợ:

- Tóm tắt bài toán.

- Phân tích thông tin hiện có.

- Phát hiện thông tin còn thiếu.

- Đặt câu hỏi làm rõ.

- Đề xuất User Stories.

- Sinh Acceptance Criteria.

- Phát hiện yêu cầu mơ hồ, thiếu hoặc mâu thuẫn.

AI không chịu trách nhiệm cuối cùng đối với:

- Đề xuất mức độ ưu tiên.

- Tóm tắt bài toán.

- Phân tích thông tin hiện có.

- Phát hiện thông tin còn thiếu.

- Đặt câu hỏi làm rõ.

- Đề xuất User Stories.

- Sinh Acceptance Criteria.

- Phát hiện yêu cầu mơ hồ, thiếu hoặc mâu thuẫn.

- Đề xuất mức độ ưu tiên.

**Nguyên tắc:** AI hỗ trợ khám phá và cấu trúc yêu cầu – Human xác nhận ý định nghiệp vụ và chịu trách nhiệm phê duyệt yêu cầu

#### Nhiệm vụ

**Bước** **1:** **Build** **Business** **Context**

**Mục tiêu**: Xây dựng Business Context cho chức năng mới trước khi khám phá yêu cầu. AI xác định và tổng hợp các thông tin nghiệp vụ liên quan từ hiện trạng hệ thống, quy trình vận hành và yêu cầu thay đổi, sau đó Human xác nhận trước khi tiếp tục.

**Task goal**: Hiểu bài toán nghiệp vụ cần giải quyết cho chức năng Dynamic Appointment Rescheduling & Waiting List Management.

AI thực hiện: AI đóng vai trò Business Analyst. Không sinh User Stories hay giải pháp ở bước này. AI cần:

- Xác định mục tiêu nghiệp vụ.

- Tóm tắt quy trình hiện tại liên quan.

- Xác định các pain points.

- Xác định stakeholder.

- Xác định phạm vi thay đổi.

- Chỉ ra các giả định và thông tin còn thiếu.

**Sau đó xây dựng** **Business Problem Canvas**

| Nội dung | Kết quả |
| --- | --- |
| Business Problem - Vấn đề nghiệp vụ hiện tại là gì? |  |
| Pain Points - Những khó khăn chính của bệnh nhân, nhân viên y tế và bác sĩ? |  |
| Business Goal - Bệnh viện muốn đạt được điều gì? |  |
| Stakeholders - Những bên nào bị ảnh hưởng? |  |
| Expected Value - Chức năng mới mang lại giá trị gì? |  |
| In Scope - Những nội dung nằm trong phạm vi thay đổi |  |
| Out of Scope - Những nội dung chưa xử lý trong phiên bản này |  |
| Constraints – Các ràng buộc cần tuân thủ |  |
| Success Criteria – Làm thế nào để biết được giải pháp đã thành công |  |

**Prompt gợi ý:**

Bạn là một Senior Business Analyst.

**Task Goal:** Hiểu bài toán nghiệp vụ của chức năng Dynamic Appointment Rescheduling & Waiting List Management.

Trước khi đề xuất yêu cầu, hãy:

- Xây dựng Business Context từ hiện trạng hệ thống MedBook.

- Xác định các thông tin liên quan trực tiếp tới bài toán.

- Tóm tắt bài toán thành Business Problem Canvas.

Yêu cầu:

- Chỉ sử dụng thông tin có trong case study.

- Không tự tạo Business Rules mới.

- Những nội dung chưa đủ căn cứ phải được đánh dấu "Cần xác nhận".

**Human** **Checkpoint:**

- Business Context đã phản ánh đúng bài toán chưa?

- Có thông tin nghiệp vụ quan trọng nào AI bỏ sót không?

- Có giả định nào cần xác nhận với stakeholder?

- Business Problem Canvas đã đủ để chuyển sang Requirement Clarification chưa?

**Bước** **2:** **Requirement** **Clarification**

**Mục tiêu**: Xác định những thông tin còn thiếu trước khi xây dựng User Stories và Acceptance Criteria. AI phân tích Business Context, phát hiện các khoảng trống thông tin (Information Gaps), sau đó đề xuất các câu hỏi cần được làm rõ. Human xác nhận hoặc bổ sung câu trả lời trước khi tiếp tục. Gợi ý một số khía cạnh cần làm rõ của yêu cầu mới:

- Quy tắc lựa chọn bệnh nhân.

- Quyền và trách nhiệm của các actor.

- Phản hồi của bệnh nhân.

- Thời gian chờ phản hồi.

- Trường hợp nhiều bệnh nhân cùng mức ưu tiên.

- Trường hợp nhiều khung giờ cùng khả dụng.

- Xung đột lịch.

- Thông báo.

- Ngoại lệ.

- Quyền riêng tư và bảo mật.

- Tiêu chí đánh giá thành công.

**Prompt gợi ý:**

Bạn là một Senior Business Analyst.

## Task Goal

Làm rõ các yêu cầu còn thiếu của chức năng

Dynamic Appointment Rescheduling & Waiting List Management

Trước khi xây dựng User Stories:

- Phân tích Business Context.

- Xác định các Information Gaps còn tồn tại.

- Đề xuất các câu hỏi cần làm rõ với stakeholder.

Không đề xuất giải pháp.

Không sinh User Stories.

Không giả định Business Rules chưa được xác nhận.

Đối với mỗi câu hỏi, hãy chỉ rõ:

- Thiếu thông tin gì.

- Vì sao thông tin này quan trọng.

- Stakeholder nào nên xác nhận.

**Output: Requirement Clarification Log** **(Gợi ý, có thể điều chỉnh thông tin theo kinh nghiệm BA của nhóm)**

| ID | Thông tin còn thiếu | Câu hỏi cần làm rõ | Stakeholder | Câu trả lời / Quyết định | Status |
| --- | --- | --- | --- | --- | --- |
| Q1 | Chưa rõ quy tắc chọn bệnh nhân | Nếu nhiều bệnh nhân cùng mức ưu tiên thì ưu tiên theo tiêu chí nào? | Medical Staff | Ưu tiên theo mức độ khẩn cấp, sau đó theo thời gian đăng ký | Answered |
| Q2 | … |  |  |  | Open |

**Human checkpoint**

- Review và hoàn thiện **Requirement Clarification Log**.

- Bổ sung các câu hỏi còn thiếu, loại bỏ câu hỏi không phù hợp.

- Xác định stakeholder và thu thập **Answer/Decision**.

- Cập nhật log và chuyển sang bước xây dựng **User Stories**.

**Bước** **3:** **Xây dựng User Stories**

**Mục tiêu:** Dựa trên Business Problem Canvas và Requirement Clarification Log đã được xác nhận và update thông tin cần thiết, sử dụng AI để đề xuất User Stories.

Mỗi User Story cần thể hiện:

- Actor cụ thể.

- Nhu cầu hoặc mục tiêu nghiệp vụ cụ thể.

- Giá trị mang lại cho người dùng hoặc tổ chức.

- Có thể phát triển và kiểm thử độc lập.

- Chỉ mô tả một mục tiêu nghiệp vụ.

- Không tự ý bổ sung business rules hoặc giả định chưa được xác nhận.

**Cấu trúc:**

**Là** [actor]

**Tôi muốn** [khả năng/hành động]

**Để** [giá trị hoặc mục tiêu nghiệp vụ]

**Prompt gợi ý:**

Bạn là Senior Business Analyst.

Dựa trên Business Problem Canvas và Requirement Clarification Log (đã được xác nhận), hãy xây dựng các User Stories cho chức năng Dynamic Appointment Rescheduling and Waiting List Management.

Yêu cầu:

- Nhóm theo actor: Patient, Doctor, Medical Staff, System Administrator.

- Mỗi User Story chỉ mô tả một mục tiêu chính.

- Không tự quyết các Business Rules chưa được xác nhận.

- Đánh dấu rõ User Story nào phụ thuộc vào Assumption hoặc Open Question.

- Ưu tiên các User Stories cần thiết để tạo Minimum Viable Product.

User Story Backlog

| ID | Actor | User Story | Business Value | Assumption / Open Question |
| --- | --- | --- | --- | --- |
| US-01 |  |  |  |  |
| US-02 |  |  |  |  |
| … |  |  |  |  |
|  |  |  |  |  |
|  |  |  |  |  |
|  |  |  |  |  |
|  |  |  |  |  |

**Human** **checkpoint**:

- Actor đã rõ ràng.

- Nhu cầu không bị trộn với giải pháp kỹ thuật.

- Giá trị nghiệp vụ đã được thể hiện.

- Không chứa Business Rule chưa được xác nhận.

- Có thể phát triển và kiểm thử độc lập.

- Không trùng lặp với User Story khác.

- Phù hợp với phạm vi của phiên bản hiện tại.

- Phê duyệt User Story Backlog trước khi xây dựng AC

**Bước 4:** **Xây dựng Acceptance Criteria**

**Mục** **tiêu**: Chọn **03 User Stories** quan trọng nhất và sử dụng AI để xây dựng **Acceptance Criteria** nhằm mô tả các điều kiện chấp nhận có thể kiểm thử được cho từng User Story. Mỗi Acceptance Criteria cần bao phủ:

- Happy Path.

- Alternative Flow.

- Exception.

- Trường hợp bệnh nhân từ chối.

- Trường hợp bệnh nhân không phản hồi trong thời gian quy định.

- Trường hợp khung giờ khám không còn khả dụng.

- Trường hợp dữ liệu không hợp lệ (nếu có).

**Cấu trúc Given – When – Then**

- **Given:** Trạng thái hoặc điều kiện ban đầu.

- **When:** Hành động hoặc sự kiện xảy ra.

- **Then:** Kết quả hệ thống phải tạo ra và có thể quan sát, kiểm thử được.

**Prompt gợi ý:**

Bạn là **Senior Business Analyst**.

Dựa trên **User Story** và các **Business Rules đã được xác nhận**, hãy xây dựng **Acceptance Criteria** theo định dạng **Given – When – Then**.

Yêu cầu:

- Bao phủ **Happy Path**.

- Có ít nhất **01 Alternative Flow**.

- Có ít nhất **01 Exception**.

- Bao gồm trường hợp bệnh nhân từ chối.

- Bao gồm trường hợp bệnh nhân không phản hồi trong thời gian quy định.

- Bao gồm trường hợp khung giờ khám không còn khả dụng.

- Chỉ sử dụng các **Business Rules** đã được xác nhận.

- Những nội dung chưa rõ phải được đánh dấu **"Open Question"**, không tự suy diễn.

Acceptance Criteria Template

User Story ID:____________

| AC ID | Loại tình huống | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | Happy Path |  |  |  |
| AC-02 | Alternative |  |  |  |
| AC-03 | Exception |  |  |  |
| AC-04 | Timeout |  |  |  |
| AC-05 | Conflict |  |  |  |

**Human checkpoint:**

- Rà soát và hoàn thiện Acceptance Criteria do AI đề xuất.

- Kiểm tra mỗi Acceptance Criteria có thể kiểm thử và quan sát được.

- Loại bỏ các tiêu chí mơ hồ hoặc không đo lường được.

- Kiểm tra sự nhất quán với **User Story**, **Business Rules** và **Business Goal**.

- Đánh dấu các Acceptance Criteria còn phụ thuộc vào **Open Question** hoặc **Assumption**.

- Phê duyệt Acceptance Criteria trước khi chuyển sang **Architecture Design**.

**Bước 5: Requirement review và Gap Analysis**

### Mục tiêu: Sử dụng AI để đánh giá chất lượng Requirement Package, phát hiện các vấn đề còn tồn tại trước khi chuyển sang thiết kế kiến trúc và triển khai. Requirement Package bao gồm:

- Business Problem Canvas.

- Requirement Clarification Log.

- User Story Backlog.

- Acceptance Criteria.

- Mô tả hệ thống MedBook hiện tại.

- Danh sách API/Service hiện có.

**Prompt gợi ý:**

Bạn là **Senior Business Analyst** và **Software Architect**.

Hãy review toàn bộ **Requirement Package** và xác định các vấn đề có thể ảnh hưởng đến quá trình thiết kế và phát triển hệ thống.

Kiểm tra các nội dung sau:

- Yêu cầu còn thiếu (Missing Requirements).

- Nội dung mơ hồ hoặc chưa rõ ràng (Ambiguous Requirements).

- Yêu cầu mâu thuẫn (Conflicting Requirements).

- User Stories trùng lặp hoặc chồng chéo.

- Assumptions và Open Questions chưa được xác nhận.

- Edge Cases chưa được xử lý.

- Yêu cầu chưa phù hợp với hệ thống hoặc API/Service hiện có.

- Thiếu yêu cầu phi chức năng (Performance, Security, Privacy, Reliability...).

- Rủi ro về Privacy, Security và Fairness.

- Những nội dung cần stakeholder đưa ra quyết định.

**Không tự sửa Business Rules hoặc Requirement.**<br>Chỉ nêu vấn đề, phân tích tác động và đề xuất các câu hỏi hoặc nội dung cần được xác nhận.

Requirement Review Report Template

| ID | Loại vấn đề | Mô tả | Mức độ ảnh hưởng | Đề xuất xử lý | Human cần quyết định |
| --- | --- | --- | --- | --- | --- |
| R-01 | Missing / Ambigous / Conflict / Assumption |  | High / Medium / Low |  | □ |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

**Human checkpoint:**

- Không còn yêu cầu mơ hồ hoặc mâu thuẫn.

- Các Assumptions và Open Questions đã được xử lý hoặc ghi nhận rõ ràng.

- User Stories và Acceptance Criteria nhất quán.

- Các yêu cầu phi chức năng quan trọng đã được xem xét.

- Các rủi ro về Security, Privacy và Fairness đã được đánh giá.

- Requirement phù hợp với hệ thống và API/Service hiện có.

- Requirement Package sẵn sàng cho bước thiết kế kiến trúc.

**Bước 6: Prioritization**

## Mục tiêu: Sử dụng AI để đề xuất mức độ ưu tiên cho các User Stories theo phương pháp MoSCoW, giúp nhóm lựa chọn phạm vi phù hợp cho phiên bản đầu tiên (MVP).

Các mức ưu tiên:

- Must Have

- Should Have

- Could Have

- Won't Have (Current Release)

Human phải xem xét và quyết định mức ưu tiên cuối cùng.

**Prompt gợi ý**

Bạn là **Senior Business Analyst**.

Dựa trên **Requirement Package**, hãy đề xuất mức độ ưu tiên cho từng **User Story** theo phương pháp **MoSCoW**.

Khi đánh giá, xem xét các yếu tố sau:

- Business Value.

- Mức độ cần thiết đối với luồng nghiệp vụ chính.

- Phụ thuộc giữa các User Stories.

- Rủi ro nếu không triển khai.

- Khả năng tận dụng API/Service hiện có.

- Độ phức tạp triển khai (ước tính).

**Không đưa ra quyết định cuối cùng.**

Hãy giải thích ngắn gọn lý do cho từng mức ưu tiên và nêu rõ những trường hợp cần Human xem xét.

**Prioritized Backlog**

| User Story | AI đề xuất | Human quyết định | Lý do |
| --- | --- | --- | --- |
| US-01 | Must / Should / Could / Won’t |  |  |
| US-02 |  |  |  |
| US-03 |  |  |  |

### Câu hỏi thảo luận:

- AI và Human có lựa chọn mức ưu tiên khác nhau không?

- Nếu có, nguyên nhân khác biệt là gì?

- Quyết định ưu tiên nào phụ thuộc vào giá trị nghiệp vụ mà AI khó tự xác định?

- Có User Story nào AI đánh giá cao nhưng nhóm cho rằng chưa nên triển khai không?

## Deliverables: Mỗi nhóm chuẩn bị 01 slide trình bày trong 5 phút, gồm:

### 1. Business Problem

- Business Goal.

- Hai pain points quan trọng nhất.

- Các stakeholder chính.

### 2. Requirement Clarification

- Ba câu hỏi làm rõ quan trọng nhất.

- Các Assumptions hoặc Open Questions còn lại.

### 3. Requirement Package

- Ba User Stories ưu tiên nhất.

- Acceptance Criteria minh họa cho một User Story.

### 4. Requirement Review

- Ba vấn đề (Requirement Gaps) quan trọng nhất được AI phát hiện.

- Cách nhóm xử lý hoặc quyết định đối với từng vấn đề.

### 5. Prioritized Backlog

- Danh sách Must Have cho phiên bản MVP.

- Một quyết định mà Human điều chỉnh khác với đề xuất của AI và lý do.

Câu hỏi thảo luận:

- AI hỗ trợ tốt nhất ở bước nào? Vì sao

- Bước nào Human phải quyết định?

**Output của Activity 1** nên được tổ chức dưới dạng các file **markdown** để dễ dàng sử dụng cho cả AI và Human. Requirment Context sẽ cấu trúc như sau:

- BusinessProblem.md

- BusinessRules.md

- UserStories.md

- AcceptanceCriteria.md

- RequirementReview.md

- PrioritizedBacklog.md

**Tham khảo cấu trúc gợi ý trên Github Repository.**

## <br>Activity 2: AI-Driven Architecture and System Design

Thiết kế giải pháp mở rộng MedBook dưới sự hỗ trợ của AI

Thời lượng đề xuất: 40-45p

Đầu vào: Prioritized Requirement Package từ Activity 1

Đầu ra: Architecture Blueprint

#### Mục tiêu

Sau activity này, học viên có thể:

- Phân tích tác động của yêu cầu mới đối với hệ thống MedBook hiện tại.

- Xác định các module, service và API cần mở rộng hoặc bổ sung.

- Sử dụng AI để khám phá nhiều phương án kiến trúc thay vì chỉ sinh một thiết kế duy nhất.

- Đánh giá các phương án dựa trên trade-off, ràng buộc kỹ thuật và bối cảnh tổ chức.

- Xác định trách nhiệm của các component và luồng tương tác giữa chúng.

- Nhận diện các quyết định kiến trúc cần con người phê duyệt.

- Review thiết kế để phát hiện điểm thiếu, mâu thuẫn, rủi ro và tác động ngoài dự kiến.

- Hoàn thiện một Architecture Blueprint làm đầu vào cho hoạt động xây dựng AI-ready specification.

#### Bối cảnh

Sau khi hoàn thành Activity 1, nhóm đã xây dựng một **Requirement Context**. Requirement Context bao gồm:

- Business Problem Canvas

- Requirement Clarification Log

- Prioritized User Story Backlog

- Acceptance Criteria

- Requirement Review Report

- Existing System & API Information

AI **không sử dụng toàn bộ Requirement Context cho mọi tác vụ**. Thay vào đó, AI sẽ truy xuất những thông tin liên quan để xây dựng một **Task-specific Context** phù hợp với mục tiêu của từng nhiệm vụ. Quá trình này được gọi là **Context Engineering**.

## Workshop Assumption

Trong thực tế, doanh nghiệp có thể xây dựng một RAG-based Knowledge System để lưu trữ Requirement Context và các tài liệu dự án. Khi đó, AI sẽ tự động truy xuất các thông tin liên quan trước khi thực hiện từng nhiệm vụ. Trong phạm vi workshop, chúng ta giả định AI được cung cấp toàn bộ Requirement Context và sẽ tự lựa chọn, tổng hợp các thông tin cần thiết để xây dựng Task-specific Context trước khi thực hiện thiết kế.

## Current System Context

Ngoài Requirement Context, nhóm còn được cung cấp Current System Context trên GitHub, bao gồm:

- Requirement Context của các chức năng hiện có

- Database Schema

- Existing APIs

- Existing Architecture

Cùng với requirement context, đây là Knowledge Source giúp AI đánh giá khả năng tái sử dụng và mức độ ảnh hưởng của các thay đổi đối với hệ thống hiện tại.

Nhóm không thiết kế lại toàn bộ MedBook từ đầu. Giải pháp mới cần:

- Tận dụng các module và API hiện có khi phù hợp.

- Giảm thiểu ảnh hưởng đến các chức năng đang vận hành.

- Hạn chế thay đổi không cần thiết đối với database và các service hiện có.

- Đảm bảo khả năng truy vết từ requirement sang quyết định thiết kế.

- Xem xét các yêu cầu về bảo mật, quyền riêng tư, khả năng phục hồi và vận hành.

**Bước 1: Impact Analysis**

### Mục tiêu: Sử dụng AI để phân tích tác động của chức năng Dynamic Appointment Rescheduling and Waiting List Managementđối với hệ thống MedBook hiện tại.

AI cần xác định requirement mới ảnh hưởng đến đâu, thành phần nào có thể tái sử dụng và những thay đổi nào cần được xem xét trước khi đề xuất phương án kiến trúc.

### Knowledge Sources

AI được cung cấp:

- Requirement Context từ Activity 1:

  - Prioritized User Stories.

  - Acceptance Criteria.

  - Business Rules.

  - Requirement Review.

- Current System Context trên GitHub:

  - Existing Architecture.

  - Existing Modules/Services.

  - Existing APIs.

  - Database Schema.

### Prompt gợi ý

Bạn là Software Architect đang phân tích tác động của một requirement change đối với hệ thống MedBook.

Dựa trên Requirement Context và Current System Context, trước tiên hãy lựa chọn những thông tin liên quan trực tiếp đến chức năng Dynamic Appointment Rescheduling and Waiting List Management để xây dựng Task-specific Context, bao gồm:

- User Stories và Acceptance Criteria liên quan.

- Business Rules liên quan.

- Existing Modules/Services liên quan.

- Existing APIs và Database Entities liên quan.

- Technical, Security hoặc Privacy Constraints liên quan.

- Open Questions hoặc Assumptions cần lưu ý.

Sau đó thực hiện Impact Analysis và xác định:

- Thành phần hiện có có thể Reuse.

- Thành phần cần Extend hoặc Modify.

- Thành phần mới có thể cần bổ sung.

- API hoặc dữ liệu bị ảnh hưởng.

- Business Flow và Integration Point bị ảnh hưởng.

- Dependency, constraint hoặc risk cần lưu ý.

Với mỗi tác động, hãy chỉ rõ User Story / Acceptance Criteria / Business Rule tương ứng để duy trì khả năng truy vết.

Không đề xuất phương án kiến trúc ở bước này.

Không thiết kế lại toàn bộ hệ thống.

Không tự tạo Requirement hoặc Business Rule mới. Nếu thiếu thông tin, đánh dấu “Cần xác nhận”.

**Impact Analysis**

| Requirement | Module/<br>Component Impact | Loại thay đổi | API/Data liên quan | Mức độ |
| --- | --- | --- | --- | --- |
| US-01/AC-01.x | Appointment Service | Reuse / Extend / New / Replace |  | High / Low / Medium |
| US-02 |  |  |  |  |
|  |  |  |  |  |

**Human checkpoint:**

- Task-specific Context có đúng và đủ cho Impact Analysis không?

- AI có bỏ sót Requirement, AC hoặc Business Rule quan trọng không?

- Các module/service/API/data bị ảnh hưởng có chính xác không?

- Phân loại **Reuse / Extend / New** có hợp lý không?

- Constraint hoặc risk quan trọng nào bị bỏ sót?

- Open Question nào cần được làm rõ trước khi thiết kế kiến trúc?

**Bước 2: Architecture Exploration**

### Mục tiêu: Sử dụng AI để khám phá nhiều phương án mở rộng kiến trúc cho hệ thống MedBook dựa trên kết quả Impact Analysis ở Bước 1. Mục tiêu của bước này không phải tìm ngay một phương án tốt nhất, mà sử dụng AI để mở rộng không gian thiết kế, giúp nhóm xem xét các cách tiếp cận khác nhau trước khi đưa ra quyết định.

Mỗi phương án cần:

- Đáp ứng các Requirement liên quan.

- Tận dụng kiến trúc và các thành phần hiện có khi phù hợp.

- Chỉ thay đổi hoặc bổ sung những thành phần thực sự cần thiết.

- Thể hiện rõ sự khác biệt về cách tổ chức giải pháp.

- Chỉ ra trade-off và rủi ro chính.

### Input

- Task-specific Context từ Bước 1.

- Impact Analysis Matrix.

- Current System Context khi cần làm rõ kiến trúc hoặc thành phần hiện có.

**Prompt gợi ý:**

Bạn là **Software Architect** đang khám phá các phương án mở rộng kiến trúc cho hệ thống MedBook.

Dựa trên **Task-specific Context** và **Impact Analysis** đã được xác nhận ở Bước 1, hãy đề xuất **03 phương án kiến trúc khác nhau** để hiện thực hóa chức năng Dynamic Appointment Rescheduling and Waiting List Management.

Các phương án phải khác nhau về cách tổ chức hoặc phối hợp các thành phần của hệ thống, không chỉ khác nhau về implementation detail.

Với mỗi phương án, hãy xác định:

- Ý tưởng kiến trúc chính.

- Các component/service hiện có được Reuse.

- Các component/service cần Extend hoặc bổ sung mới.

- Cách tích hợp với hệ thống hiện tại.

- Những thay đổi chính đối với API, interaction hoặc data nếu có.

- Requirement / Acceptance Criteria / Business Rule chính mà phương án giải quyết.

- Ưu điểm.

- Hạn chế.

- Trade-off và rủi ro chính.

Ưu tiên:

- Reuse các thành phần hiện có khi phù hợp.

- Giảm thiểu ảnh hưởng đến chức năng đang vận hành.

- Hạn chế thay đổi database và public API không cần thiết.

- Duy trì backward compatibility.

- Không tạo thêm component/service nếu không có lý do rõ ràng.

Không lựa chọn phương án cuối cùng.

Không tự bổ sung Requirement hoặc Business Rule. Nếu một phương án phụ thuộc vào thông tin chưa có, đánh dấu **“Cần xác nhận”**.

**Architecture Alternatives**

|  | Option A | Option B | Option C |
| --- | --- | --- | --- |
| Ý tưởng chính |  |  |  |
| Reuse |  |  |  |
| Extend/New |  |  |  |
| Integration Approach |  |  |  |
| Requirement | US/AC/BR | US/AC/BR | US/AC/BR |
| Trade-off |  |  |  |
| Risk/Assumption |  |  |  |

**Human Checkpoint**

Nhóm rà soát các phương án do AI đề xuất:

- Các phương án có **thực sự khác nhau về architectural approach** không?

- Mỗi phương án có giải quyết các Requirement quan trọng không?

- AI có bỏ sót khả năng **Reuse** thành phần hiện tại không?

- Có component/service mới nào được tạo ra nhưng chưa thực sự cần thiết không?

- Có phương án nào gây thay đổi quá lớn so với Requirement?

- Assumption hoặc Open Question nào có thể làm thay đổi tính khả thi của phương án?

**Bước 3:** **Architecture Evaluation and Decision**

### Mục tiêu:

Sử dụng AI để đánh giá các phương án kiến trúc đã đề xuất ở **Bước 2**, phân tích các **trade-offs** và hỗ trợ nhóm lựa chọn giải pháp phù hợp nhất với hệ thống MedBook. **AI chỉ cung cấp phân tích và khuyến nghị. Quyết định cuối cùng thuộc về Software Architect.**

## Input:

- **Impact Analysis**

- **Architecture Alternatives (A, B, C)**

**Prompt gợi ý:**

Bạn là **Software Architect** đang đánh giá các phương án mở rộng kiến trúc cho hệ thống MedBook.

Dựa trên **Impact Analysis**, **Requirement Context** và 03 **Architecture Alternatives**, hãy so sánh các phương án.

Trước tiên, xác định những tiêu chí thực sự quan trọng đối với quyết định kiến trúc trong bối cảnh này. Có thể xem xét:

- Mức độ đáp ứng Requirement.

- Mức độ thay đổi đối với hệ thống hiện tại.

- Khả năng Reuse và backward compatibility.

- Reliability và Data Consistency.

- Security & Privacy.

- Maintainability và Scalability.

- Implementation & Operational Complexity.

Không sử dụng tiêu chí chỉ vì nó có trong danh sách nếu tiêu chí đó không có ý nghĩa đối với bài toán.

Với mỗi phương án:

- Phân tích điểm mạnh và hạn chế.

- Chỉ ra trade-off quan trọng.

- Giải thích bằng Requirement, Impact Analysis hoặc Current System Context tương ứng.

- Xác định Risk hoặc Assumption có thể ảnh hưởng đến quyết định.

- Chỉ ra thông tin còn thiếu cần Human xác nhận.

Sau đó, hãy đưa ra recommendation và giải thích rationale.

**Prompt phản biện:**

Đóng vai một **Software Architecture Reviewer** độc lập.

Hãy phản biện kết quả đánh giá ở trên bằng cách:

- Chỉ ra các giả định chưa hợp lý.

- Phát hiện các rủi ro còn bỏ sót.

- Nêu những trường hợp mà một phương án khác sẽ phù hợp hơn.

- Đề xuất các câu hỏi mà Software Architect nên xem xét trước khi đưa ra quyết định cuối cùng.

**Xây dựng Trade-off Matrix**

| Tiêu chí | Trọng số | Phương án A | Phương án B | Phương án C |
| --- | --- | --- | --- | --- |
| Phù hợp kiến trúc hiện tại |  |  |  |  |
| Độ đơn giản triển khai |  |  |  |  |
| Khả năng bảo trì |  |  |  |  |
| Khả năng mở rộng |  |  |  |  |
| Độ tin cậy |  |  |  |  |
| Security & Privacy |  |  |  |  |
| Chi phí vận hành |  |  |  |  |
| Khả năng rollback |  |  |  |  |
| Mức độ phù hợp với đội ngũ |  |  |  |  |
| Thời gian triển khai |  |  |  |  |
| Tổng điểm |  |  |  |  |

**Architecture Decision**

| Nội dung | Quyết định của nhóm |
| --- | --- |
| Phương án AI đề xuất cao nhất |  |
| Phương án nhóm lựa chọn |  |
| Lý do lựa chọn |  |
| Trade-off chấp nhận |  |
| Rủi ro còn lại |  |

## Human Checkpoint – Architecture Decision

- Rà soát kết quả đánh giá của AI.

- Thảo luận các trade-offs giữa các phương án.

- Xem xét các yếu tố thực tế như nguồn lực, thời gian, ngân sách và chiến lược phát triển hệ thống.

- Quyết định phương án kiến trúc cuối cùng.

- Ghi nhận các rủi ro được chấp nhận và các giả định cần theo dõi trong quá trình triển khai.

**Bước 4: Component and Responsibility Design**

### Mục tiêu: Sử dụng AI để chi tiết hóa Architecture Decision đã được Human phê duyệt ở Bước 3 thành một Architecture Blueprint.

### Input:

- Task-specific Context từ Bước 1.

- Architecture Decision từ Bước 3.

- Requirement Context khi cần truy xuất Requirement/AC/Business Rule cụ thể.

- Current System Context khi cần làm rõ component, API hoặc data model hiện có.

Lưu ý: Architecture Decision đã bao gồm các quyết định về component hiện có, kiến trúc được lựa chọn và các ràng buộc của hệ thống. Chỉ khi cần làm rõ một component hoặc interface cụ thể, AI mới tham khảo lại Current System Context.

**Prompt gợi ý:**

Bạn là Software Architect chịu trách nhiệm chi tiết hóa Architecture Decision đã được phê duyệt cho chức năng Dynamic Appointment Rescheduling and Waiting List Management.

Dựa trên Architecture Decision, Requirement Context và Current System Context, hãy xây dựng Architecture Blueprint qua 03 views sau.

#### 1. Structural View

Xác định các component/service tham gia vào giải pháp. Với mỗi component:

- Reuse / Extend / New.

- Responsibility chính.

- Component/service liên quan.

- Requirement / Business Rule mà component chịu trách nhiệm hỗ trợ.

Ưu tiên Reuse trước Extend và chỉ tạo component mới khi cần thiết.

#### 2. Interaction View

Chọn một critical business flow:

[Khi một appointment slot trở nên khả dụng, hệ thống lựa chọn bệnh nhân phù hợp, gửi offer và xử lý phản hồi.]

Đối với từng interaction, xác định:

- Actor/Component thực hiện.

- Hành động.

- API hoặc Event.

- Input/Output chính.

- State được tạo hoặc thay đổi.

Phân biệt Main Flow và các Exception/Alternative Flow quan trọng.

Ưu tiên sử dụng API/Event hiện có trước khi đề xuất mới.

#### 3. Data & State View

Dựa trên Structural View và Interaction View, xác định:

- Existing Entity được Reuse.

- Entity cần Extend hoặc bổ sung.

- State cần quản lý.

- Các State Transition quan trọng.

- Constraint liên quan đến consistency, concurrency hoặc idempotency.

Không tạo entity hoặc state mới nếu không cần thiết.

Đối với các quyết định thiết kế quan trọng, hãy chỉ rõ Requirement / AC / Business Rule tương ứng.

Không tự bổ sung Requirement hoặc Business Rule. Những nội dung chưa đủ thông tin phải đánh dấu “Cần xác nhận”.

**Output:**

- **Structural View**

| Component | Reuse / New / Extend | Responsibility | Requirement liên quan |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

- **Interaction** **View**

**Với business flow đã chọn, hãy output bảng tương tác sau**

| Step | Actor/Comp. | Action | API/Event |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

- **Data/State** **View**

**Tập trung vào những gì thay đổi**

| Entity | Reuse/Extend/<br>New | Purpose | Requirement / Rule |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

**Human** **checkpoint:** Nhóm rà soát Architecture Blueprint:

- Component boundary và responsibility có hợp lý không?

- Có ưu tiên **Reuse → Extend → New** không?

- Có component/API/entity nào được thêm nhưng chưa có lý do rõ ràng không?

- Critical Interaction Flow có thực hiện đúng Requirement không?

- Data ownership và State Transition có rõ ràng không?

- Có design element nào không truy vết được về Requirement/AC/Business Rule không?

- Có điểm nào AI tự giả định cần được xác nhận không?

**Bước 5: Architecture Design Review**

**Bước** **5.1: Security and Reliability Review**

Thiết kế có an toàn và đáng tin cậy và có thể phục hồi không? Nhóm sử dụng AI để review phương án thiết kế đã lựa chọn dưới 2 góc nhìn

- Security: Hệ thống có bảo vệ đúng người dùng, dữ liệu và quyền truy nhập không?

- Reliability: Hệ thống có tiếp tục hoạt động đúng khi xảy ra lỗi, timeout, concurrency, hoặc service failure không?

AI hỗ trợ phát hiện rủi ro và đề xuất mitigation. Human chịu trách nhiệm:

- Xác nhận mức độ rủi ro

- Chấp nhận hoặc từ chối rủi ro

- Lựa chọn biện pháp xử lý

- Quyết định những trade-off có liên quan đến chi phí, vận hành và trải nghiệm người dùng

**Input**

### Requirement Context

AI truy xuất các thông tin cần thiết về:

- Business Rules

- Acceptance Criteria

- Security và Reliability Requirements

### Design Context

- Architecture Decision

- Component Design

- Interaction Flow

- API & Event Catalogue

- Data Model

- State Transition

**Prompt gợi ý:**

Dựa trên **Requirement Context** và **Design Context**, hãy review thiết kế theo bốn góc nhìn:

- **Security & Privacy**

- **Concurrency & Data Consistency**

- **Failure Handling & Recovery**

- **Business Risks**

Với mỗi rủi ro, hãy xác định:

- Mô tả rủi ro.

- Thành phần hoặc luồng bị ảnh hưởng.

- Mức độ ảnh hưởng (High / Medium / Low).

- Biện pháp giảm thiểu.

- Có cần Human quyết định hay không.

Không thay đổi Business Rules. Nếu thiếu thông tin, hãy ghi rõ **Open Question**.

## Ba tình huống bắt buộc AI phải xem xét

Để tránh AI trả lời quá chung chung, giữ ba tình huống cố định:

- Hai bệnh nhân chấp nhận cùng một slot gần như đồng thời.

- Notification gửi thất bại nhưng offer vẫn đang đếm thời gian.

- Bệnh nhân chấp nhận offer sau khi offer đã hết hạn.

Output mong đợi: Top Risk Review

| Tình huống rủi ro | Tác động | Mitigation đề xuất | Human cần quyết định? |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

**Bước** **5.2:** **Requirement Traceability** **Review**

Mục tiêu: Sử dụng AI để kiểm tra xem thiết kế đã **đáp ứng đầy đủ các yêu cầu nghiệp vụ** và **có thể truy vết từ Requirement đến Design** hay chưa.

Bước này giúp phát hiện:

- Requirement chưa được hiện thực hóa.

- Business Rules bị bỏ sót.

- Acceptance Criteria chưa được hỗ trợ.

- Component dư thừa hoặc không có yêu cầu tương ứng.

**Input**

- Requirement context

- Design context

**Prompt gợi ý**

Bạn là **Software Architecture Reviewer**.

Dựa trên **Requirement Context** và **Design Context**, hãy đánh giá mức độ đáp ứng của thiết kế đối với các yêu cầu ban đầu.

Đối với mỗi Requirement hoặc User Story, hãy xác định:

- Component chịu trách nhiệm.

- Requirement đã được đáp ứng hay chưa.

- Acceptance Criteria đã được hỗ trợ hay chưa.

- Business Rules có bị bỏ sót không.

- Có component nào không phục vụ requirement nào không.

Cuối cùng hãy liệt kê:

- Missing Requirements

- Missing Acceptance Criteria

- Missing Business Rules

- Unused Components

- Open Questions

- Improvement Suggestions

**Output:**

**Requirement Traceability Matrix**

| Requirement | Component | Status | Notes |
| --- | --- | --- | --- |
|  |  | Có / Một phần / Chưa có | Retry / Chưa có cần làm |
|  |  |  |  |
|  |  |  |  |

## Human checkpoint:

- Mọi Requirement đều có ít nhất một component hỗ trợ.

- Mọi Acceptance Criteria đều có thể truy vết tới thiết kế.

- Không có Business Rule quan trọng bị bỏ sót.

- Không có component hoặc API dư thừa.

- Các khoảng trống trong thiết kế đã được xác nhận hoặc lên kế hoạch xử lý.

## Deliverables

Mỗi nhóm sẽ trình bày kết quả với các phần chính sau (5p):

- Requirement Impact (30s): **Chức năng mới ảnh hưởng đến hệ thống hiện tại thế nào?**

- 2–3 module bị ảnh hưởng nhiều nhất

- Thành phần nào được tái sử dụng

- Thành phần nào cần bổ sung

## Architecture Decision (1.5 phút): Nhóm đã lựa chọn phương án kiến trúc nào?

- High-Level Architecture

- Vì sao chọn phương án này

- Những trade-off đã chấp nhận

- Interaction Flow (1p): **Trình bày một luồng quan trọng nhất**

- AI Review Findings: **AI đã phát hiện những rủi ro nào, nhóm có đồng ý không và phương án** **nhóm điều chỉnh** **là gì**

- Theo nhóm, nếu giao tài liệu này cho AI Developer thì AI đã có đủ ngữ cảnh để phát triển chưa, tóm tắt lại các thông tin đó và highlight những thông tin cần bổ sung (nếu có).

Output cho Activity tiếp theo:

- Design Context

- Architecture Decision

- Component Design

- Interaction Flow

- API & Event Catalogue

- Data Model

- ]State Transition

- Security & Reliability Review

- Requirement Traceability Review
