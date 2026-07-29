INSERT INTO workspaces (id, name, "updatedAt") VALUES ('ws-test-1', 'Test Workspace', NOW()) ON CONFLICT (id) DO NOTHING;
