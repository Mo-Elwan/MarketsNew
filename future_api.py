from fastapi import APIRouter, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel
from typing import List, Optional
import sqlite3
import os
import datetime
from database import get_connection

future_router = APIRouter(tags=["وضع B2B"])

# === نماذج البيانات (Pydantic Models) ===

class CreateLotRequest(BaseModel):
    farmer_name: str
    farmer_phone: str
    farm_name: str
    farm_location: str
    saudi_gap_cert: Optional[str] = "غير حاصل على شهادة"
    commodity: str
    category: str
    spoilage_tier: str
    quantity: float
    unit: str
    target_market: Optional[str] = ""
    scheduled_arrival: str
    image_url: Optional[str] = "static/images/products/tomatoes.jpg"
    applicant_type: Optional[str] = "farm"
    doc_number: Optional[str] = ""
    region: Optional[str] = ""
    governorate: Optional[str] = ""
    fulfillment_mode: Optional[str] = "direct"
    broker_name: Optional[str] = None
    reference_price: Optional[float] = 0.0
    description: Optional[str] = ""
    inspection_fee: Optional[float] = 150.0
    payment_method: Optional[str] = "مدى (Mada)"
    payment_status: Optional[str] = "paid"
    payment_ref: Optional[str] = ""
    request_id: Optional[str] = ""

class ScheduleInspectionRequest(BaseModel):
    assigned_inspector: str
    scheduled_inspection_at: str
    sms_message: Optional[str] = ""

class SubmitAssayingRequest(BaseModel):
    lot_id: str
    inspector_name: str
    lab_name: str
    moisture_pct: float
    purity_pct: float
    defect_pct: float
    sugar_brix: Optional[float] = 0.0
    quality_grade: str # درجة ممتازة A, درجة أولى B, درجة ثانية C
    reference_price: float
    inspection_notes: Optional[str] = ""

class PlaceBidRequest(BaseModel):
    auction_id: str
    lot_id: str
    bidder_name: str
    bidder_org: str
    bidder_city: str
    bid_amount: float

class CreateDisputeRequest(BaseModel):
    lot_id: str
    escrow_no: str
    complainant_name: str
    complainant_role: str
    dispute_type: str
    description: str

class ResolveDisputeRequest(BaseModel):
    dispute_id: int
    decision: str # resolved_full_payout, resolved_partial_discount, resolved_refund
    committee_decision: str
    partial_discount_amount: Optional[float] = 0.0

class UpdateColdChainRequest(BaseModel):
    lot_id: str
    current_temp: float
    current_humidity: float
    temp_status: str
    current_location: str
    eta: str

class UpdatePackagingRequest(BaseModel):
    lot_id: str
    package_type: str
    package_capacity: str
    total_packages: int
    pallets_count: int
    precooling_temp: float
    pulp_temp: float
    truck_plate: str
    driver_name: str
    driver_phone: str
    status: str


# === واجهات الـ API للوضع المستقبلي ===

@future_router.get("/api/future/lots")
def get_future_lots(status: Optional[str] = None):
    conn = get_connection()
    if status:
        query = "SELECT * FROM future_lots WHERE status = ? ORDER BY id DESC"
        rows = conn.execute(query, (status,)).fetchall()
    else:
        query = "SELECT * FROM future_lots ORDER BY id DESC"
        rows = conn.execute(query).fetchall()
    
    result = []
    for r in rows:
        d = dict(r)
        # جلب الفحص المخبري إن وجد
        assay = conn.execute("SELECT * FROM future_assaying WHERE lot_id = ?", (d["lot_id"],)).fetchone()
        d["assaying"] = dict(assay) if assay else None
        
        # جلب المزاد إن وجد
        auction = conn.execute("SELECT * FROM future_auctions WHERE lot_id = ?", (d["lot_id"],)).fetchone()
        d["auction"] = dict(auction) if auction else None

        # جلب التتبع المبرد إن وجد
        cold = conn.execute("SELECT * FROM future_coldchain WHERE lot_id = ?", (d["lot_id"],)).fetchone()
        d["coldchain"] = dict(cold) if cold else None

        result.append(d)
    conn.close()
    return result

@future_router.get("/api/future/lots/{lot_id}")
def get_future_lot_detail(lot_id: str):
    conn = get_connection()
    lot = conn.execute("SELECT * FROM future_lots WHERE lot_id = ?", (lot_id,)).fetchone()
    if not lot:
        conn.close()
        raise HTTPException(status_code=404, detail="الدفعة غير موجودة")
    
    d = dict(lot)
    assay = conn.execute("SELECT * FROM future_assaying WHERE lot_id = ?", (lot_id,)).fetchone()
    d["assaying"] = dict(assay) if assay else None

    auction = conn.execute("SELECT * FROM future_auctions WHERE lot_id = ?", (lot_id,)).fetchone()
    d["auction"] = dict(auction) if auction else None

    bids = conn.execute("SELECT * FROM future_bids WHERE lot_id = ? ORDER BY id DESC", (lot_id,)).fetchall()
    d["bids"] = [dict(b) for b in bids]

    cold = conn.execute("SELECT * FROM future_coldchain WHERE lot_id = ?", (lot_id,)).fetchone()
    d["coldchain"] = dict(cold) if cold else None

    escrow = conn.execute("SELECT * FROM future_escrow_orders WHERE lot_id = ?", (lot_id,)).fetchone()
    d["escrow"] = dict(escrow) if escrow else None

    conn.close()
    return d

def ensure_future_lots_columns(cursor):
    cursor.execute("PRAGMA table_info(future_lots)")
    existing_cols = [c["name"] for c in cursor.fetchall()]
    for col, col_type in [
        ("applicant_type", "TEXT DEFAULT 'farm'"),
        ("doc_number", "TEXT DEFAULT ''"),
        ("region", "TEXT DEFAULT ''"),
        ("governorate", "TEXT DEFAULT ''"),
        ("fulfillment_mode", "TEXT DEFAULT 'direct'"),
        ("broker_name", "TEXT"),
        ("reference_price", "REAL DEFAULT 0.0"),
        ("description", "TEXT DEFAULT ''"),
        ("inspection_fee", "REAL DEFAULT 150.0"),
        ("payment_method", "TEXT DEFAULT 'مدى (Mada)'"),
        ("payment_status", "TEXT DEFAULT 'paid'"),
        ("payment_ref", "TEXT DEFAULT ''"),
        ("assigned_inspector", "TEXT DEFAULT ''"),
        ("scheduled_inspection_at", "TEXT DEFAULT ''"),
        ("sms_notified", "INTEGER DEFAULT 0"),
        ("sms_message", "TEXT DEFAULT ''"),
        ("request_id", "TEXT DEFAULT ''")
    ]:
        if col not in existing_cols:
            cursor.execute(f"ALTER TABLE future_lots ADD COLUMN {col} {col_type}")

@future_router.post("/api/future/lots")
def create_future_lot(data: CreateLotRequest):
    conn = get_connection()
    cursor = conn.cursor()
    ensure_future_lots_columns(cursor)

    # توليد كود دفعة جديد
    count = cursor.execute("SELECT COUNT(*) as c FROM future_lots").fetchone()["c"] + 1
    lot_id = f"SA-2026-{count:04d}"
    target_market_val = (data.target_market or "").strip()
    req_id_val = (data.request_id or "").strip() or lot_id

    cursor.execute("""
    INSERT INTO future_lots (
        lot_id, farmer_name, farmer_phone, farm_name, farm_location, saudi_gap_cert,
        commodity, category, spoilage_tier, quantity, unit, target_market, scheduled_arrival,
        status, image_url, applicant_type, doc_number, region, governorate,
        fulfillment_mode, broker_name, reference_price, description,
        inspection_fee, payment_method, payment_status, payment_ref, request_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'registered', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        lot_id, data.farmer_name, data.farmer_phone, data.farm_name, data.farm_location,
        data.saudi_gap_cert, data.commodity, data.category, data.spoilage_tier,
        data.quantity, data.unit, target_market_val, data.scheduled_arrival, data.image_url,
        data.applicant_type or "farm", data.doc_number or "", data.region or "",
        data.governorate or "", data.fulfillment_mode or "direct",
        data.broker_name, data.reference_price or 0.0, data.description or "",
        data.inspection_fee or 150.0, data.payment_method or "مدى (Mada)",
        data.payment_status or "paid", data.payment_ref or "", req_id_val
    ))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "lot_id": lot_id,
        "message": f"تم سداد رسوم الفحص وتقديم طلب الفحص في الموقع ({lot_id}) بنجاح"
    }

@future_router.post("/api/future/lots/{lot_id}/schedule-inspection")
def schedule_lot_inspection(lot_id: str, data: ScheduleInspectionRequest):
    conn = get_connection()
    cursor = conn.cursor()
    ensure_future_lots_columns(cursor)

    lot = cursor.execute("SELECT * FROM future_lots WHERE lot_id = ?", (lot_id,)).fetchone()
    if not lot:
        conn.close()
        raise HTTPException(status_code=404, detail="الطلب غير موجود")

    sms_text = data.sms_message or (
        f"عزيزي {lot['farmer_name']}، تم تحديد موعد الفحص الميداني لطلبكم رقم {lot_id} "
        f"بتاريخ {data.scheduled_inspection_at} عبر الفني المختص {data.assigned_inspector}. المنصة الوطنية للتسويق."
    )

    req_id = lot["request_id"] if "request_id" in lot.keys() and lot["request_id"] else lot_id
    cursor.execute("""
    UPDATE future_lots
    SET assigned_inspector = ?, scheduled_inspection_at = ?, sms_notified = 1, sms_message = ?,
        status = CASE WHEN status = 'registered' THEN 'scheduled' ELSE status END
    WHERE lot_id = ? OR (request_id IS NOT NULL AND request_id != '' AND request_id = ?)
    """, (data.assigned_inspector, data.scheduled_inspection_at, sms_text, lot_id, req_id))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "lot_id": lot_id,
        "sms_message": sms_text,
        "message": f"تم تحديد موعد الفحص وإشعار مقدم الطلب برسالة نصية (SMS) بنجاح"
    }

@future_router.post("/api/future/assaying")
def submit_future_assaying(data: SubmitAssayingRequest):
    conn = get_connection()
    cursor = conn.cursor()

    lot = cursor.execute("SELECT * FROM future_lots WHERE lot_id = ?", (data.lot_id,)).fetchone()
    if not lot:
        conn.close()
        raise HTTPException(status_code=404, detail="الدفعة غير موجودة")

    cert_count = cursor.execute("SELECT COUNT(*) as c FROM future_assaying").fetchone()["c"] + 1
    cert_no = f"CERT-MEWA-2026-{8800 + cert_count:04d}"

    cursor.execute("""
    INSERT INTO future_assaying (
        lot_id, certificate_no, inspector_name, lab_name, moisture_pct, purity_pct,
        defect_pct, sugar_brix, quality_grade, reference_price, inspection_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.lot_id, cert_no, data.inspector_name, data.lab_name, data.moisture_pct,
        data.purity_pct, data.defect_pct, data.sugar_brix, data.quality_grade,
        data.reference_price, data.inspection_notes
    ))

    # تحديث حالة الدفعة إلى "تم الفحص وإصدار الشهادة" ليتمكن البائع من عرضها في المزاد
    cursor.execute("UPDATE future_lots SET status = 'graded' WHERE lot_id = ?", (data.lot_id,))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "certificate_no": cert_no,
        "message": f"تم فحص العينات في الموقع وإصدار شهادة الجودة المعتمدة {cert_no} بنجاح. يمكن للبائع الآن عرض المنتج في المزاد."
    }

@future_router.post("/api/future/lots/{lot_id}/launch-auction")
def launch_lot_auction(lot_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    lot = cursor.execute("SELECT * FROM future_lots WHERE lot_id = ?", (lot_id,)).fetchone()
    if not lot:
        conn.close()
        raise HTTPException(status_code=404, detail="الدفعة غير موجودة")

    assay = cursor.execute("SELECT * FROM future_assaying WHERE lot_id = ?", (lot_id,)).fetchone()
    if not assay:
        conn.close()
        raise HTTPException(status_code=400, detail="يجب إتمام الفحص الميداني وإصدار الشهادة قبل عرض المنتج في المزاد")

    existing_auc = cursor.execute("SELECT * FROM future_auctions WHERE lot_id = ?", (lot_id,)).fetchone()
    if existing_auc:
        cursor.execute("UPDATE future_lots SET status = 'auction_active' WHERE lot_id = ?", (lot_id,))
        conn.commit()
        conn.close()
        return {
            "status": "success",
            "auction_id": existing_auc["auction_id"],
            "message": f"المنتج مدرج بالفعل في قاعة المزاد ({existing_auc['auction_id']})"
        }

    auc_count = cursor.execute("SELECT COUNT(*) as c FROM future_auctions").fetchone()["c"] + 1
    auc_id = f"AUC-2026-{100 + auc_count:03d}"
    start_price = round((assay["reference_price"] or 10.0) * 0.85, 2)
    closing_time = (datetime.datetime.now() + datetime.timedelta(hours=4)).strftime("%Y-%m-%d %H:%M")

    cursor.execute("""
    INSERT INTO future_auctions (
        auction_id, lot_id, start_price, current_bid, highest_bidder_name,
        highest_bidder_city, bid_count, auction_status, closing_time
    ) VALUES (?, ?, ?, ?, 'في انتظار المزايدات الأولى', 'سوق وطني موحد', 0, 'active', ?)
    """, (auc_id, lot_id, start_price, start_price, closing_time))

    cursor.execute("UPDATE future_lots SET status = 'auction_active' WHERE lot_id = ?", (lot_id,))
    conn.commit()
    conn.close()
    return {
        "status": "success",
        "auction_id": auc_id,
        "message": f"تم عرض المنتج في المزاد الوطني بنجاح ({auc_id})"
    }

@future_router.get("/api/future/auctions")
def get_future_auctions():
    conn = get_connection()
    auctions = conn.execute("SELECT * FROM future_auctions ORDER BY id DESC").fetchall()
    res = []
    for a in auctions:
        ad = dict(a)
        lot = conn.execute("SELECT * FROM future_lots WHERE lot_id = ?", (ad["lot_id"],)).fetchone()
        ad["lot"] = dict(lot) if lot else None
        assay = conn.execute("SELECT * FROM future_assaying WHERE lot_id = ?", (ad["lot_id"],)).fetchone()
        ad["assaying"] = dict(assay) if assay else None
        bids = conn.execute("SELECT * FROM future_bids WHERE auction_id = ? ORDER BY bid_amount DESC", (ad["auction_id"],)).fetchall()
        ad["bids"] = [dict(b) for b in bids]
        res.append(ad)
    conn.close()
    return res

@future_router.post("/api/future/auctions/{auction_id}/bid")
def place_future_bid(auction_id: str, data: PlaceBidRequest):
    conn = get_connection()
    cursor = conn.cursor()

    auc = cursor.execute("SELECT * FROM future_auctions WHERE auction_id = ?", (auction_id,)).fetchone()
    if not auc:
        conn.close()
        raise HTTPException(status_code=404, detail="المزاد غير موجود")

    if auc["auction_status"] != "active":
        conn.close()
        raise HTTPException(status_code=400, detail="المزاد مغلق")

    if data.bid_amount <= auc["current_bid"]:
        conn.close()
        raise HTTPException(status_code=400, detail=f"قيمة المزايدة يجب أن تتجاوز السعر الحالي ({auc['current_bid']} ريال)")

    cursor.execute("""
    INSERT INTO future_bids (auction_id, lot_id, bidder_name, bidder_org, bidder_city, bid_amount)
    VALUES (?, ?, ?, ?, ?, ?)
    """, (auction_id, data.lot_id, data.bidder_name, data.bidder_org, data.bidder_city, data.bid_amount))

    new_count = auc["bid_count"] + 1
    cursor.execute("""
    UPDATE future_auctions 
    SET current_bid = ?, highest_bidder_name = ?, highest_bidder_city = ?, bid_count = ?
    WHERE auction_id = ?
    """, (data.bid_amount, f"{data.bidder_name} ({data.bidder_org})", data.bidder_city, new_count, auction_id))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "current_bid": data.bid_amount,
        "bid_count": new_count,
        "message": f"تم تسجيل مزايدتك بنجاح بمبلغ {data.bid_amount} ريال"
    }

@future_router.post("/api/future/auctions/{auction_id}/close-and-escrow")
def close_auction_and_create_escrow(auction_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    auc = cursor.execute("SELECT * FROM future_auctions WHERE auction_id = ?", (auction_id,)).fetchone()
    if not auc:
        conn.close()
        raise HTTPException(status_code=404, detail="المزاد غير موجود")

    lot = cursor.execute("SELECT * FROM future_lots WHERE lot_id = ?", (auc["lot_id"],)).fetchone()
    if not lot:
        conn.close()
        raise HTTPException(status_code=404, detail="الدفعة غير موجودة")

    cursor.execute("UPDATE future_auctions SET auction_status = 'closed' WHERE auction_id = ?", (auction_id,))

    esc_count = cursor.execute("SELECT COUNT(*) as c FROM future_escrow_orders").fetchone()["c"] + 1
    esc_no = f"ESC-2026-{700 + esc_count:03d}"

    winning_rate = auc["current_bid"]
    total = round(winning_rate * lot["quantity"], 2)
    platform_fee = round(total * 0.05, 2)
    seller_net = round(total - platform_fee, 2)
    verify_code = f"VERIFY-{1000 + esc_count:04d}"

    cursor.execute("""
    INSERT INTO future_escrow_orders (
        escrow_no, lot_id, buyer_name, buyer_phone, seller_name, commodity,
        quantity, unit_price, total_amount, platform_fee, seller_net,
        escrow_status, delivery_confirmation_code
    ) VALUES (?, ?, ?, '0550000000', ?, ?, ?, ?, ?, ?, ?, 'held_in_escrow', ?)
    """, (
        esc_no, lot["lot_id"], auc["highest_bidder_name"], lot["farmer_name"],
        lot["commodity"], lot["quantity"], winning_rate, total, platform_fee, seller_net, verify_code
    ))

    cursor.execute("UPDATE future_lots SET status = 'in_transit' WHERE lot_id = ?", (lot["lot_id"],))

    # إنشاء سجل تتبع مبرد أولي للشحنة
    permit_no = f"PERMIT-SA-2026-{120 + esc_count:03d}"
    cursor.execute("""
    INSERT OR REPLACE INTO future_coldchain (
        lot_id, transporter_company, truck_plate, driver_name, driver_phone,
        transit_permit_no, cold_window_hours, target_temp_range, current_temp,
        current_humidity, temp_status, current_location, destination_market, eta
    ) VALUES (?, 'سلاسل النقل المبرد المعتمدة', 'س ع د 2030', 'سائق معتمد', '0551122334',
              ?, 4.0, '8°C - 12°C', 9.5, 84.0, 'normal', 'بوابة خروج السوق المركزي',
              ?, 'خلال ساعتين')
    """, (lot["lot_id"], permit_no, auc["highest_bidder_city"]))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "escrow_no": esc_no,
        "total_amount": total,
        "message": f"تم إغلاق المزاد وتفعيل حساب الضمان الرقمي {esc_no} وإصدار تصريح العبور المبرد"
    }

@future_router.get("/api/future/escrow")
def get_future_escrow_orders():
    conn = get_connection()
    orders = conn.execute("SELECT * FROM future_escrow_orders ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(o) for o in orders]

@future_router.post("/api/future/escrow/{escrow_no}/release")
def release_escrow(escrow_no: str):
    conn = get_connection()
    cursor = conn.cursor()

    order = cursor.execute("SELECT * FROM future_escrow_orders WHERE escrow_no = ?", (escrow_no,)).fetchone()
    if not order:
        conn.close()
        raise HTTPException(status_code=404, detail="سجل الضمان غير موجود")

    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    cursor.execute("""
    UPDATE future_escrow_orders 
    SET escrow_status = 'released_to_seller', released_at = ?
    WHERE escrow_no = ?
    """, (now, escrow_no))

    cursor.execute("UPDATE future_lots SET status = 'accepted' WHERE lot_id = ?", (order["lot_id"],))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "message": f"تمت مطابقة الاستلام والإفراج الفوري عن مبلغ {order['seller_net']} ريال لحساب المزارع البنكي"
    }

@future_router.get("/api/future/coldchain")
def get_future_coldchain():
    conn = get_connection()
    logs = conn.execute("""
    SELECT c.*, l.commodity, l.farmer_name, l.quantity, l.unit
    FROM future_coldchain c
    JOIN future_lots l ON c.lot_id = l.lot_id
    ORDER BY c.id DESC
    """).fetchall()
    conn.close()
    return [dict(l) for l in logs]

@future_router.post("/api/future/coldchain/update")
def update_future_coldchain(data: UpdateColdChainRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
    UPDATE future_coldchain
    SET current_temp = ?, current_humidity = ?, temp_status = ?, current_location = ?, eta = ?
    WHERE lot_id = ?
    """, (data.current_temp, data.current_humidity, data.temp_status, data.current_location, data.eta, data.lot_id))

    conn.commit()
    conn.close()
    return {"status": "success", "message": "تم تحديث قراءات حساسات التبريد بنجاح"}

@future_router.post("/api/future/packaging")
def update_future_packaging(data: UpdatePackagingRequest):
    return {
        "status": "success",
        "message": f"تم بنجاح توثيق تشغيلة التعبئة للدفعة {data.lot_id} واعتماد الجاهزية للتحميل والتفويج",
        "packaging": data.dict()
    }

@future_router.get("/api/future/disputes")
def get_future_disputes():
    conn = get_connection()
    disputes = conn.execute("SELECT * FROM future_disputes ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(d) for d in disputes]

@future_router.post("/api/future/disputes")
def create_future_dispute(data: CreateDisputeRequest):
    conn = get_connection()
    cursor = conn.cursor()

    count = cursor.execute("SELECT COUNT(*) as c FROM future_disputes").fetchone()["c"] + 1
    disp_no = f"DISP-2026-{40 + count:03d}"

    cursor.execute("""
    INSERT INTO future_disputes (
        dispute_no, lot_id, escrow_no, complainant_name, complainant_role,
        dispute_type, description, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'under_review')
    """, (disp_no, data.lot_id, data.escrow_no, data.complainant_name, data.complainant_role, data.dispute_type, data.description))

    cursor.execute("UPDATE future_escrow_orders SET escrow_status = 'disputed_held' WHERE escrow_no = ?", (data.escrow_no,))
    cursor.execute("UPDATE future_lots SET status = 'disputed' WHERE lot_id = ?", (data.lot_id,))

    conn.commit()
    conn.close()
    return {
        "status": "success",
        "dispute_no": disp_no,
        "message": f"تم تسجيل النزاع برقم {disp_no} وتجميد الضمان وإحالته فوراً للجنة التحكيم السريع"
    }

@future_router.post("/api/future/disputes/resolve")
def resolve_future_dispute(data: ResolveDisputeRequest):
    conn = get_connection()
    cursor = conn.cursor()

    disp = cursor.execute("SELECT * FROM future_disputes WHERE id = ?", (data.dispute_id,)).fetchone()
    if not disp:
        conn.close()
        raise HTTPException(status_code=404, detail="النزاع غير موجود")

    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    cursor.execute("""
    UPDATE future_disputes
    SET status = ?, committee_decision = ?, resolved_at = ?
    WHERE id = ?
    """, (data.decision, data.committee_decision, now, data.dispute_id))

    if data.decision == "resolved_full_payout":
        cursor.execute("UPDATE future_escrow_orders SET escrow_status = 'released_to_seller', released_at = ? WHERE escrow_no = ?", (now, disp["escrow_no"]))
    elif data.decision == "resolved_refund":
        cursor.execute("UPDATE future_escrow_orders SET escrow_status = 'refunded_to_buyer', released_at = ? WHERE escrow_no = ?", (now, disp["escrow_no"]))
    elif data.decision == "resolved_partial_discount":
        cursor.execute("UPDATE future_escrow_orders SET escrow_status = 'released_to_seller', released_at = ? WHERE escrow_no = ?", (now, disp["escrow_no"]))

    cursor.execute("UPDATE future_lots SET status = 'accepted' WHERE lot_id = ?", (disp["lot_id"],))

    conn.commit()
    conn.close()
    return {"status": "success", "message": "تم اعتماد قرار لجنة فض النزاعات وتنفيذ التسوية المالية فوراً"}

class DisputeBuyerOrderRequest(BaseModel):
    reason: str
    details: Optional[str] = ""
    evidence: Optional[str] = ""

class PayBuyerOrderRequest(BaseModel):
    payment_method: Optional[str] = "مدى (Mada)"

@future_router.get("/api/future/reference-prices")
def get_future_reference_prices():
    conn = get_connection()
    prices = conn.execute("SELECT * FROM future_reference_prices ORDER BY id ASC").fetchall()
    conn.close()
    return [dict(p) for p in prices]

@future_router.get("/api/future/analytics")
def get_future_analytics():
    conn = get_connection()
    lots_count = conn.execute("SELECT COUNT(*) as c FROM future_lots").fetchone()["c"]
    graded_count = conn.execute("SELECT COUNT(*) as c FROM future_assaying").fetchone()["c"]
    active_auctions = conn.execute("SELECT COUNT(*) as c FROM future_auctions WHERE auction_status = 'active'").fetchone()["c"]
    escrow_total = conn.execute("SELECT COALESCE(SUM(total_amount), 0) as s FROM future_escrow_orders").fetchone()["s"]
    disputes_count = conn.execute("SELECT COUNT(*) as c FROM future_disputes").fetchone()["c"]
    resolved_disputes = conn.execute("SELECT COUNT(*) as c FROM future_disputes WHERE status != 'under_review'").fetchone()["c"]
    conn.close()

    return {
        "lots_count": lots_count,
        "graded_count": graded_count,
        "active_auctions": active_auctions,
        "escrow_total": round(escrow_total, 2),
        "disputes_count": disputes_count,
        "resolved_disputes": resolved_disputes,
        "coldchain_compliance": 99.4,
        "average_dispute_resolution_minutes": 42
    }

# قائمة طلبات المشتري الثابتة والمتوافقة
BUYER_SEED_ORDERS = [
    {
        "order_id": "ORD-2026-701",
        "lot_id": "SA-2026-0101",
        "auction_id": "AUC-2026-4401",
        "commodity": "طماطم محمية قطاف اليوم",
        "farmer_name": "مزارع الوادي بالخرج",
        "farm_location": "الخرج - منطقة الرياض",
        "quantity": 1500,
        "unit": "صندوق (6 كجم)",
        "unit_price": 19.50,
        "total_product": 29250.0,
        "fee": 1462.5,
        "vat": 219.38,
        "total_invoice": 30931.88,
        "status": "awaiting_payment",
        "invoice_no": "INV-SA-2026-9011",
        "created_at": "2026-11-04 09:30",
        "image_url": "static/images/products/tomatoes.jpg",
        "quality_grade": "الدرجة الممتازة (فاخر)",
        "saudi_gap": "معتمد (Saudi G.A.P.)",
        "target_market": "سوق العزيزية المركزي - الرياض",
        "buyer_name": "شركة التميمي للأسواق",
        "tracking": {
            "step": 1,
            "step_title": "تمت الترسية وبانتظار سداد الفاتورة",
            "current_temp": None,
            "truck_plate": None,
            "driver_name": None,
            "driver_phone": None,
            "eta": "بانتظار السداد لبدء التحميل والتبريد"
        }
    },
    {
        "order_id": "ORD-2026-702",
        "lot_id": "SA-2026-0102",
        "auction_id": "AUC-2026-4402",
        "commodity": "بطاطس مائدة صنف سبونتا",
        "farmer_name": "مؤسسة حائل للتنمية الزراعية",
        "farm_location": "بقعاء - منطقة حائل",
        "quantity": 12000,
        "unit": "كيس شبكي (15 كجم)",
        "unit_price": 2.75,
        "total_product": 33000.0,
        "fee": 1650.0,
        "vat": 247.50,
        "total_invoice": 34897.50,
        "status": "in_transit",
        "escrow_no": "ESC-2026-8802",
        "invoice_no": "INV-SA-2026-9012",
        "payment_method": "مدى (Mada) •••• 4012",
        "paid_at": "2026-11-04 08:30",
        "created_at": "2026-11-04 08:15",
        "image_url": "static/images/products/potatoes.jpg",
        "quality_grade": "الدرجة الأولى",
        "saudi_gap": "معتمد (Saudi G.A.P.)",
        "target_market": "سوق بريدة المركزي - القصيم",
        "buyer_name": "شركة التميمي للأسواق",
        "tracking": {
            "step": 4,
            "step_title": "في الطريق إلى سوق بريدة المركزي",
            "current_temp": 14.2,
            "target_temp": "12°C - 15°C",
            "humidity": 76,
            "temp_status": "normal",
            "truck_plate": "ح ل ق 9876",
            "driver_name": "خالد المطيري",
            "driver_phone": "0556677889",
            "current_location": "طريق حائل - القصيم السريع (كم 140)",
            "eta": "خلال 45 دقيقة (09:45 ص)"
        }
    },
    {
        "order_id": "ORD-2026-703",
        "lot_id": "SA-2026-0103",
        "auction_id": "AUC-2026-4403",
        "commodity": "بصل أحمر قصيمي مجفف",
        "farmer_name": "جمعية عنيزة الزراعية التعاونية",
        "farm_location": "عنيزة - منطقة القصيم",
        "quantity": 8000,
        "unit": "كيس شبكي (10 كجم)",
        "unit_price": 3.20,
        "total_product": 25600.0,
        "fee": 1280.0,
        "vat": 192.00,
        "total_invoice": 27072.00,
        "status": "arrived",
        "escrow_no": "ESC-2026-8803",
        "invoice_no": "INV-SA-2026-9013",
        "payment_method": "سداد (SADAD - الحساب التجاري)",
        "paid_at": "2026-11-04 07:15",
        "created_at": "2026-11-04 07:00",
        "image_url": "static/images/products/zucchini.jpg",
        "quality_grade": "الدرجة الممتازة (فاخر)",
        "saudi_gap": "معتمد (Saudi G.A.P.)",
        "target_market": "سوق عنيزة المركزي",
        "buyer_name": "شركة التميمي للأسواق",
        "tracking": {
            "step": 5,
            "step_title": "وصلت رصيف التفريغ بالسوق وبانتظار الاستلام أو الاعتراض",
            "current_temp": 19.5,
            "target_temp": "18°C - 22°C",
            "humidity": 62,
            "temp_status": "normal",
            "truck_plate": "ص ع ط 5511",
            "driver_name": "سلمان الحربي",
            "driver_phone": "0501144778",
            "current_location": "رصيف تفريغ رقم 4 - سوق عنيزة",
            "eta": "تم الوصول بنجاح"
        }
    }
]

@future_router.get("/api/future/buyer/orders")
def get_future_buyer_orders():
    return BUYER_SEED_ORDERS

@future_router.post("/api/future/buyer/orders/{order_id}/pay")
def pay_future_buyer_order(order_id: str, data: PayBuyerOrderRequest):
    order = next((o for o in BUYER_SEED_ORDERS if o["order_id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    order["status"] = "in_transit"
    order["payment_method"] = data.payment_method
    order["paid_at"] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    if not order.get("escrow_no"):
        order["escrow_no"] = f"ESC-2026-{datetime.datetime.now().strftime('%S%M')}"
    return {"status": "success", "message": "تم سداد الفاتورة وإيداع المبلغ في حساب الضمان", "order": order}

@future_router.post("/api/future/buyer/orders/{order_id}/confirm")
def confirm_future_buyer_order(order_id: str):
    order = next((o for o in BUYER_SEED_ORDERS if o["order_id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    order["status"] = "completed"
    order["completed_at"] = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    return {"status": "success", "message": "تم تأكيد الاستلام بنجاح وصرف مستحقات المزارع", "order": order}

@future_router.post("/api/future/buyer/orders/{order_id}/dispute")
def dispute_future_buyer_order(order_id: str, data: DisputeBuyerOrderRequest):
    order = next((o for o in BUYER_SEED_ORDERS if o["order_id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="الطلب غير موجود")
    disp_id = f"DIS-2026-{datetime.datetime.now().strftime('%S%M')}"
    order["status"] = "disputed"
    order["dispute_id"] = disp_id
    order["dispute_reason"] = data.reason
    return {"status": "success", "message": f"تم تسجيل الاعتراض برقم {disp_id} وتجميد الضمان", "dispute_id": disp_id}


# === نظام محفظة العميل (للبائع والمشتري) ===

class WalletTopUpRequest(BaseModel):
    role: str = "seller"  # seller or buyer
    amount: float
    method: str = "مدى (Mada)"
    description: Optional[str] = ""

class WalletDebitRequest(BaseModel):
    role: str = "seller"
    amount: float
    description: str = "سداد عبر محفظة العميل"
    ref_id: Optional[str] = ""

def ensure_wallet_tables(cursor):
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wallets (
        role TEXT PRIMARY KEY,
        owner_name TEXT NOT NULL,
        account_no TEXT NOT NULL,
        balance REAL NOT NULL DEFAULT 0.0,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wallet_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tx_id TEXT NOT NULL,
        role TEXT NOT NULL,
        tx_type TEXT NOT NULL, -- credit or debit
        amount REAL NOT NULL,
        balance_after REAL NOT NULL,
        method TEXT NOT NULL,
        description TEXT NOT NULL,
        ref_id TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    """)
    if cursor.execute("SELECT COUNT(*) as c FROM wallets").fetchone()["c"] == 0:
        cursor.executemany(
            "INSERT INTO wallets (role, owner_name, account_no, balance) VALUES (?, ?, ?, ?)",
            [
                ("seller", "مزرعة واحة الخرج العضوية (سليمان العبدالله)", "WAL-SA-SEL-9812", 850.00),
                ("buyer", "شركة التميمي للأسواق والتموين", "WAL-SA-BUY-4409", 1150.00),
            ],
        )
        cursor.executemany(
            "INSERT INTO wallet_transactions (tx_id, role, tx_type, amount, balance_after, method, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
                ("TX-2026-3041", "seller", "debit", 150.00, 850.00, "محفظة العميل", "سداد رسوم الفحص الميداني في الموقع — طلب REQ-2026-5001", "2026-12-01 09:30"),
                ("TX-2026-3035", "seller", "credit", 2400.00, 2400.00, "حساب الضمان (Escrow)", "إيداع صافي مستحقات توريد دفعة طماطم محمية SA-2026-0101", "2026-11-28 11:20"),
                ("TX-2026-4012", "buyer", "debit", 850.00, 1150.00, "محفظة العميل", "سداد طلب شراء مباشر — سلة منتجات طازجة", "2026-11-30 16:40"),
                ("TX-2026-4008", "buyer", "credit", 2000.00, 2000.00, "مدى (Mada)", "شحن رصيد المحفظة الإلكتروني الفوري", "2026-11-28 10:05"),
            ],
        )

@future_router.get("/api/future/wallet/{role}")
def get_wallet(role: str):
    key = "buyer" if role == "buyer" else "seller"
    conn = get_connection()
    cursor = conn.cursor()
    ensure_wallet_tables(cursor)
    conn.commit()

    wallet = dict(cursor.execute("SELECT * FROM wallets WHERE role = ?", (key,)).fetchone())
    txs = [dict(r) for r in cursor.execute("SELECT * FROM wallet_transactions WHERE role = ? ORDER BY id DESC", (key,)).fetchall()]
    conn.close()

    wallet["is_low_balance"] = wallet["balance"] < 1000.0
    wallet["low_balance_threshold"] = 1000.0
    wallet["transactions"] = txs
    return wallet

@future_router.post("/api/future/wallet/topup")
def topup_wallet(data: WalletTopUpRequest):
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="يرجى إدخال مبلغ شحن صحيح")
    key = "buyer" if data.role == "buyer" else "seller"
    conn = get_connection()
    cursor = conn.cursor()
    ensure_wallet_tables(cursor)

    w = cursor.execute("SELECT * FROM wallets WHERE role = ?", (key,)).fetchone()
    new_bal = round(float(w["balance"]) + float(data.amount), 2)
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    tx_id = f"TX-2026-{datetime.datetime.now().strftime('%H%M%S')}"
    desc = data.description.strip() if data.description else f"شحن وإضافة رصيد عبر {data.method}"

    cursor.execute("UPDATE wallets SET balance = ?, updated_at = ? WHERE role = ?", (new_bal, now_str, key))
    cursor.execute(
        "INSERT INTO wallet_transactions (tx_id, role, tx_type, amount, balance_after, method, description, created_at) VALUES (?, ?, 'credit', ?, ?, ?, ?, ?)",
        (tx_id, key, round(float(data.amount), 2), new_bal, data.method, desc, now_str),
    )
    conn.commit()
    conn.close()
    return {"status": "success", "balance": new_bal, "is_low_balance": new_bal < 1000.0, "tx_id": tx_id}

@future_router.post("/api/future/wallet/debit")
def debit_wallet(data: WalletDebitRequest):
    if data.amount <= 0:
        raise HTTPException(status_code=400, detail="قيمة الخصم غير صالحة")
    key = "buyer" if data.role == "buyer" else "seller"
    conn = get_connection()
    cursor = conn.cursor()
    ensure_wallet_tables(cursor)

    w = cursor.execute("SELECT * FROM wallets WHERE role = ?", (key,)).fetchone()
    if float(w["balance"]) < float(data.amount):
        conn.close()
        raise HTTPException(status_code=400, detail="رصيد المحفظة غير كافٍ لإتمام العملية")

    new_bal = round(float(w["balance"]) - float(data.amount), 2)
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    tx_id = f"TX-2026-{datetime.datetime.now().strftime('%H%M%S')}"

    cursor.execute("UPDATE wallets SET balance = ?, updated_at = ? WHERE role = ?", (new_bal, now_str, key))
    cursor.execute(
        "INSERT INTO wallet_transactions (tx_id, role, tx_type, amount, balance_after, method, description, ref_id, created_at) VALUES (?, ?, 'debit', ?, ?, 'محفظة العميل', ?, ?, ?)",
        (tx_id, key, round(float(data.amount), 2), new_bal, data.description, data.ref_id or "", now_str),
    )
    conn.commit()
    conn.close()
    return {"status": "success", "balance": new_bal, "is_low_balance": new_bal < 1000.0, "tx_id": tx_id}
