# 📑 Project Specification: DUYVISION (4K Football Assets Platform)
**Version:** 2.5.0 (Royal Sport Edition)
**Tech Stack:** HTML5, Tailwind CSS, Vanilla JavaScript (ES6 Modules), Firebase v10+

---

## 1. การตั้งค่าระบบฐานข้อมูล (Backend & Database)
โปรเจคนี้ใช้ **Firebase** เป็นหัวใจหลักในการจัดการข้อมูลทั้งหมด

### 🔑 1.1 การเชื่อมต่อ (Firebase Configuration)
ไฟล์: `js/firebase-config.js`
โปรแกรมเมอร์ต้องสร้างโปรเจคบน Firebase Console และคัดลอก SDK Config มาใส่:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```
*ต้องใช้ Firebase SDK version 10 แบบ Modular (import { initializeApp } ...)*

### 🗄️ 1.2 โครงสร้างคอลเลกชัน (Firestore Collections)
1.  **`leagues`**: เก็บข้อมูลลีค
    *   `id` (String): ID ของลีค (เช่น premier-league)
    *   `name` (String): ชื่อภาษาอังกฤษ
    *   `nameTh` (String): ชื่อภาษาไทย
    *   `country` (String): ประเทศ
2.  **`teams`**: เก็บข้อมูลสโมสร
    *   `id` (String): ID ของทีม
    *   `leagueId` (String): ID ของลีคที่สังกัด
    *   `name` (String): ชื่อภาษาอังกฤษ
    *   `nameTh` (String): ชื่อภาษาไทย
    *   `logoUrl` (String): ลิงก์รูปโลโก้
    *   `color` (String): สีประจำทีม (Hex code เช่น #ff0000)
3.  **`images`**: เก็บข้อมูลรูปนักเตะ (ทรัพยากรหลัก)
    *   `playerName` (String): ชื่อนักเตะ
    *   `teamId` (String): ID ของทีม
    *   `type` (String): ประเภท (Portrait, Action, Logo)
    *   `imageUrl` (String): ลิงก์รูปภาพ (4K)
    *   `createdAt` (Timestamp): วันที่อัปโหลด
4.  **`users`**: เก็บข้อมูลสมาชิก
    *   `uid`, `email`, `displayName`, `role` (super-admin, admin, member), `status` (active, banned)

---

## 2. ระบบความปลอดภัย (Security Rules)
ไฟล์: `firestore.rules`
**สำคัญมาก:** ป้องกันฐานข้อมูลพังด้วยกฎที่ตรวจสอบ UID ของแอดมินสูงสุดโดยตรง

```javascript
function isMaster() {
  return request.auth != null && (request.auth.uid == "fpjTWGXIFCYZNWIubqhUGuSFvZk1");
}
// สิทธิ์แอดมินผู้ช่วย
function isStaff() {
  return exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}
```

---

## 3. งานออกแบบและ UI (UI/UX Design Specs)
### 🎨 3.1 สีและฟอนต์ (Theming)
*   **Background:** Deep Obsidian (#0a0b10) พร้อมเอฟเฟกต์ **Mesh Gradient** (สี Crimson Red และ Gold หมุนวนเบลอๆ)
*   **Primary Color:** Empire Gold (#D4AF37)
*   **Secondary Color:** Royal Crimson (#DC143C)
*   **Typography:**
    *   Headings: **Montserrat** (หนาพิเศษ 900)
    *   Body/Thai: **Kanit** (ทันสมัย ไม่มีหัว)
    *   *ขนาดฟอนต์:* Body พื้นฐาน 16px, หัวข้อหลัก 8rem-10rem (Desktop)

### 📱 3.2 องค์ประกอบ (Components)
*   **Glassmorphism Cards:** การ์ดต้องมีความโปร่งแสง (`backdrop-blur-xl`), ขอบบาง 1px, และมีเงาเรืองแสง (Glow) เมื่อ Hover
*   **Bento Grid:** การจัดวางแบบตารางที่ยืดหยุ่น (Mobile: 1-2 คอลัมน์, Desktop: 5 คอลัมน์)

---

## 4. ระบบการทำงานหลัก (Logic & Functions)
### 🚀 4.1 ระบบอัปโหลดมวลชน (Bulk URL Factory)
*   รับข้อมูลจาก `textarea` โดยแยกหนึ่งลิงก์ต่อหนึ่งบรรทัด
*   ใช้ `writeBatch` ของ Firestore เพื่อเขียนข้อมูลหลายรายการพร้อมกัน (Atomically) เพื่อประสิทธิภาพ
*   ต้องมีระบบ Auto-Fix ลิงก์ (เช่น แก้ลิงก์ ImgBB จากรูปย่อเป็นรูปเต็มอัตโนมัติ)

### 🏗️ 4.2 ระบบ UI Engine (`js/ui.js`)
*   ต้องแยกส่วน Navbar และ Sidebar ออกมาเป็นโมดูลเพื่อให้เรียกใช้ซ้ำได้
*   ระบบ Navbar ต้องเปลี่ยนความโปร่งใสอัตโนมัติตามระยะการ Scroll

### 🖼️ 4.3 ระบบแสดงผลรูปภาพ
*   ใช้ `onerror` ในแท็ก `<img>` เพื่อให้แสดงโลโก้สำรองเสมอหากลิงก์รูปพัง
*   ระบบดาวน์โหลดต้องใช้การสร้าง `Blob` เพื่อบังคับให้ Browser ดาวน์โหลดไฟล์แทนการเปิดรูปในแท็บใหม่

---

## 5. วิธีการติดตั้งและรันโปรเจค (Deployment)
1.  **Frontend:** วางไฟล์ HTML, CSS, JS ไว้ในโฟลเดอร์ `public/`
2.  **Hosting:** แนะนำ Firebase Hosting
3.  **Command:**
    *   `firebase deploy --only hosting` (ส่งหน้าเว็บขึ้นออนไลน์)
    *   `firebase deploy --only firestore:rules` (อัปเดตสิทธิ์ความปลอดภัย)

---

**คำแนะนำสำหรับโปรแกรมเมอร์:** 
> "ห้ามเปลี่ยนโครงสร้างการดึงข้อมูลจาก `api.js` และให้คงระบบ `LEAGUE_ASSETS` แบบ Hardcode ไว้ใน `app.js` เพื่อความเสถียรสูงสุดตามที่เจ้าของโปรเจคต้องการ การปรับปรุงให้เน้นที่การตกแต่ง CSS และความลื่นไหลของอนิเมชันเท่านั้น"
