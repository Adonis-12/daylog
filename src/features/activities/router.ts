import { Router } from "express";
import * as ActivityController from "./controller.ts";
import { activitySchema, dailyReportSchema, idSchema, updateActivitySchema } from "./schema.ts";
import validate from "@shared/middlewares/validate.js";

const router = Router();

router.get("/", ActivityController.getActivities);
router.post("/", validate(activitySchema, "body"), ActivityController.addActivity);
router.get("/daily", validate(dailyReportSchema, "query"), ActivityController.dailyLog);
router.patch("/:id",validate(idSchema,"params"),validate(updateActivitySchema,"body"),ActivityController.upadteactivity)
router.delete("/:id",validate(idSchema,"params"), ActivityController.deleteActivity)
export default router;
