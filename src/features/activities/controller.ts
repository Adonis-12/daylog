import { SuccessResponse } from "@shared/responses/SuccessResponse.js";
import type { ValidatedHandler } from "@shared/middlewares/types.js";
import type {
  ActivityParams,
  CreateActivityInput,
  ReportQuery,
  UpdateActivityInput,
} from "./schema.js";
import * as ActivityService from "./service.ts";
import type { RequestHandler } from "express";

export const getActivities: RequestHandler = async (_req, res) => {
  const activities = await ActivityService.getActivities();
  res.status(200).json(new SuccessResponse(activities));
};

export const addActivity: ValidatedHandler<{ body: CreateActivityInput }> = async (_req, res) => {
  const data = await ActivityService.addActivity(res.locals.validated.body);
  res.status(201).json(new SuccessResponse(data));
};

export const dailyLog: ValidatedHandler<{ query: ReportQuery }> = async (_req, res) => {
  const date = res.locals.validated.query.date;
  const summary = await ActivityService.dailyLog(new Date(date));
  res.status(200).json(new SuccessResponse(summary));
};

export const updateActivity: ValidatedHandler<{
  params: ActivityParams;
  body: UpdateActivityInput;
}> = async (_req, res) => {
  const {
    params: { id },
    body,
  } = res.locals.validated;
  const updatedActivity = await ActivityService.updateActivity(id, body);
  res.status(200).json(new SuccessResponse(updatedActivity));
};

export const deleteActivity: ValidatedHandler<{ params: ActivityParams }> = async (_req, res) => {
  const { id } = res.locals.validated.params;
  await ActivityService.deleteActivity(id);
  res.status(204).send();
};

export const weeklyReport: ValidatedHandler<{ query: ReportQuery }> = async (_req, res) => {
  const { date } = res.locals.validated.query;
  const report = await ActivityService.getWeeklyReport(new Date(date));
  res.status(200).json(new SuccessResponse(report));
};

export const monthlyReport: ValidatedHandler<{ query: ReportQuery }> = async (_req, res) => {
  const { date } = res.locals.validated.query;
  const report = await ActivityService.getMonthlyReport(new Date(date));
  res.status(200).json(new SuccessResponse(report));
};
