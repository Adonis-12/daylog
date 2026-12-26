import { SuccessResponse } from "./shared/responses/SuccessResponse.js";
import { AppError } from "./shared/errors/AppError.js";
import { errorHandler } from "./shared/middlewares/errorHandler.js";
import express from "express";
import ActivityRouter from "./features/activities/router.ts";
import GroupRouter from "./features/groups/router.ts";
export const app = express();

app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.json(new SuccessResponse({ status: "ok" }));
});
app.use("/api/activity", ActivityRouter);
app.use("/api/group", GroupRouter);
app.use(() => {
  throw new AppError(404, "RouteNotFound", "Route not found");
});
app.use(errorHandler);
