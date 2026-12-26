import { SuccessResponse } from "@shared/responses/SuccessResponse.js";
import type { RequestHandler } from "express";
import * as GroupService from "./service.ts";
import type { ValidatedHandler } from "@shared/middlewares/types.js";
import type { CreateGroupInput } from "./schema.js";

export const createGroup: ValidatedHandler<{ body: CreateGroupInput }> = async (_req, res) => {
  const name = res.locals.validated.body.name;
  const group = await GroupService.createGroup(name);
  res.status(201).json(new SuccessResponse(group));
};

export const getGroups: RequestHandler = async (_req, res) => {
  const groups = await GroupService.getGroups();
  res.status(200).json(new SuccessResponse(groups));
};
