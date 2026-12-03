# Bước 2: Coding log (task T-02)

> 2026-12-02 · Đầu vào: `development-context.md` (Human duyệt CX-1, CX-2 ngày 2026-12-02)

## 1. Coding task đã thực hiện

T-02 · Nghiệp vụ thêm bệnh nhân vào danh sách chờ (repository + service), kèm T-01 (bảng `waitlist_entries`). User Story: US-01.

## 2. File đã thay đổi

| File | Loại | Nội dung |
| --- | --- | --- |
| `src/db/migrate.js` | Sửa (chỉ thêm vào cuối) | Bảng `waitlist_entries`, unique index có điều kiện `one_waiting_entry_per_patient_specialization`, index `waitlist_pick_idx`. Không sửa câu SQL cũ |
| `src/repositories/userRepository.js` | Sửa (thêm 1 hàm) | `findAccountByPatientId(patientId)` |
| `src/repositories/waitlistRepository.js` | Mới | `findPatientById`, `findDoctorById`, `findWaitingEntry`, `createEntry`, toàn bộ SQL tham số hóa |
| `src/services/waitlistService.js` | Mới | `addToWaitlist(input, staffUser)` |
| `tests/waitlist.unit.test.js` | Mới | 14 unit test (Bước 3); thêm RV-1, RV-2 sau review; thêm IR-3 ngày 2026-12-03 → 17 test |
| `tests/waitlist.db.test.js` | Mới (2026-12-03) | 10 test với PostgreSQL thật (§8, §9) |
| `package.json` | Sửa 1 dòng (2026-12-03) | Script `test` thêm `--test-concurrency=1` (RV-8) |
| `.gitignore` | Mới | Bỏ `node_modules/` khỏi git (repo khởi đầu chưa có) |

## 3. Business Rules đã hiện thực

| Luật | Vị trí |
| --- | --- |
| WL-BR-02 (dữ liệu mục chờ, người tạo là staff) | `waitlistService.addToWaitlist`: tham số `staffUser` |
| WL-BR-03 (1 mục chờ / bệnh nhân / chuyên khoa) | Kiểm trước bằng `findWaitingEntry` + unique index; bắt `23505` → 409 |
| WL-BR-04 (3 mức ưu tiên) | Hằng `PRIORITIES` |
| WL-BR-06 (bác sĩ mong muốn đúng chuyên khoa) | So `doctor.specializationId` |
| WL-BR-23 (người tạo, thời điểm) | `created_by`; `joined_at default now()` |
| WL-BR-29 (phải có tài khoản) | `userRepository.findAccountByPatientId` |

## 4. Vòng AI ↔ Developer

| AI sinh ra | Developer phát hiện khi review | Đã yêu cầu sửa / quyết định |
| --- | --- | --- |
| Định dùng `toInt` của `validate.js` để đọc mã | `toInt` trả fallback âm thầm, giá trị sai không bị báo (HT-GAP-11, ComponentDesign §1) | Viết `parseId`: không phải số nguyên dương thì 400 |
| Service chỉ kiểm trùng bằng truy vấn trước khi insert | Hai yêu cầu cùng lúc vẫn lọt qua bước kiểm tra | Bắt lỗi `23505` của unique index → 409 cùng câu chữ (nguyên tắc V) |
| Lỗi khóa ngoại khi chuyên khoa không tồn tại sẽ lộ thông báo PostgreSQL | Vi phạm ràng buộc “không lộ SQL” | CX-1: Human duyệt 400 `Dữ liệu không hợp lệ` |
| Ghi chú không giới hạn ở service | DB sẽ ném lỗi `varchar(300)` thô | CX-2: Human duyệt 400 `Ghi chú quá dài (tối đa 300 ký tự)` |
| Gọi repository bằng destructure | Unit test không mock được | Gọi qua đối tượng module (`waitlistRepository.createEntry`) |

## 5. Giả định

- Phân quyền staff (AC-01.6) do route đảm nhận (T-03); service tin `staffUser` do route truyền vào.
- `joined_at` lấy theo đồng hồ DB (`now()`), không theo đồng hồ ứng dụng (thống nhất với F-5 của SecurityReliabilityReview).

## 6. Nội dung còn lại cần thực hiện

T-03 route `POST /api/waitlist` + gắn `server.js` (AC-01.6) · T-04 giao diện staff · T-05 test tích hợp với PostgreSQL, gồm test đồng thời AC-01.3 · chạy migration thật.

## 7. Developer decisions (Human)

- Chấp nhận code T-02 (migration, waitlistRepository, waitlistService, userRepository.findAccountByPatientId).
- Duyệt CX-1: chuyên khoa không tồn tại → 400 `Dữ liệu không hợp lệ`.
- Duyệt CX-2: ghi chú > 300 ký tự → 400 `Ghi chú quá dài (tối đa 300 ký tự)`.
- Đồng ý dùng `parseId` thay cho `toInt` (không chấp nhận giá trị sai bị đổi âm thầm).
- Đồng ý phần còn lại (T-03 route, T-04 UI, T-05 test tích hợp) làm ở task sau.
- Người duyệt: Vũ Tuấn Minh · 2026-12-02

## 8. Cập nhật 2026-12-03: chạy với PostgreSQL

- Thêm `tests/waitlist.db.test.js` (6 test với DB thật, nhắm đóng RV-3 / K-2; rà soát độc lập chỉ ra test đồng thời chưa chạm unique index, xem §9 IR-1).
- Sửa `package.json`: `"test": "node --test --test-concurrency=1 tests/*.test.js"`. Nguyên nhân gốc: các file test cùng reset một DB khi chạy song song.
- Kết quả: migration + seed chạy được trên PostgreSQL 19; `npm test` 36/36 pass.

## 9. Cập nhật 2026-12-03: sửa theo rà soát độc lập

Một phiên AI mới đóng vai reviewer độc lập (`independent-review.md`) chạy lại toàn bộ, kiểm đột biến (mutation check) và tìm ra 3 chỗ cần sửa trong code/test:

| ID | Rà soát phát hiện | Đã làm | Bằng chứng |
| --- | --- | --- | --- |
| IR-1 | Test đồng thời AC-01.3 có chạy song song thật, nhưng 50/50 lần yêu cầu thứ hai bị chặn ở bước kiểm tra trước; unique index và nhánh `23505` chưa từng chạy với DB thật | Thêm test DB: cả hai yêu cầu cùng vượt bước kiểm tra trước (đúng tình huống tranh chấp), hai INSERT thật tới PostgreSQL, unique index chặn một; kiểm `createEntry` được gọi 2 lần | Bỏ khối bắt `23505` (M1) → test mới fail |
| IR-2 | `findDoctorById` (AC-01.2) chưa từng chạy với DB; làm hỏng SQL của nó không làm test nào fail (M4) | Thêm 2 test DB: lưu `preferred_doctor_id` thật; bác sĩ khác chuyên khoa → 400, không tạo mục | Chạy lại M4 → test AC-01.2 mới fail |
| IR-3 | Mã vượt kiểu `integer` (ví dụ `3000000000`) làm PostgreSQL ném lỗi `22003`, nguyên văn lỗi sẽ lộ ra API qua bộ xử lý lỗi chung | Viết test trước (đỏ), rồi sửa `parseId`: số > 2147483647 → 400 `Dữ liệu không hợp lệ` (câu chữ đã duyệt ở RV-5) | 1 unit test + 1 test DB, đỏ trước khi sửa, xanh sau khi sửa |

Không sửa hay xoá test cũ nào, chỉ thêm test mới. Kết quả: `npm test` **41/41 pass** (14 cũ + 17 unit + 10 DB), chạy 2 lần liên tiếp.
