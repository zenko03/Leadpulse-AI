-- Vérifier l'utilisateur test@gmail.com et son workspace
SELECT 
    u.id as user_id, 
    u.email, 
    wm."workspaceId", 
    w.name as workspace_name,
    w.id as workspace_id
FROM users u 
LEFT JOIN workspace_members wm ON u.id = wm."userId" 
LEFT JOIN workspaces w ON wm."workspaceId" = w.id 
WHERE u.email = 'test@gmail.com';
