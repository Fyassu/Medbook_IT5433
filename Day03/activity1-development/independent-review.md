# Rà soát độc lập: WB-3 Activity 1 (task T-02, US-01)

> 2026-12-03 · Reviewer: Claude Code, phiên mới, không tham gia viết code hay báo cáo · Repo tại commit `0accdad` (nhánh `main`)
> Môi trường chạy lại: Node v24.16.0 · PostgreSQL 19.0 (Windows) · `DATABASE_URL=postgres://medbook:medbook@localhost:5432/medbook`
> Ràng buộc đã giữ: không sửa code, test hay 6 file bài nộp; đột biến chỉ làm trên nhánh `tmp-mutation`, nhánh này đã xoá; `git status` sạch khi kết thúc.

## 1. Kết luận

**Bài nộp đúng như tự nhận ở phần số liệu, nhưng nói quá ở hai điểm.** Tái lập được chính xác 36/36 test, 14/14 test cũ và các số coverage; test cũ và endpoint cũ không bị đổi. Hai điểm nói quá: (a) “test đồng thời thật đã đóng RV-3/K-2”: test có chạy song song thật, nhưng trong 50/50 lần đo, yêu cầu thứ hai đều bị chặn ở bước kiểm tra trước, nên unique index và nhánh bắt `23505` chưa từng được kiểm với DB thật; (b) “SQL thật đã kiểm”: `findDoctorById` (AC-01.2) chưa từng chạy với DB, và một đột biến ở hàm này không làm test nào fail.

## 2. Kết quả chạy lại (A, B) so với báo cáo

### A. Chạy lại

| Lệnh | Kết quả chạy lại (nguyên văn) | Báo cáo ghi | Khớp? |
| --- | --- | --- | :---: |
| `npm run db:migrate` | exit 0, không lỗi | “migration chạy được” | ✅ |
| `npm run db:seed` | exit 0 | (không ghi riêng) | ✅ |
| `npm test` lần 1 | `tests 36 · pass 36 · fail 0 · cancelled 0 · skipped 0` | 36/36 | ✅ |
| `npm test` lần 2 | `tests 36 · pass 36 · fail 0 · cancelled 0 · skipped 0` | 36/36, “2 lần liên tiếp” | ✅ |
| `npm test` (thêm 3 lần: trước đột biến, sau khi dọn) | đều `fail 0`; 2 lần có ghi đủ số đều `pass 36` | — | ✅ |
| `node --test --test-concurrency=1 --experimental-test-coverage tests/*.test.js` | `tests 36 · pass 36 · fail 0` | 36/36 | ✅ |
| ↳ `waitlistService.js` | line 100.00 · branch 97.44 · funcs 100.00 | 100 / 97.44 | ✅ |
| ↳ `waitlistRepository.js` | line 83.72 · branch 85.71 · **uncovered 14-20** (`findDoctorById`) | 83.72 | ✅ số khớp, nhưng xem §6 F-2 |
| ↳ `userRepository.js` | line 91.43 · uncovered 5-7 | 91.43 | ✅ |
| ↳ `migrate.js` | line 92.47 · uncovered 85-91 | 92.47 | ✅ |
| `node --test --experimental-test-coverage tests/waitlist.unit.test.js` (số ngày 2026-12-02) | `tests 16 · pass 16`; service 100 / 97.44; waitlistRepository 32.56; userRepository 42.86 | 16/16; 100 / 97.44; 32.56; 42.86 | ✅ |
| `npm run lint` | exit 2: `ESLint couldn't find a configuration file` | K-5 / RV-6: không chạy được | ✅ |
| Lint ở baseline `b40d331` | baseline đã có script `"lint": "eslint ."` + `eslint ^8.57.1`, không có file cấu hình eslint nào (`git ls-tree`) | “lỗi có sẵn, không do T-02” | ✅ |

Ghi chú: chạy trên PostgreSQL 19 và Node 24, **không phải** ngăn xếp mục tiêu (PostgreSQL 16, Node 20 trong Docker). Báo cáo cũng ghi PostgreSQL 19, nhưng không nói rõ đây chưa phải ngăn xếp mục tiêu. Chưa kiểm được trên PG 16 / Node 20.

### B. Regression

| Kiểm | Kết quả | Báo cáo ghi | Khớp? |
| --- | --- | --- | :---: |
| 14 test trong `tests/api.test.js` | `node --test tests/api.test.js` → `tests 14 · pass 14 · fail 0` | 14/14 | ✅ |
| `git diff b40d331 -- tests/api.test.js` | rỗng | không sửa test cũ | ✅ |
| `git diff b40d331 -- src/routes server.js` | rỗng | không đổi endpoint | ✅ |
| `git diff b40d331 -- src/db/migrate.js` | chỉ có dòng thêm (+24), không có dòng xoá | “chỉ thêm vào cuối” | ✅ |
| `git diff b40d331 -- src/repositories/userRepository.js` | +9, không xoá | “thêm 1 hàm” | ✅ |
| Test unit có bị sửa hoặc nới sau khi Human duyệt? | `git diff 29f42a2 HEAD -- tests/waitlist.unit.test.js` rỗng; vòng sửa RV-1/RV-2 (`e2c7857`→`22b63c3`) không xoá dòng test nào | “không sửa hoặc nới test” | ✅ |
| Toàn bộ thay đổi so với baseline | `.gitignore`, `package.json` (1 dòng script test), migrate, 2 repository, service, 2 file test | — | ✅ (xem F-5 về liệt kê thiếu) |

## 3. Test có kiểm thật không (C)

### 3.1 AC → test (đọc AC trước, rồi đọc test)

| AC (nguồn: AcceptanceCriteria.md) | Test chứng minh | Đánh giá |
| --- | --- | --- |
| AC-01.1: tạo mục, **đang chờ**, lưu **người tạo** và **thời điểm** | Unit: kiểm đối số gửi xuống `createEntry` (createdBy, priority, note). DB: hàng `status='waiting'`, `created_by = 2`, `joined_at` là `Date` | ✅ Đủ nhờ test DB. Lưu ý: assert `entry.status === "waiting"` trong unit test là giá trị do chính mock trả về, không chứng minh gì |
| AC-01.2: lưu bác sĩ mong muốn | Chỉ unit: kiểm `preferredDoctorId: 4` được truyền xuống mock | ⚠️ Một phần. Chưa test nào ghi thật vào DB; SQL `findDoctorById` chưa từng chạy trong bộ test (đột biến M4 lọt) |
| AC-01.3: trùng → từ chối, báo đã có mục đang chờ | Unit: kiểm trước (mock) + mô phỏng `23505` (mock). DB: 2 lời gọi song song → 1 OK, 1 nhận 409 đúng câu chữ, bảng có 1 hàng; mục đã gỡ không chặn thêm lại | ✅ cho hành vi người dùng thấy. ⚠️ Lớp phòng thủ cuối chưa được kiểm thật (xem 3.3) |
| AC-01.4: ưu tiên “cao lắm” → 400 tiếng Việt, không tạo | Unit: 400 `Mức ưu tiên không hợp lệ`, không gọi repository | ✅ |
| AC-01.5: có hồ sơ, không có tài khoản → từ chối | Unit (mock) + DB (chèn bệnh nhân 6 thật → 409) | ✅. Test DB chỉ kiểm mã 409, không kiểm câu chữ và không kiểm “không có hàng nào được tạo” |
| AC-01.6: bệnh nhân gọi → 403 | Không có | Đúng như báo cáo: thuộc T-03 |
| AC-01.8: thiếu bệnh nhân / chuyên khoa → 400 `Thiếu <tên trường>`, không tạo | Unit: thiếu `patientId`, `specializationId`, `priority` → 400 `Thiếu <field>`, không gọi `createEntry` | ✅. Câu chữ dùng tên trường tiếng Anh (`Thiếu patientId`), theo quy ước `required()` hiện có của repo |

### 3.2 Mutation check (nhánh `tmp-mutation`, đã xoá)

| # | Đột biến | Test fail | Kết luận |
| :-: | --- | --- | --- |
| M1 | Bỏ khối `if (error.code === PG_UNIQUE_VIOLATION) …` trong `waitlistService.js` | 1/36: chỉ unit test mock “AC-01.3 hai yêu cầu cùng lúc: insert vi phạm unique index…”. **Test DB đồng thời vẫn pass** | Bị bắt, nhưng chỉ bởi mock. Chứng minh test DB đồng thời không đi qua nhánh này |
| M2 | Bỏ kiểm `PRIORITIES` (`if (false && !PRIORITIES.includes(…))`) | 1/36: “AC-01.4 mức ưu tiên 'cao lắm'…” | Bị bắt |
| M3a | Bỏ `where status = 'waiting'` trong `migrate.js`, giữ nguyên DB | 0/36 | **Lọt.** Do `create unique index if not exists`: DB đã có index cũ nên migration không tạo lại. Test “migration tạo … unique index có điều kiện” đọc trạng thái DB, không phải code migration |
| M3b | Như M3a, nhưng trước đó `truncate waitlist_entries` + `drop index` để migration tạo bản đột biến | 2/36: “DB · WL-BR-03 mục đã gỡ không chặn việc thêm lại”, “DB · migration tạo bảng … unique index có điều kiện” | Bị bắt khi DB sạch |
| M4 (thêm) | `findDoctorById` bỏ alias `as "specializationId"` (khi chạy thật, mọi bác sĩ mong muốn sẽ bị từ chối) | **0/36** | **Lọt.** AC-01.2 không có test với DB |
| M5 (thêm) | `findWaitingEntry` bỏ `and status = 'waiting'` | 1/36: “DB · WL-BR-03 mục đã gỡ…” | Bị bắt |
| M6 (thêm) | `findAccountByPatientId` luôn trả về một user (WL-BR-29 mất tác dụng) | 1/36: “DB · AC-01.5 …” | Bị bắt |

Lần thử M3b đầu tiên fail 20/36 vì dữ liệu còn sót từ test trước (một mục `removed` và một mục `waiting` cùng bệnh nhân) làm việc tạo index không điều kiện bị lỗi `23505`. Đây là nhiễu của cách đo nên không tính; đã chạy lại M3b sau khi truncate bảng.

**Lỗ hổng của bộ test:** (1) nhánh unique index + `23505` chỉ được kiểm bằng mock; (2) SQL `findDoctorById` / AC-01.2 không được kiểm với DB; (3) test migration xanh trên một DB cũ ngay cả khi định nghĩa index trong code đã sai.

### 3.3 Test đồng thời AC-01.3 có thật sự song song không?

- **Có song song thật:** `Promise.allSettled` gọi 2 lần `addToWaitlist`, đi qua 2 kết nối của pool (`pool.totalCount = 2`), các câu SQL đan xen nhau (đã ghi vết thứ tự `start/end` từng hàm repository).
- **Nhưng không tạo được tranh chấp ở INSERT:** đo 50 lần bằng script ngoài repo (chỉ bọc hàm để đếm, không sửa code): **0/50** lần cả hai cùng chạm INSERT; **50/50** lần yêu cầu thứ hai chậm hơn 1–2 câu SQL và bị chặn ở `findWaitingEntry`. 409 luôn đến từ bước kiểm tra trước, không từ unique index.
- Test gọi thẳng service, không gửi HTTP request (báo cáo viết “2 request song song”).
- Hệ quả: nguyên tắc VIII (“luồng chạm ràng buộc duy nhất phải có kiểm thử đồng thời”) đạt về hình thức; lớp phòng thủ của nguyên tắc V chưa được kiểm thật. Cách sửa gợi ý: trong test DB, làm `findWaitingEntry` trả `null` cho cả hai lời gọi (hoặc chèn sẵn một hàng bằng SQL rồi gọi `createEntry` thật), để INSERT thứ hai chắc chắn chạm unique index, rồi kiểm 409 đúng câu chữ.

### 3.4 Kiểm biên thêm (với DB thật, không sửa code)

| Đầu vào | Kết quả |
| --- | --- |
| `patientId: 3000000000` (vượt int4) | Không phải lỗi nghiệp vụ: ném lỗi PG `22003` `value "3000000000" is out of range for type integer`. Bộ xử lý lỗi chung (`server.js:41`) trả `error.message` nên khi có route (T-03) sẽ lộ nguyên văn lỗi PostgreSQL |
| `specializationId: "99999999999"` | Như trên |
| `preferredDoctorId: 4` (Tim mạch) với DB thật | Tạo được, `preferredDoctorId = 4`: code hiện tại đúng, chỉ là chưa có test giữ |
| `priority: ["urgent"]` | 400 `Mức ưu tiên không hợp lệ`: đúng |

## 4. Phân rã và độ chi tiết (D)

| Câu hỏi | Nhận xét |
| --- | --- |
| Tách theo tầng có hợp lý? | Hợp lý: DB (T-01) → repository + service (T-02) → route (T-03) → UI (T-04). Chưa hợp lý ở T-05 “test tích hợp” tách thành task riêng: test nên đi cùng task tạo ra hành vi (nguyên tắc VIII). Thực tế ngày 2026-12-03 phần test DB đã được kéo vào T-02, nên T-05 trên plan không còn đúng |
| Dependency graph có khớp code? | Khớp ở các cạnh chính: `waitlistRepository` truy vấn `waitlist_entries` (T-02 cần T-01 khi chạy); chưa có route nên T-03 phụ thuộc T-02 là đúng. **Đã cũ:** node DB ghi “PostgreSQL 16 chưa cài trên máy dev”, cạnh T-01 → T-02 ghi “unit test dùng mock”, T-05 vẫn “todo”, trong khi đã có 6 test DB và PG 19 |
| Phạm vi T-02 có thừa? | Không thừa về chức năng. Thêm ngoài phạm vi: `.gitignore` (đã ghi), `package.json` đổi script `test` cho toàn dự án (đã ghi ở RV-8 nhưng không có trong bảng file của handoff). CX-1, CX-2, RV-5 thêm câu chữ lỗi mới, có Human duyệt |
| Có bỏ sót luật nào trong 6 luật? | Không bỏ sót: WL-BR-02 (dữ liệu + `created_by`; phần “chỉ staff” để route, đúng ApiEventCatalogue), 03, 04, 06 (phần dữ liệu, theo DataModel “kiểm ở service”), 23 (`created_by`, `joined_at`), 29 đều có code + test. **Không nhất quán nhỏ:** dòng T-02 trong bảng task-plan liệt kê “WL-BR-02, 03, 04, 23, 29”, thiếu WL-BR-06 mà development-context và code có |
| Độ chi tiết | Cỡ S/M hợp lý cho 90 phút. Task được chọn có mục tiêu, lý do, ngoài phạm vi rõ ràng |

## 5. Đối chiếu đề bài (E)

| Yêu cầu (WB-3.md, Activity 1) | File / mục đáp ứng | Đánh giá | Bằng chứng / ghi chú |
| --- | --- | :---: | --- |
| Bước 0 (đề chỉ nhắc tới): task đã chọn | `task-plan.md` §2–3, §5 | Đạt | Phân rã 5 task, chọn T-02 kèm T-01, có Human duyệt |
| Bước 1: 8 câu hỏi của Task Context | `development-context.md` §1–9 | Đạt | US/AC §1, BR §2, UI §3, service/API §4, data §5, file §6, convention §7, rủi ro §8, câu hỏi mở §9 |
| Bước 1: mỗi mục ghi thành phần · liên hệ · cách dùng · căn cứ | như trên | Đạt một phần | §2, §4 có cột căn cứ; §5, §7 ghi căn cứ chung, không theo từng mục |
| Bước 1: “Cần xác nhận”, không tự tạo luật | §9 CX-1, CX-2 | Đạt | Có Human duyệt trước khi code (coding-log §7) |
| Bước 1: Human Review (12 câu checklist) | dòng “Approved” | Đạt một phần | Có chữ ký duyệt; không thấy trả lời từng câu checklist |
| Bước 2: Source code | 4 file `src/` | Đạt | Đã đọc code; chạy lại được |
| Bước 2: coding-log (task, file, BR, giả định, việc còn lại) | `coding-log.md` §1–6 | Đạt | Có thêm §4 vòng AI ↔ Developer |
| Bước 2: Human review 5 câu | coding-log §7 | Đạt | Quyết định cụ thể (parseId, CX-1, CX-2) |
| Bước 3: Unit test code | `tests/waitlist.unit.test.js` | Đạt | 16/16 chạy lại pass |
| Bước 3: report (scenario, BR/AC, mock, chưa kiểm, hạn chế) | `unit-test-report.md` §2–7 | Đạt | |
| Bước 3: Human review | §7 “Accept results” | Đạt | |
| Bước 4: issue + vị trí + mức + tác động + đề xuất | `review-report.md` §2 | Đạt | “Tác động” gộp vào cột “Vấn đề”, không tách cột |
| Bước 4: Human Decision, đã/chưa xử lý, chạy lại test, rủi ro còn lại | §2 cột Decision, §5, §6 | Đạt một phần | Đủ cho vòng 2026-12-02. Vòng 2026-12-03 (RV-8, file test DB mới, đổi `package.json`) **không có Human Decision**, và file test DB mới không được review |
| Bước 5: đánh giá 6 tiêu chí Đạt/Chưa đạt + bằng chứng | `development-handoff.md` §6 | Đạt | |
| Bước 5: AI đề xuất PASS/FAIL; Human quyết | §8, §9 | Đạt một phần | Human chọn “PASS có điều kiện”, không phải một trong hai lựa chọn của đề (PASS / FAIL – Return to Development). §10 tuyên bố điều kiện đã đáp ứng nhưng **không có chữ ký Human** xác nhận |
| Bước 5: nội dung handoff (task, file, BR/AC, unit test, review, known issues, kết luận AI, quyết định Human) | §1–10 | Đạt một phần | §2, §4, §5 chưa cập nhật theo 2026-12-03 (xem F-5) |
| Deliverable 1: phân rã + task chọn | `task-plan.md` | Đạt | |
| Deliverable 2: component / file chính | `coding-log.md` §2, `development-handoff.md` §2 | Đạt | Bảng handoff thiếu `waitlist.db.test.js`, `package.json` |
| Deliverable 3: Unit test + Code Review phát hiện gì | `unit-test-report.md`, `review-report.md` | Đạt | Nên sửa câu “đóng K-2” (F-1) trước khi trình bày |
| Deliverable 4: AI làm tốt gì, Human điều chỉnh gì | coding-log §4, §7; unit-test-report §6; review-report §2 cột Decision | Đạt | |
| Deliverable 5: Quality Gate + lý do | `development-handoff.md` §8–10 | Đạt một phần | Như dòng Bước 5 ở trên |
| Bản trình bày 5 phút (slide / kịch bản) | ngoài danh sách đầu vào | Không kiểm | Không đọc file ngoài phạm vi được giao |

## 6. Chỗ báo cáo nói quá hoặc sai (F)

| # | Câu trong báo cáo | Vị trí | Thực tế | Mức |
| :-: | --- | --- | --- | --- |
| F-1 | “**AC-01.3 đồng thời thật** (2 request song song → đúng 1 thành công, 1 nhận 409, bảng có 1 mục)”; “RV-3 **Đã xử lý**”; “K-2 **Đã đóng**: test đồng thời thật AC-01.3 pass” | unit-test-report §8; review-report §6; development-handoff §10 | Kết quả 1 OK / 1 409 là đúng, nhưng 409 luôn đến từ bước kiểm tra trước (50/50). Unique index và nhánh `23505` chưa được kiểm với DB thật; M1 không làm test DB nào fail. K-2 (“tranh chấp mới chỉ mô phỏng”) thực chất vẫn còn. Ngoài ra đây là 2 lời gọi service, không phải 2 request HTTP | Major |
| F-2 | “SQL thật, migration, tranh chấp thật và 14 test cũ **đã kiểm**” | unit-test-report §8 | `findDoctorById` (dòng 14-20) chưa từng chạy; M4 lọt. Tranh chấp thật: xem F-1 | Minor |
| F-3 | “Có lộ lỗi DB ra API không? Không với 23505, 23503 và **giá trị sai**” | review-report §3 | Mã vượt int4 → lỗi PG `22003` thô, sẽ lộ qua `server.js:41` khi có route | Minor |
| F-4 | Bảng AC → test: “AC-01.1 (1)” trong khi AC-01.1 đòi “lưu thời điểm”; test 1 không kiểm thời điểm, còn assert `status` là giá trị của mock | unit-test-report §2 | Thời điểm chỉ được kiểm ở test DB thêm sau. Không sai kết luận, nhưng bảng chưa ghi đúng test nào chứng minh | Minor |
| F-5 | Handoff §2 “Thành phần đã thay đổi”, §4 “16/16 pass … không cần DB”, §5 “7 issue”; §6 “Chỉ các file của T-01, T-02” | development-handoff | Thiếu `tests/waitlist.db.test.js`, thay đổi `package.json` (script test toàn dự án), RV-8. Phải đọc tới §10 mới thấy số 36/36 | Minor |
| F-6 | Dependency graph: “PostgreSQL 16 chưa cài trên máy dev”; T-05 “todo”; cạnh “unit test dùng mock” | task-plan §2 | Đã cũ so với 2026-12-03 | Minor |
| F-7 | “Điều kiện của quyết định PASS có điều kiện đã đáp ứng” | development-handoff §10 | AI tự tuyên bố, không có chữ ký Human; điều kiện K-2 thực chất chưa đóng (F-1). Riêng K-1 thì đúng: migration + 14/14 test cũ xanh (đã chạy lại) | Major |
| F-8 | “36/36 pass, chạy 2 lần liên tiếp”; “14/14 test cũ pass”; coverage 100 / 97.44 / 83.72 / 91.43 / 92.47 | nhiều nơi | **Đúng**: tái lập chính xác | — |
| F-9 | “Không sửa hoặc nới test nào”; “lint lỗi có sẵn trên code gốc” | coding-log §8, review-report RV-6 | **Đúng**: đã kiểm bằng git | — |

## 7. Việc cần làm

| Mức | Việc | Lý do |
| --- | --- | --- |
| Critical | Không có | Không có lỗi chức năng nào chặn QA ở mức service + DB; số liệu báo cáo trung thực |
| Major | Viết lại test đồng thời DB sao cho INSERT thứ hai **chắc chắn** chạm unique index (ví dụ ép `findWaitingEntry` trả `null` cho cả hai lời gọi trong test DB, hoặc chèn sẵn một hàng rồi gọi `createEntry` thật), và kiểm 409 đúng câu chữ. Sau đó chạy lại M1: test DB phải fail | F-1; nguyên tắc V và VIII |
| Major | Sửa các câu “RV-3 đã xử lý”, “K-2 đã đóng” thành “một phần” cho tới khi xong việc trên; Human ký xác nhận vòng 2026-12-03 (RV-8, test DB mới, đổi `package.json`, việc đóng K-1) trong review-report §6 và development-handoff §10 | F-1, F-7; đề bài: Human quyết định ở Bước 4–5 |
| Minor | Thêm test DB cho AC-01.2 (ghi thật `preferred_doctor_id`, và bác sĩ khác chuyên khoa → 400 qua `findDoctorById` thật); chạy lại M4: test phải fail | F-2 |
| Minor | `parseId` chặn số vượt int4 (> 2147483647) → 400 `Dữ liệu không hợp lệ`, kèm test | F-3; ràng buộc “không lộ lỗi DB” |
| Minor | Cập nhật development-handoff §2, §4, §5, §6 và dependency graph trong task-plan theo trạng thái 2026-12-03; thêm WL-BR-06 vào dòng T-02 | F-5, F-6 |
| Minor | Đưa câu chữ lỗi mới của CX-1, CX-2 (`Dữ liệu không hợp lệ`, `Ghi chú quá dài (tối đa 300 ký tự)`) vào `ApiEventCatalogue.md` WL-API-01 qua cổng duyệt tài liệu, để QA ở Activity 2 kiểm theo đúng hợp đồng | Nguyên tắc VII; hiện chỉ có trong development-context |
| Minor | Ghi chú cho migration sau này: `create … if not exists` không áp dụng thay đổi định nghĩa index lên DB đã có; test migration nên kiểm trên DB mới tạo | M3a |
| Minor | Chạy lại một lần trên ngăn xếp mục tiêu (Docker `node:20-alpine` + PostgreSQL 16) trước khi QA nhận | Mới kiểm trên PG 19 / Node 24 |
| Minor | Bảng AC → test ở unit-test-report §2 ghi thêm các test DB tương ứng (AC-01.1 thời điểm, AC-01.3, AC-01.5) | F-4 |

## Phụ lục: tác động lên môi trường trong lúc rà soát

- DB `medbook`: dữ liệu bị test reset (như dự kiến). Ở M3b đã `truncate waitlist_entries` và `drop index one_waiting_entry_per_patient_specialization` hai lần; đã khôi phục bằng `npm run db:migrate` với code gốc. Kiểm lại `pg_indexes`: `… (patient_id, specialization_id) WHERE ((status)::text = 'waiting'::text)`, đúng định nghĩa gốc. Không đụng DB khác, không đổi cổng.
- Git: nhánh `tmp-mutation` đã xoá; `main` sạch; `npm test` sau khi dọn: 36/36. Do `core.autocrlf=true`, các file được `git checkout` lại sau đột biến có thể đổi kiểu xuống dòng trên đĩa (LF ↔ CRLF); git không coi đó là thay đổi.
- Script đo (race-probe, race-trace, edge, mutate) nằm ở thư mục tạm của phiên, không nằm trong repo.

---

## Phản hồi của nhóm phát triển (2026-12-03, sau rà soát)

> Phần này do phía phát triển ghi, không thuộc báo cáo rà soát ở trên.

| Việc ở §7 | Xử lý | Bằng chứng |
| --- | --- | --- |
| Major: test đồng thời chạm unique index | Thêm test DB D7 (IR-1) | M1 nay làm D7 fail |
| Major: sửa câu “đã đóng” + Human ký | Đã sửa câu chữ (handoff §7, §10; review-report §6); Human đã ký ở review-report §7 và handoff §11 (PASS – Ready for QA) | Đã ký 2026-12-03 |
| Minor: test DB cho AC-01.2 | Thêm D8, D9 (IR-2) | M4 nay làm D8 fail |
| Minor: chặn mã vượt int4 | Test trước (đỏ), sửa `parseId` (xanh) (IR-3) | Unit test 17, D10 |
| Minor: tài liệu cũ, WL-BR-06 | Đã cập nhật task-plan, handoff, unit-test-report (IR-5) | — |
| Minor: câu chữ CX-1/CX-2 vào catalogue | TECH DEBT (K-6) | — |
| Minor: ghi chú `if not exists` | TECH DEBT (K-8) | — |
| Minor: chạy trên PG 16 / Node 20 | Còn (K-7) | — |
| Minor: bảng AC → test ghi test DB | Đã cập nhật unit-test-report §2 | — |

Kết quả sau khi xử lý: `npm test` 41/41 pass (14 cũ + 17 unit + 10 DB), 2 lần liên tiếp; đột biến M1–M6 chạy lại đều bị test bắt.
