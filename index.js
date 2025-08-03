// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  users;
  staff;
  clients;
  weeklyDocumentation;
  monthlyReports;
  carePlans;
  implementationPlans;
  vimsaTime;
  followupPlans;
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.staff = /* @__PURE__ */ new Map();
    this.clients = /* @__PURE__ */ new Map();
    this.weeklyDocumentation = /* @__PURE__ */ new Map();
    this.monthlyReports = /* @__PURE__ */ new Map();
    this.carePlans = /* @__PURE__ */ new Map();
    this.implementationPlans = /* @__PURE__ */ new Map();
    this.vimsaTime = /* @__PURE__ */ new Map();
    this.followupPlans = /* @__PURE__ */ new Map();
    this.initializeDefaultData();
  }
  async initializeDefaultData() {
    try {
      const bcrypt2 = await import("bcryptjs");
      const adminPasswordHash = await bcrypt2.default.hash("admin123", 12);
      const adminUser = {
        id: randomUUID(),
        username: "admin",
        email: "admin@ungdoms.se",
        passwordHash: adminPasswordHash,
        role: "admin",
        isActive: true,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.users.set(adminUser.id, adminUser);
    } catch (error) {
      console.error("Failed to create default admin user:", error);
    }
    this.initializeDefaultStaff();
  }
  // User operations
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }
  async getUserByEmail(email) {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }
  async createUser(userData) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const user = {
      id,
      username: userData.username,
      email: userData.email,
      passwordHash: userData.passwordHash,
      role: userData.role || "user",
      isActive: userData.isActive !== void 0 ? userData.isActive : true,
      createdAt: now,
      updatedAt: now
    };
    this.users.set(id, user);
    return user;
  }
  getInitials(name) {
    return name.split(" ").map((n) => n[0]).join("");
  }
  initializeDefaultStaff() {
    const defaultStaffNames = [
      "Afif Derbas",
      "Ahmed Alrakabi",
      "Ahmed Ramadan",
      "Ajmen Rafiq",
      "Alana Salah",
      "Alharis Albayati",
      "Amir Al-istarabadi",
      "Anjelika B\xE5\xE5th",
      "Bashdar Reza",
      "Constanza Soto",
      "Deni Dulji",
      "Diana Gharib",
      "Drilon Muqkurtaj",
      "Heidar Farhan",
      "Hussein Ahmed",
      "Ida Bj\xF6rkbacka",
      "Ikhlas Almaliki",
      "Intisar Almansour",
      "Israa Touman",
      "Johan Wessberg",
      "Kaoula Channoufi",
      "Kim Torneus",
      "Lejla Kocacik",
      "Michelle Nilsson",
      "Mirza Celik",
      "Mirza Hodzic",
      "Nasima Kuraishe",
      "Nicolas Lazcano",
      "Omar Mezza",
      "Qasin Abdullahi",
      "Robert Ackar",
      "Samir Bezzina",
      "Sebastian Holm",
      "Wissam Hemissi",
      "Yasmin Ibrahim"
    ];
    defaultStaffNames.forEach((name) => {
      const id = randomUUID();
      const staff2 = {
        id,
        name,
        initials: this.getInitials(name),
        personnummer: null,
        telefon: null,
        epost: null,
        adress: null,
        anst\u00E4llningsdatum: null,
        roll: null,
        avdelning: null,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      this.staff.set(id, staff2);
    });
  }
  // Staff operations
  async getAllStaff() {
    return Array.from(this.staff.values()).sort((a, b) => a.name.localeCompare(b.name));
  }
  async getStaff(id) {
    return this.staff.get(id);
  }
  async getStaffByName(name) {
    return Array.from(this.staff.values()).find((staff2) => staff2.name === name);
  }
  async createStaff(insertStaff) {
    const id = randomUUID();
    const staff2 = {
      id,
      name: insertStaff.name,
      initials: insertStaff.initials,
      personnummer: insertStaff.personnummer || null,
      telefon: insertStaff.telefon || null,
      epost: insertStaff.epost || null,
      adress: insertStaff.adress || null,
      anst\u00E4llningsdatum: insertStaff.anst\u00E4llningsdatum || null,
      roll: insertStaff.roll || null,
      avdelning: insertStaff.avdelning || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.staff.set(id, staff2);
    return staff2;
  }
  async updateStaff(id, updates) {
    const existing = this.staff.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.staff.set(id, updated);
    return updated;
  }
  async deleteStaff(id) {
    return this.staff.delete(id);
  }
  // Client operations
  async getClientsByStaffId(staffId) {
    return Array.from(this.clients.values()).filter((client) => client.staffId === staffId).sort((a, b) => a.initials.localeCompare(b.initials));
  }
  async getClient(id) {
    return this.clients.get(id);
  }
  async createClient(insertClient) {
    const id = randomUUID();
    const client = {
      id,
      initials: insertClient.initials,
      staffId: insertClient.staffId,
      personalNumber: insertClient.personalNumber || null,
      notes: insertClient.notes || null,
      status: insertClient.status || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.clients.set(id, client);
    return client;
  }
  async updateClient(id, updates) {
    const existing = this.clients.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.clients.set(id, updated);
    return updated;
  }
  async deleteClient(id) {
    return this.clients.delete(id);
  }
  async getAllClients() {
    return Array.from(this.clients.values());
  }
  // Weekly documentation operations
  async getWeeklyDocumentation(clientId, year, week) {
    return Array.from(this.weeklyDocumentation.values()).find((doc) => doc.clientId === clientId && doc.year === year && doc.week === week);
  }
  async createWeeklyDocumentation(insertDoc) {
    const id = randomUUID();
    const doc = {
      id,
      clientId: insertDoc.clientId,
      staffId: insertDoc.staffId,
      year: insertDoc.year,
      week: insertDoc.week,
      mondayDocumented: insertDoc.mondayDocumented !== void 0 ? insertDoc.mondayDocumented : false,
      tuesdayDocumented: insertDoc.tuesdayDocumented !== void 0 ? insertDoc.tuesdayDocumented : false,
      wednesdayDocumented: insertDoc.wednesdayDocumented !== void 0 ? insertDoc.wednesdayDocumented : false,
      thursdayDocumented: insertDoc.thursdayDocumented !== void 0 ? insertDoc.thursdayDocumented : false,
      fridayDocumented: insertDoc.fridayDocumented !== void 0 ? insertDoc.fridayDocumented : false,
      documentation: insertDoc.documentation || null,
      approved: insertDoc.approved !== void 0 ? insertDoc.approved : false,
      comments: insertDoc.comments || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.weeklyDocumentation.set(id, doc);
    return doc;
  }
  async updateWeeklyDocumentation(id, updates) {
    const existing = this.weeklyDocumentation.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.weeklyDocumentation.set(id, updated);
    return updated;
  }
  // Monthly report operations
  async getMonthlyReport(clientId, year, month) {
    return Array.from(this.monthlyReports.values()).find((report) => report.year === year && report.month === month);
  }
  async createMonthlyReport(insertReport) {
    const id = randomUUID();
    const report = {
      id,
      staffId: insertReport.staffId,
      year: insertReport.year,
      month: insertReport.month,
      reportContent: insertReport.reportContent || null,
      status: insertReport.status || null,
      comment: insertReport.comment || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.monthlyReports.set(id, report);
    return report;
  }
  async updateMonthlyReport(id, updates) {
    const existing = this.monthlyReports.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.monthlyReports.set(id, updated);
    return updated;
  }
  // Care plan operations
  async getCarePlan(clientId) {
    return Array.from(this.carePlans.values()).find((plan) => plan.clientId === clientId);
  }
  async createCarePlan(insertPlan) {
    const id = randomUUID();
    const plan = {
      id,
      clientId: insertPlan.clientId,
      staffId: insertPlan.staffId,
      planContent: insertPlan.planContent || null,
      goals: insertPlan.goals || null,
      interventions: insertPlan.interventions || null,
      evaluationCriteria: insertPlan.evaluationCriteria || null,
      receivedDate: insertPlan.receivedDate || null,
      enteredJournalDate: insertPlan.enteredJournalDate || null,
      staffNotifiedDate: insertPlan.staffNotifiedDate || null,
      status: insertPlan.status || null,
      isActive: insertPlan.isActive !== void 0 ? insertPlan.isActive : null,
      comment: insertPlan.comment || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.carePlans.set(id, plan);
    return plan;
  }
  async updateCarePlan(id, updates) {
    const existing = this.carePlans.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.carePlans.set(id, updated);
    return updated;
  }
  async deleteCarePlan(id) {
    return this.carePlans.delete(id);
  }
  // Implementation plan operations
  async getImplementationPlan(clientId) {
    return Array.from(this.implementationPlans.values()).find((plan) => plan.clientId === clientId);
  }
  async createImplementationPlan(insertPlan) {
    const id = randomUUID();
    const plan = {
      id,
      clientId: insertPlan.clientId,
      carePlanId: insertPlan.carePlanId || null,
      staffId: insertPlan.staffId,
      followup1: insertPlan.followup1 || false,
      followup2: insertPlan.followup2 || false,
      createdDate: insertPlan.createdDate || /* @__PURE__ */ new Date(),
      comments: insertPlan.comments || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.implementationPlans.set(id, plan);
    return plan;
  }
  async updateImplementationPlan(id, updates) {
    const existing = this.implementationPlans.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.implementationPlans.set(id, updated);
    return updated;
  }
  // Vimsa time operations
  async getVimsaTime(clientId, year, week) {
    return Array.from(this.vimsaTime.values()).find((time) => time.clientId === clientId && time.year === year && time.week === week);
  }
  async createVimsaTime(insertTime) {
    const id = randomUUID();
    const time = {
      id,
      clientId: insertTime.clientId,
      staffId: insertTime.staffId,
      year: insertTime.year,
      week: insertTime.week,
      status: insertTime.status || null,
      notes: insertTime.notes || null,
      comment: insertTime.comment || null,
      activities: insertTime.activities || null,
      hoursWorked: insertTime.hoursWorked || null,
      matchesDocumentation: insertTime.matchesDocumentation || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.vimsaTime.set(id, time);
    return time;
  }
  async updateVimsaTime(id, updates) {
    const existing = this.vimsaTime.get(id);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.vimsaTime.set(id, updated);
    return updated;
  }
  // Get all care plans
  async getAllCarePlans() {
    return Array.from(this.carePlans.values());
  }
  // Get all implementation plans
  async getAllImplementationPlans() {
    return Array.from(this.implementationPlans.values());
  }
  // Follow-up plan operations
  async getAllFollowupPlans() {
    return Array.from(this.followupPlans.values());
  }
  async getFollowupPlansByClientId(clientId) {
    return Array.from(this.followupPlans.values()).filter((plan) => plan.clientId === clientId);
  }
  async createFollowupPlan(insertPlan) {
    const id = randomUUID();
    const plan = {
      id,
      clientId: insertPlan.clientId,
      staffId: insertPlan.staffId,
      implementationPlanId: insertPlan.implementationPlanId || null,
      description: insertPlan.description || null,
      followupDate: insertPlan.followupDate,
      completedDate: insertPlan.completedDate || null,
      status: insertPlan.status || null,
      notes: insertPlan.notes || null,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.followupPlans.set(id, plan);
    return plan;
  }
  // Get all weekly documentation
  async getAllWeeklyDocumentation() {
    return Array.from(this.weeklyDocumentation.values());
  }
  // Get all monthly reports
  async getAllMonthlyReports() {
    return Array.from(this.monthlyReports.values());
  }
  // Get all Vimsa time data
  async getAllVimsaTime() {
    return Array.from(this.vimsaTime.values());
  }
  // Update user password
  async updateUserPassword(userId, newPasswordHash) {
    const existing = this.users.get(userId);
    if (!existing) return void 0;
    const updated = {
      ...existing,
      passwordHash: newPasswordHash,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.users.set(userId, updated);
    return updated;
  }
};
var storage = new MemStorage();

// server/routes.ts
import bcrypt from "bcryptjs";

// shared/schema.ts
import { pgTable, varchar, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").notNull().unique(),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  role: varchar("role").notNull().default("staff"),
  // admin, staff, viewer
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var staff = pgTable("staff", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  initials: varchar("initials").notNull(),
  personnummer: varchar("personnummer").default(""),
  telefon: varchar("telefon").default(""),
  epost: varchar("epost").default(""),
  adress: varchar("adress").default(""),
  anst\u00E4llningsdatum: varchar("anst\xE4llningsdatum").default(""),
  roll: varchar("roll").default(""),
  avdelning: varchar("avdelning").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  initials: varchar("initials").notNull(),
  staffId: varchar("staff_id").notNull(),
  personalNumber: varchar("personal_number").default(""),
  notes: text("notes").default(""),
  status: varchar("status").default("active"),
  // active, inactive
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var weeklyDocumentation = pgTable("weekly_documentation", {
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
  updatedAt: timestamp("updated_at").defaultNow()
});
var monthlyReports = pgTable("monthly_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: varchar("staff_id").notNull(),
  year: integer("year").notNull(),
  month: integer("month").notNull(),
  reportContent: text("report_content").default(""),
  status: text("status").default("draft"),
  // draft, submitted, reviewed
  comment: text("comment").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var carePlans = pgTable("care_plans", {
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
  updatedAt: timestamp("updated_at").defaultNow()
});
var implementationPlans = pgTable("implementation_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  staffId: varchar("staff_id").notNull(),
  followup1: boolean("followup1").default(false),
  followup2: boolean("followup2").default(false),
  createdDate: timestamp("created_date").defaultNow(),
  comments: text("comments").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var vimsaTime = pgTable("vimsa_time", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  staffId: varchar("staff_id").notNull(),
  year: integer("year").notNull(),
  week: integer("week").notNull(),
  approved: boolean("approved").default(false),
  comments: text("comments").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var loginSchema = z.object({
  username: z.string().min(3, "Anv\xE4ndarnamn m\xE5ste vara minst 3 tecken"),
  password: z.string().min(6, "L\xF6senord m\xE5ste vara minst 6 tecken")
});
var insertStaffSchema = createInsertSchema(staff).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertWeeklyDocumentationSchema = createInsertSchema(weeklyDocumentation).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertMonthlyReportSchema = createInsertSchema(monthlyReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertCarePlanSchema = createInsertSchema(carePlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertImplementationPlanSchema = createInsertSchema(implementationPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertVimsaTimeSchema = createInsertSchema(vimsaTime).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var updateStaffSchema = insertStaffSchema.partial();
var updateClientSchema = insertClientSchema.partial();
var updateWeeklyDocumentationSchema = insertWeeklyDocumentationSchema.partial();
var updateMonthlyReportSchema = insertMonthlyReportSchema.partial();
var updateCarePlanSchema = insertCarePlanSchema.partial();
var updateImplementationPlanSchema = insertImplementationPlanSchema.partial();
var updateVimsaTimeSchema = insertVimsaTimeSchema.partial();

// server/routes.ts
async function registerRoutes(app2) {
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const validated = loginSchema.parse(req.body);
      const user = await storage.getUserByUsername(validated.username);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Ogiltigt anv\xE4ndarnamn eller l\xF6senord" });
      }
      const isValidPassword = await bcrypt.compare(validated.password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Ogiltigt anv\xE4ndarnamn eller l\xF6senord" });
      }
      const { passwordHash, ...userWithoutPassword } = user;
      res.json({
        user: userWithoutPassword,
        message: "Inloggning lyckades"
      });
    } catch (error) {
      res.status(400).json({ message: "Ogiltiga inloggningsuppgifter" });
    }
  });
  app2.post("/api/auth/register", async (req, res) => {
    try {
      const validated = insertUserSchema.parse(req.body);
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(validated.passwordHash, saltRounds);
      const userData = {
        ...validated,
        passwordHash
      };
      const user = await storage.createUser(userData);
      const { passwordHash: _, ...userWithoutPassword } = user;
      res.status(201).json({
        user: userWithoutPassword,
        message: "Anv\xE4ndare skapad"
      });
    } catch (error) {
      res.status(400).json({ message: "Kunde inte skapa anv\xE4ndare" });
    }
  });
  app2.post("/api/auth/change-password", async (req, res) => {
    try {
      const { currentPassword, newPassword, userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "Anv\xE4ndar-ID kr\xE4vs" });
      }
      const user = await storage.getUserByUsername(userId);
      if (!user) {
        return res.status(404).json({ message: "Anv\xE4ndare hittades inte" });
      }
      const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Nuvarande l\xF6senord \xE4r felaktigt" });
      }
      const saltRounds = 12;
      const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);
      const updatedUser = await storage.updateUserPassword(user.id, newPasswordHash);
      if (!updatedUser) {
        return res.status(500).json({ message: "Kunde inte uppdatera l\xF6senord" });
      }
      res.json({ message: "L\xF6senord uppdaterat framg\xE5ngsrikt" });
    } catch (error) {
      res.status(500).json({ message: "Serverfel vid l\xF6senords\xE4ndring" });
    }
  });
  app2.get("/api/staff", async (req, res) => {
    try {
      const staff2 = await storage.getAllStaff();
      res.json(staff2);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff" });
    }
  });
  app2.get("/api/staff/search", async (req, res) => {
    try {
      const query = req.query.q;
      if (!query) {
        return res.json([]);
      }
      const allStaff = await storage.getAllStaff();
      const filteredStaff = allStaff.filter(
        (staff2) => staff2.name.toLowerCase().includes(query.toLowerCase()) || staff2.initials.toLowerCase().includes(query.toLowerCase()) || staff2.personnummer && staff2.personnummer.toLowerCase().includes(query.toLowerCase()) || staff2.telefon && staff2.telefon.toLowerCase().includes(query.toLowerCase()) || staff2.epost && staff2.epost.toLowerCase().includes(query.toLowerCase()) || staff2.roll && staff2.roll.toLowerCase().includes(query.toLowerCase()) || staff2.avdelning && staff2.avdelning.toLowerCase().includes(query.toLowerCase())
      );
      res.json(filteredStaff);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte s\xF6ka personal" });
    }
  });
  app2.post("/api/staff", async (req, res) => {
    try {
      const staffData = req.body;
      const staff2 = await storage.createStaff(staffData);
      res.json(staff2);
    } catch (error) {
      console.error("Error creating staff:", error);
      res.status(500).json({ message: "Kunde inte skapa personal" });
    }
  });
  app2.delete("/api/staff/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStaff(id);
      res.json({ message: "Personal borttagen" });
    } catch (error) {
      console.error("Error deleting staff:", error);
      res.status(500).json({ message: "Kunde inte ta bort personal" });
    }
  });
  app2.get("/api/clients/all", async (req, res) => {
    try {
      const clients2 = await storage.getAllClients();
      res.json(clients2);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta klienter" });
    }
  });
  app2.post("/api/clients", async (req, res) => {
    try {
      const clientData = req.body;
      const client = await storage.createClient(clientData);
      res.json(client);
    } catch (error) {
      console.error("Error creating client:", error);
      res.status(500).json({ message: "Kunde inte skapa klient" });
    }
  });
  app2.delete("/api/clients/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteClient(id);
      res.json({ message: "Klient borttagen" });
    } catch (error) {
      console.error("Error deleting client:", error);
      res.status(500).json({ message: "Kunde inte ta bort klient" });
    }
  });
  app2.get("/api/care-plans/all", async (req, res) => {
    try {
      const carePlans2 = await storage.getAllCarePlans();
      res.json(carePlans2);
    } catch (error) {
      console.error("Error getting care plans:", error);
      res.status(500).json({ message: "Kunde inte h\xE4mta v\xE5rdplaner" });
    }
  });
  app2.post("/api/care-plans", async (req, res) => {
    try {
      const carePlanData = req.body;
      const carePlan = await storage.createCarePlan(carePlanData);
      res.json(carePlan);
    } catch (error) {
      console.error("Error creating care plan:", error);
      res.status(500).json({ message: "Kunde inte skapa v\xE5rdplan" });
    }
  });
  app2.get("/api/weekly-documentation/all", async (req, res) => {
    try {
      const docs = await storage.getAllWeeklyDocumentation();
      res.json(docs);
    } catch (error) {
      console.error("Error getting weekly documentation:", error);
      res.status(500).json({ message: "Kunde inte h\xE4mta veckodokumentation" });
    }
  });
  app2.post("/api/weekly-documentation", async (req, res) => {
    try {
      const docData = req.body;
      const doc = await storage.createWeeklyDocumentation(docData);
      res.json(doc);
    } catch (error) {
      console.error("Error creating weekly documentation:", error);
      res.status(500).json({ message: "Kunde inte skapa veckodokumentation" });
    }
  });
  app2.get("/api/monthly-reports/all", async (req, res) => {
    try {
      const reports = await storage.getAllMonthlyReports();
      res.json(reports);
    } catch (error) {
      console.error("Error getting monthly reports:", error);
      res.status(500).json({ message: "Kunde inte h\xE4mta m\xE5nadsrapporter" });
    }
  });
  app2.post("/api/monthly-reports", async (req, res) => {
    try {
      const reportData = req.body;
      const report = await storage.createMonthlyReport(reportData);
      res.json(report);
    } catch (error) {
      console.error("Error creating monthly report:", error);
      res.status(500).json({ message: "Kunde inte skapa m\xE5nadsrapport" });
    }
  });
  app2.get("/api/staff/:id", async (req, res) => {
    try {
      const staff2 = await storage.getStaff(req.params.id);
      if (!staff2) {
        return res.status(404).json({ message: "Staff member not found" });
      }
      res.json(staff2);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff member" });
    }
  });
  app2.put("/api/staff/:id", async (req, res) => {
    try {
      const validatedData = updateStaffSchema.parse(req.body);
      const staff2 = await storage.updateStaff(req.params.id, validatedData);
      if (!staff2) {
        return res.status(404).json({ message: "Staff member not found" });
      }
      res.json(staff2);
    } catch (error) {
      res.status(400).json({ message: "Invalid staff data", error });
    }
  });
  app2.get("/api/staff/:id/clients", async (req, res) => {
    try {
      const clients2 = await storage.getClientsByStaffId(req.params.id);
      res.json(clients2);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ message: "Kunde inte h\xE4mta klienter" });
    }
  });
  app2.get("/api/clients/all", async (req, res) => {
    try {
      const clients2 = await storage.getAllClients();
      res.json(clients2);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta alla klienter" });
    }
  });
  app2.post("/api/clients", async (req, res) => {
    try {
      console.log("Creating client with data:", req.body);
      const validatedData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(validatedData);
      res.status(201).json(client);
    } catch (error) {
      console.error("Error creating client:", error);
      res.status(400).json({ message: "Kunde inte skapa klient", error: String(error) });
    }
  });
  app2.put("/api/clients/:id", async (req, res) => {
    try {
      const updates = req.body;
      const client = await storage.updateClient(req.params.id, updates);
      if (!client) {
        return res.status(404).json({ message: "Klient hittades inte" });
      }
      res.json(client);
    } catch (error) {
      res.status(400).json({ message: "Kunde inte uppdatera klient", error: String(error) });
    }
  });
  app2.delete("/api/clients/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteClient(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Klient hittades inte" });
      }
      res.json({ message: "Klient borttagen" });
    } catch (error) {
      console.error("Error deleting client:", error);
      res.status(500).json({ message: "Kunde inte ta bort klient" });
    }
  });
  app2.get("/api/clients/:clientId/weekly/:year/:week", async (req, res) => {
    try {
      const { clientId, year, week } = req.params;
      const doc = await storage.getWeeklyDocumentation(clientId, parseInt(year), parseInt(week));
      if (!doc) {
        return res.status(404).json({ message: "Weekly documentation not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weekly documentation" });
    }
  });
  app2.post("/api/weekly-documentation", async (req, res) => {
    try {
      const validatedData = insertWeeklyDocumentationSchema.parse(req.body);
      const doc = await storage.createWeeklyDocumentation(validatedData);
      res.status(201).json(doc);
    } catch (error) {
      res.status(400).json({ message: "Invalid weekly documentation data", error });
    }
  });
  app2.put("/api/weekly-documentation/:id", async (req, res) => {
    try {
      const validatedData = updateWeeklyDocumentationSchema.parse(req.body);
      const doc = await storage.updateWeeklyDocumentation(req.params.id, validatedData);
      if (!doc) {
        return res.status(404).json({ message: "Weekly documentation not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(400).json({ message: "Invalid weekly documentation data", error });
    }
  });
  app2.get("/api/clients/:clientId/monthly/:year/:month", async (req, res) => {
    try {
      const { clientId, year, month } = req.params;
      const report = await storage.getMonthlyReport(clientId, parseInt(year), parseInt(month));
      if (!report) {
        return res.status(404).json({ message: "Monthly report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monthly report" });
    }
  });
  app2.post("/api/monthly-reports", async (req, res) => {
    try {
      const validatedData = insertMonthlyReportSchema.parse(req.body);
      const report = await storage.createMonthlyReport(validatedData);
      res.status(201).json(report);
    } catch (error) {
      res.status(400).json({ message: "Invalid monthly report data", error });
    }
  });
  app2.put("/api/monthly-reports/:id", async (req, res) => {
    try {
      const validatedData = updateMonthlyReportSchema.parse(req.body);
      const report = await storage.updateMonthlyReport(req.params.id, validatedData);
      if (!report) {
        return res.status(404).json({ message: "Monthly report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(400).json({ message: "Invalid monthly report data", error });
    }
  });
  app2.get("/api/care-plans/all", async (req, res) => {
    try {
      const carePlans2 = await storage.getAllCarePlans();
      res.json(carePlans2);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta v\xE5rdplaner" });
    }
  });
  app2.get("/api/care-plans/:clientId", async (req, res) => {
    try {
      const plan = await storage.getCarePlan(req.params.clientId);
      if (!plan) {
        return res.status(404).json({ message: "V\xE5rdplan hittades inte" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta v\xE5rdplan" });
    }
  });
  app2.post("/api/care-plans", async (req, res) => {
    try {
      const validated = insertCarePlanSchema.parse(req.body);
      const carePlan = await storage.createCarePlan(validated);
      res.status(201).json(carePlan);
    } catch (error) {
      res.status(400).json({ message: "Kunde inte skapa v\xE5rdplan" });
    }
  });
  app2.delete("/api/care-plans/:id", async (req, res) => {
    try {
      const success = await storage.deleteCarePlan(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "V\xE5rdplan hittades inte" });
      }
      res.json({ message: "V\xE5rdplan borttagen" });
    } catch (error) {
      res.status(500).json({ message: "Kunde inte ta bort v\xE5rdplan" });
    }
  });
  app2.get("/api/care-plans/staff/:staffId", async (req, res) => {
    try {
      const carePlans2 = await storage.getAllCarePlans();
      const staffCarePlans = carePlans2.filter((cp) => cp.staffId === req.params.staffId);
      res.json(staffCarePlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta v\xE5rdplaner f\xF6r personal" });
    }
  });
  app2.get("/api/implementation-plans/all", async (req, res) => {
    try {
      const implementationPlans2 = await storage.getAllImplementationPlans();
      res.json(implementationPlans2);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta genomf\xF6randeplaner" });
    }
  });
  app2.get("/api/implementation-plans/:clientId", async (req, res) => {
    try {
      const plan = await storage.getImplementationPlan(req.params.clientId);
      if (!plan) {
        return res.status(404).json({ message: "Genomf\xF6randeplan hittades inte" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta genomf\xF6randeplan" });
    }
  });
  app2.get("/api/implementation-plans/staff/:staffId", async (req, res) => {
    try {
      const implementationPlans2 = await storage.getAllImplementationPlans();
      const staffPlans = implementationPlans2.filter((ip) => ip.staffId === req.params.staffId);
      res.json(staffPlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta genomf\xF6randeplaner f\xF6r personal" });
    }
  });
  app2.get("/api/followup-plans/all", async (req, res) => {
    try {
      const followupPlans = await storage.getAllFollowupPlans();
      res.json(followupPlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta uppf\xF6ljningsplaner" });
    }
  });
  app2.get("/api/followup-plans/:clientId", async (req, res) => {
    try {
      const plans = await storage.getFollowupPlansByClientId(req.params.clientId);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta uppf\xF6ljningsplaner" });
    }
  });
  app2.get("/api/weekly-documentation/all", async (req, res) => {
    try {
      const weeklyDocs = await storage.getAllWeeklyDocumentation();
      res.json(weeklyDocs);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta veckodokumentation" });
    }
  });
  app2.get("/api/weekly-documentation/:clientId", async (req, res) => {
    try {
      const weeklyDocs = await storage.getAllWeeklyDocumentation();
      const clientDocs = weeklyDocs.filter((doc) => doc.clientId === req.params.clientId);
      res.json(clientDocs);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta veckodokumentation f\xF6r klient" });
    }
  });
  app2.get("/api/monthly-reports/all", async (req, res) => {
    try {
      const monthlyReports2 = await storage.getAllMonthlyReports();
      res.json(monthlyReports2);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta m\xE5nadsrapporter" });
    }
  });
  app2.get("/api/monthly-reports/:clientId", async (req, res) => {
    try {
      const monthlyReports2 = await storage.getAllMonthlyReports();
      const clientReports = monthlyReports2.filter((report) => report.staffId === req.params.clientId);
      res.json(clientReports);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta m\xE5nadsrapporter f\xF6r klient" });
    }
  });
  app2.get("/api/vimsa-time/all", async (req, res) => {
    try {
      const vimsaTimeData = await storage.getAllVimsaTime();
      res.json(vimsaTimeData);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta Vimsa tiddata" });
    }
  });
  app2.get("/api/vimsa-time/:clientId", async (req, res) => {
    try {
      const vimsaTimeData = await storage.getAllVimsaTime();
      const clientTimeData = vimsaTimeData.filter((time) => time.clientId === req.params.clientId);
      res.json(clientTimeData);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte h\xE4mta Vimsa tiddata f\xF6r klient" });
    }
  });
  app2.post("/api/care-plans", async (req, res) => {
    try {
      const validatedData = insertCarePlanSchema.parse(req.body);
      const plan = await storage.createCarePlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ message: "Ogiltig v\xE5rdplan data", error });
    }
  });
  app2.put("/api/care-plans/:id", async (req, res) => {
    try {
      const validatedData = updateCarePlanSchema.parse(req.body);
      const plan = await storage.updateCarePlan(req.params.id, validatedData);
      if (!plan) {
        return res.status(404).json({ message: "Care plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(400).json({ message: "Invalid care plan data", error });
    }
  });
  app2.get("/api/clients/:clientId/implementation-plan", async (req, res) => {
    try {
      const plan = await storage.getImplementationPlan(req.params.clientId);
      if (!plan) {
        return res.status(404).json({ message: "Implementation plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch implementation plan" });
    }
  });
  app2.post("/api/implementation-plans", async (req, res) => {
    try {
      const validatedData = insertImplementationPlanSchema.parse(req.body);
      const plan = await storage.createImplementationPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ message: "Invalid implementation plan data", error });
    }
  });
  app2.put("/api/implementation-plans/:id", async (req, res) => {
    try {
      const validatedData = updateImplementationPlanSchema.parse(req.body);
      const plan = await storage.updateImplementationPlan(req.params.id, validatedData);
      if (!plan) {
        return res.status(404).json({ message: "Implementation plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(400).json({ message: "Invalid implementation plan data", error });
    }
  });
  app2.get("/api/clients/:clientId/vimsa/:year/:week", async (req, res) => {
    try {
      const { clientId, year, week } = req.params;
      const time = await storage.getVimsaTime(clientId, parseInt(year), parseInt(week));
      if (!time) {
        return res.status(404).json({ message: "Vimsa time not found" });
      }
      res.json(time);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch Vimsa time" });
    }
  });
  app2.post("/api/vimsa-time", async (req, res) => {
    try {
      const validatedData = insertVimsaTimeSchema.parse(req.body);
      const time = await storage.createVimsaTime(validatedData);
      res.status(201).json(time);
    } catch (error) {
      res.status(400).json({ message: "Invalid Vimsa time data", error });
    }
  });
  app2.put("/api/vimsa-time/:id", async (req, res) => {
    try {
      const validatedData = updateVimsaTimeSchema.parse(req.body);
      const time = await storage.updateVimsaTime(req.params.id, validatedData);
      if (!time) {
        return res.status(404).json({ message: "Vimsa time not found" });
      }
      res.json(time);
    } catch (error) {
      res.status(400).json({ message: "Invalid Vimsa time data", error });
    }
  });
  return createServer(app2);
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
