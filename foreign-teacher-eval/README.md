# แบบประเมินนิเทศการสอนและความพึงพอใจต่อครูต่างชาติ

หน้าเว็บ: https://pratchayapiw.github.io/TeacherPratchaya-Piw/foreign-teacher-eval/

- ผู้ประเมิน (นักเรียน / ผู้บริหาร ครูและบุคลากร) เปิดลิงก์แล้วกรอกได้เลย ไม่ต้องล็อกอิน
- คำตอบเก็บใน Supabase project `verify Evaluation` ตาราง `fte_responses`
- ผู้ดูแลดูสรุปผลได้จากลิงก์ "สำหรับผู้ดูแล: ดูสรุปผล" ท้ายหน้า แล้วใส่รหัสผู้ดูแล
- ผู้ใช้ทั่วไปส่งคำตอบได้อย่างเดียว อ่านคำตอบของคนอื่นไม่ได้ (RLS) การอ่านสรุปและแก้รายชื่อครูต้องใช้รหัส ตรวจในฟังก์ชัน `fte_get_all` / `fte_save_teachers`

## เปลี่ยนรหัสผู้ดูแล
รันใน SQL Editor ของ project `verify Evaluation`:

```sql
update public.fte_settings
set value = to_jsonb(extensions.crypt('รหัสใหม่', extensions.gen_salt('bf')))
where key = 'passhash';
```
