-- ARMIA MATRIXA: schemat bazy (Neon Postgres). Idempotentny: można uruchomić wielokrotnie (npm run db:migrate).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Klucze podpisów generuje sam Postgres, więc nie przechodzą przez kod ani czat.
CREATE TABLE IF NOT EXISTS app_secrets (
  key text PRIMARY KEY,
  value text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO app_secrets (key, value) VALUES
  ('auth', encode(gen_random_bytes(32), 'hex')),
  ('totp', encode(gen_random_bytes(32), 'hex'))
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS users (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  name text NOT NULL,
  phone text,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  email_verified_at timestamptz,
  totp_secret_enc text,
  totp_enabled boolean NOT NULL DEFAULT false,
  totp_last_step bigint,
  session_version int NOT NULL DEFAULT 1,
  marketing boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower ON users (lower(email));

CREATE TABLE IF NOT EXISTS email_tokens (
  token_hash text PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('verify', 'reset')),
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);

CREATE TABLE IF NOT EXISTS account_sessions (
  id text PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'customer',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS account_sessions_user ON account_sessions (user_id);

CREATE TABLE IF NOT EXISTS rate_hits (
  id bigserial PRIMARY KEY,
  key text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_hits_key_at ON rate_hits (key, at);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id bigserial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  includes jsonb NOT NULL DEFAULT '[]',
  price_cents int,
  compare_cents int,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'upcoming', 'open', 'closed')),
  drop_name text NOT NULL DEFAULT '',
  starts_at timestamptz,
  ends_at timestamptz,
  ships_text text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '[]',
  sizes jsonb NOT NULL DEFAULT '[]',
  limit_qty int,
  free_shipping boolean NOT NULL DEFAULT false,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1001;
CREATE TABLE IF NOT EXISTS orders (
  id bigserial PRIMARY KEY,
  number text NOT NULL UNIQUE DEFAULT ('AM-' || nextval('order_number_seq')),
  user_id bigint REFERENCES users(id) ON DELETE SET NULL,
  email text NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  shipping_method text NOT NULL,
  locker text,
  address jsonb,
  items jsonb NOT NULL,
  subtotal_cents int NOT NULL,
  shipping_cents int NOT NULL,
  total_cents int NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded')),
  stripe_session_id text,
  tracking text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
CREATE INDEX IF NOT EXISTS orders_user ON orders (user_id);
CREATE INDEX IF NOT EXISTS orders_status ON orders (status, created_at DESC);

CREATE TABLE IF NOT EXISTS partners (
  id bigserial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  grp text NOT NULL CHECK (grp IN ('partner', 'sponsor', 'klub', 'inni')),
  logo text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  text text NOT NULL DEFAULT '',
  cta text,
  role text,
  is_new boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS submissions (
  id bigserial PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('kontakt', 'wspolpraca', 'trening')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  payload jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'nowe' CHECK (status IN ('nowe', 'w toku', 'zrobione')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscribers (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  source text NOT NULL DEFAULT 'sklep',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unsubscribed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS subscribers_email_lower ON subscribers (lower(email));

CREATE TABLE IF NOT EXISTS audit_log (
  id bigserial PRIMARY KEY,
  user_id bigint,
  action text NOT NULL,
  detail jsonb NOT NULL DEFAULT '{}',
  ip text,
  at timestamptz NOT NULL DEFAULT now()
);

-- ─── Push, zapisy na pre-order, przesyłki ───
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id bigserial PRIMARY KEY,
  user_id bigint REFERENCES users(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  ua text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_ok_at timestamptz
);
CREATE INDEX IF NOT EXISTS push_subscriptions_user ON push_subscriptions (user_id);

-- Kolejność zapisu = kolejność powiadomienia (id rośnie). Jeden zapis na konto i na dany drop.
CREATE TABLE IF NOT EXISTS preorder_signups (
  id bigserial PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  drop_key text NOT NULL DEFAULT 'next',
  created_at timestamptz NOT NULL DEFAULT now(),
  notified_at timestamptz,
  UNIQUE (user_id, drop_key)
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS inpost_shipment_id text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS inpost_status text;

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS replies jsonb NOT NULL DEFAULT '[]';

-- Własny licznik odwiedzin: losowy numer wizyty (tylko w pamięci karty), podstrona i źródło. Bez adresów IP.
CREATE TABLE IF NOT EXISTS visits (
  id bigserial PRIMARY KEY,
  sid text NOT NULL,
  path text NOT NULL,
  src text,
  created_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS visits_created ON visits (created_at);
CREATE INDEX IF NOT EXISTS visits_seen ON visits (seen_at);
CREATE INDEX IF NOT EXISTS visits_sid ON visits (sid);
