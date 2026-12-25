import { db } from "@/db";
import { notifications } from "@/db/schema";
import { getSessionUser, errorResponse } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const rows = await db.select().from(notifications).where(eq(notifications.userId, u.id)).orderBy(desc(notifications.createdAt)).limit(50);
  return Response.json({ success: true, data: rows, error: null });
}
export async function PATCH(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, u.id));
  return Response.json({ success: true, data: { ok: true }, error: null });
}
