/**
 * Official Naama E-Services Header & Page Header Shell (NDS / DGA)
 * Matches https://naama.sa/services structure:
 *   1. DGA Digital Government Stamp Bar
 *   2. Neutral #f3f4f6 Topbar (Wallet pill + Account/Language)
 *   3. Crisp 74px White Main Nav with #1b8354 active highlight & inline search
 *   4. #f3fcf6 Mint Page Header with Breadcrumb + Page Title
 */
(function (global) {
    'use strict';

    function currentFile() {
        const p = (window.location.pathname || '').split('/').pop();
        return p || 'index.html';
    }

    function getActiveSection(file) {
        if (file === 'index.html' || file === 'portal.html') return 'home';
        if (file === 'future_portal.html') return window.location.search.includes('role=broker') ? 'broker' : 'services';
        if (file === 'future_auction.html') return window.location.search.includes('role=broker') ? 'broker' : 'auction';
        if (file === 'future_broker_reports.html') return 'broker';
        if (file.includes('oversight') || file.includes('assaying') || file.includes('coldchain')) return 'oversight';
        if (file === 'future_wallet.html') return 'wallet';
        return 'services';
    }

    function buildNaamaHeader(pageTitle, pageSub) {
        const file = currentFile();
        const active = getActiveSection(file);

        const navItems = [
            { id: 'home', label: 'الرئيسية', href: 'index.html' },
            { id: 'services', label: 'دليل خدمات السوق', href: 'future_portal.html' },
            { id: 'auction', label: 'قاعة المزاد', href: 'future_auction.html' },
            { id: 'broker', label: 'مركز الخدمة المعتمد', href: 'future_portal.html?role=broker' },
            { id: 'oversight', label: 'المؤشرات والرقابة', href: 'future_oversight_reports.html' },
            { id: 'wallet', label: 'المحفظة الرقمية', href: 'future_wallet.html' }
        ];

        const navHtml = navItems.map(item => `
            <a href="${item.href}" class="naama-nav-link ${active === item.id ? 'is-active' : ''}">
                <span>${item.label}</span>
            </a>`).join('');

        let walletBalance = '0.00';
        let walletRole = 'seller';
        try {
            const sp = new URLSearchParams(window.location.search || '');
            const r = (sp.get('role') || '').toLowerCase();
            if (r === 'buyer' || file.includes('buyer') || file.includes('store') || file.includes('orders')) walletRole = 'buyer';
            if (window.WalletStore && typeof window.WalletStore.getWallet === 'function') {
                const ws = window.WalletStore.getWallet(walletRole);
                walletBalance = Number(ws.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
        } catch (e) {}

        const isHome = (file === 'index.html' || file === 'portal.html');
        const isDirectory = (file === 'future_portal.html');
        const cleanTitle = (pageTitle || '').trim();
        const showTitleCrumb = cleanTitle && cleanTitle !== 'السوق الزراعي الرقمي';
        const cleanSub = (pageSub || '').replace(/^السوق الزراعي الرقمي\s*[—–-]\s*/, '').trim();

        const pageHeaderHtml = isHome ? '' : `
            <!-- شريط عنوان الصفحة والمسار (Page Header #f3fcf6) -->
            <div class="naama-page-header">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="space-y-1">
                        <div class="flex items-center gap-1.5 text-[11px] font-medium text-[#6c737f]">
                            <a href="index.html" class="hover:text-[#1b8354] transition">الرئيسية</a>
                            <span class="text-[#9da4ae]">/</span>
                            <a href="future_portal.html" class="hover:text-[#1b8354] transition ${!showTitleCrumb ? 'text-[#1b8354] font-semibold' : ''}">السوق الزراعي الرقمي</a>
                            ${showTitleCrumb ? `<span class="text-[#9da4ae]">/</span><span class="text-[#1b8354] font-semibold">${cleanTitle}</span>` : ''}
                        </div>
                        <h1 class="text-lg sm:text-xl font-bold text-[#161616] leading-snug">${cleanTitle || 'السوق الزراعي الرقمي'}</h1>
                        ${cleanSub ? `<p class="text-xs text-[#4b5563] font-normal">${cleanSub}</p>` : ''}
                    </div>
                    ${isDirectory ? '' : `
                    <div class="flex items-center gap-2 shrink-0">
                        <a href="future_portal.html" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-white border border-[#d2d6db] hover:border-[#1b8354] text-[#384250] hover:text-[#1b8354] text-xs font-semibold transition shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                            <span>دليل الخدمات</span>
                            <span aria-hidden="true">←</span>
                        </a>
                    </div>`}
                </div>
            </div>`;

        return `
        <div id="naama-nds-shell-wrapper" class="no-print" dir="rtl" style="font-family: 'IBM Plex Sans Arabic', 'Tajawal', sans-serif;">
            <!-- الشريط الرئيسي الأبيض المطابق لهوية نما -->
            <header class="naama-main-nav sticky top-0 z-40">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 h-[68px]">
                    <div class="flex items-center gap-6 min-w-0">
                        <a href="index.html" class="flex items-center gap-2.5 shrink-0 py-1">
                            <img src="static/images/naama_logo.png" alt="منصة نماء" class="h-9 w-auto object-contain">
                        </a>
                        <span class="hidden lg:block h-6 w-px bg-[#e5e7eb]"></span>
                        <nav class="hidden lg:flex items-center gap-1 h-[68px]">
                            ${navHtml}
                        </nav>
                    </div>

                    <div class="flex items-center gap-2.5 shrink-0">
                        <a href="future_wallet.html?role=${walletRole}" id="naama-shell-wallet-pill" class="hidden sm:inline-flex items-center gap-2 bg-[#f3fcf6] border border-[#b8eacb] px-3.5 py-1.5 rounded-lg text-[#0d5937] hover:bg-[#e6f7ec] transition text-xs font-semibold">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-[#1b8354] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>
                            <span>محفظتي:</span>
                            <strong id="naama-shell-wallet-bal" class="font-mono font-bold">${walletBalance} ر.س</strong>
                        </a>
                        <a href="future_portal.html" class="lg:hidden px-3 py-1.5 rounded-[6px] bg-[#1b8354] text-white text-xs font-semibold">القائمة</a>
                    </div>
                </div>
            </header>
            ${pageHeaderHtml}
        </div>`;
    }

    function mountNaamaShell() {
        if (document.getElementById('naama-nds-shell-wrapper')) return;
        const oldHeader = document.querySelector('header');
        if (!oldHeader) return;

        // إزالة أي شريط علوي قديم يسبق الهيدر لتجنب تكرار الشريط العلوي (مثل index.html)
        let prev = oldHeader.previousElementSibling;
        while (prev) {
            const toCheck = prev;
            prev = prev.previousElementSibling;
            const txt = (toCheck.innerText || '').trim();
            if (toCheck.classList.contains('gold-line') || txt.includes('منظومة نما') || txt.includes('المملكة العربية السعودية')) {
                toCheck.remove();
            }
        }

        const h1 = oldHeader.querySelector('h1');
        const p = oldHeader.querySelector('p');
        const pageTitle = (h1 && h1.innerText.trim()) || (document.title.split('|')[0] || '').trim();
        const pageSub = (p && p.innerText.trim()) || '';

        oldHeader.outerHTML = buildNaamaHeader(pageTitle, pageSub);
        const dupPill = document.getElementById('global-header-wallet-pill');
        if (dupPill) dupPill.remove();

        // Sync live wallet updates
        window.addEventListener('wallet:updated', () => {
            try {
                const file = currentFile();
                const sp = new URLSearchParams(window.location.search || '');
                const r = (sp.get('role') || '').toLowerCase();
                const role = (r === 'buyer' || file.includes('buyer') || file.includes('store') || file.includes('orders')) ? 'buyer' : 'seller';
                if (window.WalletStore && typeof window.WalletStore.getWallet === 'function') {
                    const balEl = document.getElementById('naama-shell-wallet-bal');
                    if (balEl) {
                        const ws = window.WalletStore.getWallet(role);
                        balEl.innerText = Number(ws.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ر.س';
                    }
                }
            } catch (e) {}
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountNaamaShell);
    } else {
        mountNaamaShell();
    }
})(window);
