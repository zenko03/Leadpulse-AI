-- Vérification de la compatibilité du schéma avec l'authentification

-- 1. Vérifier que la table users existe avec les bonnes colonnes
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;

-- 2. Vérifier que la table workspaces existe
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns
WHERE table_name = 'workspaces'
ORDER BY ordinal_position;

-- 3. Vérifier que la table workspace_members existe
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns
WHERE table_name = 'workspace_members'
ORDER BY ordinal_position;

-- 4. Vérifier les enums
SELECT 
    t.typname as enum_name,
    e.enumlabel as enum_value
FROM pg_type t 
JOIN pg_enum e ON t.oid = e.enumtypid  
WHERE t.typname IN ('Role', 'MemberRole', 'Plan')
ORDER BY t.typname, e.enumsortorder;
