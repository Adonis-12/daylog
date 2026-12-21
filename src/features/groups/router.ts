import { Router } from "express";
import * as GroupController from "./controller.ts";
import { groupSchema } from "./schema.ts";
import validate from "@shared/middlewares/validate.js";

const router = Router();

router.get("/", GroupController.getGroups);
router.post("/", validate(groupSchema), GroupController.createGroup);

export default router;
