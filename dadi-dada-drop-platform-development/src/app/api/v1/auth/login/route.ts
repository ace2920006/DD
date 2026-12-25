import { db } from "@/db";
import { users, auditLogs } from "@/db/schema";
import { verifyPassword, signToken, errorResponse } from "@/lib/auth";
import { z } from "zod";
import { eq } from "drizzle-orm";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse("Invalid credentials", 401);
  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase()));
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) return errorResponse("Invalid email or password", 401);
  if (!user.isActive) return errorResponse("Account suspended. Contact support.", 403);
  await db.insert(auditLogs).values({ userId: user.id, action: "LOGIN", entity: "User", entityId: user.id });
  const token = signToken({ id: user.id, email: user.email, role: user.role as any, name: user.name });
  const res = Response.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, language: user.language } }, error: null });
  res.headers.set("Set-Cookie", `ddd_token=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 3600}; SameSite=Lax`);
  return res;
}
