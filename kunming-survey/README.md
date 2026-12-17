# แบบสำรวจผู้ร่วมเดินทางทัศนศึกษาคุนหมิง (ออกค่าใช้จ่ายเอง)

- ลิงก์ผู้ตอบ: https://pratchayapiw.github.io/TeacherPratchaya-Piw/kunming-survey/
- หน้าสรุปผล: https://pratchayapiw.github.io/TeacherPratchaya-Piw/kunming-survey/?admin (ใช้รหัสผู้ดูแลเดียวกับแบบประเมินครูต่างชาติ)
- ข้อมูลเก็บใน Supabase ตาราง `ks_responses` (RLS เปิด ไม่มี policy) เขียนผ่าน RPC `ks_submit(d jsonb)` อ่านผ่าน `ks_get_all(p)` ที่ตรวจรหัสด้วย `fte_check`
- ไม่เก็บเลขหนังสือเดินทางและรายละเอียดสุขภาพ
- แก้ราคาที่แสดง: แก้ข้อความใน `<b id="priceTxt">` ของ index.html
