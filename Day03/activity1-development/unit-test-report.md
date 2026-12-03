# Bước 3: Unit Test Report (task T-02)

> 2026-12-02 · File test: `tests/waitlist.unit.test.js` · Chạy: `node --test --experimental-test-coverage tests/waitlist.unit.test.js` (Node v24.16)

## 1. Kết quả

**16 / 16 pass · 0 fail** (14 test ban đầu + 2 test cho RV-1, RV-2 sau review)

| File | Line % | Branch % | Ghi chú |
| --- | ---: | ---: | --- |
| `src/services/waitlistService.js` | **100** | **97.44** | Đối tượng chính của task |
| `src/repositories/waitlistRepository.js` | 32.56 | — | Bị mock; SQL chỉ kiểm được khi có DB (T-05) |
| `src/repositories/userRepository.js` | 42.86 | — | Như trên |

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

**Bảng AC → test:** AC-01.1 (1) · AC-01.2 (2) · AC-01.3 (3, 4) · AC-01.4 (5) · AC-01.5 (6) · AC-01.8 (7–9) · **AC-01.6: chưa** (thuộc T-03) · AC-01.7: không áp dụng.

## 3. Test data

Theo seed và `bai-nop/day2/AI-Ready-Specification.md` §5.3:
- Bệnh nhân An (`patient_id` 1, có tài khoản).
- Bệnh nhân giả lập `patient_id` 6 không có tài khoản (TD-01).
- BS. Hùng (1) và BS. Tuấn (4) thuộc Tim mạch; bác sĩ 2 thuộc Da liễu.
- Giá trị sai theo TD-09: `"cao lắm"`, `"abc"`, `999`, ghi chú 301 ký tự.

## 4. Dependency được mock

`waitlistRepository.findPatientById`, `findDoctorById`, `findWaitingEntry`, `createEntry`; `userRepository.findAccountByPatientId`. Mock bằng `mock.method` của `node:test`, khôi phục sau mỗi test. Không thêm thư viện.

## 5. Chưa kiểm thử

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
| 6 test DB thật (`tests/waitlist.db.test.js`) | **6/6 pass**: migration + unique index có điều kiện; AC-01.1 ghi thật; **AC-01.3 đồng thời thật** (2 request song song → đúng 1 thành công, 1 nhận 409, bảng có 1 mục); AC-01.5; CX-1 (lỗi khóa ngoại thật → 400); thêm lại sau khi gỡ |
| **Tổng `npm test`** | **36/36 pass**, chạy 2 lần liên tiếp |

Coverage khi chạy đủ: `waitlistService.js` 100% line / 97.44% branch · `waitlistRepository.js` 83.72% · `userRepository.js` 91.43% · `migrate.js` 92.47%.

**Lỗi phát hiện khi chạy:** `npm test` mặc định chạy các file test song song trên cùng một DB; mỗi file reset DB nên đè dữ liệu của nhau, test fail ngẫu nhiên (L-01). Sửa tận gốc: script `test` thêm `--test-concurrency=1`. Không sửa hoặc nới test nào.

Mục §5 “Chưa kiểm thử”: SQL thật, migration, tranh chấp thật và 14 test cũ **đã kiểm**. Còn lại: AC-01.6 (thuộc T-03).
