/**
 * 🛡️ AUTH GUARD MASTER ENGINE (STABLE)
 * จัดการสิทธิ์การเข้าถึงส่วนแอดมิน (ภาษาไทย 100%)
 */
import { auth, db, doc, getDoc, onAuthStateChanged } from './firebase-config.js';
import { UI } from './ui.js';

/**
 * 🕵️ ตรวจสอบสิทธิ์แอดมิน
 */
export const checkAdminAccess = () => {
    return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            unsubscribe(); // ป้องกันการทำงานซ้ำ
            
            if (!user) {
                window.location.href = '/login.html';
                return resolve(null);
            }

            try {
                // ดึงข้อมูลสิทธิ์จาก Firestore
                const userSnap = await getDoc(doc(db, 'users', user.uid));
                const userData = userSnap.exists() ? userSnap.data() : null;

                if (userData && (userData.role === 'admin' || userData.role === 'super-admin')) {
                    console.log("✅ Admin Access Granted");
                    return resolve({ user, role: userData.role });
                } else {
                    console.error("❌ Access Denied");
                    alert("คุณไม่มีสิทธิ์เข้าถึงส่วนนี้");
                    window.location.href = '/index.html';
                    return resolve(null);
                }
            } catch (error) {
                console.error("Auth Guard Error:", error);
                window.location.href = '/login.html';
                return resolve(null);
            }
        });
    });
};
