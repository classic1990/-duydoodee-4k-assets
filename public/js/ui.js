/**
 * 💠 DUYDOODEE UI ENGINE - PRO MASTER V4 (ULTRA RESILIENT)
 * ระบบจัดการ UI และรูปภาพ - รองรับข้อมูลทุกรูปแบบ 100%
 */

export const UI = {
    // 1. จัดการรูปภาพ (Proxy ดึงรูปทีมจริง + รองรับข้อมูลทุกฟิลด์)
    getSafeUrl: (input) => {
        let url = "";
        
        // กรณีส่งมาเป็น Object (เช่น ข้อมูลทีมทั้งก้อน)
        if (input && typeof input === 'object') {
            url = input.logo || input.logoUrl || input.url || input.imageUrl || "";
        } 
        // กรณีส่งมาเป็น String (URL ตรงๆ)
        else if (typeof input === 'string') {
            url = input;
        }

        // ตรวจสอบค่าว่าง
        if (!url || url === 'undefined' || typeof url !== 'string' || url.trim() === '') {
            return '/assets/logo/logo.png';
        }

        const trimmedUrl = url.trim();

        // หากเป็น Path ในเครื่อง
        if (trimmedUrl.startsWith('assets/') || trimmedUrl.startsWith('/assets/')) {
            return trimmedUrl.startsWith('/') ? trimmedUrl : '/' + trimmedUrl;
        }

        // 🚀 หากเป็น URL ภายนอก (เช่น thesportsdb) ใช้ Proxy ข้ามการบล็อก
        return `https://wsrv.nl/?url=${encodeURIComponent(trimmedUrl)}&w=300&fit=contain&output=webp`;
    },

    // 2. จัดการ Navbar
    initNavbar: () => {
        const nav = document.getElementById("main-nav");
        if (nav) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) nav.classList.add("bg-black/95", "shadow-2xl");
                else nav.classList.remove("bg-black/95", "shadow-2xl");
            });
        }
    },

    // 3. จัดการ Sidebar แอดมิน
    initAdminSidebar: (user) => {
        const nameEl = document.getElementById("admin-name");
        const photoEl = document.getElementById("admin-photo");
        const sidebar = document.getElementById("sidebar");
        const toggleBtn = document.getElementById("sidebar-toggle");

        if (nameEl) nameEl.innerText = user.displayName || "ผู้ดูแลระบบ";
        if (photoEl && user.photoURL) photoEl.src = user.photoURL;
        if (toggleBtn && sidebar) {
            toggleBtn.onclick = (e) => {
                e.preventDefault();
                sidebar.classList.toggle("active");
            };
        }
    },

    // 4. ระบบ Loading
    showLoader: (show) => {
        let loader = document.getElementById("master-loader");
        if (!loader && show) {
            loader = document.createElement("div");
            loader.id = "master-loader";
            loader.className = "fixed inset-0 z-[10000] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6 transition-all duration-300";
            loader.innerHTML = `
                <div class="relative w-24 h-24">
                    <div class="absolute inset-0 border-4 border-brand-cyan/10 rounded-full"></div>
                    <div class="absolute inset-0 border-4 border-t-brand-cyan rounded-full animate-spin"></div>
                </div>
                <p class="text-[11px] font-black text-brand-cyan uppercase tracking-[0.4em] animate-pulse Thai-font">กำลังประมวลผลระบบ...</p>
            `;
            document.body.appendChild(loader);
        }
        if (loader) {
            if (show) {
                loader.style.display = "flex";
                setTimeout(() => { loader.style.opacity = "1"; }, 10);
            } else {
                loader.style.opacity = "0";
                setTimeout(() => { if (loader.style.opacity === "0") loader.style.display = "none"; }, 300);
            }
        }
    },

    // 5. ระบบเรนเดอร์ตาราง
    renderTable: (containerId, data, columns, actions = []) => {
        const tbody = document.getElementById(containerId);
        if (!tbody) return;
        tbody.innerHTML = data.length === 0 ? '<tr><td colspan="100%" class="p-20 text-center opacity-20 text-xs font-black">ไม่พบข้อมูล</td></tr>' : '';
        
        data.forEach((item) => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-white/[0.02] border-b border-white/5 transition-colors";
            let cellsHTML = '';
            columns.forEach(col => {
                const value = col.render ? col.render(item) : (item[col.key] || '-');
                cellsHTML += `<td class="${col.className || 'p-6'}">${value}</td>`;
            });
            if (actions.length > 0) {
                let actionsHTML = '<div class="flex justify-end gap-2">';
                actions.forEach(action => {
                    actionsHTML += `<button onclick="window.${action.handler}('${item.id}')" class="p-3 ${action.className || 'hover:text-brand-cyan'} transition-all hover:scale-125"><i data-lucide="${action.icon}" class="w-5 h-5"></i></button>`;
                });
                actionsHTML += '</div>';
                cellsHTML += `<td class="p-6 text-right">${actionsHTML}</td>`;
            }
            tr.innerHTML = cellsHTML;
            tbody.appendChild(tr);
        });
        if (window.lucide) window.lucide.createIcons();
    },

    toast: (message, type = 'success') => {
        const toast = document.createElement('div');
        const bgColor = type === 'success' ? 'bg-emerald-500' : 'bg-rose-500';
        toast.className = `fixed bottom-8 right-8 z-[11000] ${bgColor} text-black font-black px-6 py-4 rounded-2xl shadow-2xl animate-bounce Thai-font text-[10px] uppercase tracking-widest`;
        toast.innerText = message;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};
