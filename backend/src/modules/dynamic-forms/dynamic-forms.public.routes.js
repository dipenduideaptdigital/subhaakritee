import { Router } from "express";
import rateLimit from "express-rate-limit";
import { validate } from "../../shared/middlewares/validate.middleware.js";
import { idParam, slugParam, submitSchema } from "./dynamic-forms.validation.js";
import * as c from "./dynamic-forms.controller.js";
const router = Router();
const submissionLimit = rateLimit({
  windowMs: 10 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: "Too many form attempts. Try again later." }
});
router.get("/default", c.defaultGet);
router.get("/by-id/:id", validate(idParam, "params"), c.publicGet);
router.post("/by-id/:id/submit", submissionLimit, validate(idParam, "params"), validate(submitSchema), c.submit);
router.get("/:slug", validate(slugParam, "params"), c.publicGet);
router.post("/:slug/submit", submissionLimit, validate(slugParam, "params"), validate(submitSchema), c.submit);
export default router;