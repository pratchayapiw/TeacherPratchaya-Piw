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

## แบบประเมินครูชาวต่างชาติ ปีการศึกษา ๒๕๖๙ (กรรมการ)

หน้า `committee.html` ใช้ให้กรรมการให้คะแนนผู้ยื่นข้อเสนอ 3 ส่วน 15 ข้อ (ส่วนที่ 1 คุณสมบัติผู้เสนอราคาและครู 40, ส่วนที่ 2 การส่งเสริมสนับสนุนกิจกรรมอื่น ๆ 30, ส่วนที่ 3 ด้านการสอน 30) ระบบคูณน้ำหนักและรวมเป็น 100 คะแนน
ผลเก็บในตาราง `fte_committee` ประธานดูสรุปตอนที่ 2 ได้ที่ `committee.html#summary` ด้วยรหัสผู้ดูแลเดียวกับแบบประเมินความพึงพอใจ (RPC `fte_get_committee`) และพิมพ์ได้โดยมีช่องลงชื่อคณะกรรมการทุกหน้า
รายชื่อกรรมการแก้ได้ภายหลังในหน้าสรุป (`fte_settings` key `committee`, RPC `fte_get_committee_members` / `fte_save_committee_members`) ผลที่บันทึกผูกกับลำดับ "คนที่ N"
