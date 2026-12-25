import { db } from "@/db";
import { users, captains, captainTrainings, parkingLocations, meetingPoints } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function seedIfEmpty() {
  const existing = await db.select().from(users).limit(1);
  if (existing.length > 0) return;
  const pw = await hashPassword("demo123");
  const mk = async (name: string, email: string, role: any) => {
    const [u] = await db.insert(users).values({ name, email, passwordHash: pw, role, phone: "9876543210" }).returning();
    return u;
  };
  const customer = await mk("Sunita Patil (Demo Customer)", "customer@demo.in", "CUSTOMER");
  const captainUser = await mk("Ramesh Jadhav (Demo Captain)", "captain@demo.in", "CAPTAIN");
  const admin = await mk("Admin Demo", "admin@demo.in", "ADMIN");
  const partner = await mk("City Mall Parking (Demo Partner)", "partner@demo.in", "PARTNER");

  const [cap] = await db.insert(captains).values({ userId: captainUser.id, licenseNumber: "MH-12-DEMO-001", verificationStatus: "VERIFIED", isAvailable: true, skills: ["WALKING_SUPPORT", "WHEELCHAIR", "ARM_SUPPORT", "WALKER", "GUIDE"], rating: "4.8", distanceKm: "1.2", trainingCompleted: true }).returning();
  await db.insert(captainTrainings).values({ captainId: cap.id, title: "Mobility Assistance & Safety", provider: "DDD Academy", certificateRef: "CERT-DEMO-001", verified: true, completedAt: new Date() });

  const [p1] = await db.insert(parkingLocations).values({ partnerId: partner.id, name: "City Mall Parking", address: "MG Road, Pune", capacity: 120, pricePerHour: 40, status: "APPROVED", meetingPointName: "Main Entrance Gate", amenities: ["Wheelchair access", "Shade", "Seating"], lat: "18.5204", lng: "73.8567" }).returning();
  const [p2] = await db.insert(parkingLocations).values({ partnerId: partner.id, name: "Station Road Parking", address: "Station Road, Pune", capacity: 80, pricePerHour: 30, status: "APPROVED", meetingPointName: "Platform 1 Entrance", amenities: ["Ramp", "Lighting"], lat: "18.5289", lng: "73.8744" }).returning();
  await db.insert(meetingPoints).values({ parkingId: p1.id, name: "Main Entrance Gate", description: "Accessible meeting point with seating", lat: p1.lat, lng: p1.lng });
  await db.insert(meetingPoints).values({ parkingId: p2.id, name: "Platform 1 Entrance", description: "Ramp access", lat: p2.lat, lng: p2.lng });
  console.log("Seeded demo data");
}
