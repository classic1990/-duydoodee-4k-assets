// 💠 Sportcut Premium - Advanced Auth Guard System
import { auth, db, onAuthStateChanged, doc, getDoc } from './firebase-config.js';

const SUPER_ADMIN_UID = "fpjTWGXIFCYZNWIubqhUGuSFvZk1";

/**
 * Check Admin Access with Role Differentiation
 * @returns {Promise<{isSuper: boolean, isAdmin: boolean, user: object}>}
 */
export function checkAdminAccess() {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (!user) {
                console.warn("🔐 Unauthenticated: Redirecting to login...");
                window.location.href = 'login.html';
                return;
            }

            try {
                // 🎯 บูชา UID หลัก: ถ้าเป็นรหัสนี้ ให้ผ่านทันทีในฐานะ Super Admin
                if (user.uid === SUPER_ADMIN_UID) {
                    resolve({ isSuper: true, isAdmin: true, user });
                    return; 
                }

                // ตรวจสอบสิทธิ์จาก Firestore
                const userRef = doc(db, 'users', user.uid);
                const snap = await getDoc(userRef);
                
                if (!snap.exists()) {
                    console.error("🚫 Access Denied: User profile not found.");
                    window.location.href = 'index.html';
                    return;
                }

                const data = snap.data();
                const isAdmin = data.role === 'admin' || data.role === 'super-admin';

                if (!isAdmin) {
                    console.error("🚫 Access Denied: Insufficient permissions.");
                    window.location.href = 'index.html';
                    return;
                }

                if (data.status === 'banned') {
                    alert("บัญชีของคุณถูกระงับการใช้งาน");
                    window.location.href = 'index.html';
                    return;
                }

                resolve({ 
                    isSuper: data.role === 'super-admin' || user.uid === SUPER_ADMIN_UID, 
                    isAdmin: true, 
                    user 
                });

            } catch (e) {
                console.error("Auth Guard Error:", e);
                window.location.href = 'login.html';
            }
        });
    });
}
