/**
 * 🛠️ ADMIN USERS CONTROLLER
 * จัดการสิทธิ์ผู้ใช้งาน (ภาษาไทย 100%)
 * สะอาด | เสถียร | เข้าถึงง่าย
 */
import { db, doc, updateDoc, collection, getDocs } from './firebase-config.js';
import { UI } from './ui.js';
import { checkAdminAccess } from './auth-guard.js';

let users = [];

async function init() {
    try {
        const authData = await checkAdminAccess();
        if (!authData) return;
        
        UI.initAdminSidebar(authData.user);
        await loadUsers();
        setupEventListeners();
    } catch (error) {
        console.error("Auth Error:", error);
        UI.toast("เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์", "error");
    }
}

async function loadUsers() {
    UI.showLoader(true);
    try {
        const snap = await getDocs(collection(db, 'users'));
        users = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        renderUsersTable(users);
        document.getElementById('table-loader')?.classList.add('hidden');
    } catch (error) {
        UI.toast("ไม่สามารถโหลดข้อมูลผู้ใช้ได้", "error");
    } finally {
        UI.showLoader(false);
    }
}

function renderUsersTable(data) {
    const columns = [
        {
            key: 'email',
            render: (u) => `
                <div class="flex items-center gap-4">
                    <img src="${UI.getSafeUrl(u.photoURL)}" class="w-10 h-10 rounded-full border border-white/10">
                    <div>
                        <p class="font-bold text-sm text-white">${u.displayName || 'Anonymous User'}</p>
                        <p class="text-[10px] text-white/30 uppercase tracking-tighter">${u.email}</p>
                    </div>
                </div>
            `
        },
        {
            key: 'role',
            render: (u) => {
                const roles = {
                    'admin': 'ผู้ดูแลระบบ',
                    'super-admin': 'ผู้ดูแลระบบสูงสุด',
                    'vip': 'สมาชิก VIP',
                    'user': 'ผู้ใช้ทั่วไป'
                };
                let color = 'text-white/40 bg-white/5';
                if (u.role === 'admin' || u.role === 'super-admin') color = 'text-brand-cyan bg-brand-cyan/10';
                else if (u.role === 'vip') color = 'text-amber-500 bg-amber-500/10';
                
                return `<span class="px-3 py-1.5 rounded-full text-[9px] font-black uppercase ${color}">${roles[u.role] || u.role}</span>`;
            }
        }
    ];

    const actions = [
        { icon: 'shield-alert', handler: 'openRoleEdit', className: 'hover:text-brand-cyan' }
    ];

    UI.renderTable('users-table-body', data, columns, actions);
}

function setupEventListeners() {
    UI.initSearch('user-search', (query) => {
        const filtered = users.filter(u => 
            (u.email || "").toLowerCase().includes(query) ||
            (u.displayName || "").toLowerCase().includes(query)
        );
        renderUsersTable(filtered);
    });

    const saveBtn = document.getElementById('save-role-btn');
    if (saveBtn) {
        saveBtn.onclick = async () => {
            const uid = document.getElementById('target-user-id').value;
            const role = document.getElementById('role-select').value;
            
            UI.showLoader(true);
            try {
                await updateDoc(doc(db, 'users', uid), { role });
                UI.toast("ปรับปรุงระดับสิทธิ์สำเร็จ");
                window.closeModal('role-modal');
                await loadUsers();
            } catch (error) {
                UI.toast("ไม่สามารถเปลี่ยนสิทธิ์ได้", "error");
            } finally {
                UI.showLoader(false);
            }
        };
    }
}

// 🌐 Global Functions
window.openRoleEdit = (uid) => {
    const user = users.find(u => u.id === uid);
    if (!user) return;
    
    document.getElementById('target-user-id').value = uid;
    document.getElementById('role-select').value = user.role || 'user';
    document.getElementById('role-modal').classList.remove('hidden');
};

window.closeModal = (id) => {
    document.getElementById(id).classList.add('hidden');
};

// Start
init();
