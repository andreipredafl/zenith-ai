import type { RequestHandler } from "express";
import { isUuid } from "../utils/uuid";

declare global {
  namespace Express {
    interface Request {
      auth: { merchantId: string; subscriberId?: string };
    }
  }
}

export const auth: RequestHandler = (req, res, next) => {
  const merchantId = req.header("x-merchant-id");
  const subscriberId = req.header("x-subscriber-id");

  if (!merchantId || !isUuid(merchantId) || (subscriberId && !isUuid(subscriberId))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  req.auth = { merchantId, subscriberId };
  next();
};
