// Unit test cho T-02 (US-01): waitlistService.addToWaitlist.
// Repository được mock bằng node:test (không cần PostgreSQL, không thêm dependency).
// Căn cứ: AC trong bai-nop/day2/requirement-context/AcceptanceCriteria.md (nguyên tắc VIII), không suy từ code.
const test = require("node:test");
const assert = require("node:assert/strict");
const { mock } = require("node:test");

const waitlistRepository = require("../src/repositories/waitlistRepository");
const userRepository = require("../src/repositories/userRepository");
const waitlistService = require("../src/services/waitlistService");

const STAFF = { id: 2, role: "staff" };
const TIM_MACH = 1;

// Dữ liệu mẫu theo seed: An (patient 1, có tài khoản user 1); BS. Hùng (doctor 1) và BS. Tuấn (doctor 4) thuộc Tim mạch.
function mockRepositories(overrides = {}) {
  const repo = {
    findPatientById: async (id) => (id === 1 ? { id: 1, name: "Nguyễn Minh An" } : null),
    findAccountByPatientId: async (id) => (id === 1 ? { id: 1, patientId: 1 } : null),
    findDoctorById: async (id) =>
      ({ 1: { id: 1, specializationId: TIM_MACH }, 4: { id: 4, specializationId: TIM_MACH }, 2: { id: 2, specializationId: 2 } })[id] || null,
    findWaitingEntry: async () => null,
    createEntry: async (data) => ({ id: 10, status: "waiting", joinedAt: "2026-12-02T08:00:00Z", expiredCount: 0, ...data }),
    ...overrides,
  };
  return {
    findPatientById: mock.method(waitlistRepository, "findPatientById", repo.findPatientById),
    findAccountByPatientId: mock.method(userRepository, "findAccountByPatientId", repo.findAccountByPatientId),
    findDoctorById: mock.method(waitlistRepository, "findDoctorById", repo.findDoctorById),
    findWaitingEntry: mock.method(waitlistRepository, "findWaitingEntry", repo.findWaitingEntry),
    createEntry: mock.method(waitlistRepository, "createEntry", repo.createEntry),
  };
}

const validInput = { patientId: 1, specializationId: TIM_MACH, priority: "urgent", note: "Theo dõi sau mổ" };

test.afterEach(() => mock.restoreAll());

async function rejectsWith(promise, statusCode, message) {
  await assert.rejects(promise, (error) => {
    assert.equal(error.statusCode, statusCode);
    assert.equal(error.message, message);
    return true;
  });
}

// AC-01.1 · WL-BR-02, 04, 23
test("AC-01.1 staff thêm bệnh nhân có tài khoản → mục waiting, lưu người tạo", async () => {
  const m = mockRepositories();
  const entry = await waitlistService.addToWaitlist(validInput, STAFF);
  assert.equal(entry.status, "waiting");
  assert.equal(m.createEntry.mock.callCount(), 1);
  assert.deepEqual(m.createEntry.mock.calls[0].arguments[0], {
    patientId: 1,
    specializationId: TIM_MACH,
    preferredDoctorId: null,
    priority: "urgent",
    note: "Theo dõi sau mổ",
    createdBy: STAFF.id,
  });
});

// AC-01.2 · WL-BR-02, 06
test("AC-01.2 có bác sĩ mong muốn cùng chuyên khoa → lưu bác sĩ mong muốn", async () => {
  const m = mockRepositories();
  await waitlistService.addToWaitlist({ ...validInput, preferredDoctorId: 4 }, STAFF);
  assert.equal(m.createEntry.mock.calls[0].arguments[0].preferredDoctorId, 4);
});

// AC-01.3 · WL-BR-03 (kiểm tra trước)
test("AC-01.3 đã có mục đang chờ ở chuyên khoa → 409, không tạo", async () => {
  const m = mockRepositories({ findWaitingEntry: async () => ({ id: 5, status: "waiting" }) });
  await rejectsWith(waitlistService.addToWaitlist(validInput, STAFF), 409, "Bệnh nhân đã có mục đang chờ ở chuyên khoa này");
  assert.equal(m.createEntry.mock.callCount(), 0);
});

// AC-01.3 · WL-BR-03 (tranh chấp: unique index là lớp phòng thủ cuối, nguyên tắc V)
test("AC-01.3 hai yêu cầu cùng lúc: insert vi phạm unique index → 409 có nghĩa, không lộ lỗi DB", async () => {
  mockRepositories({
    createEntry: async () => {
      const error = new Error('duplicate key value violates unique constraint "one_waiting_entry_per_patient_specialization"');
      error.code = "23505";
      throw error;
    },
  });
  await rejectsWith(waitlistService.addToWaitlist(validInput, STAFF), 409, "Bệnh nhân đã có mục đang chờ ở chuyên khoa này");
});

// AC-01.4 · WL-BR-04
test("AC-01.4 mức ưu tiên 'cao lắm' → 400, không gọi repository", async () => {
  const m = mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, priority: "cao lắm" }, STAFF), 400, "Mức ưu tiên không hợp lệ");
  assert.equal(m.findPatientById.mock.callCount(), 0);
  assert.equal(m.createEntry.mock.callCount(), 0);
});

// AC-01.5 · WL-BR-29
test("AC-01.5 bệnh nhân không có tài khoản → 409, không tạo", async () => {
  const m = mockRepositories({ findPatientById: async () => ({ id: 6, name: "Không TK" }) });
  await rejectsWith(
    waitlistService.addToWaitlist({ ...validInput, patientId: 6 }, STAFF),
    409,
    "Bệnh nhân chưa có tài khoản, không nhận được đề xuất trong ứng dụng",
  );
  assert.equal(m.createEntry.mock.callCount(), 0);
});

// AC-01.8 · WL-BR-02
for (const field of ["patientId", "specializationId", "priority"]) {
  test(`AC-01.8 thiếu ${field} → 400 "Thiếu ${field}", không tạo`, async () => {
    const m = mockRepositories();
    const input = { ...validInput };
    delete input[field];
    await rejectsWith(waitlistService.addToWaitlist(input, STAFF), 400, `Thiếu ${field}`);
    assert.equal(m.createEntry.mock.callCount(), 0);
  });
}

// WL-BR-06 (phần dữ liệu) · ApiEventCatalogue WL-API-01
test("WL-BR-06 bác sĩ mong muốn khác chuyên khoa hoặc không tồn tại → 400", async () => {
  mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, preferredDoctorId: 2 }, STAFF), 400, "Bác sĩ không thuộc chuyên khoa đã chọn");
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, preferredDoctorId: 999 }, STAFF), 400, "Bác sĩ không thuộc chuyên khoa đã chọn");
});

// WL-API-01: 404 bệnh nhân
test("WL-API-01 bệnh nhân không tồn tại → 404", async () => {
  mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, patientId: 999 }, STAFF), 404, "Không tìm thấy bệnh nhân");
});

// CX-1 (Human duyệt 2026-12-02)
test("CX-1 chuyên khoa không tồn tại (vi phạm khóa ngoại) hoặc mã không phải số → 400 'Dữ liệu không hợp lệ'", async () => {
  mockRepositories({
    createEntry: async () => {
      const error = new Error('insert violates foreign key constraint "waitlist_entries_specialization_id_fkey"');
      error.code = "23503";
      throw error;
    },
  });
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, specializationId: 999 }, STAFF), 400, "Dữ liệu không hợp lệ");
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, patientId: "abc" }, STAFF), 400, "Dữ liệu không hợp lệ");
});

// CX-2 (Human duyệt 2026-12-02)
test("CX-2 ghi chú quá 300 ký tự → 400; ghi chú rỗng lưu null", async () => {
  const m = mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, note: "x".repeat(301) }, STAFF), 400, "Ghi chú quá dài (tối đa 300 ký tự)");
  await waitlistService.addToWaitlist({ ...validInput, note: "   " }, STAFF);
  assert.equal(m.createEntry.mock.calls[0].arguments[0].note, null);
});

// RV-1 (review, Human: FIX NOW): boolean không được hiểu thành mã 1
test("RV-1 patientId là boolean true → 400, không tạo mục cho bệnh nhân 1", async () => {
  const m = mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, patientId: true }, STAFF), 400, "Dữ liệu không hợp lệ");
  assert.equal(m.createEntry.mock.callCount(), 0);
  await waitlistService.addToWaitlist({ ...validInput, patientId: "1" }, STAFF);
  assert.equal(m.createEntry.mock.calls[0].arguments[0].patientId, 1);
});

// RV-2 (review, Human: FIX NOW): ghi chú không phải chuỗi
test("RV-2 ghi chú là object → 400, không lưu '[object Object]'", async () => {
  const m = mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, note: { x: 1 } }, STAFF), 400, "Dữ liệu không hợp lệ");
  assert.equal(m.createEntry.mock.callCount(), 0);
});

// Lỗi không xác định không bị nuốt (để bộ xử lý lỗi chung trả 500)
test("lỗi DB khác không bị biến thành lỗi nghiệp vụ", async () => {
  mockRepositories({ createEntry: async () => { throw new Error("connection lost"); } });
  await assert.rejects(waitlistService.addToWaitlist(validInput, STAFF), /connection lost/);
});

// IR-3 (rà soát độc lập 2026-12-03): mã phải nằm trong kiểu integer của PostgreSQL (tối đa 2147483647),
// vượt thì 400 theo câu chữ RV-5, không gọi repository (tránh lỗi 22003 lộ ra API).
test("IR-3 mã vượt 2147483647 → 400 'Dữ liệu không hợp lệ', không gọi repository; 2147483647 vẫn hợp lệ", async () => {
  const m = mockRepositories();
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, patientId: 2147483648 }, STAFF), 400, "Dữ liệu không hợp lệ");
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, specializationId: "99999999999" }, STAFF), 400, "Dữ liệu không hợp lệ");
  assert.equal(m.findPatientById.mock.callCount(), 0);
  // Biên trên hợp lệ: đi tiếp tới repository (mock không có bệnh nhân này → 404).
  await rejectsWith(waitlistService.addToWaitlist({ ...validInput, patientId: 2147483647 }, STAFF), 404, "Không tìm thấy bệnh nhân");
});
