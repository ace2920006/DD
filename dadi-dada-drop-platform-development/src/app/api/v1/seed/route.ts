import { seedIfEmpty } from "@/lib/seed";
export async function GET() { await seedIfEmpty(); return Response.json({ success: true, data: { seeded: true }, error: null }); }
export async function POST() { await seedIfEmpty(); return Response.json({ success: true, data: { seeded: true }, error: null }); }
