import { Router } from "express";
import {
  acceptOffer,
  confirmCancellation,
  findCancellationSubscription,
  listOffers,
  startCancellation,
} from "../data/cancellations";
import { eligibleOffers } from "../eligibility";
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

router.get("/cancellations/:id/offers", async (req, res) => {
  const { merchantId, subscriberId } = req.auth;
  if (!subscriberId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const cancellationId = req.params.id;
  if (!isUuid(cancellationId)) {
    res.status(404).json({ error: "Not Found" });
    return;
  }

  const subscription = await findCancellationSubscription(merchantId, subscriberId, cancellationId);
  if (!subscription) {
    res.status(404).json({ error: "Not Found" });
    return;
  }

  const offers = await listOffers(merchantId);
  res.json({ offers: eligibleOffers(subscription, offers) });
});

router.post("/cancellations/:id/accept", async (req, res) => {
  const { merchantId, subscriberId } = req.auth;
  if (!subscriberId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const cancellationId = req.params.id;
  if (!isUuid(cancellationId)) {
    res.status(404).json({ error: "Not Found" });
    return;
  }

  const offerId = req.body?.offer_id;
  if (typeof offerId !== "string" || !isUuid(offerId)) {
    res.status(400).json({ error: "offer_id must be a UUID" });
    return;
  }

  const result = await acceptOffer(merchantId, subscriberId, cancellationId, offerId);
  if (result === "not_found") {
    res.status(404).json({ error: "Not Found" });
    return;
  }
  if (result === "conflict") {
    res.status(409).json({ error: "Conflict" });
    return;
  }

  res.json({ cancellation: result });
});

router.post("/cancellations/:id/confirm", async (req, res) => {
  const { merchantId, subscriberId } = req.auth;
  if (!subscriberId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const cancellationId = req.params.id;
  if (!isUuid(cancellationId)) {
    res.status(404).json({ error: "Not Found" });
    return;
  }

  const result = await confirmCancellation(merchantId, subscriberId, cancellationId);
  if (result === "not_found") {
    res.status(404).json({ error: "Not Found" });
    return;
  }
  if (result === "conflict") {
    res.status(409).json({ error: "Conflict" });
    return;
  }

  res.json({ cancellation: result });
});

export default router;
