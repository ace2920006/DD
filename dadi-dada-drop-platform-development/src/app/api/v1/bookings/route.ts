import { db } from "@/db";
import { bookings, parkingLocations, trips, payments, emergencyContacts, notifications, auditLogs, handoverVerifications } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { assignCaptain, generateOtp, generateTripCode, hashToken, createNotification } from "@/lib/assignment";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import QRCode from "qrcode";
import crypto from "crypto";

const schema = z.object({
  parkingId: z.string().uuid(),
  destination: z.string().min(2),
  assistanceType: z.enum(["WALKING_SUPPORT", "WHEELCHAIR", "WALKER", "ARM_SUPPORT", "GUIDE"]),
  passengerName: z.string().min(2),
  passengerAge: z.number().int().positive().optional(),
  passengerPhone: z.string().optional(),
  emergencyName: z.string().optional(),
  emergencyPhone: z.string().optional(),
  authorizedRecipientName: z.string().optional(),
  authorizedRecipientPhone: z.string().optional(),
  scheduledAt: z.string().optional(),
});

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  let rows;
  if (u.role === "CUSTOMER") rows = await db.select().from(bookings).where(eq(bookings.customerId, u.id)).orderBy(desc(bookings.createdAt));
  else if (u.role === "CAPTAIN") {
    const { captains } = await import("@/db/schema");
    const [cap] = await db.select().from(captains).where(eq(captains.userId, u.id));
    if (!cap) return Response.json({ success: true, data: [], error: null });
    rows = await db.select().from(bookings).where(eq(bookings.captainId, cap.id)).orderBy(desc(bookings.createdAt));
  } else if (u.role === "PARTNER") {
    const parks = await db.select().from(parkingLocations).where(eq(parkingLocations.partnerId, u.id));
    const ids = parks.map(p => p.id);
    const all = await db.select().from(bookings).orderBy(desc(bookings.createdAt));
    rows = all.filter(b => ids.includes(b.parkingId));
  } else rows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  // enrich with parking + captain names
  const enriched = await Promise.all(rows.map(async (b) => {
    const [p] = await db.select().from(parkingLocations).where(eq(parkingLocations.id, b.parkingId));
    let captainUser: any = null;
    if (b.captainId) {
      const { captains, users } = await import("@/db/schema");
      const [cap] = await db.select().from(captains).where(eq(captains.id, b.captainId));
      if (cap) { const [cu] = await db.select().from(users).where(eq(users.id, cap.userId)); captainUser = cu ? { name: cu.name, phone: cu.phone, rating: cap.rating } : null; }
    }
    return { ...b, parking: p, captainUser };
  }));
  return Response.json({ success: true, data: enriched, error: null });
}

export async function POST(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  if (u.role !== "CUSTOMER") return errorResponse("Only customers can book", 403);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0].message, 422);
  const d = parsed.data;
  const [parking] = await db.select().from(parkingLocations).where(eq(parkingLocations.id, d.parkingId));
  if (!parking || parking.status !== "APPROVED") return errorResponse("Parking location not approved", 400);

  const fare = 99 + parking.pricePerHour * 2 + (d.assistanceType === "WHEELCHAIR" ? 50 : 0);
  const otp = generateOtp();
  const rawQr = crypto.randomBytes(16).toString("hex");
  const qrExpires = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const tripCode = generateTripCode();

  const [booking] = await db.insert(bookings).values({
    customerId: u.id, parkingId: d.parkingId, destination: d.destination, assistanceType: d.assistanceType,
    passengerName: d.passengerName, passengerAge: d.passengerAge, passengerPhone: d.passengerPhone,
    emergencyName: d.emergencyName, emergencyPhone: d.emergencyPhone,
    authorizedRecipientName: d.authorizedRecipientName, authorizedRecipientPhone: d.authorizedRecipientPhone,
    fare, otpCode: otp, qrTokenHash: hashToken(rawQr), qrExpiresAt: qrExpires, tripCode,
    scheduledAt: d.scheduledAt ? new Date(d.scheduledAt) : new Date(),
    status: "REQUESTED",
  }).returning();

  if (d.emergencyName && d.emergencyPhone) await db.insert(emergencyContacts).values({ bookingId: booking.id, name: d.emergencyName, phone: d.emergencyPhone, relation: "Emergency" });
  await db.insert(trips).values({ bookingId: booking.id, type: "OUTBOUND", status: "CREATED" });
  await db.insert(handoverVerifications).values({ bookingId: booking.id, method: "QR", tokenHash: hashToken(rawQr), expiresAt: qrExpires });
  await db.insert(payments).values({ bookingId: booking.id, amount: fare, status: "PENDING", providerRef: `PAY-${booking.id.slice(0, 8)}`, razorpayOrderId: `order_${crypto.randomBytes(8).toString("hex")}`, method: "UPI" });

  // Assignment
  const assigned = await assignCaptain(booking.id, d.assistanceType);
  let finalBooking = booking;
  if (assigned) {
    const [upd] = await db.update(bookings).set({ captainId: assigned.captain.id, status: "ASSIGNED", updatedAt: new Date() }).where(eq(bookings.id, booking.id)).returning();
    finalBooking = upd;
    const { users, captains } = await import("@/db/schema");
    const [cap] = await db.select().from(captains).where(eq(captains.id, assigned.captain.id));
    if (cap) await createNotification(cap.userId, "New assignment", `Booking ${tripCode} to ${d.destination}. Score ${Math.round(assigned.score)}`, "ASSIGNMENT");
    await createNotification(u.id, "Captain assigned", `Your captain is assigned. Trip code ${tripCode}`, "BOOKING");
  } else {
    await createNotification(u.id, "Waiting for captain", "No captain available right now. We will assign shortly.", "BOOKING");
  }
  await db.insert(auditLogs).values({ userId: u.id, action: "BOOKING_CREATED", entity: "Booking", entityId: booking.id, details: { tripCode, fare } });

  const qrDataUrl = await QRCode.toDataURL(JSON.stringify({ tripCode, bookingId: booking.id, token: rawQr, otp }));
  return Response.json({ success: true, data: { booking: finalBooking, otp, qrToken: rawQr, qrDataUrl, assignmentScore: assigned?.score || null }, error: null }, { status: 201 });
}
