/**
 * 💠 DUYDOODEE API ENGINE - PRO MASTER EDITION (CLEAN & FAST)
 * จัดการข้อมูล Firestore: ลีก, ทีม, รูปภาพ (ภาษาไทย 100%)
 */
import { db, collection, getDocs, getDoc, doc, query, where, orderBy } from './firebase-config.js';

/**
 * 🏆 ดึงข้อมูลลีกทั้งหมด
 */
export const fetchLeagues = async () => {
    try {
        const q = query(collection(db, 'leagues'), orderBy('order', 'asc'));
        const snap = await getDocs(q);
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) {
        console.error("🚨 FETCH_LEAGUES:", e);
        return [];
    }
};

/**
 * 🏟️ ดึงข้อมูลทีม (ระบุลีกหรือไม่ก็ได้)
 */
export const fetchTeams = async (leagueId = null) => {
    try {
        let q = leagueId 
            ? query(collection(db, 'teams'), where('leagueId', '==', leagueId))
            : query(collection(db, 'teams'));
        
        const snap = await getDocs(q);
        const teams = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        
        // เรียงลำดับชื่อทีมภาษาไทย (A-Z)
        return teams.sort((a, b) => (a.nameTh || a.name || "").localeCompare(b.nameTh || b.name || ""));
    } catch (e) {
        console.error("🚨 FETCH_TEAMS:", e);
        return [];
    }
};

/**
 * 🖼️ ดึงข้อมูลรูปภาพนักเตะ/ทรัพยากร
 */
export const fetchImages = async (teamId) => {
    try {
        const q = query(collection(db, 'images'), where('teamId', '==', teamId), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) {
        console.error("Fetch Images Error:", e);
        return [];
    }
};

/**
 * 🔎 ดึงข้อมูลลีกรายตัว
 */
export const fetchLeagueById = async (id) => {
    try {
        const snap = await getDoc(doc(db, 'leagues', id));
        return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (e) { return null; }
};

/**
 * 🔎 ดึงข้อมูลทีมรายตัว
 */
export const fetchTeamById = async (id) => {
    try {
        const snap = await getDoc(doc(db, 'teams', id));
        return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (e) { return null; }
};
