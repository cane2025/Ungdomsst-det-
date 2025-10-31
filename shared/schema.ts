import { pgTable, varchar, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").notNull().unique(),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  role: varchar("role").notNull().default("staff"), // admin, staff, viewer
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const staff = pgTable("staff", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  initials: varchar("initials").notNull(),
  personnummer: varchar("personnummer").default(""),
  telefon: varchar("telefon").default(""),
  epost: varchar("epost").default(""),
  adress: varchar("adress").default(""),
  anställningsdatum: varchar("anställningsdatum").default(""),
  roll: varchar("roll").default(""),
  avdelning: varchar("avdelning").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  initials: varchar("initials").notNull(),
  staffId: varchar("staff_id").notNull(),
  personalNumber: varchar("personal_number").default(""),
  notes: text("notes").default(""),
  status: varchar("status").default("active"), // active, inactive
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const weeklyDocumentation = pgTable("weekly_documentation", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  staffId: varchar("staff_id").notNull(),
  year: integer("year").notNull(),
  week: integer("week").notNull(),
  mondayDocumented: boolean("monday_documented").default(false).notNull(),
  tuesdayDocumented: boolean("tuesday_documented").default(false).notNull(),
  wednesdayDocumented: boolean("wednesday_documented").default(false).notNull(),
  thursdayDocumented: boolean("thursday_documented").default(false).notNull(),
  fridayDocumented: boolean("friday_documented").default(false).notNull(),
  documentation: text("documentation").default(""),
  approved: boolean("approved").default(false).notNull(),
  comments: text("comments").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const monthlyReports = pgTable("monthly_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: varchar("staff_id").notNull(),
  year: integer("year").notNull(),
  month: integer("month").notNull(),
  reportContent: text("report_content").default(""),
  status: text("status").default("draft"), // draft, submitted, reviewed
  comment: text("comment").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const carePlans = pgTable("care_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  staffId: varchar("staff_id").notNull(),
  received: boolean("received").default(false),
  scanned: boolean("scanned").default(false),
  notified: boolean("notified").default(false),
  submitted: boolean("submitted").default(false),
  sent: boolean("sent").default(false),
  comments: text("comments").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const implementationPlans = pgTable("implementation_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  staffId: varchar("staff_id").notNull(),
  followup1: boolean("followup1").default(false),
  followup2: boolean("followup2").default(false),
  createdDate: timestamp("created_date").defaultNow(),
  comments: text("comments").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// FIXED: Added missing fields to vimsaTime schema
export const vimsaTime = pgTable("vimsa_time", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  staffId: varchar("staff_id").notNull(),
  year: integer("year").notNull(),
  week: integer("week").notNull(),
  // Added missing fields that storage methods expect
  status: varchar("status"),
  notes: text("notes"),
  comments: text("comments").default(""),
  activities: text("activities"),
  hoursWorked: integer("hours_worked"),
  matchesDocumentation: boolean("matches_documentation"),
  approved: boolean("approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Validation schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  username: z.string().min(3, "Användarnamn måste vara minst 3 tecken"),
  password: z.string().min(6, "Lösenord måste vara minst 6 tecken"),
});

export const insertStaffSchema = createInsertSchema(staff).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWeeklyDocumentationSchema = createInsertSchema(weeklyDocumentation).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMonthlyReportSchema = createInsertSchema(monthlyReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCarePlanSchema = createInsertSchema(carePlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertImplementationPlanSchema = createInsertSchema(implementationPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVimsaTimeSchema = createInsertSchema(vimsaTime).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Update schemas (partial versions)
export const updateStaffSchema = insertStaffSchema.partial();
export const updateClientSchema = insertClientSchema.partial();
export const updateWeeklyDocumentationSchema = insertWeeklyDocumentationSchema.partial();
export const updateMonthlyReportSchema = insertMonthlyReportSchema.partial();
export const updateCarePlanSchema = insertCarePlanSchema.partial();
export const updateImplementationPlanSchema = insertImplementationPlanSchema.partial();
export const updateVimsaTimeSchema = insertVimsaTimeSchema.partial();
