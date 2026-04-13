// 💠 Sportcut Elite Console - Refactored Master Logic
import { db, storage, doc, updateDoc, deleteDoc, ref, deleteObject } from './firebase-config.js';
import { fetchAssets, fetchUsers, fetchLeagues, fetchTeams } from './api.js';
import { checkAdminAccess } from './auth-guard.js';
import { UI } from './ui.js';

// State
let allAssets = [];
let allLeagues = [];
let allTeams = [];
let allUsers = [];
let userRole = { isSuper: false };

const assetGrid = document.getElementById('asset-grid');
const userTable = document.getElementById('user-table-body');

async function init() {
    UI.showLoader(true);
    try {
        userRole = await checkAdminAccess();
        setupTabs();

        // Parallel Data Loading
        const [lData, tData, aData] = await Promise.all([
            fetchLeagues(),
            fetchTeams(),
            fetchAssets()
        ]);
        
        allLeagues = lData;
        allTeams = tData;
        allAssets = aData;

        populateLeagueFilter();
        renderAssets();

        // Global Listeners
        document.getElementById('search-input').addEventListener('input', debounce(() => renderAssets(), 250));
        document.getElementById('league-filter').onchange = () => renderAssets();

    } catch (e) { 
        console.error("Master Console Init Failed:", e);
    } finally { 
        UI.showLoader(false); 
        if (window.lucide) lucide.createIcons(); 
    }
}

function setupTabs() {
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(btn => {
        btn.onclick = () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
            document.getElementById(`tab-${btn.dataset.tab}`).classList.remove('hidden');
            if (btn.dataset.tab === 'users') loadUsers();
        };
    });
}

function renderAssets() {
    const term = document.getElementById('search-input').value.toLowerCase();
    const lId = document.getElementById('league-filter').value;

    let filtered = allAssets;
    
    // 🧹 กรองข้อมูลตัวอย่างเก่าๆ ออก (Wolverhampton, Wolfsburg, West Ham)
    // โดยเก็บเฉพาะที่ขึ้นต้นด้วย BULK_ASSET หรือข้อมูลใหม่ที่คุณอัพโหลด
    filtered = filtered.filter(a => {
        const isBulk = a.playerName?.startsWith('BULK_ASSET_');
        const isTeamUserUploaded = a.teamId === 'arsenal' || a.teamId === 'manchester-united'; // ทีมที่คุณระบุว่าอัพโหลดแล้ว
        const isOldExample = a.playerName?.includes('Wolverhampton') || a.playerName?.includes('Wolfsburg') || a.playerName?.includes('West Ham');
        
        return isBulk || isTeamUserUploaded || !isOldExample;
    });

    if (term) filtered = filtered.filter(a => a.playerName?.toLowerCase().includes(term));
    if (lId !== 'all') {
        const teamsInLeague = allTeams.filter(t => t.leagueId === lId).map(t => t.id);
        filtered = filtered.filter(a => teamsInLeague.includes(a.teamId));
    }

    assetGrid.innerHTML = '';
    filtered.forEach(asset => {
        const team = allTeams.find(t => t.id === asset.teamId);
        const card = document.createElement('div');
        card.className = 'asset-card animate-fade';
        
        card.innerHTML = `
            <div class="relative group">
                <img src="${asset.imageUrl || 'assets/logo/logo.png'}" class="w-full aspect-[3/4] object-cover" onerror="UI.handleBrokenImage(this)">
                <div class="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                    <button class="btn btn-primary !py-1 !px-3 text-[10px] edit-btn" data-id="${asset.id}">แก้ไข</button>
                    <button class="text-[10px] font-bold text-rose-500 hover:text-rose-400 delete-btn" data-id="${asset.id}" data-path="${asset.storagePath}">ลบ</button>
                </div>
            </div>
            <div class="p-3 bg-white/[0.02]">
                <h3 class="text-[11px] font-bold truncate uppercase text-white">${asset.playerName || 'Unknown'}</h3>
                <p class="text-[9px] text-slate-500 font-medium uppercase mt-0.5 truncate">${team?.nameTh || team?.name || 'สโมสรนิรนาม'}</p>
            </div>
        `;
        assetGrid.appendChild(card);
    });

    document.querySelectorAll('.edit-btn').forEach(b => b.onclick = (e) => window.location.href = `admin-upload.html?id=${e.target.dataset.id}`);
    document.querySelectorAll('.delete-btn').forEach(b => b.onclick = (e) => handleDeleteAsset(e.target.dataset));
}

async function loadUsers() {
    if (!userRole.isSuper) return;
    UI.showLoader(true);
    try {
        allUsers = await fetchUsers();
        userTable.innerHTML = '';
        allUsers.forEach(u => {
            const tr = document.createElement('tr');
            const role = u.role || 'member';
            tr.innerHTML = `
                <td>
                    <div class="flex items-center gap-3">
                        <img src="${u.photoURL}" class="w-8 h-8 rounded-full border border-white/10" onerror="this.src='assets/logo/logo.png'">
                        <div class="flex flex-col">
                            <span class="font-bold text-[12px] text-white">${u.displayName || 'No Name'}</span>
                            <span class="text-[9px] text-slate-600">${u.email}</span>
                        </div>
                    </div>
                </td>
                <td><span class="badge ${role === 'admin' ? 'badge-blue' : (role === 'vip' ? 'badge-gold' : 'badge-blue opacity-30')}">${role.toUpperCase()}</span></td>
                <td class="text-[10px] text-slate-500 font-mono">${u.lastLogin?.toDate ? u.lastLogin.toDate().toLocaleString('th-TH') : 'N/A'}</td>
                <td class="text-right">
                    <button class="text-[10px] font-bold text-blue-500 hover:underline toggle-role" data-id="${u.id}" data-role="${role}">เปลี่ยนสิทธิ์</button>
                </td>
            `;
            userTable.appendChild(tr);
        });
        document.querySelectorAll('.toggle-role').forEach(b => b.onclick = (e) => handleToggleRole(e.target.dataset));
    } catch (e) { console.error(e); }
    finally { UI.showLoader(false); }
}

async function handleToggleRole(data) {
    const newRole = data.role === 'vip' ? 'member' : 'vip';
    UI.showLoader(true);
    try {
        await updateDoc(doc(db, 'users', data.id), { role: newRole });
        await loadUsers();
    } catch (e) { alert(e.message); }
    finally { UI.showLoader(false); }
}

async function handleDeleteAsset(data) {
    if (!confirm('ยืนยันการลบไฟล์ภาพถาวร?')) return;
    UI.showLoader(true);
    try {
        if (data.path) await deleteObject(ref(storage, data.path));
        await deleteDoc(doc(db, 'images', data.id));
        allAssets = allAssets.filter(a => a.id !== data.id);
        renderAssets();
    } catch (e) { alert(e.message); }
    finally { UI.showLoader(false); }
}

function populateLeagueFilter() {
    const filter = document.getElementById('league-filter');
    allLeagues.forEach(l => {
        const opt = document.createElement('option');
        opt.value = l.id; opt.innerText = l.name;
        filter.appendChild(opt);
    });
}

function debounce(f, w) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), w); }; }

init();
