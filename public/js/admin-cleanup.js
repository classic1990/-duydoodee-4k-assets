/**
 * 🧹 ADMIN CLEANUP CONTROLLER
 * จัดการสุขอนามัยข้อมูล (ภาษาไทย 100%)
 * สะอาด | ทรงพลัง | ล้างแคชเสีย
 */
import { db, doc, deleteDoc, collection, getDocs } from './firebase-config.js';
import { UI } from './ui.js';
import { checkAdminAccess } from './auth-guard.js';

let allAssets = [];

async function init() {
    try {
        const authData = await checkAdminAccess();
        if (!authData) return;
        
        UI.initAdminSidebar(authData.user);
        
        // โหลดข้อมูลพื้นฐานเพื่อแสดงสถิติเบื้องต้น
        UI.showLoader(true);
        const snap = await getDocs(collection(db, 'images'));
        allAssets = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        
        const totalEl = document.getElementById('total-assets');
        if (totalEl) totalEl.innerText = allAssets.length.toLocaleString();
        
        setupEventListeners();
    } catch (error) {
        console.error("Init Error:", error);
    } finally {
        UI.showLoader(false);
    }
}

function setupEventListeners() {
    const scanBtn = document.getElementById('start-scan-btn');
    if (scanBtn) {
        scanBtn.onclick = () => window.startSanitation();
    }
}

function renderCleanupTable(data) {
    const columns = [
        {
            key: 'playerName',
            render: (a) => `
                <p class="font-bold text-sm text-white">${a.playerName}</p>
                <p class="text-[9px] text-white/20 uppercase tracking-widest">ID: ${a.id}</p>
            `
        },
        {
            key: 'reason',
            render: (a) => `<span class="px-3 py-1 bg-rose-500/10 text-rose-500 rounded-full text-[9px] font-black uppercase">${a.reason}</span>`
        }
    ];

    const actions = [
        { icon: 'trash-2', handler: 'deleteIssue', className: 'hover:text-rose-500' }
    ];

    UI.renderTable('cleanup-table-body', data, columns, actions);
}

// 🌐 Global Functions
window.startSanitation = async () => {
    UI.showLoader(true);
    try {
        const broken = [];
        const duplicates = [];
        const seenUrls = new Set();

        for (const asset of allAssets) {
            const url = asset.url || asset.imageUrl;
            if (!url || url.includes('undefined') || url === '') {
                broken.push({ ...asset, reason: 'URL ไม่สมบูรณ์' });
            } else if (seenUrls.has(url)) {
                duplicates.push({ ...asset, reason: 'ข้อมูลซ้ำซ้อน' });
            }
            seenUrls.add(url);
        }

        document.getElementById('broken-links').innerText = broken.length;
        document.getElementById('duplicate-items').innerText = duplicates.length;
        
        renderCleanupTable([...broken, ...duplicates]);
        UI.toast("สแกนระบบเสร็จสมบูรณ์");
    } catch (error) {
        UI.toast("เกิดข้อผิดพลาดในการสแกน", "error");
    } finally {
        UI.showLoader(false);
    }
};

window.deleteIssue = async (id) => {
    if (!confirm("ยืนยันการลบรายการที่มีปัญหานี้ออกจากฐานข้อมูล?")) return;
    
    UI.showLoader(true);
    try {
        await deleteDoc(doc(db, 'images', id));
        UI.toast("กำจัดข้อมูลเสียสำเร็จ");
        
        // อัปเดต UI เฉพาะส่วน (ลบแถวออก)
        allAssets = allAssets.filter(a => a.id !== id);
        window.startSanitation(); // สแกนใหม่เพื่ออัปเดตตารางและสถิติ
    } catch (error) {
        UI.toast("ไม่สามารถลบข้อมูลได้", "error");
    } finally {
        UI.showLoader(false);
    }
};

// Start
init();
