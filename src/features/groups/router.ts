import { Router } from "express";
import * as GroupController from "./controller.ts"

const router = Router()

router.get('/',GroupController.getGroups)
router.post('/',GroupController.createGroup)

export default router