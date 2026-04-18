/**
 * 🛠️ ADMIN MANAGE CONTROLLER - MASTER EDITION
 * จัดการหน้าแดชบอร์ดหลัก (สะอาด, คลิกติด, ภาษาไทย 100%)
 */
import { db, doc, updateDoc, deleteDoc, collection, getDocs, query, orderBy } from './firebase-config.js';
import { checkAdminAccess } from './auth-guard.js';
import { UI } from './ui.js';

let assets = [];
let teams = {};

async function init() {
    // 🛡️ เช็คสิทธิ์และเริ่มต้น Sidebar
    const authData = await checkAdminAccess();
    if (!authData) return;
    UI.initAdminSidebar(authData.user);

    await loadData();
    setupEventListeners();
}

async function loadData() {
    UI.showLoader(true);
    try {
        // 1. ดึงข้อมูลสโมสร
        const teamSnap = await getDocs(collection(db, 'teams'));
        teamSnap.forEach(d => teams[d.id] = d.data());

        // 2. ดึงข้อมูลทรัพยากร
        const assetSnap = await getDocs(query(collection(db, 'images'), orderBy('createdAt', 'desc')));
        assets = assetSnap.docs.map(d => ({ id: d.id, ...d.data() }));

        updateStats();
        renderAssetsTable(assets);
        
        document.getElementById('table-loader')?.classList.add('hidden');
    } catch (e) {
        console.error("Load Data Error:", e);
        UI.toast("ไม่สามารถเชื่อมต่อฐานข้อมูลได้", "error");
    } finally {
        UI.showLoader(false);
    }
}

function updateStats() {
    const statAssets = document.getElementById('stat-assets');
    const statDownloads = document.getElementById('stat-downloads');
    if (statAssets) statAssets.innerText = assets.length.toLocaleString();
    if (statDownloads) statDownloads.innerText = assets.reduce((a, b) => a + (b.downloadCount || 0), 0).toLocaleString();
}

function renderAssetsTable(data) {
    const columns = [
        {
            key: 'playerName',
            render: (a) => `
                <div class="flex items-center gap-4">
                    <img src="${UI.getSafeUrl(a.url || a.imageUrl)}" class="w-12 h-16 object-contain bg-white/5 rounded-xl border border-white/5" onerror="this.src='/assets/logo/logo.png'">
                    <div>
                        <p class="font-black text-sm text-white uppercase tracking-tight">${a.playerName || "ไม่ระบุชื่อ"}</p>
                        <p class="text-[9px] text-brand-cyan/50 font-bold uppercase">รหัส: ${a.id.substring(0,8)}</p>
                    </div>
                </div>
            `
        },
        {
            key: 'teamId',
            className: 'p-8 text-sm font-bold text-white/40',
            render: (a) => {
                const team = teams[a.teamId];
                return team ? (team.nameTh || team.name) : 'ไม่ทราบสโมสร';
            }
        }
    ];

    const actions = [
        { icon: 'edit-3', handler: 'editAsset', className: 'hover:text-brand-cyan' },
        { icon: 'trash-2', handler: 'deleteAsset', className: 'hover:text-rose-500' }
    ];

    UI.renderTable('assets-table-body', data, columns, actions);
}

function setupEventListeners() {
    UI.initSearch('search-input', (query) => {
        const filtered = assets.filter(a => 
            (a.playerName || "").toLowerCase().includes(query) ||
            (teams[a.teamId]?.nameTh || "").toLowerCase().includes(query) ||
            (teams[a.teamId]?.name || "").toLowerCase().includes(query)
        );
        renderAssetsTable(filtered);
    });

    const editForm = document.getElementById('edit-form');
    if (editForm) {
        editForm.onsubmit = async (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-id').value;
            const newName = document.getElementById('edit-name').value.toUpperCase();
            
            UI.showLoader(true);
            try {
                await updateDoc(doc(db, 'images', id), { playerName: newName, updatedAt: new Date() });
                UI.toast("บันทึกการแก้ไขสำเร็จ");
                document.getElementById('edit-modal').classList.add('hidden');
                await loadData();
            } catch (error) {
                UI.toast("ล้มเหลวในการบันทึก", "error");
            } finally {
                UI.showLoader(false);
            }
        };
    }
}

// 🌐 บังคับให้เป็น Global สำหรับ HTML
window.editAsset = (id) => {
    const a = assets.find(x => x.id === id);
    if (!a) return;
    document.getElementById('edit-id').value = a.id;
    document.getElementById('edit-name').value = a.playerName;
    document.getElementById('edit-modal').classList.remove('hidden');
};

window.deleteAsset = async (id) => {
    if (confirm("ยืนยันการลบทรัพยากรนี้?")) {
        UI.showLoader(true);
        try {
            await deleteDoc(doc(db, 'images', id));
            UI.toast("ลบข้อมูลสำเร็จ");
            await loadData();
        } catch (error) {
            UI.toast("ไม่สามารถลบได้", "error");
        } finally {
            UI.showLoader(false);
        }
    }
};

window.closeModal = (id) => document.getElementById(id).classList.add('hidden');

init();
