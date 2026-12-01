INSERT INTO merchants (id, name) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000001', 'Acme Coffee'),
  ('bbbbbbbb-0000-4000-8000-000000000001', 'Bolt Fitness')
ON CONFLICT (id) DO NOTHING;

INSERT INTO orders (id, merchant_id, total_cents, status) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000041', 'aaaaaaaa-0000-4000-8000-000000000001', 2900, 'paid'),
  ('aaaaaaaa-0000-4000-8000-000000000042', 'aaaaaaaa-0000-4000-8000-000000000001', 2900, 'paid'),
  ('aaaaaaaa-0000-4000-8000-000000000043', 'aaaaaaaa-0000-4000-8000-000000000001', 900, 'pending'),
  ('bbbbbbbb-0000-4000-8000-000000000041', 'bbbbbbbb-0000-4000-8000-000000000001', 4900, 'paid'),
  ('bbbbbbbb-0000-4000-8000-000000000042', 'bbbbbbbb-0000-4000-8000-000000000001', 4900, 'refunded')
ON CONFLICT (id) DO NOTHING;

INSERT INTO subscribers (id, merchant_id, email) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000011', 'aaaaaaaa-0000-4000-8000-000000000001', 'ana@example.com'),
  ('aaaaaaaa-0000-4000-8000-000000000012', 'aaaaaaaa-0000-4000-8000-000000000001', 'carl@example.com'),
  ('bbbbbbbb-0000-4000-8000-000000000011', 'bbbbbbbb-0000-4000-8000-000000000001', 'ben@example.com')
ON CONFLICT (id) DO NOTHING;

INSERT INTO plans (id, merchant_id, name, price_cents) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000021', 'aaaaaaaa-0000-4000-8000-000000000001', 'Premium', 2900),
  ('aaaaaaaa-0000-4000-8000-000000000022', 'aaaaaaaa-0000-4000-8000-000000000001', 'Basic', 900),
  ('bbbbbbbb-0000-4000-8000-000000000021', 'bbbbbbbb-0000-4000-8000-000000000001', 'Monthly', 4900)
ON CONFLICT (id) DO NOTHING;

INSERT INTO subscriptions (id, merchant_id, subscriber_id, plan_id, canceled_at) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000031', 'aaaaaaaa-0000-4000-8000-000000000001',
   'aaaaaaaa-0000-4000-8000-000000000011', 'aaaaaaaa-0000-4000-8000-000000000021', NULL),
  ('aaaaaaaa-0000-4000-8000-000000000032', 'aaaaaaaa-0000-4000-8000-000000000001',
   'aaaaaaaa-0000-4000-8000-000000000012', 'aaaaaaaa-0000-4000-8000-000000000022', '2026-10-01T00:00:00Z'),
  ('bbbbbbbb-0000-4000-8000-000000000031', 'bbbbbbbb-0000-4000-8000-000000000001',
   'bbbbbbbb-0000-4000-8000-000000000011', 'bbbbbbbb-0000-4000-8000-000000000021', NULL)
ON CONFLICT (id) DO NOTHING;
