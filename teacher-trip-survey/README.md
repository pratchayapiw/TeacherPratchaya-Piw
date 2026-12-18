# แบบสำรวจครูที่ประสงค์ร่วมเดินทางทัศนศึกษาต่างประเทศ

- ลิงก์ผู้ตอบ: https://pratchayapiw.github.io/TeacherPratchaya-Piw/teacher-trip-survey/
- หน้าสรุปผล: https://pratchayapiw.github.io/TeacherPratchaya-Piw/teacher-trip-survey/?admin (รหัสผู้ดูแลเดียวกับแบบประเมินครูต่างชาติ)
- ข้อมูลเก็บใน Supabase ตาราง `tt_responses` (RLS เปิด ไม่มี policy) เขียนผ่าน RPC `tt_submit(d jsonb)` อ่านผ่าน `tt_get_all(p)` ที่ตรวจรหัสด้วย `fte_check`
- PDPA: ไม่เก็บเลขหนังสือเดินทาง/เลขบัตรประชาชน/รายละเอียดสุขภาพ เก็บเพียงเดือน-ปีหมดอายุพาสปอร์ต และ มี/ไม่มี ข้อจำกัดสุขภาพ; ต้องติ๊กยินยอมก่อนส่ง
- หน้าสรุปนับคำตอบล่าสุดของแต่ละชื่อ (ส่งซ้ำ = แก้ไข)
