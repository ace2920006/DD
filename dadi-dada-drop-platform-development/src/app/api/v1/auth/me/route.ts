import { getSessionUser, errorResponse } from "@/lib/auth";
import { db } from "@/db";
import { users, captains } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const u = await getSessionUser(req as any);
  if (!u) return errorResponse("Not authenticated", 401);
  const [user] = await db.select().from(users).where(eq(users.id, u.id));
  if (!user) return errorResponse("User not found", 404);
  let captain = null;
  if (user.role === "CAPTAIN") {
    const [c] = await db.select().from(captains).where(eq(captains.userId, user.id));
    captain = c || null;
  }
  return Response.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, language: user.language }, captain }, error: null });
}
export async function POST() {
  const res = Response.json({ success: true, data: { ok: true }, error: null });
  res.headers.set("Set-Cookie", `ddd_token=; HttpOnly; Path=/; Max-Age=0`);
  return res;
}
