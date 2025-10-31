import { randomUUID } from "crypto";

// In-memory storage implementation
export class MemStorage {
  users: Map<string, any>;
  staff: Map<string, any>;
  clients: Map<string, any>;
  weeklyDocumentation: Map<string, any>;
  monthlyReports: Map<string, any>;
  carePlans: Map<string, any>;
  implementationPlans: Map<string, any>;
  vimsaTime: Map<string, any>;
  followupPlans: Map<string, any>;

  constructor() {
    this.users = new Map();
    this.staff = new Map();
    this.clients = new Map();
    this.weeklyDocumentation = new Map();
    this.monthlyReports = new Map();
    this.carePlans = new Map();
    this.implementationPlans = new Map();
    this.vimsaTime = new Map();
    this.followupPlans = new Map();
    this.initializeDefaultData();
  }

  async initializeDefaultData() {
    try {
      const bcrypt = await import("bcryptjs");
      const adminPasswordHash = await bcrypt.default.hash("admin123", 12);
      const adminUser = {
        id: randomUUID(),
        username: "admin",
        email: "admin@ungdoms.se",
        passwordHash: adminPasswordHash,
        role: "admin",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.set(adminUser.id, adminUser);
    } catch (error) {
      console.error("Failed to create default admin user:", error);
    }

    this.initializeDefaultStaff();
  }

  // User operations
  async getUserByUsername(username: string) {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async getUserByEmail(email: string) {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(userData: any) {
    const id = randomUUID();
    const now = new Date();
    const user = {
      id,
      username: userData.username,
      email: userData.email,
      passwordHash: userData.passwordHash,
      role: userData.role || "user",
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(id, user);
    return user;
  }

  getInitials(name: string) {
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
      "Anjelika Bååth",
      "Bashdar Reza",
      "Constanza Soto",
      "Deni Dulji",
      "Diana Gharib",
      "Drilon Muqkurtaj",
      "Heidar Farhan",
      "Hussein Ahmed",
      "Ida Björkbacka",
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
      "Yasmin Ibrahim",
    ];

    defaultStaffNames.forEach((name) => {
      const id = randomUUID();
      const staff = {
        id,
        name,
        initials: this.getInitials(name),
        personnummer: null,
        telefon: null,
        epost: null,
        adress: null,
        anställningsdatum: null,
        roll: null,
        avdelning: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.staff.set(id, staff);
    });
  }

  // Staff operations
  async getAllStaff() {
    return Array.from(this.staff.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  async getStaff(id: string) {
    return this.staff.get(id);
  }

  async getStaffByName(name: string) {
    return Array.from(this.staff.values()).find((staff) => staff.name === name);
  }

  async createStaff(insertStaff: any) {
    const id = randomUUID();
    const staff = {
      id,
      name: insertStaff.name,
      initials: insertStaff.initials,
      personnummer: insertStaff.personnummer || null,
      telefon: insertStaff.telefon || null,
      epost: insertStaff.epost || null,
      adress: insertStaff.adress || null,
      anställningsdatum: insertStaff.anställningsdatum || null,
      roll: insertStaff.roll || null,
      avdelning: insertStaff.avdelning || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.staff.set(id, staff);
    return staff;
  }

  async updateStaff(id: string, updates: any) {
    const existing = this.staff.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.staff.set(id, updated);
    return updated;
  }

  async deleteStaff(id: string) {
    return this.staff.delete(id);
  }

  // Client operations
  async getClientsByStaffId(staffId: string) {
    return Array.from(this.clients.values())
      .filter((client) => client.staffId === staffId)
      .sort((a, b) => a.initials.localeCompare(b.initials));
  }

  async getClient(id: string) {
    return this.clients.get(id);
  }

  async createClient(insertClient: any) {
    const id = randomUUID();
    const client = {
      id,
      initials: insertClient.initials,
      staffId: insertClient.staffId,
      personalNumber: insertClient.personalNumber || null,
      notes: insertClient.notes || null,
      status: insertClient.status || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.clients.set(id, client);
    return client;
  }

  async updateClient(id: string, updates: any) {
    const existing = this.clients.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.clients.set(id, updated);
    return updated;
  }

  async deleteClient(id: string) {
    return this.clients.delete(id);
  }

  async getAllClients() {
    return Array.from(this.clients.values());
  }

  // Weekly documentation operations
  async getWeeklyDocumentation(clientId: string, year: number, week: number) {
    return Array.from(this.weeklyDocumentation.values()).find(
      (doc) => doc.clientId === clientId && doc.year === year && doc.week === week
    );
  }

  async createWeeklyDocumentation(insertDoc: any) {
    const id = randomUUID();
    const doc = {
      id,
      clientId: insertDoc.clientId,
      staffId: insertDoc.staffId,
      year: insertDoc.year,
      week: insertDoc.week,
      mondayDocumented: insertDoc.mondayDocumented !== undefined ? insertDoc.mondayDocumented : false,
      tuesdayDocumented: insertDoc.tuesdayDocumented !== undefined ? insertDoc.tuesdayDocumented : false,
      wednesdayDocumented: insertDoc.wednesdayDocumented !== undefined ? insertDoc.wednesdayDocumented : false,
      thursdayDocumented: insertDoc.thursdayDocumented !== undefined ? insertDoc.thursdayDocumented : false,
      fridayDocumented: insertDoc.fridayDocumented !== undefined ? insertDoc.fridayDocumented : false,
      documentation: insertDoc.documentation || null,
      approved: insertDoc.approved !== undefined ? insertDoc.approved : false,
      comments: insertDoc.comments || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.weeklyDocumentation.set(id, doc);
    return doc;
  }

  async updateWeeklyDocumentation(id: string, updates: any) {
    const existing = this.weeklyDocumentation.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.weeklyDocumentation.set(id, updated);
    return updated;
  }

  // Monthly report operations
  async getMonthlyReport(clientId: string, year: number, month: number) {
    return Array.from(this.monthlyReports.values()).find(
      (report) => report.year === year && report.month === month
    );
  }

  async createMonthlyReport(insertReport: any) {
    const id = randomUUID();
    const report = {
      id,
      staffId: insertReport.staffId,
      year: insertReport.year,
      month: insertReport.month,
      reportContent: insertReport.reportContent || null,
      status: insertReport.status || null,
      comment: insertReport.comment || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.monthlyReports.set(id, report);
    return report;
  }

  async updateMonthlyReport(id: string, updates: any) {
    const existing = this.monthlyReports.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.monthlyReports.set(id, updated);
    return updated;
  }

  // Care plan operations
  async getCarePlan(clientId: string) {
    return Array.from(this.carePlans.values()).find(
      (plan) => plan.clientId === clientId
    );
  }

  async createCarePlan(insertPlan: any) {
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
      isActive: insertPlan.isActive !== undefined ? insertPlan.isActive : null,
      comment: insertPlan.comment || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.carePlans.set(id, plan);
    return plan;
  }

  async updateCarePlan(id: string, updates: any) {
    const existing = this.carePlans.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.carePlans.set(id, updated);
    return updated;
  }

  async deleteCarePlan(id: string) {
    return this.carePlans.delete(id);
  }

  // Implementation plan operations
  async getImplementationPlan(clientId: string) {
    return Array.from(this.implementationPlans.values()).find(
      (plan) => plan.clientId === clientId
    );
  }

  async createImplementationPlan(insertPlan: any) {
    const id = randomUUID();
    const plan = {
      id,
      clientId: insertPlan.clientId,
      carePlanId: insertPlan.carePlanId || null,
      staffId: insertPlan.staffId,
      followup1: insertPlan.followup1 || false,
      followup2: insertPlan.followup2 || false,
      createdDate: insertPlan.createdDate || new Date(),
      comments: insertPlan.comments || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.implementationPlans.set(id, plan);
    return plan;
  }

  async updateImplementationPlan(id: string, updates: any) {
    const existing = this.implementationPlans.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.implementationPlans.set(id, updated);
    return updated;
  }

  // FIXED: Vimsa time operations
  async getVimsaTime(clientId: string, year: number, week: number) {
    return Array.from(this.vimsaTime.values()).find(
      (time) => time.clientId === clientId && time.year === year && time.week === week
    );
  }

  async createVimsaTime(insertTime: any) {
    const id = randomUUID();
    const time = {
      id,
      clientId: insertTime.clientId,
      staffId: insertTime.staffId,
      year: insertTime.year,
      week: insertTime.week,
      // FIXED: Added all schema fields with correct names
      status: insertTime.status || null,
      notes: insertTime.notes || null,
      comments: insertTime.comments || null, // FIXED: Changed from 'comment' to 'comments'
      activities: insertTime.activities || null,
      hoursWorked: insertTime.hoursWorked || null,
      matchesDocumentation: insertTime.matchesDocumentation || null,
      approved: insertTime.approved !== undefined ? insertTime.approved : false, // FIXED: Added approved field
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.vimsaTime.set(id, time);
    return time;
  }

  async updateVimsaTime(id: string, updates: any) {
    const existing = this.vimsaTime.get(id);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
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

  async getFollowupPlansByClientId(clientId: string) {
    return Array.from(this.followupPlans.values()).filter(
      (plan) => plan.clientId === clientId
    );
  }

  async createFollowupPlan(insertPlan: any) {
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
      createdAt: new Date(),
      updatedAt: new Date(),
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
  async updateUserPassword(userId: string, newPasswordHash: string) {
    const existing = this.users.get(userId);
    if (!existing) return undefined;
    const updated = {
      ...existing,
      passwordHash: newPasswordHash,
      updatedAt: new Date(),
    };
    this.users.set(userId, updated);
    return updated;
  }
}

export const storage = new MemStorage();
