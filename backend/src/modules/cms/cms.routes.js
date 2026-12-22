import { Router } from "express";
import { getDynamicSectionController, updateDynamicSectionController } from "./cms.controller.js";
import { authenticate } from "../../shared/middlewares/authenticate.middleware.js";
import { authorizeSystemRoles } from "../../shared/middlewares/authorize.middleware.js";
import { requirePermission } from "../../shared/middlewares/permission.middleware.js";
import { dynamicCmsValidator } from "../../shared/middlewares/dynamicValidate.middleware.js";

const router = Router();
const requireSettingsPermission = requirePermission("settings.manage");

router.get("/section/:sectionKey", getDynamicSectionController);

router.use(authenticate, authorizeSystemRoles("SUPER_ADMIN", "ADMIN"));

router.put(
  "/section/:sectionKey",
  (req, res, next) => {
    if (req.params.sectionKey === "global_header") return requireSettingsPermission(req, res, next);
    if (["homepage_footer", "landing_footer"].includes(req.params.sectionKey)) {
      return requirePermission("page.edit")(req, res, next);
    }
    next();
  },
  dynamicCmsValidator,
  updateDynamicSectionController
);

export default router;
