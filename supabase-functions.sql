-- Supabase Database Functions
-- Run this after supabase-schema.sql

-- ============================================
-- INCREMENT USAGE FUNCTION
-- ============================================
-- This function is called by the /api/usage/increment endpoint
-- It safely increments daily and monthly usage counts

CREATE OR REPLACE FUNCTION increment_usage(p_user_id UUID, p_feature TEXT)
RETURNS void AS $$
DECLARE
  current_daily_reset TIMESTAMPTZ;
  current_monthly_reset TIMESTAMPTZ;
  new_daily_count INTEGER;
  new_monthly_count INTEGER;
BEGIN
  -- Get current reset times
  SELECT last_daily_reset, last_monthly_reset
  INTO current_daily_reset, current_monthly_reset
  FROM profiles
  WHERE id = p_user_id;

  -- Reset daily if needed
  IF current_daily_reset < NOW() - INTERVAL '1 day' THEN
    new_daily_count := 1;
  ELSE
    new_daily_count := (SELECT daily_usage_count FROM profiles WHERE id = p_user_id) + 1;
  END IF;

  -- Reset monthly if needed
  IF current_monthly_reset < NOW() - INTERVAL '1 month' THEN
    new_monthly_count := 1;
  ELSE
    new_monthly_count := (SELECT monthly_usage_count FROM profiles WHERE id = p_user_id) + 1;
  END IF;

  -- Update the profile
  UPDATE profiles
  SET
    daily_usage_count = new_daily_count,
    monthly_usage_count = new_monthly_count,
    last_daily_reset = CASE
      WHEN current_daily_reset < NOW() - INTERVAL '1 day' THEN NOW()
      ELSE last_daily_reset
    END,
    last_monthly_reset = CASE
      WHEN current_monthly_reset < NOW() - INTERVAL '1 month' THEN NOW()
      ELSE last_monthly_reset
    END
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- GET USAGE QUOTA FUNCTION
-- ============================================
-- Returns current usage and limits for a user

CREATE OR REPLACE FUNCTION get_usage_quota(p_user_id UUID)
RETURNS TABLE (
  daily_used INTEGER,
  daily_limit INTEGER,
  monthly_used INTEGER,
  monthly_limit INTEGER,
  tier TEXT,
  daily_remaining INTEGER,
  monthly_remaining INTEGER
) AS $$
DECLARE
  user_tier TEXT;
  user_daily INTEGER;
  user_monthly INTEGER;
  tier_limits JSONB;
BEGIN
  -- Get user's current tier and usage
  SELECT tier, daily_usage_count, monthly_usage_count
  INTO user_tier, user_daily, user_monthly
  FROM profiles
  WHERE id = p_user_id;

  -- Set tier limits
  tier_limits := jsonb_build_object(
    'free', jsonb_build_object('daily', 10, 'monthly', 100),
    'pro', jsonb_build_object('daily', 1000, 'monthly', 5000),
    'premium', jsonb_build_object('daily', 10000, 'monthly', 50000)
  );

  RETURN QUERY
  SELECT
    user_daily AS daily_used,
    (tier_limits->>user_tier)::jsonb->>'daily' AS daily_limit,
    user_monthly AS monthly_used,
    (tier_limits->>user_tier)::jsonb->>'monthly' AS monthly_limit,
    user_tier AS tier,
    ((tier_limits->user_tier->>'daily')::INTEGER - user_daily) AS daily_remaining,
    ((tier_limits->user_tier->>'monthly')::INTEGER - user_monthly) AS monthly_remaining;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- CREATE VISA PREDICTION FUNCTION
-- ============================================
-- Creates a visa success prediction and returns it

CREATE OR REPLACE FUNCTION create_visa_prediction(
  p_user_id UUID,
  p_destination_country TEXT,
  p_origin_country TEXT,
  p_visa_type TEXT,
  p_success_score INTEGER,
  p_positive_factors JSONB,
  p_negative_factors JSONB,
  p_neutral_factors JSONB,
  p_recommendations JSONB,
  p_metadata JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_prediction_id UUID;
BEGIN
  INSERT INTO visa_predictions (
    user_id,
    destination_country,
    origin_country,
    visa_type,
    success_score,
    positive_factors,
    negative_factors,
    neutral_factors,
    recommendations,
    prediction_metadata
  ) VALUES (
    p_user_id,
    p_destination_country,
    p_origin_country,
    p_visa_type,
    p_success_score,
    p_positive_factors,
    p_negative_factors,
    p_neutral_factors,
    p_recommendations,
    p_metadata
  )
  RETURNING id INTO v_prediction_id;

  RETURN v_prediction_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- GET USER'S PREDICTIONS FUNCTION
-- ============================================
-- Returns all predictions for a user with optional filtering

CREATE OR REPLACE FUNCTION get_user_predictions(p_user_id UUID, p_limit INTEGER DEFAULT 20)
RETURNS TABLE (
  id UUID,
  destination_country TEXT,
  origin_country TEXT,
  visa_type TEXT,
  success_score INTEGER,
  positive_factors JSONB,
  negative_factors JSONB,
  neutral_factors JSONB,
  recommendations JSONB,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    vp.id,
    vp.destination_country,
    vp.origin_country,
    vp.visa_type,
    vp.success_score,
    vp.positive_factors,
    vp.negative_factors,
    vp.neutral_factors,
    vp.recommendations,
    vp.created_at
  FROM visa_predictions vp
  WHERE vp.user_id = p_user_id
  ORDER BY vp.created_at DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- CLEANUP OLD DATA FUNCTION (for maintenance)
-- ============================================
-- Deletes old chat history and usage logs to save space

CREATE OR REPLACE FUNCTION cleanup_old_data(p_days_old INTEGER DEFAULT 90)
RETURNS TABLE (
  table_name TEXT,
  rows_deleted INTEGER
) AS $$
DECLARE
  v_cutoff_date TIMESTAMPTZ;
  v_rows_deleted INTEGER;
BEGIN
  v_cutoff_date := NOW() - (p_days_old || ' days')::INTERVAL;

  -- Clean up old chat history
  DELETE FROM chat_history WHERE created_at < v_cutoff_date;
  GET DIAGNOSTICS v_rows_deleted = ROW_COUNT;
  table_name := 'chat_history';
  rows_deleted := v_rows_deleted;
  RETURN NEXT;

  -- Clean up old usage logs
  DELETE FROM usage_logs WHERE created_at < v_cutoff_date;
  GET DIAGNOSTICS v_rows_deleted = ROW_COUNT;
  table_name := 'usage_logs';
  rows_deleted := v_rows_deleted;
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql;
