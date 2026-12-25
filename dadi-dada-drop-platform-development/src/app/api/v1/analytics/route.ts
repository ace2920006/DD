import { db } from "@/db";
import { bookings, payments } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { sql } from "drizzle-orm";
export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "ADMIN") return errorResponse("Admin only", 403);
  const byStatus = await db.select({ status: bookings.status, c: sql<number>`count(*)` }).from(bookings).groupBy(bookings.status);
  const revenueByDay = await db.select({ day: sql<string>`to_char(created_at,'YYYY-MM-DD')`, total: sql<number>`coalesce(sum(amount),0)` }).from(payments).where(sql`status='PAID'`).groupBy(sql`to_char(created_at,'YYYY-MM-DD')`).orderBy(sql`to_char(created_at,'YYYY-MM-DD')`).limit(14);
  const assistance = await db.select({ type: bookings.assistanceType, c: sql<number>`count(*)` }).from(bookings).groupBy(bookings.assistanceType);
  return Response.json({ success: true, data: { byStatus, revenueByDay, assistance }, error: null });
}
