import { db } from "@/db";
import { captains, captainTrainings, bookings } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "CAPTAIN") return errorResponse("Captain only", 403);
  const [cap] = await db.select().from(captains).where(eq(captains.userId, u.id));
  if (!cap) return errorResponse("Captain profile not found", 404);
  const trainings = await db.select().from(captainTrainings).where(eq(captainTrainings.captainId, cap.id));
  const myBookings = await db.select().from(bookings).where(eq(bookings.captainId, cap.id)).orderBy(desc(bookings.createdAt)).limit(20);
  return Response.json({ success: true, data: { captain: cap, trainings, bookings: myBookings }, error: null });
}

const patchSchema = z.object({ isAvailable: z.boolean().optional(), skills: z.array(z.string()).optional(), distanceKm: z.number().optional() });
export async function PATCH(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "CAPTAIN") return errorResponse("Captain only", 403);
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return errorResponse("Invalid input", 422);
  const [cap] = await db.select().from(captains).where(eq(captains.userId, u.id));
  if (!cap) return errorResponse("Not found", 404);
  const [upd] = await db.update(captains).set({ ...parsed.data, distanceKm: parsed.data.distanceKm?.toString() }).where(eq(captains.id, cap.id)).returning();
  return Response.json({ success: true, data: upd, error: null });
}

export async function POST(req: Request) {
  // Add training record
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "CAPTAIN") return errorResponse("Captain only", 403);
  const body = await req.json().catch(() => null);
  const [cap] = await db.select().from(captains).where(eq(captains.userId, u.id));
  if (!cap) return errorResponse("Not found", 404);
  const [t] = await db.insert(captainTrainings).values({ captainId: cap.id, title: body.title || "Mobility Assistance Training", provider: body.provider || "DDD Academy", certificateRef: body.certificateRef || `CERT-${Date.now()}`, completedAt: new Date() }).returning();
  return Response.json({ success: true, data: t, error: null }, { status: 201 });
}
