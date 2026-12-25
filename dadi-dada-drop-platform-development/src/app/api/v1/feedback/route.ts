import { db } from "@/db";
import { feedbacks } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { z } from "zod";
const schema = z.object({ bookingId: z.string().uuid().optional(), rating: z.number().int().min(1).max(5), comment: z.string().optional() });
export async function POST(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0].message, 422);
  const [f] = await db.insert(feedbacks).values({ userId: u.id, bookingId: parsed.data.bookingId || null, rating: parsed.data.rating, comment: parsed.data.comment }).returning();
  return Response.json({ success: true, data: f, error: null }, { status: 201 });
}
export async function GET() {
  const rows = await db.select().from(feedbacks).orderBy(feedbacks.createdAt);
  return Response.json({ success: true, data: rows, error: null });
}
