import { AppError } from "../errors/AppError.js";
import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      errorName: error.errorName,
      message: error.message,
    });
  }

  if (error?.status >= 400 && error.status < 500 && Number.isInteger(error.status)) {
    const message = error.type === "entity.parse.failed" ? "Invalid JSON" : "Invalid request";
    return res.status(error.status).json({ success: false, message });
  }

  console.error(error);
  return res.status(500).json({ success: false, message: "Internal server error" });
};
