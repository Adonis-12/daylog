// import { Activity } from "@prisma/client"
import * as ActivityService from "./service.ts"
import type { RequestHandler } from "express"
console.log("here 2")
export const getActivities: RequestHandler =  async(req ,res)  => {
    const activities = await ActivityService.getActivities()
    return res.status(200).json({
        message : "success",
        data : activities
    })
}
export const addActivity: RequestHandler = async(req,res) => {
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

export const dailyLog: RequestHandler  = async(req ,res) => {
    const date: any = req.query.date
    const summary = await ActivityService.dailyLog(new Date(date))
    res.status(200).json({
        success : "ok",
        data : summary
    })
}