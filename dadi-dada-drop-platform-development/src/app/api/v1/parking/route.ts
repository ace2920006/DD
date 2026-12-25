import { db } from "@/db";
import { parkingLocations, meetingPoints } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const onlyApproved = url.searchParams.get("approved") !== "false";
  const rows = onlyApproved
    ? await db.select().from(parkingLocations).where(eq(parkingLocations.status, "APPROVED"))
    : await db.select().from(parkingLocations);
  const withPoints = await Promise.all(rows.map(async (p) => {
    const pts = await db.select().from(meetingPoints).where(eq(meetingPoints.parkingId, p.id));
    return { ...p, meetingPoints: pts };
  }));
  return Response.json({ success: true, data: withPoints, error: null });
}

const schema = z.object({
  name: z.string().min(2), address: z.string().min(5), capacity: z.number().int().positive().default(50),
  pricePerHour: z.number().int().positive().default(40), meetingPointName: z.string().optional(),
  lat: z.number().optional(), lng: z.number().optional(), amenities: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  if (!["PARTNER", "ADMIN"].includes(u.role)) return errorResponse("Only partners can register parking", 403);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0].message, 422);
  const d = parsed.data;
  const [row] = await db.insert(parkingLocations).values({
    partnerId: u.id, name: d.name, address: d.address, capacity: d.capacity, pricePerHour: d.pricePerHour,
    meetingPointName: d.meetingPointName || "Main Entrance", amenities: d.amenities,
    lat: d.lat?.toString(), lng: d.lng?.toString(), status: u.role === "ADMIN" ? "APPROVED" : "PENDING",
  }).returning();
  await db.insert(meetingPoints).values({ parkingId: row.id, name: row.meetingPointName || "Main Entrance", description: "Designated accessible meeting point", lat: row.lat, lng: row.lng });
  return Response.json({ success: true, data: row, error: null }, { status: 201 });
}
