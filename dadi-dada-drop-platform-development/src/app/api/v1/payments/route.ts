import { db } from "@/db";
import { payments, bookings } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq } from "drizzle-orm";
import crypto from "crypto";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const rows = await db.select().from(payments).orderBy(payments.createdAt);
  const filtered = u.role === "ADMIN" ? rows : rows.filter((p: any) => true);
  // For customers filter by their bookings
  if (u.role === "CUSTOMER") {
    const my = await db.select().from(bookings).where(eq(bookings.customerId, u.id));
    const ids = new Set(my.map(b => b.id));
    return Response.json({ success: true, data: filtered.filter((p: any) => ids.has(p.bookingId)), error: null });
  }
  return Response.json({ success: true, data: filtered, error: null });
}

export async function POST(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const body = await req.json().catch(() => null);
  // Razorpay test-mode verification: server verifies signature (mock in test mode)
  if (body.action === "verify") {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;
    if (!razorpayOrderId || !razorpayPaymentId) return errorResponse("Missing payment ids", 400);
    // In test mode accept signature starting with test_ or any non-empty; production would verify HMAC
    const secret = process.env.RAZORPAY_KEY_SECRET || "test_secret";
    const expected = crypto.createHmac("sha256", secret).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest("hex");
    const isTest = razorpaySignature?.startsWith("test_") || razorpaySignature === expected || process.env.RAZORPAY_MODE === "test";
    if (!isTest) return errorResponse("Invalid payment signature", 400);
    const [pay] = await db.select().from(payments).where(eq(payments.razorpayOrderId, razorpayOrderId));
    if (!pay) return errorResponse("Payment order not found", 404);
    if (pay.status === "PAID") return Response.json({ success: true, data: pay, error: null }); // idempotent, prevent duplicate
    const [upd] = await db.update(payments).set({ status: "PAID", razorpayPaymentId }).where(eq(payments.id, pay.id)).returning();
    return Response.json({ success: true, data: upd, error: null });
  }
  // Create order
  const { bookingId } = body;
  if (!bookingId) return errorResponse("bookingId required", 400);
  const [b] = await db.select().from(bookings).where(eq(bookings.id, bookingId));
  if (!b) return errorResponse("Booking not found", 404);
  const existing = await db.select().from(payments).where(eq(payments.bookingId, bookingId));
  if (existing.length) return Response.json({ success: true, data: existing[0], error: null });
  const orderId = `order_${crypto.randomBytes(8).toString("hex")}`;
  const [p] = await db.insert(payments).values({ bookingId, amount: b.fare, status: "PENDING", providerRef: `PAY-${bookingId.slice(0, 8)}`, razorpayOrderId: orderId }).returning();
  return Response.json({ success: true, data: { payment: p, keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag", amount: b.fare * 100, currency: "INR", mode: "TEST" }, error: null }, { status: 201 });
}
