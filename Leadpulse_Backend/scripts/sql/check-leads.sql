SELECT 
  id, 
  "storeName", 
  email, 
  platform, 
  source,
  "createdAt"
FROM leads 
ORDER BY "createdAt" DESC 
LIMIT 5;
