import { db } from "@/db";
import { safetyReports, notifications, users } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const rows = await db.select().from(safetyReports).orderBy(safetyReports.createdAt);
  return Response.json({ success: true, data: rows, error: null });
}
const schema = z.object({ bookingId: z.string().uuid().optional(), type: z.string().min(2), description: z.string().min(5), severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM") });
export async function POST(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0].message, 422);
  const [r] = await db.insert(safetyReports).values({ reporterId: u.id, bookingId: parsed.data.bookingId || null, type: parsed.data.type, description: parsed.data.description, severity: parsed.data.severity }).returning();
  // Notify admins
  const admins = await db.select().from(users).where(eq(users.role, "ADMIN"));
  for (const a of admins) await db.insert(notifications).values({ userId: a.id, title: "Safety report", message: `${parsed.data.type}: ${parsed.data.description.slice(0, 80)}`, type: "EMERGENCY" });
  return Response.json({ success: true, data: r, error: null }, { status: 201 });
}
