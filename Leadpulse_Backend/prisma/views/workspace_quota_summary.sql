-- View: workspace_quota_summary
-- This view provides a comprehensive summary of quota usage for each workspace

CREATE OR REPLACE VIEW workspace_quota_summary AS
SELECT 
    w.id AS workspace_id,
    w.name AS workspace_name,
    w.plan,
    
    -- Scrapes quota
    w."scrapesUsed" AS scrapes_used,
    w."scrapesLimit" AS scrapes_limit,
    CASE 
        WHEN w."scrapesLimit" = -1 THEN -1  -- Unlimited
        ELSE GREATEST(0, w."scrapesLimit" - w."scrapesUsed")
    END AS scrapes_remaining,
    CASE 
        WHEN w."scrapesLimit" = -1 THEN 0  -- Unlimited = 0%
        WHEN w."scrapesLimit" = 0 THEN 100
        ELSE ROUND((w."scrapesUsed"::DECIMAL / w."scrapesLimit"::DECIMAL) * 100, 2)
    END AS scrapes_usage_percent,
    
    -- Emails quota
    w."emailsUsed" AS emails_used,
    w."emailsLimit" AS emails_limit,
    CASE 
        WHEN w."emailsLimit" = -1 THEN -1  -- Unlimited
        ELSE GREATEST(0, w."emailsLimit" - w."emailsUsed")
    END AS emails_remaining,
    CASE 
        WHEN w."emailsLimit" = -1 THEN 0  -- Unlimited = 0%
        WHEN w."emailsLimit" = 0 THEN 100
        ELSE ROUND((w."emailsUsed"::DECIMAL / w."emailsLimit"::DECIMAL) * 100, 2)
    END AS emails_usage_percent,
    
    -- Billing info
    w."billingCycle" AS billing_cycle,
    w."subscriptionId" AS subscription_id,
    w."customerId" AS customer_id,
    
    -- Reset info
    w."lastResetAt" AS last_reset_at,
    DATE_PART('day', NOW() - w."lastResetAt") AS days_since_reset,
    CASE 
        WHEN DATE_PART('day', NOW() - w."lastResetAt") >= 30 THEN TRUE
        ELSE FALSE
    END AS needs_reset,
    
    -- Status flags
    CASE 
        WHEN w."scrapesLimit" != -1 AND w."scrapesUsed" >= w."scrapesLimit" THEN TRUE
        ELSE FALSE
    END AS scrapes_quota_exceeded,
    CASE 
        WHEN w."emailsLimit" != -1 AND w."emailsUsed" >= w."emailsLimit" THEN TRUE
        ELSE FALSE
    END AS emails_quota_exceeded,
    
    -- Timestamps
    w."createdAt" AS created_at,
    w."updatedAt" AS updated_at
FROM 
    workspaces w;

-- Grant access to the view
GRANT SELECT ON workspace_quota_summary TO PUBLIC;

-- Example queries:
-- 
-- Get quota summary for a specific workspace:
-- SELECT * FROM workspace_quota_summary WHERE workspace_id = 'your-workspace-id';
--
-- Find workspaces that need quota reset:
-- SELECT * FROM workspace_quota_summary WHERE needs_reset = TRUE;
--
-- Find workspaces that exceeded their quotas:
-- SELECT * FROM workspace_quota_summary WHERE scrapes_quota_exceeded = TRUE OR emails_quota_exceeded = TRUE;
--
-- Get workspaces by usage percentage (high to low):
-- SELECT * FROM workspace_quota_summary ORDER BY scrapes_usage_percent DESC;
