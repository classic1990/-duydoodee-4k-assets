import { checkAdminAccess } from './auth-guard.js';
import { UI } from './ui.js';
import { db, storage, ref, uploadBytesResumable, getDownloadURL, collection, getDocs, addDoc, serverTimestamp, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc, deleteObject } from './firebase-config.js';
import { logout } from './api.js';

let adminUser = null;
let rawAssets = []; // Store raw data for filtering

async function initAdmin() {
    UI.showLoader(true);

    // 1. ตรวจสอบสิทธิ์
    const access = await checkAdminAccess();
    if (!access.isAdmin) return; // จะถูก redirect โดย guard อยู่แล้ว

    adminUser = access.user;
    UI.initAdminSidebar(adminUser);
    lucide.createIcons();

    // 2. Setup Real-time Listeners
    setupRealtimeData();

    // 3. Setup Filter & Events
    setupFilter();
    setupForm();
    setupEditForm();
    document.getElementById('logout-btn').onclick = logout;

    UI.showLoader(false);
}

function updateDashboardStats(docs) {
    const assets = docs.map(d => d.data());
    const snapSize = docs.length;

    const totalDownloads = assets.reduce((acc, curr) => acc + (curr.downloadCount || 0), 0);

    const statsContainer = document.getElementById('stats-container');
    const stats = [
        { label: 'Total Assets', value: snapSize, icon: 'database', color: 'text-brand-cyan' },
        { label: 'Downloads', value: totalDownloads, icon: 'download', color: 'text-purple-500' },
        { label: 'Active Teams', value: [...new Set(assets.map(a => a.teamId))].length, icon: 'shield', color: 'text-emerald-500' },
        { label: 'System Health', value: '100%', icon: 'activity', color: 'text-amber-500' }
    ];

    statsContainer.innerHTML = stats.map(s => `
        <div class="glass-card p-8 rounded-3xl relative overflow-hidden group">
            <div class="absolute -right-4 -top-4 opacity-5 group-hover:scale-150 transition-transform duration-700">
                <i data-lucide="${s.icon}" class="w-24 h-24"></i>
            </div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">${s.label}</p>
            <h4 class="text-3xl font-black ${s.color}">${s.value}</h4>
        </div>
    `).join('');
    lucide.createIcons();
}

function setupRealtimeData() {
    const assetList = document.getElementById('asset-list');
    const q = query(collection(db, 'images'), orderBy('createdAt', 'desc'));

    // ฟังการเปลี่ยนแปลงของข้อมูลตลอดเวลา
    onSnapshot(q, (snapshot) => {
        rawAssets = snapshot.docs; // Update local storage
        updateDashboardStats(rawAssets);
        applyFilter(); // Trigger initial render
    }, (error) => {
        console.error("Real-time Sync Error:", error);
    });
}

function setupFilter() {
    const filterInput = document.getElementById('asset-filter');
    filterInput.addEventListener('input', () => applyFilter());
}

function applyFilter() {
    const term = document.getElementById('asset-filter').value.toLowerCase();
    const assetList = document.getElementById('asset-list');

    const filtered = rawAssets.filter(docSnap => {
        const data = docSnap.data();
        return data.playerName.toLowerCase().includes(term) ||
            data.teamId.toLowerCase().includes(term);
    });

    renderAssetGrid(filtered, assetList);
}

function renderAssetGrid(docs, container) {
    container.innerHTML = docs.map(docSnap => {
        const data = docSnap.data();
        return `
            <div class="glass-card p-4 rounded-2xl group animate-fade-in">
                <div class="relative aspect-square mb-4 rounded-xl overflow-hidden bg-black/40 border border-white/5">
                    <img src="${data.url || 'assets/logo/logo.png'}" class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500">
                    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                        <div class="flex flex-col gap-2 w-full">
                            <button onclick="openEditModal('${docSnap.id}', '${data.playerName}', '${data.teamId}', '${data.type}')" class="w-full py-2 bg-purple-500/20 text-purple-400 rounded-lg text-[10px] font-black uppercase tracking-tighter hover:bg-purple-500 hover:text-white transition-all">Edit Info</button>
                            <button onclick="deleteAsset('${docSnap.id}', '${data.url}')" class="w-full py-2 bg-red-500/20 text-red-500 rounded-lg text-[10px] font-black uppercase tracking-tighter hover:bg-red-500 hover:text-white transition-all">Delete Asset</button>
                        </div>
                    </div>
                </div>
                <div class="px-2">
                    <p class="text-[10px] font-black text-brand-cyan uppercase tracking-widest mb-1">${data.teamId}</p>
                    <h5 class="text-sm font-bold truncate">${data.playerName}</h5>
                    <div class="flex items-center gap-2 mt-3 opacity-40">
                        <i data-lucide="eye" class="w-3 h-3"></i>
                        <span class="text-[9px] font-bold uppercase tracking-widest">${data.downloadCount || 0} Downloads</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

function setupForm() {
    const form = document.getElementById('asset-form');
    form.onsubmit = async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerText;

        try {
            btn.innerText = "UPLOADING...";
            btn.disabled = true;

            const file = document.getElementById('imageFile').files[0];
            if (!file) throw new Error("Please select an image file");

            // 1. Upload to Storage
            const storagePath = `assets/${Date.now()}_${file.name}`;
            const storageRef = ref(storage, storagePath);
            const snapshot = await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(snapshot.ref);

            // 2. Save to Firestore
            await addDoc(collection(db, 'images'), {
                playerName: document.getElementById('playerName').value,
                teamId: document.getElementById('teamId').value,
                type: document.getElementById('assetType').value,
                url: downloadURL,
                downloadCount: 0,
                createdAt: serverTimestamp()
            });

            alert("✅ Asset synced successfully!");
        } catch (error) {
            alert("❌ Error: " + error.message);
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    };
}

function setupEditForm() {
    const form = document.getElementById('edit-form');
    form.onsubmit = async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-id').value;
        const btn = form.querySelector('button[type="submit"]');

        try {
            btn.innerText = "UPDATING...";
            btn.disabled = true;

            await updateDoc(doc(db, 'images', id), {
                playerName: document.getElementById('edit-playerName').value,
                teamId: document.getElementById('edit-teamId').value,
                type: document.getElementById('edit-assetType').value,
                updatedAt: serverTimestamp()
            });

            document.getElementById('edit-modal').classList.add('hidden');
            // ไม่ต้อง location.reload เพราะมี onSnapshot คอยอัปเดต UI ให้อยู่แล้ว!
        } catch (error) {
            alert("Error updating: " + error.message);
        } finally {
            btn.innerText = "SAVE CHANGES";
            btn.disabled = false;
        }
    };
}

window.openEditModal = (id, name, team, type) => {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-playerName').value = name;
    document.getElementById('edit-teamId').value = team;
    document.getElementById('edit-assetType').value = type;
    document.getElementById('edit-modal').classList.remove('hidden');
    lucide.createIcons();
};

window.deleteAsset = async (id, imageUrl) => {
    if (confirm('Are you sure you want to delete this asset? This cannot be undone.')) {
        try {
            // 1. ลบไฟล์ออกจาก Firebase Storage (ถ้ามี URL)
            if (imageUrl && imageUrl.includes('firebasestorage')) {
                const storageRef = ref(storage, imageUrl);
                await deleteObject(storageRef);
                console.log("File deleted from Storage");
            }

            // 2. ลบ Document ออกจาก Firestore
            await deleteDoc(doc(db, 'images', id));

            alert('✅ Asset and linked file removed successfully.');
        } catch (error) {
            console.error("Delete Error:", error);
            alert("❌ Error during deletion: " + error.message);
        }
    }
};

document.addEventListener('DOMContentLoaded', initAdmin);