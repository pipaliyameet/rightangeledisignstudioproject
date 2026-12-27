import { Router } from "express";
import {
  getSettings,
  updateSettings,
  listActivity,
  getPublicContactSettings,
  updateAdminContactSettings,
} from "../controllers/settings.controller.js";
import {
  listAllowedAdminEmails,
  addAllowedAdminEmail,
  removeAllowedAdminEmail,
} from "../controllers/adminSecurity.controller.js";
import { requireAuth, requireStaff, requireAdmin } from "../middleware/role.middleware.js";
import { createRateLimiter } from "../middleware/rateLimit.middleware.js";

const securityLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: "Too many security configuration requests. Please try again shortly.",
});

export const settingsRouter = Router();
settingsRouter.get("/contact", getPublicContactSettings);
settingsRouter.get("/", requireAuth, requireStaff, getSettings);
settingsRouter.patch("/", requireAuth, requireAdmin, updateSettings);

export const adminSettingsRouter = Router();
adminSettingsRouter.put("/contact", requireAuth, requireAdmin, updateAdminContactSettings);

export const adminSecurityRouter = Router();
adminSecurityRouter.use(requireAuth, requireAdmin, securityLimiter);
adminSecurityRouter.get("/allowed-emails", listAllowedAdminEmails);
adminSecurityRouter.post("/allowed-emails", addAllowedAdminEmail);
adminSecurityRouter.delete("/allowed-emails/:id", removeAllowedAdminEmail);

export const activityRouter = Router();
activityRouter.get("/", requireAuth, requireStaff, listActivity);
