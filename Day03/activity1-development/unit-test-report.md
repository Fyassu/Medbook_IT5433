# Bước 3: Unit Test Report (task T-02)

> 2026-12-02 (cập nhật 2026-12-03) · File test: `tests/waitlist.unit.test.js`, `tests/waitlist.db.test.js` (từ 2026-12-03) · Node v24.16 · PostgreSQL 19

## 1. Kết quả

**Kết quả hiện tại (2026-12-03): `npm test` 41/41 pass · 0 fail**, chạy 2 lần liên tiếp = 14 test cũ + 17 unit test + 10 test với DB thật. Chi tiết §8.

Kết quả ban đầu (2026-12-02, chỉ unit test, chưa có DB): **16/16 pass** (14 test ban đầu + 2 test cho RV-1, RV-2 sau review).

| File | Ngày 2026-12-02 (unit, mock) line % | Hiện tại (đủ bộ test) line % / branch % | Ghi chú |
| --- | ---: | ---: | --- |
| `src/services/waitlistService.js` | 100 (branch 97.44) | **100 / 97.56** | Đối tượng chính của task |
| `src/repositories/waitlistRepository.js` | 32.56 | **100 / 77.78** | Ngày 02/12 bị mock; nay mọi hàm đã chạy với DB thật |
| `src/repositories/userRepository.js` | 42.86 | 91.43 / 71.43 | Dòng chưa phủ (5-7) là hàm cũ `listDemoUsers` |
| `src/db/migrate.js` | — | 92.47 / 66.67 | Dòng chưa phủ (85-91) là nhánh chạy trực tiếp từ dòng lệnh |

## 2. Scenarios đã kiểm thử và AC / Business Rule bao phủ

| # | Scenario | AC / Luật | Kết quả |
| :-: | --- | --- | :---: |
| 1 | Bệnh nhân có tài khoản → mục `waiting`, lưu người tạo | AC-01.1 · WL-BR-02, 04, 23 | ✅ |
| 2 | Có bác sĩ mong muốn cùng chuyên khoa → được lưu | AC-01.2 · WL-BR-06 | ✅ |
| 3 | Đã có mục chờ ở chuyên khoa → 409, không insert | AC-01.3 · WL-BR-03 | ✅ |
| 4 | Insert vi phạm unique index (mô phỏng tranh chấp) → 409 có nghĩa, không lộ lỗi DB | AC-01.3 · nguyên tắc V | ✅ |
| 5 | Ưu tiên “cao lắm” → 400, không gọi repository | AC-01.4 · WL-BR-04 | ✅ |
| 6 | Không có tài khoản → 409, không insert | AC-01.5 · WL-BR-29 | ✅ |
| 7–9 | Thiếu `patientId` / `specializationId` / `priority` → 400 `Thiếu <trường>` | AC-01.8 · WL-BR-02 | ✅ |
| 10 | Bác sĩ khác chuyên khoa hoặc không tồn tại → 400 | WL-BR-06 · WL-API-01 | ✅ |
| 11 | Bệnh nhân không tồn tại → 404 | WL-API-01 | ✅ |
| 12 | Vi phạm khóa ngoại chuyên khoa, hoặc mã không phải số → 400 `Dữ liệu không hợp lệ` | CX-1 | ✅ |
| 13 | Ghi chú > 300 ký tự → 400; ghi chú rỗng → `null` | CX-2 | ✅ |
| 14 | Lỗi DB khác không bị đổi thành lỗi nghiệp vụ | Ràng buộc kỹ thuật | ✅ |
| 15 | `patientId: true` → 400, không tạo mục cho bệnh nhân 1 | RV-1 | ✅ |
| 16 | Ghi chú là object → 400, không lưu `"[object Object]"` | RV-2 | ✅ |
| 17 | Mã > 2147483647 → 400 `Dữ liệu không hợp lệ`, không gọi repository; 2147483647 vẫn hợp lệ (2026-12-03) | IR-3 · ràng buộc “không lộ lỗi DB” | ✅ |

**Test với PostgreSQL thật** (`tests/waitlist.db.test.js`, 2026-12-03):

| # | Scenario | AC / Luật | Kết quả |
| :-: | --- | --- | :---: |
| D1 | Migration tạo bảng và unique index có điều kiện `where status = 'waiting'` | WL-BR-03 | ✅ |
| D2 | Tạo mục `waiting` thật, lưu `created_by` và `joined_at` | AC-01.1 · WL-BR-23 | ✅ |
| D3 | Hai yêu cầu song song (luồng đầy đủ) → 1 thành công, 1 nhận 409, bảng có 1 mục | AC-01.3 | ✅ |
| D4 | Bệnh nhân có hồ sơ, không có tài khoản → 409 | AC-01.5 · WL-BR-29 | ✅ |
| D5 | Chuyên khoa không tồn tại (lỗi khóa ngoại thật) → 400, không lộ lỗi PostgreSQL | CX-1 | ✅ |
| D6 | Mục đã gỡ không chặn việc thêm lại | WL-BR-03 | ✅ |
| D7 | Tranh chấp tới tận INSERT: cả hai yêu cầu vượt bước kiểm tra trước, unique index chặn một → 409 đúng câu chữ, bảng có 1 mục | AC-01.3 · nguyên tắc V, VIII · IR-1 | ✅ |
| D8 | Bác sĩ mong muốn cùng chuyên khoa → lưu `preferred_doctor_id` thật | AC-01.2 · IR-2 | ✅ |
| D9 | Bác sĩ khác chuyên khoa → 400, không tạo mục | WL-BR-06 · IR-2 | ✅ |
| D10 | Mã vượt `integer` (patient, chuyên khoa, bác sĩ) → 400, không lộ lỗi `22003` | IR-3 | ✅ |

**Bảng AC → test:** AC-01.1 (1, D2) · AC-01.2 (2, D8) · AC-01.3 (3, 4, D3, D7) · AC-01.4 (5) · AC-01.5 (6, D4) · AC-01.8 (7–9) · **AC-01.6: chưa** (thuộc T-03) · AC-01.7: không áp dụng.
Ghi chú: phần “lưu thời điểm” của AC-01.1 chỉ được chứng minh ở D2; assert `status = 'waiting'` của test 1 là giá trị do mock trả về.

## 3. Test data

Theo seed và `bai-nop/day2/AI-Ready-Specification.md` §5.3:
- Bệnh nhân An (`patient_id` 1, có tài khoản).
- Bệnh nhân giả lập `patient_id` 6 không có tài khoản (TD-01).
- BS. Hùng (1) và BS. Tuấn (4) thuộc Tim mạch; bác sĩ 2 thuộc Da liễu.
- Giá trị sai theo TD-09: `"cao lắm"`, `"abc"`, `999`, ghi chú 301 ký tự.

## 4. Dependency được mock

`waitlistRepository.findPatientById`, `findDoctorById`, `findWaitingEntry`, `createEntry`; `userRepository.findAccountByPatientId`. Mock bằng `mock.method` của `node:test`, khôi phục sau mỗi test. Không thêm thư viện.

## 5. Chưa kiểm thử

> Bảng dưới là trạng thái ngày 2026-12-02. Trạng thái hiện tại xem §8: chỉ còn AC-01.6 (T-03) và việc chạy trên ngăn xếp mục tiêu (PostgreSQL 16, Node 20).

| Nội dung | Lý do | Ở đâu |
| --- | --- | --- |
| SQL thật của repository, migration, unique index | Máy chưa có PostgreSQL | T-05 |
| Tranh chấp thật (2 request song song) | Chỉ mô phỏng bằng lỗi `23505`; nguyên tắc VIII đòi test đồng thời thật | T-05 |
| AC-01.6 (403 với bệnh nhân) | Thuộc route | T-03 |
| 14 test tích hợp cũ (`tests/api.test.js`) | Cần PostgreSQL. T-02 chỉ thêm bảng mới và một hàm repository, không sửa luồng cũ | Chạy khi có DB |

## 6. Test AI viết đúng / phải sửa

- Đúng ngay: các test theo AC (1–9).
- Phải sửa trong lúc viết: test CX-2 ban đầu dùng hai mock riêng cho hai lời gọi; đổi thành một mock và kiểm lời gọi đầu tiên cho đơn giản.
- Test 4 chỉ **mô phỏng** tranh chấp (đã ghi rõ ở §5), không thay được test đồng thời thật.

## 7. Giả định và hạn chế

Unit test kiểm **hành vi** qua đầu vào/đầu ra và lời gọi repository. Có kiểm số lần gọi `createEntry` để chứng minh “không tạo”; đây là phụ thuộc nhẹ vào implementation, nhưng chấp nhận được vì AC yêu cầu “không tạo mục”.

**Accept results (Human):** Chấp nhận. 16/16 test pass, phủ 6/6 AC trong phạm vi T-02 (AC-01.1 → 01.5, 01.8).
Ghi nhận giới hạn: chưa có test với PostgreSQL thật và test đồng thời thật (RV-3, chuyển sang T-05);
AC-01.6 kiểm ở T-03. · Vũ Tuấn Minh · 2026-12-02

## 8. Cập nhật 2026-12-03: chạy với PostgreSQL thật

Máy đã có PostgreSQL 19 (database riêng `medbook`). Thêm `tests/waitlist.db.test.js` (6 test với DB thật) và chạy lại toàn bộ.

| Bộ test | Kết quả |
| --- | --- |
| 14 test tích hợp cũ (`tests/api.test.js`) | **14/14 pass**: không hồi quy |
| 16 unit test (`tests/waitlist.unit.test.js`) | **16/16 pass** |
| 6 test DB thật (`tests/waitlist.db.test.js`) | **6/6 pass** (D1–D6, §2): migration + unique index có điều kiện; AC-01.1 ghi thật; AC-01.3 hai lời gọi service song song (đúng 1 thành công, 1 nhận 409, bảng có 1 mục); AC-01.5; CX-1 (lỗi khóa ngoại thật → 400); thêm lại sau khi gỡ |
| **Tổng `npm test`** | **36/36 pass**, chạy 2 lần liên tiếp |

Coverage khi chạy đủ: `waitlistService.js` 100% line / 97.44% branch · `waitlistRepository.js` 83.72% · `userRepository.js` 91.43% · `migrate.js` 92.47%.

**Lỗi phát hiện khi chạy:** `npm test` mặc định chạy các file test song song trên cùng một DB; mỗi file reset DB nên đè dữ liệu của nhau, test fail ngẫu nhiên (L-01). Sửa tận gốc: script `test` thêm `--test-concurrency=1`. Không sửa hoặc nới test nào.

### 8.1 Rà soát độc lập và kiểm đột biến (2026-12-03)

Một phiên AI mới, không tham gia viết code, chạy lại toàn bộ (`independent-review.md`): tái lập đúng 36/36 và các số coverage ở trên. Rà soát cũng **kiểm đột biến**: cố ý làm hỏng code trên một nhánh tạm rồi xem test có fail không. Kết quả cho thấy bộ test có 3 lỗ hổng:

| Lỗ hổng | Bằng chứng | Đã bổ sung |
| --- | --- | --- |
| Test đồng thời D3 không chạm unique index | Đo 50 lần: 50/50 lần yêu cầu thứ hai bị chặn ở bước kiểm tra trước. Bỏ khối bắt `23505` (M1): chỉ unit test mock fail, D3 vẫn pass | D7 (IR-1) |
| AC-01.2 chưa có test với DB | Làm hỏng SQL `findDoctorById` (M4): 0 test fail | D8, D9 (IR-2) |
| Mã vượt `integer` lộ lỗi PostgreSQL `22003` | Gọi thử với `patientId: 3000000000` | Test 17 + D10, sửa `parseId` (IR-3) |

### 8.2 Kết quả sau khi bổ sung (2026-12-03)

| Bộ test | Kết quả |
| --- | --- |
| 14 test tích hợp cũ (`tests/api.test.js`) | **14/14 pass**, `git diff b40d331 -- tests/api.test.js` rỗng |
| 17 unit test (`tests/waitlist.unit.test.js`) | **17/17 pass** |
| 10 test DB thật (`tests/waitlist.db.test.js`) | **10/10 pass** |
| **Tổng `npm test`** | **41/41 pass**, chạy 2 lần liên tiếp |
| Coverage (`--experimental-test-coverage`, đủ bộ) | `waitlistService.js` 100% line / 97.56% branch · `waitlistRepository.js` 100% line · `userRepository.js` 91.43% · `migrate.js` 92.47% |

**Kiểm đột biến lại sau khi bổ sung:**

| Đột biến | Trước | Sau |
| --- | --- | --- |
| M1 bỏ khối bắt `23505` | Chỉ unit test mock fail | Unit test mock **và** D7 (DB thật) fail |
| M2 bỏ kiểm mức ưu tiên | Test 5 fail | Test 5 fail (đã chạy lại) |
| M3 bỏ `where status = 'waiting'` của unique index (trên DB sạch) | D1, D6 fail | D1, D6 fail (đã chạy lại) |
| M4 làm hỏng SQL `findDoctorById` | **Không test nào fail** | D8 fail |
| M5 `findWaitingEntry` bỏ điều kiện `status` | D6 fail | D6 fail (đã chạy lại) |
| M6 `findAccountByPatientId` luôn trả về tài khoản | D4 fail | D4 fail (đã chạy lại) |

Lưu ý M3: nếu DB đã có index cũ thì sửa định nghĩa index trong `migrate.js` không có tác dụng (`create unique index if not exists`), và D1 vẫn xanh. D1 kiểm trạng thái DB, không kiểm code migration.

**Còn chưa kiểm:** AC-01.6 (thuộc T-03); chạy trên ngăn xếp mục tiêu PostgreSQL 16 + Node 20 (mới chạy trên PostgreSQL 19 + Node 24).

**Accept results 2026-12-03 (Human):** ☑ Chấp nhận ☐ Yêu cầu bổ sung · Ghi chú: 41/41 pass, 6/6 AC trong phạm vi có test, 6/6 đột biến bị bắt; AC-01.6 kiểm ở T-03, ngăn xếp mục tiêu ghi ở K-7 · Người duyệt: Vũ Tuấn Minh · Ngày: 2026-12-03
