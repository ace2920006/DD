import { db } from "@/db";
import { users, captains, parkingLocations } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "ADMIN") return errorResponse("Admin only", 403);
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone, role: users.role, isActive: users.isActive, createdAt: users.createdAt }).from(users);
  const caps = await db.select().from(captains);
  const parks = await db.select().from(parkingLocations);
  return Response.json({ success: true, data: { users: rows, captains: caps, parking: parks }, error: null });
}

const schema = z.object({ userId: z.string().uuid(), isActive: z.boolean().optional(), verificationStatus: z.enum(["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"]).optional(), parkingId: z.string().uuid().optional(), parkingStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(), trainingCompleted: z.boolean().optional() });
export async function PATCH(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u || u.role !== "ADMIN") return errorResponse("Admin only", 403);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse("Invalid input", 422);
  const d = parsed.data;
  if (d.isActive !== undefined) await db.update(users).set({ isActive: d.isActive }).where(eq(users.id, d.userId));
  if (d.verificationStatus) {
    const [cap] = await db.select().from(captains).where(eq(captains.userId, d.userId));
    if (cap) await db.update(captains).set({ verificationStatus: d.verificationStatus, trainingCompleted: d.trainingCompleted ?? cap.trainingCompleted }).where(eq(captains.id, cap.id));
  }
  if (d.parkingId && d.parkingStatus) await db.update(parkingLocations).set({ status: d.parkingStatus }).where(eq(parkingLocations.id, d.parkingId));
  return Response.json({ success: true, data: { ok: true }, error: null });
}
