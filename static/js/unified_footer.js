/**
 * Unified Official MEWA / Naama Footer Component
 * Replaces existing <footer> on every page without duplicating content.
 */
(function (global) {
    'use strict';

    const POLICIES = {
        privacy: {
            title: 'سياسة الخصوصية',
            body: 'تلتزم وزارة البيئة والمياه والزراعة بحماية سرية وخصوصية بيانات المستفيدين (المزارعين، المربين، التجار، والمستوردين) وفق نظام حماية البيانات الشخصية في المملكة العربية السعودية، ولا تُستخدم البيانات إلا لأغراض التوثيق والتداول والرقابة المعتمدة.'
        },
        terms: {
            title: 'سياسة الاستخدام',
            body: 'يخضع استخدام منصة السوق الزراعي الرقمي (نماء) للضوابط التنظيمية الصادرة عن الوزارة، ويلتزم جميع المستخدمين بصحة البيانات المدخلة والالتزام بضوابط الفحص المخبري وسلاسل التبريد وحساب الضمان البنكي (Escrow).'
        },
        sla: {
            title: 'اتفاقية مستوى الخدمة (SLA)',
            body: 'تضمن المنصة إتاحة الخدمات الرقمية على مدار الساعة بنسبة 99.9%، ومعالجة طلبات الفحص والترسية الفورية، وتسوية مستحقات المزارعين عبر حساب الضمان البنكي خلال 14 دقيقة من تأكيد الاستلام، والبت في النزاعات خلال 45 دقيقة كحد أقصى.'
        },
        disclaimer: {
            title: 'سياسة إخلاء المسؤولية',
            body: 'الأسعار الاسترشادية ومؤشرات العرض والطلب المعروضة تُبنى على بيانات الأسواق المركزية المعتمدة، وتتم عمليات البيع والشراء وفق موافقة الأطراف المباشرة أو عبر مراكز الخدمة المعتمدة تحت إشراف حساب الضمان.'
        },
        security: {
            title: 'أمان المنصة',
            body: 'تُطبق المنصة أعلى معايير الأمن السيبراني الوطنية (NCA) والتشفير البنكي للمدفوعات وربط التحقق الرقمي عبر رمز QR الموثق لكافة الشهادات والفواتير وأذون التفويج.'
        },
        info_right: {
            title: 'حق الحصول على المعلومات',
            body: 'يتيح السوق الزراعي الرقمي للمستفيدين والجهات الرقابية الوصول الشفاف إلى بيانات الأسعار الاسترشادية، شهادات الجودة (سعودي جاب)، وتقارير الوفرة الغذائية وفق ضوابط حوكمة البيانات الوطنية.'
        }
    };

    function buildFooterHTML() {
        return `
        <footer id="naama-unified-footer" class="mt-12 no-print text-[#384250]" dir="rtl" style="font-family: 'IBM Plex Sans Arabic', 'Tajawal', sans-serif; background-color: #f3f4f6;">
            <!-- شريط تقييم الصفحة المعتمد في منصة نما (Pre-Footer Feedback Bar) -->
            <div class="naama-pre-footer bg-white border-y border-[#b8eacb]">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <span class="text-sm font-semibold text-[#161616]">هل كانت الصفحة مفيدة؟</span>
                        <button type="button" onclick="UnifiedFooter.voteHelpful(true)" class="px-4 py-1.5 rounded-[4px] bg-[#1b8354] hover:bg-[#176f47] text-white text-xs font-semibold transition">نعم</button>
                        <button type="button" onclick="UnifiedFooter.voteHelpful(false)" class="px-4 py-1.5 rounded-[4px] bg-[#1b8354] hover:bg-[#176f47] text-white text-xs font-semibold transition">لا</button>
                    </div>
                    <span id="naama-feedback-msg" class="text-xs font-medium text-[#6c737f]">98% من المستخدمين وجدوا هذه الصفحة مفيدة</span>
                </div>
            </div>

            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-9 pb-6 space-y-7">
                
                <!-- شبكة الروابط الرباعية المعتمدة في منصة نما (4 Columns) -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 pb-6 border-b border-[#d2d6db]">
                    <!-- عمود 1: روابط تهمك -->
                    <div class="space-y-3">
                        <h4 class="text-sm font-bold text-[#161616] pb-2 border-b border-[#d2d6db]">روابط تهمك</h4>
                        <ul class="space-y-2 text-xs font-medium text-[#384250]">
                            <li><a href="future_portal.html" class="hover:text-[#1b8354] transition">دليل خدمات السوق الزراعي الرقمي</a></li>
                            <li><a href="future_oversight_reports.html" class="hover:text-[#1b8354] transition">المؤشرات الوطنية والتقارير</a></li>
                            <li><a href="future_wallet.html" class="hover:text-[#1b8354] transition">المحفظة وحساب الضمان (Escrow)</a></li>
                            <li><a href="future_infographic.html" class="hover:text-[#1b8354] transition">الإنفوجرافيك التنفيذي</a></li>
                        </ul>
                    </div>

                    <!-- عمود 2: أبرز خدمات المزارعين -->
                    <div class="space-y-3">
                        <h4 class="text-sm font-bold text-[#161616] pb-2 border-b border-[#d2d6db]">أبرز خدمات المزارعين والمراكز</h4>
                        <ul class="space-y-2 text-xs font-medium text-[#384250]">
                            <li><a href="future_farmer_lots.html" class="hover:text-[#1b8354] transition">طلب فحص ميداني وسداد الرسوم</a></li>
                            <li><a href="future_farmer_certificates.html" class="hover:text-[#1b8354] transition">شهادات الفحص وجودة سعودي جاب</a></li>
                            <li><a href="future_farmer_packaging.html" class="hover:text-[#1b8354] transition">التعبئة وملصقات QR والتفويج</a></li>
                            <li><a href="future_broker_reports.html" class="hover:text-[#1b8354] transition">لوحة الأداء وإدارة النزاعات للمركز</a></li>
                        </ul>
                    </div>

                    <!-- عمود 3: أبرز خدمات الأعمال والتجار -->
                    <div class="space-y-3">
                        <h4 class="text-sm font-bold text-[#161616] pb-2 border-b border-[#d2d6db]">أبرز خدمات الأعمال والتجار</h4>
                        <ul class="space-y-2 text-xs font-medium text-[#384250]">
                            <li><a href="future_auction.html?role=buyer" class="hover:text-[#1b8354] transition">قاعة المزاد الوطني الموحد (B2B)</a></li>
                            <li><a href="future_buyer_orders.html" class="hover:text-[#1b8354] transition">مزايداتي وفواتيري وتتبع التبريد</a></li>
                            <li><a href="future_buyer_reports.html" class="hover:text-[#1b8354] transition">المعاملات المالية والنزاعات للتاجر</a></li>
                            <li><a href="store.html" class="hover:text-[#1b8354] transition">مسار الشراء المباشر (B2C)</a></li>
                        </ul>
                    </div>

                    <!-- عمود 4: تطبيق نظام المزادات الوطنية ومتاجر التطبيقات -->
                    <div class="space-y-3">
                        <h4 class="text-sm font-bold text-[#161616] pb-2 border-b border-[#d2d6db]">تطبيق نظام المزادات الوطنية</h4>
                        <p class="text-[11.5px] text-[#384250] leading-relaxed">
                            متابعة المزادات الحية، تصفح خريطة المزارع والمسافات، تقديم المزايدات الفورية، والسداد عبر المحفظة الإلكترونية من جوالك.
                        </p>
                        <div class="flex flex-wrap items-center gap-2 pt-1">
                            <a href="future_mobile_app.html" class="inline-flex items-center gap-1.5 bg-white hover:bg-[#f3fcf6] border border-[#d2d6db] hover:border-[#1b8354] rounded-[4px] px-2.5 py-1.5 transition text-[11px] font-bold text-[#161616]">
                                <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24"><path fill="#4285F4" d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1 9-9v-.2l-9-9-.1.1z"/><path fill="#34A853" d="M15.7 15.1l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z"/><path fill="#FBBC05" d="M15.8 15l-3.1-3.1-9.1 9.1c.3.4.9.4 1.6 0l10.6-6z"/><path fill="#EA4335" d="M15.8 9L5.2 3c-.7-.4-1.3-.4-1.6 0l9.1 9.1L15.8 9z"/></svg>
                                <span>Google Play</span>
                            </a>
                            <a href="future_mobile_app.html" class="inline-flex items-center gap-1.5 bg-white hover:bg-[#f3fcf6] border border-[#d2d6db] hover:border-[#1b8354] rounded-[4px] px-2.5 py-1.5 transition text-[11px] font-bold text-[#161616]">
                                <svg class="w-3.5 h-3.5 shrink-0 text-[#161616]" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.09-.52 2.72-1.3z"/></svg>
                                <span>App Store</span>
                            </a>
                            <a href="future_mobile_app.html" class="inline-flex items-center gap-1.5 bg-white hover:bg-[#f3fcf6] border border-[#d2d6db] hover:border-[#1b8354] rounded-[4px] px-2.5 py-1.5 transition text-[11px] font-bold text-[#161616]">
                                <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#CF0A2C"><path d="M12 2c-.7 2.4-2.1 5.1-2.1 7.6 0 1.4.9 2.4 2.1 2.4s2.1-1 2.1-2.4C14.1 7.1 12.7 4.4 12 2zm-6.8 3.1c.6 2.3 1.4 5.1 3.1 6.7 1 .9 2.4.7 3-.4.6-1 .1-2.4-1.2-3.4C8.4 6.7 6.8 5.8 5.2 5.1zm13.6 0c-1.6.7-3.2 1.6-4.9 2.9-1.3 1-1.8 2.4-1.2 3.4.6 1.1 2 1.3 3 .4 1.7-1.6 2.5-4.4 3.1-6.7zM3 11.4c1.9 1.6 4.1 3.2 6.4 3.5 1.3.2 2.3-.7 2.2-1.9-.1-1.1-1.2-2-2.7-2.2-2-.3-4-.1-5.9.6zm18 0c-1.9-.7-3.9-.9-5.9-.6-1.5.2-2.6 1.1-2.7 2.2-.1 1.2.9 2.1 2.2 1.9 2.3-.3 4.5-1.9 6.4-3.5z"/></svg>
                                <span>HUAWEI</span>
                            </a>
                        </div>
                    </div>
                </div>

                <!-- الصف الرئيسي السفلي: الروابط وحقوق النشر (يمين) + الجوائز (وسط) + الشعارات (يسار) -->
                <div class="flex flex-col lg:flex-row items-center justify-between gap-6">
                    
                    <!-- اليمين: الروابط الرسمية وحقوق النشر -->
                    <div class="space-y-2.5 text-center lg:text-right">
                        <div class="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-600">
                            <button type="button" onclick="UnifiedFooter.openPolicy('privacy')" class="hover:text-mewa-700 transition">سياسة الخصوصية</button>
                            <button type="button" onclick="UnifiedFooter.openPolicy('terms')" class="hover:text-mewa-700 transition">سياسة الاستخدام</button>
                            <button type="button" onclick="UnifiedFooter.openPolicy('sla')" class="hover:text-mewa-700 transition">إتفاقية مستوى الخدمة</button>
                            <button type="button" onclick="UnifiedFooter.openPolicy('disclaimer')" class="hover:text-mewa-700 transition">سياسة إخلاء المسؤولية</button>
                        </div>
                        <div class="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-600">
                            <button type="button" onclick="UnifiedFooter.openPolicy('security')" class="hover:text-mewa-700 transition">أمان المنصة</button>
                            <button type="button" onclick="UnifiedFooter.openPolicy('info_right')" class="hover:text-mewa-700 transition">حق الحصول على المعلومات</button>
                            <a href="future_portal.html" class="hover:text-mewa-700 transition">خريطة الموقع</a>
                        </div>
                        <div class="text-xs font-black text-slate-900 pt-1">
                            جميع الحقوق محفوظة لوزارة البيئة والمياه والزراعة، وكالة الوزارة لتقنية المعلومات والتحول الرقمي
                        </div>
                    </div>

                    <!-- الوسط: شارات الجوائز الدولية -->
                    <div class="flex items-center justify-center gap-5 shrink-0">
                        <!-- WSIS Prizes 2022 Winner -->
                        <div class="flex items-center gap-1.5 select-none" title="WSIS Prizes 2022 Winner">
                            <svg class="w-12 h-12" viewBox="0 0 64 64">
                                <path d="M18 48 C10 38, 10 22, 20 12" fill="none" stroke="#d4af37" stroke-width="3" stroke-linecap="round"/>
                                <path d="M46 48 C54 38, 54 22, 44 12" fill="none" stroke="#d4af37" stroke-width="3" stroke-linecap="round"/>
                                <circle cx="32" cy="30" r="17" fill="#fdf8e6" stroke="#d4af37" stroke-width="1.5"/>
                                <text x="32" y="21" text-anchor="middle" fill="#b4860b" font-family="sans-serif" font-weight="900" font-size="8">WSIS</text>
                                <text x="32" y="29" text-anchor="middle" fill="#b4860b" font-family="sans-serif" font-weight="800" font-size="6.5">PRIZES</text>
                                <text x="32" y="36" text-anchor="middle" fill="#926c07" font-family="sans-serif" font-weight="800" font-size="6">2022</text>
                                <rect x="19" y="39" width="26" height="8" rx="2" fill="#d4af37"/>
                                <text x="32" y="45" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="900" font-size="5.5">WINNER</text>
                            </svg>
                        </div>

                        <!-- Technology Project of the Year -->
                        <div class="flex items-center gap-1.5 select-none" title="Technology Project of the Year">
                            <div class="text-left leading-tight">
                                <div class="text-[11px] font-black text-slate-800 tracking-tight">Technology</div>
                                <div class="text-[9px] font-bold text-slate-500">Project of the year</div>
                            </div>
                            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="#ea580c">
                                <circle cx="5" cy="5" r="2"/><circle cx="11" cy="5" r="2"/><circle cx="17" cy="5" r="2"/>
                                <circle cx="5" cy="11" r="2"/><circle cx="11" cy="11" r="2"/><circle cx="17" cy="11" r="2"/>
                                <circle cx="5" cy="17" r="2"/><circle cx="11" cy="17" r="2"/><circle cx="17" cy="17" r="1.5" opacity="0.5"/>
                            </svg>
                        </div>
                    </div>

                    <!-- اليسار: شعار نماء -->
                    <div class="flex items-center justify-center shrink-0">
                        <img src="static/images/naama_logo.png" alt="منصة نماء" class="h-11 sm:h-12 w-auto object-contain">
                    </div>

                </div>
            </div>
        </footer>`;
    }

    const UnifiedFooter = {
        mount() {
            const existingFooters = document.querySelectorAll('footer');
            if (existingFooters.length === 0) return;

            // Replace the first footer cleanly and remove any duplicate footers
            existingFooters[0].outerHTML = buildFooterHTML();
            for (let i = 1; i < existingFooters.length; i++) {
                existingFooters[i].remove();
            }
        },

        voteHelpful(isYes) {
            const msg = document.getElementById('naama-feedback-msg');
            if (msg) {
                msg.innerText = isYes
                    ? 'شكراً لتقييمك الإيجابي! يسعدنا خدمتك عبر منصة نماء.'
                    : 'شكراً لملاحظتك! نعمل باستمرار على تحسين تجربة الخدمات الإلكترونية.';
                msg.className = 'text-xs font-bold text-[#1b8354]';
            }
        },

        openPolicy(key) {
            const info = POLICIES[key];
            if (!info) return;
            let modal = document.getElementById('naama-footer-policy-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'naama-footer-policy-modal';
                modal.className = 'fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-[9999] flex items-center justify-center p-4 hidden no-print';
                modal.setAttribute('dir', 'rtl');
                modal.innerHTML = `
                <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden" style="font-family: 'Tajawal', sans-serif;">
                    <div class="p-4 bg-mewa-700 text-white flex items-center justify-between">
                        <h4 id="naama-policy-title" class="font-black text-sm sm:text-base"></h4>
                        <button type="button" onclick="document.getElementById('naama-footer-policy-modal').classList.add('hidden')" class="p-1 rounded-lg hover:bg-white/15 text-white">✕</button>
                    </div>
                    <div class="p-5 space-y-4">
                        <p id="naama-policy-body" class="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium"></p>
                        <div class="flex justify-end">
                            <button type="button" onclick="document.getElementById('naama-footer-policy-modal').classList.add('hidden')" class="px-4 py-2 rounded-xl bg-mewa-700 hover:bg-mewa-800 text-white text-xs font-black transition">إغلاق</button>
                        </div>
                    </div>
                </div>`;
                document.body.appendChild(modal);
            }
            document.getElementById('naama-policy-title').innerText = info.title;
            document.getElementById('naama-policy-body').innerText = info.body;
            modal.classList.remove('hidden');
        }
    };

    global.UnifiedFooter = UnifiedFooter;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => UnifiedFooter.mount());
    } else {
        UnifiedFooter.mount();
    }
})(window);
