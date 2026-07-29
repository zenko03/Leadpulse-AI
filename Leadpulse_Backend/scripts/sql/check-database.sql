-- Compter les leads
SELECT COUNT(*) as total_leads FROM leads;

-- Afficher les leads récents
SELECT 
  id, 
  "storeName", 
  email, 
  platform, 
  source,
  status,
  "createdAt"
FROM leads 
ORDER BY "createdAt" DESC 
LIMIT 10;

-- Compter les jobs
SELECT COUNT(*) as total_jobs FROM scraping_jobs;

-- Afficher les jobs récents
SELECT 
  id,
  platform,
  status,
  progress,
  "foundLeads",
  "createdAt",
  "completedAt"
FROM scraping_jobs
ORDER BY "createdAt" DESC
LIMIT 10;

-- Afficher les workspaces
SELECT id, name, plan FROM workspaces;
