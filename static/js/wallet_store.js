/**
 * المنصة الوطنية للتسويق — نظام محفظة العميل (للبائع والمشتري)
 * يدعم شحن الرصيد، متابعة الرصيد اللحظي، سجل العمليات، تنبيه انخفاض الرصيد (< 1000 ريال)،
 * والدفع بالمحفظة كوسيلة دفع معتمدة عبر كافة شاشات النظام.
 */
(function () {
    const WALLET_STORAGE_KEY = 'SA_MARKETS_WALLET_STORE_V1';
    const LOW_BALANCE_THRESHOLD = 1000.0;

    const DEFAULT_WALLETS = {
        seller: {
            role: 'seller',
            role_label: 'محفظة البائع / المزارع',
            owner_name: 'مزرعة واحة الخرج العضوية (سليمان العبدالله)',
            account_no: 'WAL-SA-SEL-9812',
            balance: 850.00,
            transactions: [
                {
                    tx_id: 'TX-2026-3041',
                    type: 'debit',
                    amount: 150.00,
                    balance_after: 850.00,
                    method: 'محفظة العميل',
                    description: 'سداد رسوم الفحص الميداني في الموقع — طلب REQ-2026-5001',
                    created_at: '2026-12-01 09:30'
                },
                {
                    tx_id: 'TX-2026-3039',
                    type: 'debit',
                    amount: 1400.00,
                    balance_after: 1000.00,
                    method: 'تحويل بنكي صادر',
                    description: 'تحويل مستحقات مبيعات إلى الحساب البنكي الآيبان',
                    created_at: '2026-11-29 14:15'
                },
                {
                    tx_id: 'TX-2026-3035',
                    type: 'credit',
                    amount: 2400.00,
                    balance_after: 2400.00,
                    method: 'حساب الضمان (Escrow)',
                    description: 'إيداع صافي مستحقات توريد دفعة طماطم محمية SA-2026-0101',
                    created_at: '2026-11-28 11:20'
                }
            ]
        },
        buyer: {
            role: 'buyer',
            role_label: 'محفظة المشتري / التاجر',
            owner_name: 'شركة التميمي للأسواق والتموين',
            account_no: 'WAL-SA-BUY-4409',
            balance: 1150.00,
            transactions: [
                {
                    tx_id: 'TX-2026-4012',
                    type: 'debit',
                    amount: 850.00,
                    balance_after: 1150.00,
                    method: 'محفظة العميل',
                    description: 'سداد طلب شراء مباشر — سلة منتجات طازجة',
                    created_at: '2026-11-30 16:40'
                },
                {
                    tx_id: 'TX-2026-4008',
                    type: 'credit',
                    amount: 2000.00,
                    balance_after: 2000.00,
                    method: 'مدى (Mada)',
                    description: 'شحن رصيد المحفظة الإلكتروني الفوري',
                    created_at: '2026-11-28 10:05'
                }
            ]
        }
    };

    class WalletManager {
        constructor() {
            this.load();
        }

        load() {
            try {
                const raw = localStorage.getItem(WALLET_STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && parsed.seller && parsed.buyer) {
                        this.data = parsed;
                        return;
                    }
                }
            } catch (e) {
                console.warn('Wallet load fallback:', e);
            }
            this.data = JSON.parse(JSON.stringify(DEFAULT_WALLETS));
            this.save(false);
        }

        save(emit = true) {
            try {
                localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(this.data));
            } catch (e) {
                console.warn('Wallet save failed:', e);
            }
            if (emit && typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('wallet:updated', { detail: this.data }));
            }
        }

        getThreshold() {
            return LOW_BALANCE_THRESHOLD;
        }

        getWallet(role = 'seller') {
            const key = role === 'buyer' ? 'buyer' : 'seller';
            const w = this.data[key];
            return {
                ...w,
                balance: Number(Number(w.balance).toFixed(2)),
                is_low_balance: Number(w.balance) < LOW_BALANCE_THRESHOLD,
                low_balance_threshold: LOW_BALANCE_THRESHOLD
            };
        }

        isLowBalance(role = 'seller') {
            return this.getWallet(role).balance < LOW_BALANCE_THRESHOLD;
        }

        topUp(role = 'seller', amount, method = 'مدى (Mada)', note = '') {
            const numAmount = Number(amount);
            if (!numAmount || numAmount <= 0) {
                throw new Error('يرجى إدخال مبلغ شحن صحيح أكبر من صفر');
            }
            const key = role === 'buyer' ? 'buyer' : 'seller';
            const w = this.data[key];
            w.balance = Number((Number(w.balance) + numAmount).toFixed(2));

            const tx = {
                tx_id: `TX-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                type: 'credit',
                amount: Number(numAmount.toFixed(2)),
                balance_after: w.balance,
                method: method,
                description: note && note.trim() ? note.trim() : `شحن وإضافة رصيد عبر ${method}`,
                created_at: new Date().toISOString().slice(0, 16).replace('T', ' ')
            };
            w.transactions.unshift(tx);
            this.save(true);

            this._syncBackend('/api/future/wallet/topup', {
                role: key,
                amount: tx.amount,
                method: method,
                description: tx.description
            });

            return {
                wallet: this.getWallet(key),
                transaction: tx,
                is_low_balance: w.balance < LOW_BALANCE_THRESHOLD
            };
        }

        debit(role = 'seller', amount, description = 'سداد عبر محفظة العميل', refId = '') {
            const numAmount = Number(amount);
            if (!numAmount || numAmount <= 0) {
                throw new Error('قيمة العملية غير صالحة');
            }
            const key = role === 'buyer' ? 'buyer' : 'seller';
            const w = this.data[key];
            if (Number(w.balance) < numAmount) {
                throw new Error(`رصيد المحفظة غير كافٍ (${Number(w.balance).toFixed(2)} ر.س). المطلوب ${numAmount.toFixed(2)} ر.س — يرجى شحن المحفظة أولاً.`);
            }

            w.balance = Number((Number(w.balance) - numAmount).toFixed(2));
            const tx = {
                tx_id: `TX-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                type: 'debit',
                amount: Number(numAmount.toFixed(2)),
                balance_after: w.balance,
                method: 'محفظة العميل',
                description: refId ? `${description} (${refId})` : description,
                created_at: new Date().toISOString().slice(0, 16).replace('T', ' ')
            };
            w.transactions.unshift(tx);
            this.save(true);

            this._syncBackend('/api/future/wallet/debit', {
                role: key,
                amount: tx.amount,
                description: tx.description,
                ref_id: refId
            });

            return {
                wallet: this.getWallet(key),
                transaction: tx,
                is_low_balance: w.balance < LOW_BALANCE_THRESHOLD
            };
        }

        _syncBackend(url, body) {
            try {
                if (typeof window !== 'undefined' && window.location.protocol !== 'file:') {
                    fetch(url, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(body)
                    }).catch(() => {});
                }
            } catch (e) {}
        }
    }

    if (typeof window !== 'undefined') {
        window.WalletStore = new WalletManager();
    }
})();
