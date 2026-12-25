import { pgTable, uuid, varchar, text, integer, boolean, timestamp, numeric, jsonb, pgEnum, index, uniqueIndex, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const roleEnum = pgEnum("role", ["CUSTOMER", "CAPTAIN", "ADMIN", "PARTNER"]);
export const verificationEnum = pgEnum("verification_status", ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"]);
export const parkingStatusEnum = pgEnum("parking_status", ["PENDING", "APPROVED", "REJECTED"]);
export const assistanceEnum = pgEnum("assistance_type", ["WALKING_SUPPORT", "WHEELCHAIR", "WALKER", "ARM_SUPPORT", "GUIDE"]);
export const bookingStatusEnum = pgEnum("booking_status", ["REQUESTED", "ASSIGNED", "ACCEPTED", "MEETING", "IN_PROGRESS", "ARRIVED", "DROPPED", "RETURN_REQUESTED", "RETURN_ASSIGNED", "RETURN_IN_PROGRESS", "COMPLETED", "CANCELLED"]);
export const tripTypeEnum = pgEnum("trip_type", ["OUTBOUND", "RETURN"]);
export const tripStatusEnum = pgEnum("trip_status", ["CREATED", "EN_ROUTE", "ARRIVED", "COMPLETED", "FAILED"]);
export const paymentStatusEnum = pgEnum("payment_status", ["PENDING", "PAID", "FAILED", "REFUNDED"]);
export const safetySeverityEnum = pgEnum("safety_severity", ["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export const safetyStatusEnum = pgEnum("safety_status", ["OPEN", "IN_REVIEW", "RESOLVED", "ESCALATED"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("CUSTOMER"),
  language: varchar("language", { length: 10 }).default("en"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [index("idx_users_role").on(t.role), index("idx_users_email").on(t.email)]);

export const captains = pgTable("captains", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  licenseNumber: varchar("license_number", { length: 60 }).unique(),
  verificationStatus: verificationEnum("verification_status").notNull().default("PENDING"),
  isAvailable: boolean("is_available").default(true),
  skills: jsonb("skills").default([]),
  rating: numeric("rating", { precision: 3, scale: 2 }).default("4.5"),
  completedTrips: integer("completed_trips").default(0),
  earningsPaise: integer("earnings_paise").default(0),
  distanceKm: numeric("distance_km", { precision: 5, scale: 2 }).default("1.5"),
  trainingCompleted: boolean("training_completed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_captains_status").on(t.verificationStatus), index("idx_captains_available").on(t.isAvailable)]);

export const captainTrainings = pgTable("captain_trainings", {
  id: uuid("id").primaryKey().defaultRandom(),
  captainId: uuid("captain_id").notNull().references(() => captains.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 160 }).notNull(),
  provider: varchar("provider", { length: 160 }),
  certificateRef: varchar("certificate_ref", { length: 120 }),
  verified: boolean("verified").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const parkingLocations = pgTable("parking_locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  partnerId: uuid("partner_id").references(() => users.id),
  name: varchar("name", { length: 180 }).notNull(),
  address: text("address").notNull(),
  lat: numeric("lat", { precision: 10, scale: 7 }),
  lng: numeric("lng", { precision: 10, scale: 7 }),
  capacity: integer("capacity").notNull().default(50),
  pricePerHour: integer("price_per_hour").notNull().default(40),
  status: parkingStatusEnum("status").notNull().default("PENDING"),
  meetingPointName: varchar("meeting_point_name", { length: 160 }),
  amenities: jsonb("amenities").default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_parking_status").on(t.status), check("chk_capacity_positive", sql`${t.capacity} > 0`)]);

export const meetingPoints = pgTable("meeting_points", {
  id: uuid("id").primaryKey().defaultRandom(),
  parkingId: uuid("parking_id").notNull().references(() => parkingLocations.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  lat: numeric("lat", { precision: 10, scale: 7 }),
  lng: numeric("lng", { precision: 10, scale: 7 }),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").notNull().references(() => users.id),
  captainId: uuid("captain_id").references(() => captains.id),
  parkingId: uuid("parking_id").notNull().references(() => parkingLocations.id),
  destination: varchar("destination", { length: 200 }).notNull(),
  assistanceType: assistanceEnum("assistance_type").notNull(),
  passengerName: varchar("passenger_name", { length: 120 }).notNull(),
  passengerAge: integer("passenger_age"),
  passengerPhone: varchar("passenger_phone", { length: 20 }),
  emergencyName: varchar("emergency_name", { length: 120 }),
  emergencyPhone: varchar("emergency_phone", { length: 20 }),
  authorizedRecipientName: varchar("authorized_recipient_name", { length: 120 }),
  authorizedRecipientPhone: varchar("authorized_recipient_phone", { length: 20 }),
  status: bookingStatusEnum("status").notNull().default("REQUESTED"),
  fare: integer("fare").notNull().default(149),
  otpCode: varchar("otp_code", { length: 10 }),
  qrTokenHash: text("qr_token_hash"),
  qrExpiresAt: timestamp("qr_expires_at"),
  tripCode: varchar("trip_code", { length: 20 }).unique(),
  scheduledAt: timestamp("scheduled_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [index("idx_bookings_customer").on(t.customerId), index("idx_bookings_captain").on(t.captainId), index("idx_bookings_status").on(t.status), index("idx_bookings_trip_code").on(t.tripCode)]);

export const trips = pgTable("trips", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  captainId: uuid("captain_id").references(() => captains.id),
  type: tripTypeEnum("type").notNull().default("OUTBOUND"),
  status: tripStatusEnum("status").notNull().default("CREATED"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const handoverVerifications = pgTable("handover_verifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  tripId: uuid("trip_id").references(() => trips.id),
  method: varchar("method", { length: 20 }).notNull().default("OTP"),
  tokenHash: text("token_hash"),
  verified: boolean("verified").default(false),
  recipientName: varchar("recipient_name", { length: 120 }),
  captainId: uuid("captain_id").references(() => captains.id),
  verifiedAt: timestamp("verified_at"),
  expiresAt: timestamp("expires_at"),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const consentRecords = pgTable("consent_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  passengerName: varchar("passenger_name", { length: 120 }).notNull(),
  consentGiven: boolean("consent_given").notNull(),
  method: varchar("method", { length: 40 }).default("VERBAL_CONFIRMED"),
  recordedBy: uuid("recorded_by").references(() => users.id),
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

export const emergencyContacts = pgTable("emergency_contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  relation: varchar("relation", { length: 60 }),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  status: paymentStatusEnum("status").notNull().default("PENDING"),
  providerRef: varchar("provider_ref", { length: 120 }).unique(),
  razorpayOrderId: varchar("razorpay_order_id", { length: 120 }).unique(),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 120 }).unique(),
  method: varchar("method", { length: 40 }).default("UPI"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_payments_booking").on(t.bookingId)]);

export const safetyReports = pgTable("safety_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").references(() => bookings.id),
  reporterId: uuid("reporter_id").notNull().references(() => users.id),
  type: varchar("type", { length: 80 }).notNull(),
  description: text("description").notNull(),
  severity: safetySeverityEnum("severity").notNull().default("MEDIUM"),
  status: safetyStatusEnum("status").notNull().default("OPEN"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 160 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 40 }).default("INFO"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_notifications_user").on(t.userId)]);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id),
  action: varchar("action", { length: 80 }).notNull(),
  entity: varchar("entity", { length: 60 }).notNull(),
  entityId: varchar("entity_id", { length: 80 }),
  details: jsonb("details").default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedbacks = pgTable("feedbacks", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id").references(() => bookings.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  rating: integer("rating").notNull().default(5),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [check("chk_rating", sql`${t.rating} >= 1 AND ${t.rating} <= 5`)]);
