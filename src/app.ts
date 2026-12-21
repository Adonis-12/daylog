import express from "express";
import ActivityRouter from "./features/activities/router.ts";
import GroupRouter from "./features/groups/router.ts"
export const app = express();


app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.json({ status: "okk" });
});
app.use("/api/activity", ActivityRouter);
app.use("/api/group",GroupRouter)


