import { db } from "@/db";
import { parkingLocations, meetingPoints } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq } from "drizzle-orm";
export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "PARTNER") return errorResponse("Partner only", 403);
  const rows = await db.select().from(parkingLocations).where(eq(parkingLocations.partnerId, u.id));
  const enriched = await Promise.all(rows.map(async (p) => ({ ...p, meetingPoints: await db.select().from(meetingPoints).where(eq(meetingPoints.parkingId, p.id)) })));
  return Response.json({ success: true, data: enriched, error: null });
}
export async function POST(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "PARTNER") return errorResponse("Partner only", 403);
  const body = await req.json().catch(() => null);
  if (!body.parkingId || !body.name) return errorResponse("parkingId and name required", 400);
  const [m] = await db.insert(meetingPoints).values({ parkingId: body.parkingId, name: body.name, description: body.description || "" }).returning();
  return Response.json({ success: true, data: m, error: null }, { status: 201 });
}
