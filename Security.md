# 🛡️ DUYDOODEE Security Protocol

ระบบความปลอดภัยของ DUYDOODEE ถูกออกแบบด้วยสถาปัตยกรรม **Layered Defense** โดยใช้ Firebase Auth และ Firestore Security Rules เป็นแกนหลัก

## 1. การจัดการสิทธิ์ (Role-Based Access Control)

ระบบแบ่งระดับสิทธิ์ผู้ใช้ออกเป็น 4 ระดับ:

- **Master (Root):** กำหนดผ่าน UID โดยตรงใน Rules (`fpjTW...`) มีสิทธิ์สูงสุดในการเขียน/ลบทุก Collection
- **Super Admin:** สมาชิกที่มีฟิลด์ `role: 'super-admin'` สามารถจัดการข้อมูลและสิทธิ์ผู้ใช้อื่นได้
- **Admin (Staff):** สมาชิกที่มีฟิลด์ `role: 'admin'` สามารถเพิ่ม/แก้ไข/ลบ ข้อมูลทีมและรูปภาพได้
- **Member / VIP:** อ่านข้อมูลได้อย่างเดียว (Read-only) และจัดการโปรไฟล์ตัวเองได้

## 2. กฎการเข้าถึงข้อมูล (Firestore Rules)

### 🏆 Public Content (`leagues`, `teams`, `images`)

- **Read:** อนุญาตให้ทุกคนเข้าถึงได้ (Public) เพื่อรองรับการทำ SEO และการใช้งานทั่วไป
- **Write:** เฉพาะผู้ใช้ที่มีสิทธิ์ `isMaster()` หรือ `isStaff()` เท่านั้น

### 👤 User Profiles (`users`)

- **Read/Update:** เฉพาะเจ้าของบัญชี (Owner) หรือ Master เท่านั้น
- **Delete:** สงวนสิทธิ์ไว้ให้ Master เท่านั้น เพื่อป้องกันการลบข้อมูลสำคัญ

## 3. มาตรการป้องกันเหตุขัดข้อง

- **Banned Status:** ผู้ใช้ที่มีฟิลด์ `status: 'banned'` จะถูกระงับสิทธิ์การเขียนข้อมูลทันทีผ่านฟังก์ชัน `isStaff()`
- **Audit Logging:** ทุกการกระทำที่สำคัญจะถูกบันทึกลงใน `admin_audit_logs` ผ่าน Cloud Functions

## 4. ข้อควรระวัง (Critical Warnings)
>
> [!CAUTION]
> **Hardcoded Master UID:** ในไฟล์ `firestore.rules` มีการระบุ UID ของเจ้าของระบบโดยตรง หากมีการเปลี่ยนบัญชีผู้ดูแลสูงสุด ต้องอัปเดต UID ใน Rules ทันที

---
© 2026 **DUYDOODEE STUDIO** | Internal Security Document
