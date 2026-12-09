// Demo T-02 (US-01) với PostgreSQL thật: gọi waitlistService.addToWaitlist theo từng kịch bản AC.
// Chạy: DATABASE_URL=postgres://medbook:medbook@localhost:5432/medbook node demo/waitlist-demo.js
// CẢNH BÁO: script reset dữ liệu mẫu (giống test). Chỉ chạy trên database riêng cho bài tập.
const { migrateAndSeed, pool } = require("../server");
const waitlistService = require("../src/services/waitlistService");

const STAFF = { id: 2, role: "staff" }; // user 2 trong seed là staff
const AN = { patientId: 1, specializationId: 1, priority: "urgent", note: "Theo dõi sau mổ" };

async function step(title, fn) {
  try {
    const result = await fn();
    console.log(`${title}\n    → ${result}`);
  } catch (error) {
    console.log(`${title}\n    → ${error.statusCode || 500} "${error.message}"`);
  }
}

(async () => {
  await migrateAndSeed({ reset: true });
  console.log("MedBook · T-02 demo với PostgreSQL thật\n");

  await step("AC-01.1 Staff thêm An vào Tim mạch (urgent)", async () => {
    const e = await waitlistService.addToWaitlist(AN, STAFF);
    return `tạo mục #${e.id}, status=${e.status}, createdBy=${e.createdBy}`;
  });

  await step("AC-01.3 Thêm An vào Tim mạch lần nữa", () => waitlistService.addToWaitlist(AN, STAFF));

  await step("AC-01.4 Mức ưu tiên \"cao lắm\"", () =>
    waitlistService.addToWaitlist({ ...AN, specializationId: 2, priority: "cao lắm" }, STAFF));

  await pool.query("insert into patients (id, name, phone) values (6, 'Bệnh nhân không TK', '0901 000 006')");
  await step("AC-01.5 Bệnh nhân có hồ sơ nhưng không có tài khoản", () =>
    waitlistService.addToWaitlist({ ...AN, patientId: 6 }, STAFF));

  await step("WL-BR-06 Thêm An vào Da liễu, bác sĩ mong muốn thuộc Tim mạch", () =>
    waitlistService.addToWaitlist({ ...AN, specializationId: 2, preferredDoctorId: 1 }, STAFF));

  await step("AC-01.2 Thêm An vào Da liễu, bác sĩ mong muốn BS. Mai (Da liễu)", async () => {
    const e = await waitlistService.addToWaitlist({ ...AN, specializationId: 2, priority: "normal", preferredDoctorId: 2 }, STAFF);
    return `tạo mục #${e.id}, preferredDoctorId=${e.preferredDoctorId}`;
  });

  await pool.query("delete from waitlist_entries where specialization_id = 1");
  await step("AC-01.3 Hai staff thêm An cùng lúc (2 yêu cầu song song)", async () => {
    const r = await Promise.allSettled([
      waitlistService.addToWaitlist(AN, STAFF),
      waitlistService.addToWaitlist(AN, STAFF),
    ]);
    return r.map((x) => (x.status === "fulfilled" ? "thành công" : `${x.reason.statusCode}`)).join(" + ");
  });

  const { rows } = await pool.query(
    `select e.id, p.name as patient, s.name as specialization, e.preferred_doctor_id as doctor,
            e.priority, e.status, e.created_by
       from waitlist_entries e join patients p on p.id = e.patient_id
       join specializations s on s.id = e.specialization_id order by e.id`,
  );
  console.log("\nĐọc lại bảng waitlist_entries trong PostgreSQL (sau demo):");
  const cols = ["id", "patient", "specialization", "doctor", "priority", "status", "created_by"];
  const cell = (v) => String(v === null ? "null" : v);
  const width = cols.map((c) => Math.max(c.length, ...rows.map((r) => cell(r[c]).length)));
  const line = (vals) => vals.map((v, i) => v.padEnd(width[i])).join(" | ");
  console.log(line(cols));
  console.log(width.map((w) => "-".repeat(w)).join("-+-"));
  rows.forEach((r) => console.log(line(cols.map((c) => cell(r[c])))));
  await pool.end();
})().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
