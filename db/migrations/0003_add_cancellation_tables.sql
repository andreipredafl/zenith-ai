CREATE TABLE cancellation_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES merchants (id),
  type text NOT NULL CHECK (type IN ('pause', 'downgrade', 'discount')),
  pause_days integer,
  plan_id uuid REFERENCES plans (id),
  discount_percent integer
);

CREATE TABLE cancellation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES merchants (id),
  subscription_id uuid NOT NULL REFERENCES subscriptions (id),
  offer_id uuid REFERENCES cancellation_offers (id),
  outcome text CHECK (outcome IN ('paused', 'downgraded', 'discounted', 'canceled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE subscriptions
  ADD COLUMN status text,
  ADD COLUMN paused_until timestamptz,
  ADD COLUMN discount_percent integer;
