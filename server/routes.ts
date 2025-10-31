import { type Express } from "express";
import { createServer } from "http";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import {
  loginSchema,
  insertUserSchema,
  insertStaffSchema,
  insertClientSchema,
  insertWeeklyDocumentationSchema,
  insertMonthlyReportSchema,
  insertCarePlanSchema,
  insertImplementationPlanSchema,
  insertVimsaTimeSchema,
  updateStaffSchema,
  updateClientSchema,
  updateWeeklyDocumentationSchema,
  updateMonthlyReportSchema,
  updateCarePlanSchema,
  updateImplementationPlanSchema,
  updateVimsaTimeSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express) {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const validated = loginSchema.parse(req.body);
      const user = await storage.getUserByUsername(validated.username);

      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Ogiltigt användarnamn eller lösenord" });
      }

      const isValidPassword = await bcrypt.compare(validated.password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Ogiltigt användarnamn eller lösenord" });
      }

      const { passwordHash, ...userWithoutPassword } = user;
      res.json({
        user: userWithoutPassword,
        message: "Inloggning lyckades",
      });
    } catch (error) {
      res.status(400).json({ message: "Ogiltiga inloggningsuppgifter" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const validated = insertUserSchema.parse(req.body);
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(validated.passwordHash, saltRounds);

      const userData = {
        ...validated,
        passwordHash,
      };

      const user = await storage.createUser(userData);
      const { passwordHash: _, ...userWithoutPassword } = user;

      res.status(201).json({
        user: userWithoutPassword,
        message: "Användare skapad",
      });
    } catch (error) {
      res.status(400).json({ message: "Kunde inte skapa användare" });
    }
  });

  app.post("/api/auth/change-password", async (req, res) => {
    try {
      const { currentPassword, newPassword, userId } = req.body;

      if (!userId) {
        return res.status(400).json({ message: "Användar-ID krävs" });
      }

      const user = await storage.getUserByUsername(userId);
      if (!user) {
        return res.status(404).json({ message: "Användare hittades inte" });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Nuvarande lösenord är felaktigt" });
      }

      const saltRounds = 12;
      const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);
      const updatedUser = await storage.updateUserPassword(user.id, newPasswordHash);

      if (!updatedUser) {
        return res.status(500).json({ message: "Kunde inte uppdatera lösenord" });
      }

      res.json({ message: "Lösenord uppdaterat framgångsrikt" });
    } catch (error) {
      res.status(500).json({ message: "Serverfel vid lösenordsändring" });
    }
  });

  // Staff routes
  app.get("/api/staff", async (req, res) => {
    try {
      const staff = await storage.getAllStaff();
      res.json(staff);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff" });
    }
  });

  app.get("/api/staff/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }

      const allStaff = await storage.getAllStaff();
      const filteredStaff = allStaff.filter(
        (staff) =>
          staff.name.toLowerCase().includes(query.toLowerCase()) ||
          staff.initials.toLowerCase().includes(query.toLowerCase()) ||
          (staff.personnummer && staff.personnummer.toLowerCase().includes(query.toLowerCase())) ||
          (staff.telefon && staff.telefon.toLowerCase().includes(query.toLowerCase())) ||
          (staff.epost && staff.epost.toLowerCase().includes(query.toLowerCase())) ||
          (staff.roll && staff.roll.toLowerCase().includes(query.toLowerCase())) ||
          (staff.avdelning && staff.avdelning.toLowerCase().includes(query.toLowerCase()))
      );

      res.json(filteredStaff);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte söka personal" });
    }
  });

  app.get("/api/staff/:id", async (req, res) => {
    try {
      const staff = await storage.getStaff(req.params.id);
      if (!staff) {
        return res.status(404).json({ message: "Staff member not found" });
      }
      res.json(staff);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff member" });
    }
  });

  app.post("/api/staff", async (req, res) => {
    try {
      const staffData = req.body;
      const staff = await storage.createStaff(staffData);
      res.json(staff);
    } catch (error) {
      console.error("Error creating staff:", error);
      res.status(500).json({ message: "Kunde inte skapa personal" });
    }
  });

  app.put("/api/staff/:id", async (req, res) => {
    try {
      const validatedData = updateStaffSchema.parse(req.body);
      const staff = await storage.updateStaff(req.params.id, validatedData);
      if (!staff) {
        return res.status(404).json({ message: "Staff member not found" });
      }
      res.json(staff);
    } catch (error) {
      res.status(400).json({ message: "Invalid staff data", error });
    }
  });

  app.delete("/api/staff/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteStaff(id);
      res.json({ message: "Personal borttagen" });
    } catch (error) {
      console.error("Error deleting staff:", error);
      res.status(500).json({ message: "Kunde inte ta bort personal" });
    }
  });

  app.get("/api/staff/:id/clients", async (req, res) => {
    try {
      const clients = await storage.getClientsByStaffId(req.params.id);
      res.json(clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ message: "Kunde inte hämta klienter" });
    }
  });

  // Client routes
  app.get("/api/clients/all", async (req, res) => {
    try {
      const clients = await storage.getAllClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta alla klienter" });
    }
  });

  app.post("/api/clients", async (req, res) => {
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

  app.put("/api/clients/:id", async (req, res) => {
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

  app.delete("/api/clients/:id", async (req, res) => {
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

  // Weekly documentation routes
  app.get("/api/weekly-documentation/all", async (req, res) => {
    try {
      const docs = await storage.getAllWeeklyDocumentation();
      res.json(docs);
    } catch (error) {
      console.error("Error getting weekly documentation:", error);
      res.status(500).json({ message: "Kunde inte hämta veckodokumentation" });
    }
  });

  app.get("/api/weekly-documentation/:clientId", async (req, res) => {
    try {
      const weeklyDocs = await storage.getAllWeeklyDocumentation();
      const clientDocs = weeklyDocs.filter((doc) => doc.clientId === req.params.clientId);
      res.json(clientDocs);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta veckodokumentation för klient" });
    }
  });

  app.get("/api/clients/:clientId/weekly/:year/:week", async (req, res) => {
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

  app.post("/api/weekly-documentation", async (req, res) => {
    try {
      const validatedData = insertWeeklyDocumentationSchema.parse(req.body);
      const doc = await storage.createWeeklyDocumentation(validatedData);
      res.status(201).json(doc);
    } catch (error) {
      res.status(400).json({ message: "Invalid weekly documentation data", error });
    }
  });

  app.put("/api/weekly-documentation/:id", async (req, res) => {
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

  // Monthly report routes
  app.get("/api/monthly-reports/all", async (req, res) => {
    try {
      const reports = await storage.getAllMonthlyReports();
      res.json(reports);
    } catch (error) {
      console.error("Error getting monthly reports:", error);
      res.status(500).json({ message: "Kunde inte hämta månadsrapporter" });
    }
  });

  app.get("/api/monthly-reports/:clientId", async (req, res) => {
    try {
      const monthlyReports = await storage.getAllMonthlyReports();
      const clientReports = monthlyReports.filter((report) => report.staffId === req.params.clientId);
      res.json(clientReports);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta månadsrapporter för klient" });
    }
  });

  app.get("/api/clients/:clientId/monthly/:year/:month", async (req, res) => {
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

  app.post("/api/monthly-reports", async (req, res) => {
    try {
      const validatedData = insertMonthlyReportSchema.parse(req.body);
      const report = await storage.createMonthlyReport(validatedData);
      res.status(201).json(report);
    } catch (error) {
      res.status(400).json({ message: "Invalid monthly report data", error });
    }
  });

  app.put("/api/monthly-reports/:id", async (req, res) => {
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

  // Care plan routes
  app.get("/api/care-plans/all", async (req, res) => {
    try {
      const carePlans = await storage.getAllCarePlans();
      res.json(carePlans);
    } catch (error) {
      console.error("Error getting care plans:", error);
      res.status(500).json({ message: "Kunde inte hämta vårdplaner" });
    }
  });

  app.get("/api/care-plans/:clientId", async (req, res) => {
    try {
      const plan = await storage.getCarePlan(req.params.clientId);
      if (!plan) {
        return res.status(404).json({ message: "Vårdplan hittades inte" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta vårdplan" });
    }
  });

  app.get("/api/care-plans/staff/:staffId", async (req, res) => {
    try {
      const carePlans = await storage.getAllCarePlans();
      const staffCarePlans = carePlans.filter((cp) => cp.staffId === req.params.staffId);
      res.json(staffCarePlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta vårdplaner för personal" });
    }
  });

  app.post("/api/care-plans", async (req, res) => {
    try {
      const validatedData = insertCarePlanSchema.parse(req.body);
      const plan = await storage.createCarePlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ message: "Ogiltig vårdplan data", error });
    }
  });

  app.put("/api/care-plans/:id", async (req, res) => {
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

  app.delete("/api/care-plans/:id", async (req, res) => {
    try {
      const success = await storage.deleteCarePlan(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Vårdplan hittades inte" });
      }
      res.json({ message: "Vårdplan borttagen" });
    } catch (error) {
      res.status(500).json({ message: "Kunde inte ta bort vårdplan" });
    }
  });

  // Implementation plan routes
  app.get("/api/implementation-plans/all", async (req, res) => {
    try {
      const implementationPlans = await storage.getAllImplementationPlans();
      res.json(implementationPlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta genomförandeplaner" });
    }
  });

  app.get("/api/implementation-plans/:clientId", async (req, res) => {
    try {
      const plan = await storage.getImplementationPlan(req.params.clientId);
      if (!plan) {
        return res.status(404).json({ message: "Genomförandeplan hittades inte" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta genomförandeplan" });
    }
  });

  app.get("/api/implementation-plans/staff/:staffId", async (req, res) => {
    try {
      const implementationPlans = await storage.getAllImplementationPlans();
      const staffPlans = implementationPlans.filter((ip) => ip.staffId === req.params.staffId);
      res.json(staffPlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta genomförandeplaner för personal" });
    }
  });

  app.get("/api/clients/:clientId/implementation-plan", async (req, res) => {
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

  app.post("/api/implementation-plans", async (req, res) => {
    try {
      const validatedData = insertImplementationPlanSchema.parse(req.body);
      const plan = await storage.createImplementationPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ message: "Invalid implementation plan data", error });
    }
  });

  app.put("/api/implementation-plans/:id", async (req, res) => {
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

  // Follow-up plan routes
  app.get("/api/followup-plans/all", async (req, res) => {
    try {
      const followupPlans = await storage.getAllFollowupPlans();
      res.json(followupPlans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta uppföljningsplaner" });
    }
  });

  app.get("/api/followup-plans/:clientId", async (req, res) => {
    try {
      const plans = await storage.getFollowupPlansByClientId(req.params.clientId);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta uppföljningsplaner" });
    }
  });

  // FIXED: Vimsa time routes
  app.get("/api/vimsa-time/all", async (req, res) => {
    try {
      const vimsaTimeData = await storage.getAllVimsaTime();
      res.json(vimsaTimeData);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta Vimsa tiddata" });
    }
  });

  app.get("/api/vimsa-time/:clientId", async (req, res) => {
    try {
      const vimsaTimeData = await storage.getAllVimsaTime();
      const clientTimeData = vimsaTimeData.filter((time) => time.clientId === req.params.clientId);
      res.json(clientTimeData);
    } catch (error) {
      res.status(500).json({ message: "Kunde inte hämta Vimsa tiddata för klient" });
    }
  });

  app.get("/api/clients/:clientId/vimsa/:year/:week", async (req, res) => {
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

  app.post("/api/vimsa-time", async (req, res) => {
    try {
      const validatedData = insertVimsaTimeSchema.parse(req.body);
      const time = await storage.createVimsaTime(validatedData);
      res.status(201).json(time);
    } catch (error) {
      console.error("Error creating Vimsa time:", error);
      res.status(400).json({ message: "Invalid Vimsa time data", error });
    }
  });

  app.put("/api/vimsa-time/:id", async (req, res) => {
    try {
      const validatedData = updateVimsaTimeSchema.parse(req.body);
      const time = await storage.updateVimsaTime(req.params.id, validatedData);
      if (!time) {
        return res.status(404).json({ message: "Vimsa time not found" });
      }
      res.json(time);
    } catch (error) {
      console.error("Error updating Vimsa time:", error);
      res.status(400).json({ message: "Invalid Vimsa time data", error });
    }
  });

  return createServer(app);
}
