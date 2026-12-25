import { db } from "@/db";
import { users, captains, auditLogs } from "@/db/schema";
import { hashPassword, signToken, errorResponse } from "@/lib/auth";
import { z } from "zod";
import { eq } from "drizzle-orm";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  role: z.enum(["CUSTOMER", "CAPTAIN", "PARTNER"]).default("CUSTOMER"),
  language: z.string().default("en"),
  licenseNumber: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return errorResponse(parsed.error.issues[0].message, 422);
  const { name, email, phone, password, role, language, licenseNumber } = parsed.data;
  const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  if (existing.length) return errorResponse("Email already registered", 409);
  const passwordHash = await hashPassword(password);
  const [user] = await db.insert(users).values({ name, email: email.toLowerCase(), phone, passwordHash, role, language }).returning();
  let captain = null;
  if (role === "CAPTAIN") {
    const [c] = await db.insert(captains).values({ userId: user.id, licenseNumber: licenseNumber || `LIC-${Date.now().toString().slice(-6)}`, skills: ["WALKING_SUPPORT", "ARM_SUPPORT"], trainingCompleted: false }).returning();
    captain = c;
  }
  await db.insert(auditLogs).values({ userId: user.id, action: "REGISTER", entity: "User", entityId: user.id, details: { role } });
  const token = signToken({ id: user.id, email: user.email, role: user.role as any, name: user.name });
  const res = Response.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone }, captain }, error: null });
  res.headers.set("Set-Cookie", `ddd_token=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 3600}; SameSite=Lax`);
  return res;
}
