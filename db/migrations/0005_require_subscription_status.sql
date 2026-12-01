UPDATE subscriptions
SET status = CASE WHEN canceled_at IS NULL THEN 'active' ELSE 'canceled' END
WHERE status IS NULL;

ALTER TABLE subscriptions
  ALTER COLUMN status SET DEFAULT 'active',
  ALTER COLUMN status SET NOT NULL,
  ADD CONSTRAINT subscriptions_status_check CHECK (status IN ('active', 'paused', 'canceled'));
