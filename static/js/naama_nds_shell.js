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

        let walletBalance = '11,150.00';
        try {
            if (window.WalletStore && typeof window.WalletStore.getState === 'function') {
                const ws = window.WalletStore.getState();
                walletBalance = Number(ws.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
        } catch (e) {}

        const isHome = (file === 'index.html' || file === 'portal.html');
        const cleanTitle = (pageTitle || '').trim();
        const showTitleCrumb = cleanTitle && cleanTitle !== 'السوق الزراعي الرقمي';

        const pageHeaderHtml = isHome ? '' : `
            <!-- 3. شريط عنوان الصفحة والمسار (Page Header #f3fcf6) -->
            <div class="naama-page-header">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div class="space-y-1">
                        <div class="flex items-center gap-1.5 text-xs font-medium text-[#6c737f]">
                            <a href="index.html" class="hover:text-[#1b8354] transition">الرئيسية</a>
                            <span>›</span>
                            <a href="future_portal.html" class="hover:text-[#1b8354] transition">السوق الزراعي الرقمي</a>
                            ${showTitleCrumb ? `<span>›</span><span class="text-[#1b8354] font-semibold">${cleanTitle}</span>` : ''}
                        </div>
                        <h1 class="text-xl sm:text-2xl font-bold text-[#161616] leading-tight">${cleanTitle || 'السوق الزراعي الرقمي'}</h1>
                        ${pageSub ? `<p class="text-xs text-[#384250] font-normal">${pageSub}</p>` : ''}
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <a href="future_portal.html" class="px-3.5 py-1.5 rounded-[4px] bg-white border border-[#d2d6db] hover:border-[#1b8354] text-[#161616] hover:text-[#1b8354] text-xs font-semibold transition">
                            دليل الخدمات ←
                        </a>
                    </div>
                </div>
            </div>`;

        return `
        <div id="naama-nds-shell-wrapper" class="no-print" dir="rtl" style="font-family: 'IBM Plex Sans Arabic', 'Tajawal', sans-serif;">
            <!-- 1. شريط الختم الرقمي لهيئة الحكومة الرقمية -->
            <div class="naama-dga-bar">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 text-[11.5px] font-medium text-[#384250]">
                        <span class="w-4 h-4 rounded-full bg-[#1b8354] text-white inline-flex items-center justify-center text-[10px] font-bold">✓</span>
                        <span>موقع حكومي مسجل لدى هيئة الحكومة الرقمية</span>
                        <span class="text-[#1b8354] font-semibold hidden sm:inline">• وزارة البيئة والمياه والزراعة</span>
                    </div>
                    <div class="flex items-center gap-3 text-[11.5px] font-semibold text-[#0d5937]">
                        <a href="future_wallet.html" id="naama-shell-wallet-pill" class="inline-flex items-center gap-1.5 bg-white border border-[#b8eacb] px-2.5 py-0.5 rounded-[4px] text-[#0d5937] hover:bg-[#f3fcf6] transition">
                            <span>محفظتي:</span>
                            <strong id="naama-shell-wallet-bal" class="font-mono">${walletBalance} ر.س</strong>
                        </a>
                        <a href="future_infographic.html" class="hidden sm:inline hover:underline">الإنفوجرافيك</a>
                        <a href="future_mobile_app.html" class="hidden sm:inline hover:underline">تطبيق الجوال</a>
                    </div>
                </div>
            </div>

            <!-- 2. الشريط الرئيسي الأبيض (70px) مطابق لتصميم naama.sa/services بدون تمرير أفقي -->
            <header class="naama-main-nav sticky top-0 z-40 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 min-h-[70px]">
                    <div class="flex items-center gap-5 min-w-0">
                        <a href="index.html" class="flex items-center gap-2.5 shrink-0 py-1.5">
                            <img src="static/images/naama_logo.png" alt="منصة نماء" class="h-10 w-auto object-contain">
                        </a>
                        <nav class="hidden lg:flex items-center">
                            ${navHtml}
                        </nav>
                    </div>

                    <div class="flex items-center gap-2.5 shrink-0">
                        <form onsubmit="event.preventDefault(); window.location.href='future_portal.html';" class="relative hidden xl:block w-44">
                            <input type="text" placeholder="ابحث هنا ..." class="w-full pl-3 pr-8 py-1.5 text-xs bg-white border border-[#d2d6db] rounded-[4px] text-[#161616] placeholder-[#6c737f] focus:outline-none focus:border-[#1b8354]">
                            <svg class="w-3.5 h-3.5 text-[#6c737f] absolute right-2.5 top-2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
                        </form>
                        <a href="future_portal.html" class="lg:hidden px-3 py-1.5 rounded-[4px] bg-[#1b8354] text-white text-xs font-semibold">القائمة</a>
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

        // Sync live wallet updates
        window.addEventListener('wallet:updated', () => {
            try {
                if (window.WalletStore && typeof window.WalletStore.getState === 'function') {
                    const balEl = document.getElementById('naama-shell-wallet-bal');
                    if (balEl) {
                        const ws = window.WalletStore.getState();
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
