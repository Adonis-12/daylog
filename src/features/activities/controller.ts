// import { Activity } from "@prisma/client"
import * as ActivityService from "./service.ts"
import { Request, Response } from "express"
console.log("here 2")
export const getActivities =  async(req :Request,res:Response)  => {
    const activities = await ActivityService.getActivities()
    return res.status(200).json({
        message : "success",
        data : activities
    })
}
export const addActivity = async(req:Request,res:Response) => {
    const data = await ActivityService.addActivity(req.body)
    if(data){
        return res.status(201).json({
            success : "ok"
        })
    }else{
        return res.status(400).json({
            message : "Failed to create activity"
        })
    }
}
