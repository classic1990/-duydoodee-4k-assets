// 💠 Sportcut Premium - Centralized API Service
import { db, collection, getDocs, doc, getDoc, query, where, orderBy, limit } from './firebase-config.js';

/**
 * Leagues API
 */
export async function fetchLeagues() {
    const q = query(collection(db, 'leagues'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Teams API
 */
export async function fetchTeams(leagueId = null) {
    let q = collection(db, 'teams');
    if (leagueId) {
        q = query(q, where('leagueId', '==', leagueId));
    }
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Assets (Images) API
 */
export async function fetchAssets(options = {}) {
    const { teamId, limitCount = 50 } = options;
    let q = collection(db, 'images');
    
    if (teamId) {
        q = query(q, where('teamId', '==', teamId), orderBy('createdAt', 'desc'), limit(limitCount));
    } else {
        q = query(q, orderBy('createdAt', 'desc'), limit(limitCount));
    }
    
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * User Registry API
 */
export async function fetchUsers() {
    const q = query(collection(db, 'users'), orderBy('lastLogin', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
