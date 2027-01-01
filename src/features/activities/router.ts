import { Router } from "express";
import * as ActivityController from "./controller.ts";
import { activitySchema, idSchema, reportDateSchema, updateActivitySchema } from "./schema.ts";
import validate from "@shared/middlewares/validate.js";

const router = Router();

router.get("/", ActivityController.getActivities);
router.post("/", validate(activitySchema, "body"), ActivityController.addActivity);
router.get("/daily", validate(reportDateSchema, "query"), ActivityController.dailyLog);
router.get("/weekly", validate(reportDateSchema, "query"), ActivityController.weeklyReport);
router.get("/monthly", validate(reportDateSchema, "query"), ActivityController.monthlyReport);
router.patch(
  "/:id",
  validate(idSchema, "params"),
  validate(updateActivitySchema, "body"),
  ActivityController.updateActivity,
);
router.delete("/:id", validate(idSchema, "params"), ActivityController.deleteActivity);
export default router;
