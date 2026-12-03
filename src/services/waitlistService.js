const waitlistRepository = require("../repositories/waitlistRepository");
const userRepository = require("../repositories/userRepository");
const { required } = require("../utils/validate");
const { httpError } = require("../errors");

const PRIORITIES = ["urgent", "high", "normal"]; // WL-BR-04
const NOTE_MAX_LENGTH = 300; // cột note varchar(300); CX-2

const PG_INTEGER_MAX = 2147483647; // cột id kiểu integer; vượt thì PostgreSQL ném 22003 (IR-3)
const PG_UNIQUE_VIOLATION = "23505";
const PG_FOREIGN_KEY_VIOLATION = "23503";

// Số nguyên dương; khác thì báo lỗi, không đổi âm thầm (không dùng toInt: HT-GAP-11).
// RV-1: chỉ nhận number hoặc chuỗi chữ số (Number(true) === 1 không được lọt qua).
// IR-3: không vượt kiểu integer của PostgreSQL.
function parseId(value, name) {
  required(value, name);
  const isDigits = typeof value === "string" && /^\d+$/.test(value.trim());
  const number = typeof value === "number" || isDigits ? Number(value) : NaN;
  if (!Number.isInteger(number) || number <= 0 || number > PG_INTEGER_MAX) {
    throw httpError(400, "Dữ liệu không hợp lệ");
  }
  return number;
}

/**
 * US-01: staff thêm bệnh nhân vào danh sách chờ.
 * Luật: WL-BR-02, 03, 04, 06 (bác sĩ đúng chuyên khoa), 23, 29. Phân quyền staff nằm ở route (T-03).
 */
async function addToWaitlist(input, staffUser) {
  const patientId = parseId(input.patientId, "patientId");
  const specializationId = parseId(input.specializationId, "specializationId");
  const priority = required(input.priority, "priority");
  if (!PRIORITIES.includes(priority)) throw httpError(400, "Mức ưu tiên không hợp lệ");

  const hasDoctor = input.preferredDoctorId !== undefined && input.preferredDoctorId !== null && input.preferredDoctorId !== "";
  const preferredDoctorId = hasDoctor ? parseId(input.preferredDoctorId, "preferredDoctorId") : null;

  // RV-2: ghi chú phải là chuỗi, không ép kiểu object thành "[object Object]".
  if (input.note !== undefined && input.note !== null && typeof input.note !== "string") {
    throw httpError(400, "Dữ liệu không hợp lệ");
  }
  const note = typeof input.note === "string" ? input.note.trim() || null : null;
  if (note && note.length > NOTE_MAX_LENGTH) {
    throw httpError(400, `Ghi chú quá dài (tối đa ${NOTE_MAX_LENGTH} ký tự)`);
  }

  const patient = await waitlistRepository.findPatientById(patientId);
  if (!patient) throw httpError(404, "Không tìm thấy bệnh nhân");

  const account = await userRepository.findAccountByPatientId(patientId);
  if (!account) {
    throw httpError(409, "Bệnh nhân chưa có tài khoản, không nhận được đề xuất trong ứng dụng");
  }

  if (preferredDoctorId !== null) {
    const doctor = await waitlistRepository.findDoctorById(preferredDoctorId);
    if (!doctor || doctor.specializationId !== specializationId) {
      throw httpError(400, "Bác sĩ không thuộc chuyên khoa đã chọn");
    }
  }

  const duplicate = await waitlistRepository.findWaitingEntry(patientId, specializationId);
  if (duplicate) throw httpError(409, "Bệnh nhân đã có mục đang chờ ở chuyên khoa này");

  try {
    return await waitlistRepository.createEntry({
      patientId,
      specializationId,
      preferredDoctorId,
      priority,
      note,
      createdBy: staffUser.id,
    });
  } catch (error) {
    // Hai yêu cầu cùng lúc vượt qua bước kiểm tra trên: unique index là lớp phòng thủ cuối (nguyên tắc V).
    if (error.code === PG_UNIQUE_VIOLATION) {
      throw httpError(409, "Bệnh nhân đã có mục đang chờ ở chuyên khoa này");
    }
    // Chuyên khoa không tồn tại: không lộ lỗi PostgreSQL (CX-1).
    if (error.code === PG_FOREIGN_KEY_VIOLATION) throw httpError(400, "Dữ liệu không hợp lệ");
    throw error;
  }
}

module.exports = { addToWaitlist, PRIORITIES };
