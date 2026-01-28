-- Rate Limiting Configuration for Supabase
-- This file contains SQL configurations for rate limiting

-- Create a table to track API requests
CREATE TABLE IF NOT EXISTS api_rate_limits (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address INET,
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_rate_limits_user_endpoint ON api_rate_limits(user_id, endpoint, window_start);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_endpoint ON api_rate_limits(ip_address, endpoint, window_start);

-- Function to check and update rate limit
CREATE OR REPLACE FUNCTION check_rate_limit(
  p_user_id UUID,
  p_ip_address INET,
  p_endpoint TEXT,
  p_max_requests INTEGER DEFAULT 100,
  p_window_minutes INTEGER DEFAULT 60
)
RETURNS BOOLEAN AS $$
DECLARE
  v_count INTEGER;
  v_window_start TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Calculate window start time
  v_window_start := TIMEZONE('utc', NOW()) - (p_window_minutes || ' minutes')::INTERVAL;
  
  -- Clean up old records
  DELETE FROM api_rate_limits 
  WHERE window_start < v_window_start;
  
  -- Count requests in current window
  SELECT COALESCE(SUM(request_count), 0) INTO v_count
  FROM api_rate_limits
  WHERE endpoint = p_endpoint
    AND window_start >= v_window_start
    AND (
      (p_user_id IS NOT NULL AND user_id = p_user_id)
      OR (p_user_id IS NULL AND ip_address = p_ip_address)
    );
  
  -- Check if limit exceeded
  IF v_count >= p_max_requests THEN
    RETURN FALSE;
  END IF;
  
  -- Insert or update rate limit record
  INSERT INTO api_rate_limits (user_id, ip_address, endpoint, request_count, window_start)
  VALUES (p_user_id, p_ip_address, p_endpoint, 1, TIMEZONE('utc', NOW()))
  ON CONFLICT (user_id, endpoint, window_start)
  DO UPDATE SET request_count = api_rate_limits.request_count + 1;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Rate limit policies for different endpoints
-- These can be adjusted based on your needs:

-- Food items browsing: 200 requests per hour
-- Orders creation: 20 requests per hour
-- Profile updates: 50 requests per hour
-- Search queries: 100 requests per hour

-- Example usage in your application:
-- SELECT check_rate_limit(auth.uid(), inet_client_addr(), 'food_items', 200, 60);

-- Create a view for monitoring rate limits
CREATE OR REPLACE VIEW rate_limit_stats AS
SELECT 
  endpoint,
  COUNT(*) as total_requests,
  COUNT(DISTINCT user_id) as unique_users,
  COUNT(DISTINCT ip_address) as unique_ips,
  DATE_TRUNC('hour', window_start) as hour
FROM api_rate_limits
WHERE window_start >= TIMEZONE('utc', NOW()) - INTERVAL '24 hours'
GROUP BY endpoint, DATE_TRUNC('hour', window_start)
ORDER BY hour DESC, total_requests DESC;

-- Grant access to authenticated users
GRANT SELECT ON rate_limit_stats TO authenticated;
