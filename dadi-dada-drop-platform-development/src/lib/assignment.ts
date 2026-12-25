import { db } from "@/db";
import { captains, bookings, users } from "@/db/schema";
import { eq, and, notInArray, sql } from "drizzle-orm";
import crypto from "crypto";

export function generateOtp() { return Math.floor(100000 + Math.random() * 900000).toString(); }
export function generateTripCode() { return "DDD-" + Math.random().toString(36).slice(2, 8).toUpperCase(); }
export function hashToken(t: string) { return crypto.createHash("sha256").update(t).digest("hex"); }

/**
 * Captain Assignment Scoring Model (documented):
 * Eligibility filter first: VERIFIED + trainingCompleted + isAvailable + no active booking.
 * Score = competency(40) + rating(25) + proximity(20) + availability bonus(15)
 * - competency: 40 if captain skills include assistance type, else 15
 * - rating: rating/5 * 25
 * - proximity: max(0, 20 - distanceKm*2)
 * - availability: 15 if available else 0
 * Never assigns unverified/untrained. Distance is not sole factor.
 */
export async function assignCaptain(bookingId: string, assistanceType: string) {
  const activeStatuses = ["ASSIGNED", "ACCEPTED", "MEETING", "IN_PROGRESS", "RETURN_ASSIGNED", "RETURN_IN_PROGRESS"] as const;
  const busyCaptainIds = await db.select({ captainId: bookings.captainId }).from(bookings).where(notInArray(bookings.status, ["COMPLETED", "CANCELLED", "REQUESTED", "DROPPED", "RETURN_REQUESTED", "ARRIVED"] as any));
  const busy = new Set(busyCaptainIds.map(r => r.captainId).filter(Boolean) as string[]);

  const all = await db.select().from(captains).where(and(eq(captains.verificationStatus, "VERIFIED"), eq(captains.trainingCompleted, true), eq(captains.isAvailable, true)));
  const eligible = all.filter(c => !busy.has(c.id));
  if (eligible.length === 0) return null;

  const scored = eligible.map(c => {
    const skills: string[] = Array.isArray(c.skills) ? (c.skills as string[]) : [];
    const competency = skills.includes(assistanceType) ? 40 : 15;
    const ratingScore = (parseFloat(c.rating || "4.5") / 5) * 25;
    const proximity = Math.max(0, 20 - parseFloat(c.distanceKm || "2") * 2);
    const availability = c.isAvailable ? 15 : 0;
    const total = competency + ratingScore + proximity + availability;
    return { captain: c, score: total, breakdown: { competency, ratingScore: Math.round(ratingScore), proximity: Math.round(proximity), availability } };
  }).sort((a, b) => b.score - a.score);

  return scored[0];
}

export async function createNotification(userId: string, title: string, message: string, type = "INFO") {
  const { notifications } = await import("@/db/schema");
  await db.insert(notifications).values({ userId, title, message, type });
}

export async function audit(userId: string | null, action: string, entity: string, entityId: string, details: any = {}) {
  const { auditLogs } = await import("@/db/schema");
  await db.insert(auditLogs).values({ userId, action, entity, entityId, details });
}
