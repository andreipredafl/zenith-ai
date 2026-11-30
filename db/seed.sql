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
