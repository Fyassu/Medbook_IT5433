# Bước 4: AI-Assisted Code Review (task T-02)

> 2026-12-02 · Phạm vi review: diff của T-02 (`git diff` so với commit `8a96db0`) · Đối chiếu: constitution (10-nguyen-tac I–VIII), `development-context.md`, `unit-test-report.md`

## 1. Kiểm theo nguyên tắc

| Nguyên tắc | Kết quả |
| --- | --- |
| I Không phá API, 14 test cũ | ✅ Không sửa endpoint, không sửa câu SQL cũ (chỉ thêm vào cuối migrate). ⚠️ Chưa chạy lại 14 test do thiếu DB |
| II Không thêm dependency | ✅ Chỉ dùng `node:test` có sẵn |
| III Phân lớp | ✅ Service không đụng req/res, không gọi service khác; SQL chỉ ở repository |
| IV SQL tham số hóa | ✅ Mọi câu dùng `$1…$6`; không nối chuỗi giá trị |
| V Đồng thời | ✅ Unique index có điều kiện + bắt `23505` |
| VI Luật có mã | ✅ Mỗi nhánh kiểm có mã luật trong comment |
| VII Tài liệu trước | ✅ CX-1, CX-2 ghi trong development-context và được Human duyệt trước khi code |
| VIII Test từ AC | ⚠️ Có test cho 6/6 AC trong phạm vi; test đồng thời thật chưa có (cần DB) |

## 2. Issues

| ID | Nhóm | Severity | Vị trí | Vấn đề | Đề xuất | Phân loại | Decision (Human) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RV-1 | Bug | Minor | `src/services/waitlistService.js` `parseId` | `Number(true) === 1` nên `patientId: true` được chấp nhận như bệnh nhân 1 | Chỉ nhận `number` hoặc chuỗi chữ số (`/^\d+$/`) | **FIX NOW** (sửa 1 dòng, tránh tạo nhầm mục chờ) | Accept · FIX NOW · ✅ đã sửa |
| RV-2 | Bug | Minor | `waitlistService.js`, xử lý `note` | `note` là object sẽ thành chuỗi `"[object Object]"` và được lưu | Không phải chuỗi thì 400 `Dữ liệu không hợp lệ` | **FIX NOW** | Accept · FIX NOW · ✅ đã sửa |
| RV-3 | Test coverage | Major | `waitlistRepository.js`, `migrate.js` | SQL và unique index chưa được chạy thật (coverage 33–43%); tranh chấp mới chỉ mô phỏng | Test tích hợp + test đồng thời khi có PostgreSQL | **TECH DEBT** (chặn bởi môi trường, đã có task T-05) | Accept · TECH DEBT |
| RV-4 | Maintainability | Minor | `waitlistRepository.findPatientById` | Tra bệnh nhân nằm trong repository danh sách chờ vì repo chưa có `patientRepository` | Giữ nguyên; tách khi có tính năng thứ hai cần tra bệnh nhân | **TECH DEBT** | Accept · TECH DEBT |
| RV-5 | Consistency | Minor | `parseId` dùng câu `Dữ liệu không hợp lệ` cho mã không phải số | CX-1 được duyệt cho “chuyên khoa không tồn tại”; dùng lại câu này cho mã sai định dạng là mở rộng phạm vi của CX-1 | Human xác nhận dùng chung câu chữ, hoặc đặt câu riêng | **Cần Human quyết** | Dùng chung câu chữ CX-1 |
| RV-6 | Tooling | Minor | Gốc repo | `npm run lint` lỗi “không tìm thấy cấu hình ESLint” **cả trên code gốc** (lỗi có sẵn, không do T-02) | Thêm `.eslintrc` là việc ngoài phạm vi task | **TECH DEBT** | Accept · TECH DEBT |
| RV-7 | Security | Info | `addToWaitlist(input, staffUser)` | Service tin `staffUser.id` do route truyền; xác thực demo giả mạo được (ADR-002) | Đúng thiết kế: phân quyền ở route (T-03); ghi vào handoff | Không cần sửa | Không sửa · ghi vào handoff |

## 3. Câu hỏi bắt buộc

| Câu hỏi | Trả lời |
| --- | --- |
| Có SQL injection không? | Không: mọi giá trị đi qua tham số |
| Có lộ lỗi DB ra API không? | Không với 23505, 23503 và giá trị sai; lỗi khác vẫn đi qua bộ xử lý lỗi chung cũ (HT-GAP-06, ngoài phạm vi) |
| Tạo được 2 mục chờ trùng không? | Không: kiểm trước + unique index |
| Có thay đổi ngoài phạm vi không? | `.gitignore` (hạ tầng, không ảnh hưởng hành vi) |

## 4. Điều AI không chắc hoặc không kiểm được

- Chưa chạy migration thật, nên chưa chắc cú pháp `create table` chạy được trên PostgreSQL 16. Rủi ro thấp: cú pháp giống các bảng cũ.
- Chưa chạy lại 14 test tích hợp cũ.

## 5. Sau khi Human quyết (2026-12-02)

| Nhóm | Issue |
| --- | --- |
| Đã xử lý | RV-1: `parseId` chỉ nhận number hoặc chuỗi chữ số (test RV-1). RV-2: ghi chú không phải chuỗi thì 400 (test RV-2). RV-5: Human chấp nhận dùng chung câu `Dữ liệu không hợp lệ` |
| Chưa xử lý (TECH DEBT) | RV-3 (test tích hợp + đồng thời khi có DB, T-05) · RV-4 (tách `patientRepository` sau) · RV-6 (cấu hình ESLint) |
| Kết quả chạy lại unit test | **16/16 pass**; `waitlistService.js` line 100%, branch 97.44% |
| Rủi ro còn lại | Chưa chạy migration, SQL thật và 14 test cũ (thiếu PostgreSQL); tranh chấp thật chưa được kiểm |

## 6. Cập nhật 2026-12-03

| ID | Cập nhật |
| --- | --- |
| RV-3 | **Đã xử lý**: thêm 6 test DB thật, gồm test đồng thời thật cho AC-01.3; 6/6 pass |
| RV-8 (mới) · Tooling · Minor | `npm test` chạy file test song song trên cùng DB → fail ngẫu nhiên. **Đã sửa**: `package.json` script `test` thêm `--test-concurrency=1`. Lưu ý: cờ này có từ Node 20.10; image Docker `node:20-alpine` cần ≥ 20.10 |
| Kết quả chạy lại | `npm test`: **36/36 pass** (14 cũ + 16 unit + 6 DB), 2 lần liên tiếp |
