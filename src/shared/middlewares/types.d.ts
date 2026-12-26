import type { Request, Response } from "express";

export type ValidationSource = "body" | "params" | "query";

export type ValidatedHandler<Input> = (
  req: Request,
  res: Response<unknown, { validated: Input }>,
) => Promise<void>;
