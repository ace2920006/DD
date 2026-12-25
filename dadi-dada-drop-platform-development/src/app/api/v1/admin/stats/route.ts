import { db } from "@/db";
import { users, captains, bookings, payments, safetyReports, parkingLocations } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "ADMIN") return errorResponse("Admin only", 403);
  const [uCount] = await db.select({ c: sql<number>`count(*)` }).from(users);
  const [cCount] = await db.select({ c: sql<number>`count(*)` }).from(captains);
  const [bCount] = await db.select({ c: sql<number>`count(*)` }).from(bookings);
  const [pCount] = await db.select({ c: sql<number>`count(*)` }).from(payments).where(eq(payments.status, "PAID"));
  const [rev] = await db.select({ s: sql<number>`coalesce(sum(amount),0)` }).from(payments).where(eq(payments.status, "PAID"));
  const activeTrips = await db.select().from(bookings).where(sql`${bookings.status} IN ('ASSIGNED','ACCEPTED','MEETING','IN_PROGRESS','ARRIVED','RETURN_ASSIGNED','RETURN_IN_PROGRESS')`);
  const pendingCaptains = await db.select().from(captains).where(eq(captains.verificationStatus, "PENDING"));
  const pendingParking = await db.select().from(parkingLocations).where(eq(parkingLocations.status, "PENDING"));
  const openSafety = await db.select().from(safetyReports).where(eq(safetyReports.status, "OPEN"));
  const byStatus = await db.select({ status: bookings.status, c: sql<number>`count(*)` }).from(bookings).groupBy(bookings.status);
  const byDay = await db.select({ day: sql<string>`to_char(created_at,'YYYY-MM-DD')`, c: sql<number>`count(*)` }).from(bookings).groupBy(sql`to_char(created_at,'YYYY-MM-DD')`).orderBy(sql`to_char(created_at,'YYYY-MM-DD')`).limit(14);
  return Response.json({ success: true, data: { users: uCount.c, captains: cCount.c, bookings: bCount.c, paidPayments: pCount.c, revenue: rev.s, activeTrips: activeTrips.length, pendingCaptains: pendingCaptains.length, pendingParking: pendingParking.length, openSafety: openSafety.length, byStatus, byDay, activeList: activeTrips.slice(0, 10) }, error: null });
}
