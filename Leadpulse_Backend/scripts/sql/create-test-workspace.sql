-- Create test workspace for Shopify scraping
-- Run this before testing: psql -U postgres -d leadpulse -f create-test-workspace.sql

-- Insert test workspace
INSERT INTO workspaces (id, name, plan, "createdAt", "updatedAt")
VALUES ('test-workspace-123', 'Test Workspace', 'FREE', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Verify
SELECT * FROM workspaces WHERE id = 'test-workspace-123';
