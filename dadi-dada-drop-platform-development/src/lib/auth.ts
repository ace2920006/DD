import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const SECRET = process.env.JWT_SECRET || "dadi-dada-dev-secret-change-in-prod-32chars!!";

export type Role = "CUSTOMER" | "CAPTAIN" | "ADMIN" | "PARTNER";

export interface JwtPayload { id: string; email: string; role: Role; name: string; }

export async function hashPassword(pw: string) { return bcrypt.hash(pw, 10); }
export async function verifyPassword(pw: string, hash: string) { return bcrypt.compare(pw, hash); }

export function signToken(payload: JwtPayload) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}

export async function getSessionUser(req?: NextRequest): Promise<JwtPayload | null> {
  try {
    let token: string | undefined;
    if (req) {
      token = req.cookies.get("ddd_token")?.value;
      if (!token) {
        const auth = req.headers.get("authorization");
        if (auth?.startsWith("Bearer ")) token = auth.slice(7);
      }
    } else {
      const c = await cookies();
      token = c.get("ddd_token")?.value;
    }
    if (!token) return null;
    return verifyToken(token);
  } catch { return null; }
}

export function requireRole(user: JwtPayload | null, roles: Role[]) {
  if (!user) return { ok: false as const, status: 401, error: "Not authenticated" };
  if (!roles.includes(user.role)) return { ok: false as const, status: 403, error: "Forbidden for this role" };
  return { ok: true as const, user };
}

export function jsonResponse(data: unknown, status = 200) {
  return Response.json({ success: status < 400, data, error: status >= 400 ? (data as any)?.error || "Error" : null }, { status });
}
export function errorResponse(message: string, status = 400) {
  return Response.json({ success: false, data: null, error: message }, { status });
}
