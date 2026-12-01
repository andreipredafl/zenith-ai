UPDATE subscriptions
SET status = CASE WHEN canceled_at IS NULL THEN 'active' ELSE 'canceled' END
WHERE status IS NULL;
