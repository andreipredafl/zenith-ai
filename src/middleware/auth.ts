import type { RequestHandler } from "express";
import { isUuid } from "../utils/uuid";

declare global {
  namespace Express {
    interface Request {
      auth: { merchantId: string };
    }
  }
}

export const auth: RequestHandler = (req, res, next) => {
  const merchantId = req.header("x-merchant-id");
  if (!merchantId || !isUuid(merchantId)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  req.auth = { merchantId };
  next();
};
