import { Router } from "express";
import { startCancellation } from "../data/cancellations";
import { isUuid } from "../utils/uuid";

const router = Router();

router.post("/cancellations", async (req, res) => {
  const { merchantId, subscriberId } = req.auth;
  if (!subscriberId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const subscriptionId = req.body?.subscription_id;
  if (typeof subscriptionId !== "string" || !isUuid(subscriptionId)) {
    res.status(400).json({ error: "subscription_id must be a UUID" });
    return;
  }

  const cancellation = await startCancellation(merchantId, subscriberId, subscriptionId);
  if (!cancellation) {
    res.status(404).json({ error: "Not Found" });
    return;
  }

  res.status(201).json({ cancellation });
});

export default router;
