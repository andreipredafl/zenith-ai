import { pool } from "../db";
import type { Offer, Subscription } from "../eligibility";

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
