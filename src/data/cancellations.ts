import { pool } from "../db";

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
