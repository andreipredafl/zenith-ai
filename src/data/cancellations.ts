import type { PoolClient } from "pg";
import { pool, transaction } from "../db";
import { eligibleOffers, type Offer, type Subscription } from "../eligibility";
import { decide, type Attempt } from "../idempotency";

type LockedAttempt = Attempt & Subscription & { id: string; subscription_id: string };

export async function startCancellation(merchantId: string, subscriberId: string, subscriptionId: string) {
  const { rows } = await pool.query(
    `INSERT INTO cancellation_attempts (merchant_id, subscription_id)
     SELECT merchant_id, id FROM subscriptions
     WHERE id = $1 AND merchant_id = $2 AND subscriber_id = $3 AND status IN ('active', 'paused')
     RETURNING id, subscription_id, outcome, created_at`,
    [subscriptionId, merchantId, subscriberId]
  );
  return rows[0];
}

export async function findCancellationSubscription(merchantId: string, subscriberId: string, cancellationId: string) {
  const { rows } = await pool.query<Subscription>(
    `SELECT s.status, p.price_cents, s.discount_percent
     FROM cancellation_attempts a
     JOIN subscriptions s ON s.id = a.subscription_id
     JOIN plans p ON p.id = s.plan_id
     WHERE a.id = $1 AND a.merchant_id = $2 AND s.merchant_id = $2 AND s.subscriber_id = $3 AND a.outcome IS NULL`,
    [cancellationId, merchantId, subscriberId]
  );
  return rows[0];
}

export async function listOffers(merchantId: string) {
  const { rows } = await pool.query<Offer>(
    `SELECT o.id, o.type, o.pause_days, o.plan_id, p.name AS plan, p.price_cents AS plan_price_cents, o.discount_percent
     FROM cancellation_offers o
     LEFT JOIN plans p ON p.id = o.plan_id
     WHERE o.merchant_id = $1
     ORDER BY o.id`,
    [merchantId]
  );
  return rows;
}

async function lockAttempt(db: PoolClient, merchantId: string, subscriberId: string, cancellationId: string) {
  const { rows } = await db.query<LockedAttempt>(
    `SELECT a.id, a.subscription_id, a.offer_id, a.outcome, s.status, p.price_cents, s.discount_percent
     FROM cancellation_attempts a
     JOIN subscriptions s ON s.id = a.subscription_id
     JOIN plans p ON p.id = s.plan_id
     WHERE a.id = $1 AND a.merchant_id = $2 AND s.merchant_id = $2 AND s.subscriber_id = $3
     FOR UPDATE OF a, s`,
    [cancellationId, merchantId, subscriberId]
  );
  return rows[0];
}

export async function acceptOffer(merchantId: string, subscriberId: string, cancellationId: string, offerId: string) {
  return transaction(async (db) => {
    const attempt = await lockAttempt(db, merchantId, subscriberId, cancellationId);
    if (!attempt) return "not_found";

    const decision = decide(attempt, offerId);
    if (decision === "conflict") return "conflict";
    if (decision === "replay") {
      return {
        id: attempt.id,
        subscription_id: attempt.subscription_id,
        offer_id: attempt.offer_id,
        outcome: attempt.outcome,
      };
    }

    const { rows: offers } = await db.query<Offer>(
      `SELECT o.id, o.type, o.pause_days, o.plan_id, p.name AS plan, p.price_cents AS plan_price_cents, o.discount_percent
       FROM cancellation_offers o
       LEFT JOIN plans p ON p.id = o.plan_id
       WHERE o.id = $1 AND o.merchant_id = $2`,
      [offerId, merchantId]
    );
    const offer = offers[0];
    if (!offer) return "not_found";
    if (eligibleOffers(attempt, [offer]).length === 0) return "conflict";

    let outcome: string;
    if (offer.type === "pause") {
      await db.query(
        "UPDATE subscriptions SET status = 'paused', paused_until = now() + make_interval(days => $2) WHERE id = $1",
        [attempt.subscription_id, offer.pause_days]
      );
      outcome = "paused";
    } else if (offer.type === "downgrade") {
      await db.query("UPDATE subscriptions SET plan_id = $2 WHERE id = $1", [attempt.subscription_id, offer.plan_id]);
      outcome = "downgraded";
    } else {
      await db.query("UPDATE subscriptions SET discount_percent = $2 WHERE id = $1", [
        attempt.subscription_id,
        offer.discount_percent,
      ]);
      outcome = "discounted";
    }

    await db.query("UPDATE cancellation_attempts SET offer_id = $2, outcome = $3 WHERE id = $1", [
      attempt.id,
      offer.id,
      outcome,
    ]);
    return { id: attempt.id, subscription_id: attempt.subscription_id, offer_id: offer.id, outcome };
  });
}

export async function confirmCancellation(merchantId: string, subscriberId: string, cancellationId: string) {
  return transaction(async (db) => {
    const attempt = await lockAttempt(db, merchantId, subscriberId, cancellationId);
    if (!attempt) return "not_found";

    const decision = decide(attempt, null);
    if (decision === "conflict") return "conflict";
    if (decision === "apply") {
      await db.query(
        "UPDATE subscriptions SET status = 'canceled', canceled_at = now() WHERE id = $1 AND status <> 'canceled'",
        [attempt.subscription_id]
      );
      await db.query("UPDATE cancellation_attempts SET outcome = 'canceled' WHERE id = $1", [attempt.id]);
    }

    return { id: attempt.id, subscription_id: attempt.subscription_id, offer_id: null, outcome: "canceled" };
  });
}
