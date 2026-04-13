# 💠 DUYดูDEE - Enterprise Resource Archive
> แพลตฟอร์มบริหารจัดการทรัพยากรกราฟิกฟุตบอลระดับพรีเมียม (Midnight Sapphire & Aggressive Cinematic Edition)

## 🌟 ภาพรวมโปรเจกต์ (System Overview)
**DUYดูDEE** คือนิยามใหม่ของคลังข้อมูลกราฟิก (Asset Management Platform) ที่ถูกวิศวกรรมขึ้นมาเพื่อความเป็นเลิศ (Excellence) และความปลอดภัยสูงสุด (Maximum Security) 

ด้วยดีไซน์แบบ **"Deep Midnight Sapphire"** และ **"Aggressive Cinematic"** (โทนน้ำเงินลึกตัดด้วยขอบนีออนเรืองแสง) ทำให้ระบบดูดุดัน ล้ำสมัยเสมือนเทอร์มินัลควบคุมยานอวกาศ (Command Center) 

## 🛡️ Enterprise-Grade Security (ระบบความปลอดภัยสูงสุด)
ระบบถูกยกระดับการป้องกันผ่าน **Firestore Security Shield** ร่วมกับ **RBAC (Role-Based Access Control)** ที่ถูกตรวจสอบอย่างเข้มงวด:
1. **Super Admin (เจ้าของระบบ):** มีอำนาจสูงสุด สามารถเข้าถึงหน้า `System Engine` และจัดการยศสมาชิกได้ทั้งหมด
2. **Admin (แอดมินผู้ช่วย):** สามารถเพิ่ม/แก้ไขรูปภาพ และจัดการลีค/ทีมได้ แต่ **"ถูกล็อค"** ไม่ให้เข้าถึงคำสั่งอันตราย (เช่น การลบฐานข้อมูลทั้งหมด)
3. **VIP Authority:** สมาชิกสิทธิ์พิเศษ (เตรียมพร้อมสำหรับระบบ 8K Download)
4. **Member (สมาชิกทั่วไป):** สิทธิ์ระดับพื้นฐาน
5. **Ban System:** ระบบระงับสิทธิ์เฉียบพลัน (Instant Ban) หากผู้ใช้งานถูกเปลี่ยนสถานะเป็น `banned` ระบบจะบังคับให้ออกจากเซสชัน (Force Logout) และบล็อกการเขียนข้อมูลผ่าน Firestore Rules ทันที

## 🚀 ฟีเจอร์หลักของระบบ (Core Features)
*   **Immersive Navigation:** เมนูค้นหาอัจฉริยะ (Smart Search Dropdown) สำหรับทีมและลีค พร้อมจุดสี (Theme Dot) ประจำสโมสร
*   **Dynamic Theme Injector:** ระบบดึง "สีประจำสโมสร" (HEX Color) มาจากฐานข้อมูล และนำมาเรนเดอร์เป็นแสงเรือง (Glow) รอบการ์ดและโลโก้หน้าเว็บโดยอัตโนมัติ
*   **Hybrid Authentication:** รองรับการเข้าสู่ระบบ/สมัครสมาชิกผ่าน **อีเมล+รหัสผ่าน** และการยืนยันตัวตนแบบด่วนด้วย **Google Account**
*   **Safeguarded Admin Zone:** การแยกหน้าจอควบคุมฐานข้อมูล (`admin-system.html`) ออกจากการจัดการรูปภาพทั่วไป (`admin-manage.html`) เพื่อป้องกัน Human Error
*   **Cinematic Hover FX:** เอฟเฟกต์รูปภาพ 3D ป๊อปอัพ (3D Elevation) และขอบเรืองแสงที่โต้ตอบเมื่อวางเมาส์ ช่วยยกระดับ UX ให้รู้สึก "แพง" ในทุกการสัมผัส

## 📁 โครงสร้างโปรเจกต์ระดับองค์กร (Project Architecture)
```
public/
├── css/             # ไฟล์สไตล์หลัก (Midnight Sapphire Theme)
├── js/              # JavaScript Modules & Firebase Protocol
├── assets/          # ทรัพยากรภาพ (โลโก้, แบนเนอร์)
│
├── index.html       # Public Sector (หน้าแรก)
├── league.html      # Domain Sector (หน้าเลือกลีค)
├── team.html        # Artifacts Sector (หน้ารูปภาพ 4K)
├── login.html       # Secure Protocol (หน้าเข้าสู่ระบบ)
├── profile.html     # User Authority (หน้าโปรไฟล์/สิทธิ์)
│
├── admin-manage.html# Admin: แผงควบคุมและรายการทรัพยากร
├── admin-upload.html# Admin: ฟอร์มอัปโหลดทรัพยากร (พร้อม Color Picker)
├── admin-users.html # Super Admin: ศูนย์ควบคุมบุคคลากรและการแบน
└── admin-system.html# Super Admin: ห้องวิศวกรรมระบบ (Sync/Purge)
```

## 🛠 การติดตั้งและการจำลองเซิร์ฟเวอร์ (Local Emulation)
การรันเพื่อทดสอบระบบและ UI อย่างสมบูรณ์แบบบนเครื่อง:
1. ติดตั้ง Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. รัน Local Server (แนะนำให้ใช้พอร์ตมาตรฐานของ Firebase):
   ```bash
   firebase serve
   ```
   หรือรันผ่าน `npm run dev` (หากมีการตั้งค่า `package.json` ไว้)

## 🚢 โปรโตคอลการดีพลอย (Master Deployment Protocol)
โปรเจกต์นี้มาพร้อมสคริปต์การปล่อยระบบขึ้น Production อัตโนมัติ (`deploy.ps1`) ซึ่งจะทำการอัปโหลดทั้ง **หน้าเว็บ** และ **กฎความปลอดภัย (Security Rules)** เพื่อไม่ให้ลืมตั้งค่าความปลอดภัย

**วิธีใช้งาน:**
เปิด Terminal (PowerShell) ในแฟ้มงาน แล้วพิมพ์:
```powershell
.\deploy.ps1
```
*(ระบบจะทำ System Check, Deploy Firestore Rules, และ Deploy Hosting ให้ตามลำดับ พร้อมสีสันแสดงสถานะ)*

---
© 2026 DUYดูDEE. **System Engineered for Excellence.** All protocols secure.
