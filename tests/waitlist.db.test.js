// Test với PostgreSQL thật cho T-02 (đóng RV-3, K-2): migration, SQL repository, unique index, tranh chấp thật.
// Chạy: node --test --test-concurrency=1 tests/*.test.js (file test dùng chung DB nên không chạy song song).
// Căn cứ: AC-01.x trong bai-nop/day2/requirement-context/AcceptanceCriteria.md.
const test = require("node:test");
const assert = require("node:assert/strict");
const { migrateAndSeed, pool } = require("../server");
const waitlistService = require("../src/services/waitlistService");

const STAFF = { id: 2, role: "staff" };
const input = { patientId: 1, specializationId: 1, priority: "urgent", note: "Theo dõi" };

test.before(async () => migrateAndSeed({ reset: true }));
test.beforeEach(async () => migrateAndSeed({ reset: true }));
test.after(async () => pool.end());

async function waitingRows(patientId, specializationId) {
  const r = await pool.query(
    "select * from waitlist_entries where patient_id = $1 and specialization_id = $2 and status = 'waiting'",
    [patientId, specializationId],
  );
  return r.rows;
}

test("DB · migration tạo bảng waitlist_entries và unique index có điều kiện", async () => {
  const r = await pool.query(
    "select indexdef from pg_indexes where indexname = 'one_waiting_entry_per_patient_specialization'",
  );
  assert.equal(r.rows.length, 1);
  assert.match(r.rows[0].indexdef, /WHERE .*status.*'waiting'/);
});

test("DB · AC-01.1 tạo mục waiting thật, lưu created_by và joined_at", async () => {
  const entry = await waitlistService.addToWaitlist(input, STAFF);
  const rows = await waitingRows(1, 1);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, entry.id);
  assert.equal(rows[0].created_by, STAFF.id);
  assert.ok(rows[0].joined_at instanceof Date);
});

test("DB · AC-01.3 hai yêu cầu đồng thời → đúng 1 thành công, 1 nhận 409, bảng có 1 mục", async () => {
  const results = await Promise.allSettled([
    waitlistService.addToWaitlist(input, STAFF),
    waitlistService.addToWaitlist(input, STAFF),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].reason.statusCode, 409);
  assert.equal(rejected[0].reason.message, "Bệnh nhân đã có mục đang chờ ở chuyên khoa này");
  assert.equal((await waitingRows(1, 1)).length, 1);
});

test("DB · AC-01.5 bệnh nhân có hồ sơ nhưng không có tài khoản → 409", async () => {
  await pool.query("insert into patients (id, name, phone) values (6, 'Không TK', '0901 000 006')");
  await assert.rejects(waitlistService.addToWaitlist({ ...input, patientId: 6 }, STAFF), (e) => e.statusCode === 409);
});

test("DB · CX-1 chuyên khoa không tồn tại → 400, không lộ lỗi PostgreSQL", async () => {
  await assert.rejects(waitlistService.addToWaitlist({ ...input, specializationId: 999 }, STAFF), (e) => {
    assert.equal(e.statusCode, 400);
    assert.equal(e.message, "Dữ liệu không hợp lệ");
    return true;
  });
});

test("DB · WL-BR-03 mục đã gỡ không chặn việc thêm lại (index chỉ áp cho status waiting)", async () => {
  const first = await waitlistService.addToWaitlist(input, STAFF);
  await pool.query("update waitlist_entries set status = 'removed' where id = $1", [first.id]);
  const second = await waitlistService.addToWaitlist(input, STAFF);
  assert.notEqual(second.id, first.id);
});
