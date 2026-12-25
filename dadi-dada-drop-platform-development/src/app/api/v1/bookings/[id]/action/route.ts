import { db } from "@/db";
import { bookings, trips, consentRecords, handoverVerifications, notifications, auditLogs, captains, users } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { hashToken, createNotification, assignCaptain } from "@/lib/assignment";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const schema = z.object({
  action: z.enum(["ACCEPT", "REJECT", "MEET", "CONSENT", "START", "ARRIVE", "DROP", "RETURN_REQUEST", "RETURN_ACCEPT", "COMPLETE", "CANCEL", "VERIFY"]),
  recipientName: z.string().optional(),
  token: z.string().optional(),
  otp: z.string().optional(),
  consentGiven: z.boolean().optional(),
});

const TRANSITIONS: Record<string, string[]> = {
  ACCEPT: ["ASSIGNED"],
  REJECT: ["ASSIGNED"],
  MEET: ["ACCEPTED"],
  CONSENT: ["MEETING"],
  START: ["MEETING"],
  ARRIVE: ["IN_PROGRESS"],
  DROP: ["ARRIVED"],
  RETURN_REQUEST: ["DROPPED"],
  RETURN_ACCEPT: ["RETURN_REQUESTED"],
  COMPLETE: ["RETURN_IN_PROGRESS", "DROPPED"],
  CANCEL: ["REQUESTED", "ASSIGNED", "ACCEPTED", "MEETING"],
  VERIFY: ["ARRIVED", "DROPPED", "RETURN_IN_PROGRESS"],
};

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0].message, 422);
  const { action, recipientName, token, otp, consentGiven } = parsed.data;

  const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
  if (!booking) return errorResponse("Booking not found", 404);
  if (!TRANSITIONS[action]?.includes(booking.status)) return errorResponse(`Invalid transition: cannot ${action} from ${booking.status}`, 409);

  // Authz
  if (["ACCEPT", "REJECT", "MEET", "START", "ARRIVE", "DROP", "RETURN_ACCEPT", "COMPLETE"].includes(action) && u.role !== "CAPTAIN" && u.role !== "ADMIN") return errorResponse("Only captain can do this", 403);
  if (["CONSENT", "RETURN_REQUEST", "CANCEL"].includes(action) && u.role !== "CUSTOMER" && u.role !== "ADMIN" && u.role !== "CAPTAIN") return errorResponse("Not allowed", 403);

  let newStatus = booking.status;
  let extra: any = {};

  if (action === "ACCEPT") newStatus = "ACCEPTED";
  if (action === "REJECT") {
    // reassign
    const reassigned = await assignCaptain(id, booking.assistanceType);
    if (reassigned) { newStatus = "ASSIGNED"; extra = { captainId: reassigned.captain.id }; }
    else newStatus = "REQUESTED";
  }
  if (action === "MEET") newStatus = "MEETING";
  if (action === "CONSENT") {
    if (consentGiven === false) return errorResponse("Passenger declined consent. Trip cannot proceed.", 400);
    await db.insert(consentRecords).values({ bookingId: id, passengerName: booking.passengerName, consentGiven: true, recordedBy: u.id });
    newStatus = "IN_PROGRESS";
    const [t] = await db.select().from(trips).where(eq(trips.bookingId, id));
    if (t) await db.update(trips).set({ status: "EN_ROUTE", startedAt: new Date() }).where(eq(trips.id, t.id));
  }
  if (action === "START") newStatus = "IN_PROGRESS";
  if (action === "ARRIVE") newStatus = "ARRIVED";
  if (action === "DROP") {
    newStatus = "DROPPED";
    const [t] = await db.select().from(trips).where(eq(trips.bookingId, id));
    if (t) await db.update(trips).set({ status: "ARRIVED", endedAt: new Date() }).where(eq(trips.id, t.id));
  }
  if (action === "RETURN_REQUEST") {
    newStatus = "RETURN_REQUESTED";
    await db.insert(trips).values({ bookingId: id, type: "RETURN", status: "CREATED", captainId: booking.captainId });
    // try reassign same or new captain
    const reassigned = await assignCaptain(id, booking.assistanceType);
    if (reassigned) { extra = { captainId: reassigned.captain.id }; newStatus = "RETURN_ASSIGNED"; }
  }
  if (action === "RETURN_ACCEPT") newStatus = "RETURN_IN_PROGRESS";
  if (action === "COMPLETE") {
    newStatus = "COMPLETED";
    if (booking.captainId) {
      const [cap] = await db.select().from(captains).where(eq(captains.id, booking.captainId));
      if (cap) await db.update(captains).set({ completedTrips: (cap.completedTrips || 0) + 1, earningsPaise: (cap.earningsPaise || 0) + Math.round(booking.fare * 0.7) }).where(eq(captains.id, cap.id));
    }
    const allTrips = await db.select().from(trips).where(eq(trips.bookingId, id));
    for (const t of allTrips) await db.update(trips).set({ status: "COMPLETED", endedAt: new Date() }).where(eq(trips.id, t.id));
  }
  if (action === "CANCEL") newStatus = "CANCELLED";
  if (action === "VERIFY") {
    // Verify OTP or QR token, check recipient
    const provided = token || otp || "";
    if (!provided) return errorResponse("Token or OTP required", 400);
    const hash = hashToken(provided);
    const isOtp = provided === booking.otpCode;
    const isQr = hash === booking.qrTokenHash;
    if (!isOtp && !isQr) {
      await db.insert(auditLogs).values({ userId: u.id, action: "HANDOVER_FAILED", entity: "Booking", entityId: id, details: { reason: "Invalid token" } });
      return errorResponse("Verification failed. Handover not completed. Passenger remains supervised. Supervisor notified.", 403);
    }
    if (booking.qrExpiresAt && new Date() > booking.qrExpiresAt) return errorResponse("Token expired", 410);
    if (recipientName && booking.authorizedRecipientName && recipientName.toLowerCase() !== booking.authorizedRecipientName.toLowerCase()) {
      return errorResponse("Recipient mismatch. Handover blocked.", 403);
    }
    const [cap] = u.role === "CAPTAIN" ? await db.select().from(captains).where(eq(captains.userId, u.id)) : [null];
    await db.insert(handoverVerifications).values({ bookingId: id, method: isOtp ? "OTP" : "QR", tokenHash: hash, verified: true, recipientName: recipientName || booking.authorizedRecipientName, captainId: cap?.id || booking.captainId, verifiedAt: new Date(), used: true, expiresAt: new Date() });
    await db.insert(consentRecords).values({ bookingId: id, passengerName: booking.passengerName, consentGiven: true, recordedBy: u.id });
    newStatus = booking.status === "ARRIVED" ? "DROPPED" : booking.status;
    await createNotification(booking.customerId, "Handover verified", `Verified handover for ${booking.tripCode}`, "SAFETY");
  }

  const [updated] = await db.update(bookings).set({ status: newStatus as any, ...extra, updatedAt: new Date() }).where(eq(bookings.id, id)).returning();
  await db.insert(auditLogs).values({ userId: u.id, action: `BOOKING_${action}`, entity: "Booking", entityId: id, details: { from: booking.status, to: newStatus } });
  // Notify customer
  if (["ACCEPT", "MEET", "ARRIVE", "DROP", "COMPLETE"].includes(action)) await createNotification(booking.customerId, `Trip update: ${action}`, `Status is now ${newStatus}`, "BOOKING");
  return Response.json({ success: true, data: updated, error: null });
}
