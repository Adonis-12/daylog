import { Activity } from "@prisma/client"
import {prisma} from "../../db/client.ts"
import type { activity } from "./types.d.ts"

export const getActivities = async () : Promise<Activity[]> => {
    console.log("here3")
    const activities = await prisma.activity.findMany()
    return activities
}

export const addActivity = async(activity:activity):Promise<boolean> => {
    try{
        await prisma.activity.create({
            data : {
                title : activity.title,
                date : new Date(`${activity.date}T00:00:00.000Z`),
                minutes : activity.minutes
            }
        })
        return true
    }catch(err){
        console.error(err)
        return false
    }
}