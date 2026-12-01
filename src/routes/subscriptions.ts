import { Router } from "express";
import { listSubscriptions } from "../data/subscriptions";

const router = Router();

router.get("/subscriptions", async (req, res) => {
  const { merchantId, subscriberId } = req.auth;
  if (!subscriberId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const subscriptions = await listSubscriptions(merchantId, subscriberId);
  res.json({ subscriptions });
});

export default router;
