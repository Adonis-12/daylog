import { Router } from "express";
import * as ActivityController from "./controller.ts";
import { activitySchema, dailyReportSchema } from "./schema.ts";
import validate from "@shared/middlewares/validate.js";

const router = Router();

router.get("/", ActivityController.getActivities);
router.post("/", validate(activitySchema, "body"), ActivityController.addActivity);
router.get("/daily", validate(dailyReportSchema, "query"), ActivityController.dailyLog);
export default router;
