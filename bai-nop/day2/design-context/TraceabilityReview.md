# Requirement Traceability Review

> **Bước:** WB-2 Activity 2 · Bước 5.2 · **Ngày:** 2026-12-01 · **Trạng thái:** Draft (không phải điểm dừng; Human xem ở checkpoint cuối)
> **Đầu vào:** Requirement Context (UserStories, AC, BusinessRules WL-BR-01 → 33, NFR-01/02) + Design Context (ComponentDesign, ApiEventCatalogue, DataModel, StateTransition, InteractionFlow)
> **Cập nhật 2026-12-02 (sau `day2-frozen`):** AC tăng từ 29 lên **78** (49 AC bổ sung, Human duyệt). §1, §4, §5 sửa theo số mới; **§6 truy vết từng AC bổ sung** tới thiết kế. Bản nộp WB-2 (tag `day2-frozen`) giữ nguyên số 29.

---

## 1. Requirement Traceability Matrix (theo User Story)

| Requirement | Component chịu trách nhiệm | Status | Notes |
| --- | --- | --- | --- |
| **US-01** Staff thêm vào hàng chờ (Must) | waitlist.routes (WL-API-01) → waitlistService → waitlistRepository, userRepository; bảng `waitlist_entries` | Có | AC-01.1 → 01.8 đều có chỗ thực thi (validate ở service, unique index cho AC-01.3) |
| **US-06** Hệ thống chọn & gửi đề xuất (Must) | appointments.routes / doctors.routes (trigger) → offerService (`onSlotFreed`, `processQueuedRuns`) → offerRepository, waitlistRepository, slotRepository; bảng `offer_runs`, `appointment_offers` | Có | AC-06.1 → 06.12 |
| **US-07** Chuyển người kế / trả slot (Must) | offerService (chạy tiếp chuỗi trong giao dịch đóng đề xuất), offerSweeper (`expireDue`) | Có | AC-07.1 → 07.8 (§6) |
| **US-08** Bệnh nhân xem đề xuất (Must) | offers.routes (WL-API-08) → offerService.listMine; patient.js (polling, đếm ngược theo `serverNow`) | Có | AC-08.1 → 08.7 (§6); NFR-01 |
| **US-09** Bệnh nhân phản hồi (Must) | offers.routes (WL-API-09, 10) → offerService.accept / decline → appointmentRepository.create, offerRepository, waitlistRepository | Có | AC-09.1 → 09.9 |
| US-02 Staff xem danh sách & trạng thái (Should) | WL-API-02 → waitlistService; staff.js | Có | AC-02.1 → 02.6 (§6) |
| US-03 Sửa ưu tiên kèm lý do (Should) | WL-API-03 → waitlistService; `waitlist_priority_changes` | Có | AC-03.1 → 03.7 (§6); kiểm WL-BR-26, 30 |
| US-04 Gỡ mục chờ (Should) | WL-API-04 → waitlistService (+ route gọi `continueRun`) | Có | AC-04.1 → 04.6 (§6), AC-06.10 |
| US-05 Nhận biết lịch từ hàng chờ / slot không ứng viên (Should) | WL-API-06, 07 → offerService; staff.js | Có | AC-05.1 → 05.6 (§6). K-08: suy ra từ `appointment_offers.appointment_id`, không đổi API cũ |
| US-10 Xem kết quả đã qua (Should) | WL-API-08 (cả lịch sử, trường `closeReason`) | Có | AC-10.1 → 10.4 (§6) |
| US-20 Staff hủy đề xuất (Should) | WL-API-05 → offerService.cancelByStaff | Có | AC-20.1 → 20.5 (§6), AC-06.12 |
| US-11 Bệnh nhân xem mục chờ (Could) | WL-API-11 → waitlistService | Một phần | API có trong catalogue; giao diện làm nếu còn thời gian |
| US-12 → 19 (Could / Won't) | — | Chưa có (đúng phạm vi) | Ngoài MVP theo P-01 |
| NFR-01 (thấy đề xuất ≤ 30 giây) | patient.js polling ≤ 30 giây; WL-API-08 | Có | Kiểm bằng cấu hình chu kỳ polling |
| NFR-02 (hết hạn xử lý ≤ 60 giây) | offerSweeper (chu kỳ 30 giây) | Có | AC-09.3 |

## 2. Business Rule → Component

| Luật | Component | Luật | Component |
| --- | --- | --- | --- |
| WL-BR-01 | appointments.routes, doctors.routes → offerService.onSlotFreed | WL-BR-18 | offerService.accept (kiểm hạn), offerSweeper |
| WL-BR-02, 04, 29 | waitlistService (validate), userRepository | WL-BR-19 | offerService (chuỗi `no_candidate`), WL-API-06 |
| WL-BR-03 | unique index `one_waiting_entry_per_patient_specialization` | WL-BR-20 | WL-API-02, 06, 07, 08; staff.js, patient.js |
| WL-BR-05, 06, 07, 17 | waitlistRepository (truy vấn chọn ứng viên) | WL-BR-21, 33 | waitlistService.remove + offerService.continueRun |
| WL-BR-08 | offerService.accept (kiểm trùng giờ) | WL-BR-22 | offerService (kiểm sở hữu), WL-API-08 trả dữ liệu tối thiểu |
| WL-BR-09 | unique index `one_pending_offer_per_patient` | WL-BR-23 | Cột `created_by`, `removed_by`, `responded_at`, `changed_by` |
| WL-BR-10 | offerService.processQueuedRuns (theo giờ bắt đầu) | WL-BR-24 | Khóa slot + cập nhật có điều kiện + 2 unique index |
| WL-BR-11, 13 | offerService (lead time theo `APP_TIMEZONE`), config | WL-BR-25 | `expires_at` tính lúc tạo |
| WL-BR-12 | config `OFFER_TTL_MINUTES`, offerRepository | WL-BR-26, 30 | waitlistService.changePriority, `waitlist_priority_changes` |
| WL-BR-14 | offerService + slotRepository.updateStatus | WL-BR-27, 28 | Không cần component (luật “không làm” trong MVP) |
| WL-BR-15 | unique index `one_pending_offer_per_slot` | WL-BR-31 | slotService.updateSlot (409), offerService.cancelByStaff |
| WL-BR-16 | offerService.accept → appointmentRepository.create | WL-BR-32 | Cột `expired_count`, offerSweeper |

Mọi luật WL-BR-01 → 33 đều có component; WL-BR-27, 28 là luật phạm vi nên không cần component.

## 3. Component → Requirement (tìm thành phần thừa)

| Component | Requirement phục vụ | Thừa? |
| --- | --- | --- |
| waitlistRepository, waitlistService, waitlist.routes | US-01 → 04, 11 | Không |
| offerRepository, offerService, offers.routes | US-05 → 10, 20 | Không |
| offerSweeper | US-07, NFR-02, WL-BR-18, 25, 32 | Không |
| config | WL-BR-11 → 13 | Không |
| `offer_runs` | WL-BR-14, 19, 31; WL-BR-10 | Không (lý do ở DataModel §1) |
| `waitlist_priority_changes` | US-03, WL-BR-26, 30 | Không, nhưng chỉ phục vụ US Should |
| WL-API-11 `my-waitlist` | US-11 (Could) | Không thừa; có thể hoãn |
| slotService.updateSlot (Modify) | WL-BR-31 | Không |

Không có component nào không phục vụ requirement.

## 4. Kết luận

| Nhóm | Nội dung |
| --- | --- |
| **Missing Requirements** | Không có với phạm vi MVP. Ngoài MVP: Q28 (thông báo bác sĩ), Q37 (nghĩa Rescheduling) chờ PO |
| **Missing Acceptance Criteria** | Tại thời điểm nộp WB-2, AC chỉ có cho 3 US (theo đề). **Đã xử lý 2026-12-01:** 49 AC bổ sung cho US-07, 08, 02, 03, 04, 05, 10, 20, Human duyệt (3 dòng ⚑ → D-38 → D-40). Mọi US Must/Should đều có AC; chỉ còn US-11 (Could) chưa có |
| **Missing Business Rules** | Không thấy. Hai luật đã được sửa / làm rõ trong Activity 2: WL-BR-31 (D-35), WL-BR-10 (D-37) |
| **Unused Components** | Không có |
| **Open Questions** | Q28, Q37 (ngoài MVP); R-01 cần giảng viên xác nhận |
| **Improvement Suggestions** | (1) ~~Viết AC cho US-07, US-08 trước WB-3~~ (đã làm). (2) Nếu API hủy lịch chậm, chạy Engine sau khi trả phản hồi (F-6). (3) Khi chạy nhiều bản app: chuyển Option 2 (K-04) |

## 5. Kết quả tự kiểm (Human checkpoint WB-2, bước 5.2)

| Câu hỏi | Kết quả |
| --- | --- |
| Mọi Requirement có ít nhất một component hỗ trợ | Có, mọi US Must/Should (§1) |
| Mọi AC truy vết được tới thiết kế | Có, **78/78**: 29 AC gốc có luồng trong InteractionFlow (E1 → E15) hoặc ràng buộc dữ liệu; 49 AC bổ sung truy vết ở §6 (3 AC cần bổ sung thiết kế, đã sửa) |
| Không có Business Rule quan trọng bị bỏ sót | Có (§2) |
| Không có component hoặc API dư thừa | Có (§3) |
| Khoảng trống đã được xác nhận hoặc lên kế hoạch | Không còn khoảng trống AC cho US Must/Should. US-11 (Could) chưa có AC, làm nếu còn thời gian |

## 6. Truy vết 49 AC bổ sung → thiết kế (2026-12-02)

**Ký hiệu:** IF = InteractionFlow · API = ApiEventCatalogue · DM = DataModel · ST = StateTransition · CD = ComponentDesign.

### 6.1 Ba AC thiết kế chưa phủ, đã bổ sung

| AC | Thiếu gì trong thiết kế | Đã sửa |
| --- | --- | --- |
| AC-10.2 (D-40) | WL-API-08 chỉ trả `status`. Bệnh nhân không phân biệt được “hủy do trùng giờ” với các lý do hủy khác | API: thêm trường `closeReason` (`"conflict"` hoặc `null`). DM: ghi chú `close_reason` chỉ lộ `conflict`. CD: `listMine` lọc lý do |
| AC-03.6 (D-39) | WL-API-03 không nói gì về đề xuất đang chờ khi sửa ưu tiên | API, CD: không đổi đề xuất đang chờ; mức mới áp dụng từ lượt chọn kế tiếp; giữ `joinedAt` |
| AC-04.4 | WL-API-04 ghi “404” nhưng chưa có câu chữ lỗi | API: 404 `Không tìm thấy mục chờ` |

Thêm hai chỗ làm rõ (thiết kế đã ngầm có, nay ghi ra để AI Developer không phải suy đoán): CD `patient.js` ghi rõ vô hiệu nút khi đồng hồ về 0 (AC-08.4, D-38); WL-API-08 ghi lỗi 401/403 và trả `[]` khi rỗng (AC-08.3, 08.6).

### 6.2 Bảng truy vết

| AC | Luồng / API | Dữ liệu / trạng thái / component |
| --- | --- | --- |
| AC-07.1 | IF E1 · WL-API-10 | ST pending → declined, chuỗi chạy tiếp; DM `expires_at` tính lúc tạo |
| AC-07.2 | IF E2 | CD offerSweeper → `expireDue`; DM `expired_count + 1`; ST pending → expired |
| AC-07.3 | IF E3 · WL-API-06 | ST chuỗi → `no_candidate`, slot → *available* |
| AC-07.4 | IF E7 (khi chạy tiếp chuỗi) | ST chuỗi → `too_late`; config `OFFER_LEAD_MINUTES` |
| AC-07.5 | IF E1 + truy vấn chọn ứng viên | DM §3: loại người có lịch `booked/confirmed` trùng giờ (WL-BR-07) |
| AC-07.6 | IF E1, E2 + truy vấn chọn | DM §3: loại người đã `declined/expired` cho chính slot (WL-BR-17) |
| AC-07.7 | IF E2 | CD `server.js start()` khởi động sweeper; trạng thái nằm trong DB (ArchitectureDecision, F-2) |
| AC-07.8 | IF E14 | CD offerSweeper → `processQueuedRuns`; ST chuỗi `queued` |
| AC-08.1 | IF bước 8 · WL-API-08 | CD offerService.listMine, patient.js (thẻ, đếm ngược, 2 nút) |
| AC-08.2 | IF bước 8 (polling) | CD patient.js polling ≤ 30 giây · NFR-01 |
| AC-08.3 | WL-API-08 trả `[]` | CD patient.js “Chưa có đề xuất” |
| AC-08.4 | WL-API-08 `serverNow` | CD patient.js đếm theo `serverNow`, vô hiệu nút (D-38) |
| AC-08.5 | WL-API-08 dữ liệu tối thiểu | CD listMine lọc theo `patient_id`; DM `appointment_offers.patient_id` |
| AC-08.6 | WL-API-08 401 / 403 | Reuse `demoAuth`, `requireRole("patient")` |
| AC-08.7 | WL-API-08 (status `cancelled`) + IF E11, E12 | CD patient.js polling |
| AC-02.1 | WL-API-02 | CD waitlistService, staff.js |
| AC-02.2 | WL-API-02 “sắp theo thứ tự chọn” | DM §3 thứ tự `priority` → `joined_at` → `id` |
| AC-02.3 | WL-API-02 `?specializationId=&status=` | DM chỉ mục `waitlist_pick_idx` |
| AC-02.4 | WL-API-02 “đề xuất hiện tại” | DM `appointment_offers` `pending` |
| AC-02.5 | WL-API-02 `expiredCount` | DM `expired_count` |
| AC-02.6 | WL-API-02 · `requireRole("staff")` | — |
| AC-03.1 | WL-API-03 | DM `waitlist_priority_changes`, giữ `joined_at` |
| AC-03.2 | WL-API-03 | DM `reason_code = 'other'` + `reason_note` |
| AC-03.3 | WL-API-03 400 | CD waitlistService kiểm `reason_note` |
| AC-03.4 | WL-API-03 400 | DM CHECK `reason_code`, mức ưu tiên |
| AC-03.5 | WL-API-03 409 | ST mục chờ chỉ sửa khi `waiting` |
| AC-03.6 | WL-API-03 (đã bổ sung) | CD waitlistService không đụng đề xuất (D-39) |
| AC-03.7 | WL-API-03 · `requireRole("staff")` | — |
| AC-04.1 | WL-API-04 | ST mục chờ → `removed`; DM `removed_by` |
| AC-04.2 | IF E12 · WL-API-04 | ST pending → cancelled (`entry_removed`); `continueRun` |
| AC-04.3 | WL-API-04 409 | ST mục chờ |
| AC-04.4 | WL-API-04 404 (đã bổ sung câu chữ) | — |
| AC-04.5 | WL-API-01 | DM unique index **có điều kiện** `where status = 'waiting'` nên thêm lại được; `joined_at` mới |
| AC-04.6 | WL-API-04 · `requireRole("staff")` | — |
| AC-05.1 | IF bước 12 · WL-API-07 | DM `appointment_offers.appointment_id`; CD staff.js đánh dấu (K-08) |
| AC-05.2 | WL-API-07 (lịch không có trong danh sách) | CD staff.js |
| AC-05.3 | IF E3 · WL-API-06 | ST chuỗi `no_candidate` |
| AC-05.4 | IF E7 · WL-API-06 | ST chuỗi `too_late` |
| AC-05.5 | API §3 “Các API còn lại: không đổi” | K-08, nguyên tắc I |
| AC-05.6 | WL-API-06, 07 · `requireRole("staff")` | — |
| AC-10.1 | WL-API-08 (cả lịch sử, mới nhất trước) | CD patient.js nhãn trạng thái |
| AC-10.2 | WL-API-08 `closeReason` (đã bổ sung) | DM `close_reason`; D-40 |
| AC-10.3 | WL-API-08 | CD listMine lọc theo `patient_id` |
| AC-10.4 | WL-API-08 trả `[]` | — |
| AC-20.1 | IF E11 · WL-API-05 | ST pending → cancelled (`staff_cancel`), chuỗi `aborted`, slot *available* |
| AC-20.2 | WL-API-05 409 | ST cập nhật có điều kiện `where status = 'pending'` |
| AC-20.3 | WL-API-05 404 | — |
| AC-20.4 | WL-API-05 · `requireRole("staff")` | — |
| AC-20.5 | IF E6 | Khóa slot trước → đề xuất sau; cập nhật có điều kiện (WL-BR-24) |

**Kết quả:** 49/49 AC có chỗ thực thi trong thiết kế. Không AC nào cần component mới.
