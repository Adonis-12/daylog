import { Router } from "express";
import * as ActivityController from './controller.ts'

const router = Router()

router.get('/',ActivityController.getActivities)
router.post('/',ActivityController.addActivity)

export default router