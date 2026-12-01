import { pool } from "../db";

export async function listSubscriptions(merchantId: string, subscriberId: string) {
  const { rows } = await pool.query(
    `SELECT s.id, p.name AS plan, p.price_cents, s.status, s.paused_until, s.discount_percent
     FROM subscriptions s
     JOIN plans p ON p.id = s.plan_id
     WHERE s.merchant_id = $1 AND s.subscriber_id = $2
     ORDER BY s.id`,
    [merchantId, subscriberId]
  );
  return rows;
}
