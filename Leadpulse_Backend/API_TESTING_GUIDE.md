# 🧪 Guide de Test - LeadPulse API

## Prérequis
- ✅ PostgreSQL en cours d'exécution (port 5432)
- ✅ Redis en cours d'exécution (port 6379)
- ✅ Backend en cours d'exécution (port 3001)
- ✅ Workspace de test créé : `ws-test-1`

## 📋 Endpoints Disponibles

### 1. Créer un Job de Scraping
**POST** `http://localhost:3001/api/v1/scraping/jobs`

**Body (JSON):**
```json
{
  "workspaceId": "ws-test-1",
  "targets": [
    {
      "input": "@tiktok_user",
      "platform": "tiktok"
    }
  ]
}
```

**PowerShell:**
```powershell
$body = @{
    workspaceId = "ws-test-1"
    targets = @(
        @{
            input = "@tiktok_user"
            platform = "tiktok"
        }
    )
} | ConvertTo-Json -Depth 3

Invoke-RestMethod -Uri "http://localhost:3001/api/v1/scraping/jobs" -Method Post -Body $body -ContentType "application/json" | ConvertTo-Json
```

**Réponse attendue:**
```json
{
  "jobId": "clxxx...",
  "status": "PENDING",
  "totalTargets": 1,
  "message": "Scraping job created successfully"
}
```

---

### 2. Lister les Jobs
**GET** `http://localhost:3001/api/v1/scraping/jobs?workspaceId=ws-test-1&limit=20`

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/scraping/jobs?workspaceId=ws-test-1&limit=20" -Method Get | ConvertTo-Json
```

---

### 3. Obtenir le Statut d'un Job
**GET** `http://localhost:3001/api/v1/scraping/jobs/{jobId}`

**PowerShell:**
```powershell
$jobId = "REMPLACER_PAR_JOB_ID"
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/scraping/jobs/$jobId" -Method Get | ConvertTo-Json
```

**Réponse attendue:**
```json
{
  "id": "clxxx...",
  "status": "RUNNING",
  "progress": 50,
  "foundLeads": 5,
  "totalItems": 10,
  "error": null,
  "createdAt": "2025-11-28T...",
  "completedAt": null
}
```

---

### 4. Obtenir les Résultats d'un Job
**GET** `http://localhost:3001/api/v1/scraping/jobs/{jobId}/results`

**PowerShell:**
```powershell
$jobId = "REMPLACER_PAR_JOB_ID"
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/scraping/jobs/$jobId/results" -Method Get | ConvertTo-Json -Depth 5
```

**Réponse attendue:**
```json
{
  "jobId": "clxxx...",
  "status": "COMPLETED",
  "count": 10,
  "leads": [
    {
      "id": "...",
      "storeName": "...",
      "email": "...",
      "platform": "tiktok",
      ...
    }
  ]
}
```

---

## 🔧 Dépannage

### Erreur 500 - Internal Server Error
Si vous obtenez cette erreur, vérifiez les logs du serveur backend pour plus de détails.

### Erreur de connexion
Vérifiez que :
1. Le serveur backend est bien démarré
2. PostgreSQL est accessible
3. Redis est accessible

### Tester la connexion au serveur
```powershell
Invoke-RestMethod -Uri "http://localhost:3001/api/v1/scraping/jobs?workspaceId=ws-test-1" -Method Get
```

---

## 📝 Notes
- Les jobs de scraping sont traités de manière asynchrone via BullMQ
- Utilisez WebSocket pour recevoir les mises à jour en temps réel
- Le workspace `ws-test-1` a été créé manuellement pour les tests
