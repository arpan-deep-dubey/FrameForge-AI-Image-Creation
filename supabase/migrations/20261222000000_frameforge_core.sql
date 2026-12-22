-- FrameForge AI Image Creation (Lumen) — Core Schema Migration
-- Compatible with a fresh, independent free-tier Supabase project.
-- Run this migration AFTER 20260731074541 and 20260731074602 migrations.
-- Security design:
--   * All tables enable Row Level Security (RLS).
--   * Users can NEVER directly modify credit balances, transaction ledgers, or generation status/cost.
--   * Atomic credit deduction, refunds, and rate limiting run ONLY via SECURITY DEFINER functions
--     granted exclusively to service_role (called from our authenticated server-side API).
--   * Generated images live in a private Storage bucket scoped per user folder (<user_id>/<file>).

-- ---------------------------------------------------------------------------
-- 0. Explicit schema & base-role permissions (required when automatic API
--    access / automatic GRANTs are disabled in hardened Supabase projects)
-- ---------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 1. Ensure profiles has explicit grants and allows users to delete own row
-- ---------------------------------------------------------------------------
REVOKE ALL ON public.profiles FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

DROP POLICY IF EXISTS "Users can delete their own profile" ON public.profiles;
CREATE POLICY "Users can delete their own profile"
  ON public.profiles FOR DELETE TO authenticated
  USING (auth.uid() = id);

-- Ensure trigger helper function is not callable via the Data API.
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. user_credits: authoritative credit balance & plan (server-controlled)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_credits (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 50 CHECK (balance >= 0),
  max_balance INTEGER NOT NULL DEFAULT 50 CHECK (max_balance >= 50),
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

REVOKE ALL ON public.user_credits FROM anon, authenticated;
GRANT SELECT ON public.user_credits TO authenticated;
GRANT ALL ON public.user_credits TO service_role;

ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own credits" ON public.user_credits;
CREATE POLICY "Users can view their own credits"
  ON public.user_credits FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS user_credits_set_updated_at ON public.user_credits;
CREATE TRIGGER user_credits_set_updated_at
  BEFORE UPDATE ON public.user_credits
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. generations: persistent history of every AI image request
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.generations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL CHECK (char_length(prompt) BETWEEN 3 AND 1000),
  style TEXT NOT NULL DEFAULT 'Cinematic',
  aspect_ratio TEXT NOT NULL DEFAULT '1:1',
  width INTEGER NOT NULL DEFAULT 1024 CHECK (width BETWEEN 256 AND 2048),
  height INTEGER NOT NULL DEFAULT 1024 CHECK (height BETWEEN 256 AND 2048),
  steps INTEGER NOT NULL DEFAULT 4 CHECK (steps BETWEEN 1 AND 8),
  model TEXT NOT NULL,
  image_path TEXT,
  content_type TEXT NOT NULL DEFAULT 'image/jpeg',
  favorite BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  cost INTEGER NOT NULL DEFAULT 4 CHECK (cost >= 0),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS generations_user_created_idx
  ON public.generations (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS generations_user_favorite_idx
  ON public.generations (user_id, favorite)
  WHERE favorite = true;

-- Important security rule: authenticated users may ONLY toggle `favorite` directly.
-- They cannot tamper with status, cost, model, prompt, image_path, or user_id.
REVOKE ALL ON public.generations FROM anon, authenticated;
GRANT SELECT, DELETE ON public.generations TO authenticated;
GRANT UPDATE (favorite) ON public.generations TO authenticated;
GRANT ALL ON public.generations TO service_role;

ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own generations" ON public.generations;
CREATE POLICY "Users can view their own generations"
  ON public.generations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can favorite their own generations" ON public.generations;
CREATE POLICY "Users can favorite their own generations"
  ON public.generations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own generations" ON public.generations;
CREATE POLICY "Users can delete their own generations"
  ON public.generations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 4. credit_transactions: immutable audit log for deductions & refunds
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  generation_id UUID REFERENCES public.generations(id) ON DELETE SET NULL,
  amount INTEGER NOT NULL CHECK (amount <> 0),
  balance_after INTEGER NOT NULL CHECK (balance_after >= 0),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS credit_transactions_user_created_idx
  ON public.credit_transactions (user_id, created_at DESC);

REVOKE ALL ON public.credit_transactions FROM anon, authenticated;
GRANT SELECT ON public.credit_transactions TO authenticated;
GRANT ALL ON public.credit_transactions TO service_role;

ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own credit transactions" ON public.credit_transactions;
CREATE POLICY "Users can view their own credit transactions"
  ON public.credit_transactions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 5. user_settings: persisted preferences per user
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  notify_complete BOOLEAN NOT NULL DEFAULT true,
  marketing_emails BOOLEAN NOT NULL DEFAULT false,
  private_by_default BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

REVOKE ALL ON public.user_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_settings TO authenticated;
GRANT ALL ON public.user_settings TO service_role;

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own settings" ON public.user_settings;
CREATE POLICY "Users can view their own settings"
  ON public.user_settings FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own settings" ON public.user_settings;
CREATE POLICY "Users can insert their own settings"
  ON public.user_settings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own settings" ON public.user_settings;
CREATE POLICY "Users can update their own settings"
  ON public.user_settings FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS user_settings_set_updated_at ON public.user_settings;
CREATE TRIGGER user_settings_set_updated_at
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Trigger: automatically initialize 50 free credits + settings on signup
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user_studio()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_credits (user_id, balance, max_balance, plan)
  VALUES (NEW.id, 50, 50, 'free')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.credit_transactions (user_id, amount, balance_after, reason)
  SELECT NEW.id, 50, 50, 'welcome_bonus'
  WHERE NOT EXISTS (
    SELECT 1 FROM public.credit_transactions
    WHERE user_id = NEW.id AND reason = 'welcome_bonus'
  );

  INSERT INTO public.user_settings (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user_studio() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created_studio ON auth.users;
CREATE TRIGGER on_auth_user_created_studio
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_studio();

-- ---------------------------------------------------------------------------
-- 7. Atomic server-only SQL RPC functions (credits + rate limit)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.consume_credits(
  p_user_id UUID,
  p_amount INTEGER,
  p_generation_id UUID DEFAULT NULL,
  p_reason TEXT DEFAULT 'image_generation'
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance INTEGER;
  v_new_balance INTEGER;
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Credit deduction amount must be positive';
  END IF;

  -- Ensure a credits row exists (defensive for legacy accounts).
  INSERT INTO public.user_credits (user_id, balance, max_balance, plan)
  VALUES (p_user_id, 50, 50, 'free')
  ON CONFLICT (user_id) DO NOTHING;

  -- Row-level lock prevents race conditions from parallel click spam.
  SELECT balance INTO v_balance
  FROM public.user_credits
  WHERE user_id = p_user_id
  FOR UPDATE;

  IF v_balance < p_amount THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS';
  END IF;

  v_new_balance := v_balance - p_amount;

  UPDATE public.user_credits
  SET balance = v_new_balance
  WHERE user_id = p_user_id;

  INSERT INTO public.credit_transactions (user_id, generation_id, amount, balance_after, reason)
  VALUES (p_user_id, p_generation_id, -p_amount, v_new_balance, p_reason);

  RETURN v_new_balance;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.consume_credits(UUID, INTEGER, UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_credits(UUID, INTEGER, UUID, TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.refund_credits(
  p_user_id UUID,
  p_amount INTEGER,
  p_generation_id UUID DEFAULT NULL,
  p_reason TEXT DEFAULT 'generation_failed_refund'
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_new_balance INTEGER;
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Refund amount must be positive';
  END IF;

  -- Prevent duplicate refund for the same failed generation.
  IF p_generation_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.credit_transactions
    WHERE generation_id = p_generation_id AND reason = p_reason
  ) THEN
    SELECT balance INTO v_new_balance
    FROM public.user_credits
    WHERE user_id = p_user_id;
    RETURN COALESCE(v_new_balance, 0);
  END IF;

  UPDATE public.user_credits
  SET balance = balance + p_amount,
      max_balance = GREATEST(max_balance, balance + p_amount)
  WHERE user_id = p_user_id
  RETURNING balance INTO v_new_balance;

  IF v_new_balance IS NULL THEN
    RAISE EXCEPTION 'USER_CREDITS_NOT_FOUND';
  END IF;

  INSERT INTO public.credit_transactions (user_id, generation_id, amount, balance_after, reason)
  VALUES (p_user_id, p_generation_id, p_amount, v_new_balance, p_reason);

  RETURN v_new_balance;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.refund_credits(UUID, INTEGER, UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_credits(UUID, INTEGER, UUID, TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.check_generation_rate_limit(
  p_user_id UUID,
  p_window_seconds INTEGER DEFAULT 60,
  p_max_requests INTEGER DEFAULT 6
)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*) < p_max_requests
  FROM public.generations
  WHERE user_id = p_user_id
    AND created_at >= now() - make_interval(secs => p_window_seconds);
$$;

REVOKE EXECUTE ON FUNCTION public.check_generation_rate_limit(UUID, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_generation_rate_limit(UUID, INTEGER, INTEGER) TO service_role;

-- ---------------------------------------------------------------------------
-- 8. Private Supabase Storage bucket for generated images
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'generations',
  'generations',
  false,
  10485760, -- 10 MB max per image
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users can view their own generated images" ON storage.objects;
CREATE POLICY "Users can view their own generated images"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'generations'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete their own generated images" ON storage.objects;
CREATE POLICY "Users can delete their own generated images"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'generations'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
-- Note: uploads are performed strictly server-side using the secret/service_role key
-- after verifying the user's JWT and completing AI generation.

-- ---------------------------------------------------------------------------
-- 9. Backfill existing users safely (idempotent)
-- ---------------------------------------------------------------------------
INSERT INTO public.user_credits (user_id, balance, max_balance, plan)
SELECT id, 50, 50, 'free'
FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_settings (user_id)
SELECT id
FROM auth.users
ON CONFLICT (user_id) DO NOTHING;
