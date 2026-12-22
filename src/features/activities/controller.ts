// import { Activity } from "@prisma/client"
import * as ActivityService from "./service.ts";
import type { RequestHandler } from "express";
import { partialActivity } from "./types.js";
console.log("here 2");

export const getActivities: RequestHandler = async (req, res) => {
  const activities = await ActivityService.getActivities();
  return res.status(200).json({
    message: "success",
    data: activities,
  });
};

export const addActivity: RequestHandler = async (req, res) => {
  const data = await ActivityService.addActivity(res.locals.validated.body);
  if (data) {
    return res.status(201).json({
      success: "ok",
    });
  } else {
    return res.status(400).json({
      message: "Failed to create activity",
    });
  }
};

export const dailyLog: RequestHandler = async (req, res) => {
  const date: any = res.locals.validated.query.date;
  const summary = await ActivityService.dailyLog(new Date(date));
  res.status(200).json({
    success: "ok",
    data: summary,
  });
};

export const upadteactivity : RequestHandler = async(req,res) => {
  const {params : {id}, body} = res.locals.validated
  const updatedActivity = await ActivityService.updateActivity(id,body)
  return res.status(201).json({
    success : true ,
    data : updatedActivity
  })
}

export const deleteActivity : RequestHandler = async(req, res) => {
  const {id} = res.locals.validated.params
  await ActivityService.deleteActivity(id)
  return res.status(204).send()
}
