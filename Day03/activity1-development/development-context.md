# Bước 1: Development Context cho task T-02

> WB-3 Activity 1 · 2026-12-02 · Chỉ chứa thông tin liên quan trực tiếp tới T-02. Mỗi mục ghi căn cứ.
> **Coding task:** T-02 · Nghiệp vụ thêm bệnh nhân vào danh sách chờ (repository + service), kèm T-01 (bảng). Related User Story: US-01.

## 1. Requirement, User Story, Acceptance Criteria

| AC | Hành vi | Trong T-02? |
| --- | --- | :---: |
| AC-01.1 | Bệnh nhân có tài khoản, chưa chờ ở chuyên khoa → tạo mục `waiting`, lưu người tạo và thời điểm | ✅ |
| AC-01.2 | Có bác sĩ mong muốn → lưu bác sĩ mong muốn | ✅ |
| AC-01.3 | Đã có mục `waiting` cùng chuyên khoa → từ chối | ✅ |
| AC-01.4 | Mức ưu tiên sai (“cao lắm”) → 400, không tạo | ✅ |
| AC-01.5 | Bệnh nhân không có tài khoản → từ chối | ✅ |
| AC-01.6 | Người gọi là bệnh nhân → 403 | ❌ thuộc T-03 (route, `requireRole`) |
| AC-01.7 | Không áp dụng | — |
| AC-01.8 | Thiếu bệnh nhân / chuyên khoa → 400 “Thiếu <trường>” | ✅ |

Căn cứ: `bai-nop/day2/requirement-context/AcceptanceCriteria.md` (US-01).

## 2. Business Rules cần hiện thực

| Luật | Nội dung (rút gọn) | Cách hiện thực trong T-02 |
| --- | --- | --- |
| WL-BR-02 | Chỉ staff thêm; mục chờ gồm bệnh nhân, chuyên khoa, bác sĩ mong muốn (tùy chọn), mức ưu tiên, ghi chú | Service nhận `staffUser`; phân quyền vai trò nằm ở route (T-03) |
| WL-BR-03 | Tối đa 1 mục `waiting` mỗi bệnh nhân mỗi chuyên khoa | Kiểm trước bằng repository + unique index có điều kiện; bắt `23505` → 409 |
| WL-BR-04 | Ưu tiên ∈ {urgent, high, normal} | Kiểm danh sách cố định, sai → 400 |
| WL-BR-06 (phần dữ liệu) | Bác sĩ mong muốn phải thuộc đúng chuyên khoa | Kiểm `doctors.specialization_id`, sai → 400 |
| WL-BR-23 | Lưu người tạo và thời điểm | `created_by` = `staffUser.id`; `joined_at` = `now()` ở DB |
| WL-BR-29 | Chỉ bệnh nhân có tài khoản | Tra `users.patient_id`; không có → 409 |
| WL-BR-22 | Ghi chú không chứa chẩn đoán | Quy ước nghiệp vụ, không kiểm bằng máy; chỉ giới hạn 300 ký tự theo cột |

Căn cứ: `bai-nop/day2/requirement-context/BusinessRules.md`.

## 3. Module / UI liên quan

Không có UI trong T-02 (giao diện là T-04).

## 4. Service, API, utility: tái sử dụng hoặc thay đổi

| Thành phần | Dùng thế nào | Căn cứ |
| --- | --- | --- |
| `src/errors.js` · `httpError(status, message)` | **Tái sử dụng** cho mọi lỗi nghiệp vụ | Quy ước hiện có |
| `src/utils/validate.js` · `required(value, name)` | **Tái sử dụng**: ném 400 `Thiếu <name>` | AC-01.8 |
| `src/utils/validate.js` · `toInt` | **Không dùng** cho giá trị cần báo lỗi khi sai (trả fallback âm thầm) | ComponentDesign §1 (HT-GAP-11) |
| `src/db/pool.js` · `query(sql, params)` | **Tái sử dụng** trong repository | Mẫu `userRepository.js` |
| `src/repositories/userRepository.js` | **Thêm** `findAccountByPatientId(patientId)` | WL-BR-29; ComponentDesign §1 |
| `src/repositories/waitlistRepository.js` | **Mới**: `findPatientById`, `findDoctorById`, `findWaitingEntry`, `createEntry` | ComponentDesign §1 |
| `src/services/waitlistService.js` | **Mới**: `addToWaitlist(input, staffUser)` | ComponentDesign §1 |
| API WL-API-01 `POST /api/waitlist` | Câu chữ lỗi lấy từ đây; route làm ở T-03 | ApiEventCatalogue §1 |

**Câu chữ lỗi (chốt ở ApiEventCatalogue):** 400 `Thiếu <trường>` · 400 `Mức ưu tiên không hợp lệ` · 400 `Bác sĩ không thuộc chuyên khoa đã chọn` · 404 `Không tìm thấy bệnh nhân` · 409 `Bệnh nhân chưa có tài khoản, không nhận được đề xuất trong ứng dụng` · 409 `Bệnh nhân đã có mục đang chờ ở chuyên khoa này`.

## 5. Data entity và trạng thái

Bảng mới `waitlist_entries` (DataModel §2.1): `id`, `patient_id`, `specialization_id`, `preferred_doctor_id?`, `priority` (CHECK), `note?` (≤ 300), `status` mặc định `waiting` (CHECK `waiting/scheduled/removed`), `joined_at` mặc định `now()`, `expired_count` mặc định 0, `created_by`, `removed_by?`, `removed_at?`, `scheduled_at?`.
Ràng buộc: `unique index one_waiting_entry_per_patient_specialization ... where status = 'waiting'`; `index waitlist_pick_idx (specialization_id, status, joined_at)`.
Trạng thái mục chờ do T-02 tạo: chỉ `waiting`.

## 6. File hiện có cần xem xét

| File | Vì sao |
| --- | --- |
| `src/db/migrate.js` | Thêm `create table if not exists` vào cuối khối SQL; không sửa câu cũ (DataModel §6) |
| `src/db/seed.js` · `resetData()` | `truncate ... patients, users ... cascade` sẽ tự xóa bảng mới khi test reset; **không cần sửa** trong T-02 |
| `src/repositories/userRepository.js` | Mẫu viết repository; nơi thêm hàm |
| `src/services/appointmentService.js` | Mẫu service: kiểm đầu vào → gọi repository → ném `httpError` |

## 7. Coding conventions và technical constraints

- CommonJS (`require`, `module.exports`), `async/await`, 2 dấu cách, dấu chấm phẩy, nháy kép (theo code hiện có).
- Repository: chỉ SQL tham số hóa `$1, $2…`; trả `rows[0] || null`; cột camelCase bằng `as "camelCase"` (nguyên tắc IV).
- Service: không đụng `req`/`res`; không gọi service khác (nguyên tắc III); lỗi tiếng Việt qua `httpError`, không lộ lỗi PostgreSQL (ràng buộc kỹ thuật).
- Gọi repository qua **đối tượng module** (`waitlistRepository.createEntry(...)`), không destructure, để unit test mock được.
- Không thêm dependency (nguyên tắc II); unit test dùng `node:test` (`mock.method`) và `node:assert/strict`.

## 8. Dependencies và rủi ro kỹ thuật

| Mục | Ghi chú |
| --- | --- |
| PostgreSQL chưa có trên máy | Không chạy được migration và test tích hợp; unit test mock repository. *Cập nhật 2026-12-03: đã cài PostgreSQL 19, xem `unit-test-report.md` §8* |
| Tranh chấp hai lần thêm cùng lúc | Unique index + bắt `23505` (nguyên tắc V). Không kiểm được bằng unit test mock; cần test đồng thời với DB thật. *Cập nhật 2026-12-03: đã có, xem `unit-test-report.md` §8 (IR-1)* |
| `npm run lint`: repo chưa có file cấu hình ESLint, `node_modules` chưa cài | Có thể không chạy được lint; ghi kết quả thật ở bước 5 |

## 9. Cần xác nhận (Human)

| # | Câu hỏi | Đề xuất tạm cho T-02 |
| --- | --- | --- |
| CX-1 | `specializationId` không tồn tại: catalogue chưa có câu chữ lỗi | Bắt lỗi khóa ngoại (`23503`) và trả 400 `Dữ liệu không hợp lệ` (câu chữ mới, cần xác nhận), để không lộ lỗi PostgreSQL; ghi vào known issues |
| CX-2 | Có kiểm độ dài `note` (≤ 300) ở service không? | Có: quá dài → 400 `Ghi chú quá dài (tối đa 300 ký tự)` (câu chữ mới, cần xác nhận) |

**Approved:** Vũ Tuấn Minh · Ngày: 2026-12-02
