const { query } = require("../db/pool");

const entryColumns = `
  id, patient_id as "patientId", specialization_id as "specializationId",
  preferred_doctor_id as "preferredDoctorId", priority, note, status,
  joined_at as "joinedAt", expired_count as "expiredCount", created_by as "createdBy"
`;

async function findPatientById(patientId) {
  const rows = await query("select id, name from patients where id = $1", [patientId]);
  return rows[0] || null;
}

async function findDoctorById(doctorId) {
  const rows = await query(
    `select id, name, specialization_id as "specializationId" from doctors where id = $1`,
    [doctorId],
  );
  return rows[0] || null;
}

// WL-BR-03: tối đa 1 mục đang chờ cho mỗi bệnh nhân ở mỗi chuyên khoa.
async function findWaitingEntry(patientId, specializationId) {
  const rows = await query(
    `select ${entryColumns} from waitlist_entries
      where patient_id = $1 and specialization_id = $2 and status = 'waiting'`,
    [patientId, specializationId],
  );
  return rows[0] || null;
}

async function createEntry({ patientId, specializationId, preferredDoctorId, priority, note, createdBy }) {
  const rows = await query(
    `insert into waitlist_entries
       (patient_id, specialization_id, preferred_doctor_id, priority, note, created_by)
     values ($1, $2, $3, $4, $5, $6)
     returning ${entryColumns}`,
    [patientId, specializationId, preferredDoctorId, priority, note, createdBy],
  );
  return rows[0];
}

module.exports = { findPatientById, findDoctorById, findWaitingEntry, createEntry };
