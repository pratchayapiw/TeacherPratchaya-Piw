# โหวตโปรแกรมทัศนศึกษา กวางโจว–เซินเจิ้น (โปรแกรม A / B / C)

- ลิงก์โหวต: https://pratchayapiw.github.io/TeacherPratchaya-Piw/trip-vote/
- หน้าสรุปผล: https://pratchayapiw.github.io/TeacherPratchaya-Piw/trip-vote/?admin (รหัสผู้ดูแลเดียวกับแบบประเมินครูต่างชาติ)
- ข้อมูลเก็บใน Supabase ตาราง `tv_votes` (RLS เปิด ไม่มี policy) เขียนผ่าน RPC `tv_submit(d jsonb)` อ่านผ่าน `tv_get_all(p)` ที่ตรวจรหัสด้วย `fte_check`
- หน้าสรุปนับคำตอบล่าสุดต่อชื่อ+ชั้น/ตำแหน่ง
- โปรแกรม A/B/C เป็นโปรแกรมทัวร์ตัวอย่างจากตลาด ใช้เทียบเส้นทางและราคาเท่านั้น
- หน้านำเสนอ: https://pratchayapiw.github.io/TeacherPratchaya-Piw/trip-vote/present.html (ภาพสไลด์ + PDF + บัตรลงคะแนน)
