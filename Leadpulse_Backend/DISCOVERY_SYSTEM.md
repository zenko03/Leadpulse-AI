# 🚀 LeadPulse Smart Discovery System

## 📋 Vue d'ensemble

Le système de découverte intelligente transforme LeadPulse en un outil de découverte automatique comme Apollo.io, mais spécialisé pour l'e-commerce.

### ✨ Avantages vs Apollo.io

| Fonctionnalité | LeadPulse | Apollo.io |
|----------------|-----------|-----------|
| **Spécialisation** | E-commerce (Shopify, TikTok, Instagram) | Générique B2B |
| **Données** | Scraping en temps réel | Base de données (peut être obsolète) |
| **Recherche flexible** | Nom, domaine, URL, niche, hashtags | Principalement nom d'entreprise |
| **AI-Powered** | Génération automatique de suggestions | Limité |
| **Prix** | Plus abordable | Cher ($99+/mois) |

---

## 🎯 Fonctionnalités Principales

### 1. **Recherche Shopify Intelligente**

**Avant** :
```typescript
// ❌ Input rigide - URL exacte requise
input: "https://store.myshopify.com"
```

**Après** :
```typescript
// ✅ Input flexible - détection automatique
input: "Nike"                          // Nom de marque
input: "nike.com"                      // Domaine
input: "@nike"                         // Handle social
input: "https://nike.myshopify.com"   // URL directe
```

**Stratégies de découverte** :
- ✅ **Direct URL** : Validation et normalisation d'URL Shopify
- ✅ **Domain Lookup** : Recherche de store Shopify à partir d'un domaine
- ✅ **Name Search** : Génération AI de URLs potentielles
- ✅ **Google Search** : Recherche via Google Custom Search (futur)

### 2. **Découverte Sociale (Instagram/TikTok)**

**Avant** :
```typescript
// ❌ Username exact requis
input: "@exact_username"
```

**Après** :
```typescript
// ✅ Recherche par niche, hashtag, location, etc.
input: "Fitness influencers"                    // Niche
input: "#streetwear"                            // Hashtag
input: "Coffee shops in NYC"                    // Location
input: "Similar to @nike"                       // Competitor analysis
```

**Stratégies de découverte** :
- ✅ **Username** : Recherche directe par username
- ✅ **Hashtag Analysis** : Analyse de niche + extraction de comptes
- ✅ **Location Search** : Découverte géolocalisée
- ✅ **Competitor Analysis** : Trouver des comptes similaires
- ✅ **Trend Analysis** : Comptes en croissance rapide

---

## 🛠️ Architecture Technique

### Structure des Modules

```
src/modules/discovery/
├── dto/
│   └── create-discovery-job.dto.ts      # DTOs avec validation
├── interfaces/
│   └── discovery.interface.ts           # Types et interfaces
├── services/
│   ├── shopify-discovery.service.ts     # Découverte Shopify
│   └── social-discovery.service.ts      # Découverte sociale
├── discovery.controller.ts              # API endpoints
├── discovery.service.ts                 # Service principal
└── discovery.module.ts                  # Module NestJS

src/jobs/
└── discovery.processor.ts               # Processor BullMQ pour bulk jobs
```

### Flux de Données

```
1. User Input (flexible)
   ↓
2. Smart Query Analysis (AI)
   ↓
3. Strategy Selection
   ↓
4. Candidate Discovery
   ↓
5. [BULK MODE] Scraping Queue
   ↓
6. Lead Enrichment
   ↓
7. Results + Suggestions
```

---

## 📡 API Endpoints

### POST `/api/v1/discovery/jobs`

Créer un job de découverte.

**Request Body** :
```json
{
  "workspaceId": "workspace_123",
  "query": "Fitness influencers",
  "platform": "instagram",
  "mode": "bulk-discovery",
  "targetCount": 50,
  "filters": {
    "minFollowers": 10000,
    "maxFollowers": 500000,
    "hasEmail": true,
    "isVerified": false
  }
}
```

**Response (Single Mode)** :
```json
{
  "jobId": "job_abc123",
  "mode": "single",
  "result": {
    "originalQuery": "Fitness influencers",
    "candidates": [
      {
        "name": "Fitness Pro",
        "handle": "@fitnesspro",
        "url": "https://instagram.com/fitnesspro",
        "platform": "instagram",
        "confidence": 85,
        "metadata": {
          "followers": 50000,
          "verified": false,
          "category": "Fitness"
        }
      }
    ],
    "totalFound": 10,
    "confidence": 85,
    "suggestions": [
      "Try: #fitness",
      "Try: \"Fitness influencers in NYC\""
    ],
    "searchStrategy": "hashtag_analysis"
  }
}
```

**Response (Bulk Mode)** :
```json
{
  "jobId": "job_abc123",
  "mode": "bulk",
  "status": "queued",
  "message": "Discovery job queued for processing"
}
```

### GET `/api/v1/discovery/jobs/:jobId`

Obtenir le statut d'un job.

**Response** :
```json
{
  "id": "job_abc123",
  "status": "RUNNING",
  "progress": 45,
  "foundLeads": 23,
  "totalItems": 50,
  "query": "Fitness influencers",
  "platform": "instagram",
  "createdAt": "2024-01-01T00:00:00Z",
  "completedAt": null
}
```

### GET `/api/v1/discovery/jobs/:jobId/results`

Obtenir les résultats d'un job.

**Response** :
```json
{
  "jobId": "job_abc123",
  "status": "COMPLETED",
  "query": "Fitness influencers",
  "platform": "instagram",
  "totalFound": 23,
  "leads": [...]
}
```

---

## 🤖 Intelligence Artificielle

### Analyse de Niche

L'AI analyse la requête pour extraire :
- **Keywords** : Mots-clés pertinents
- **Hashtags** : Hashtags populaires
- **Related Niches** : Niches connexes
- **Target Audience** : Description de l'audience cible

**Exemple** :
```typescript
Input: "Streetwear brands"

AI Output:
{
  "keywords": ["streetwear", "fashion", "urban", "apparel"],
  "hashtags": ["#streetwear", "#streetfashion", "#urbanwear"],
  "relatedNiches": ["Sneakers", "Hip-hop fashion", "Skatewear"],
  "targetAudience": "Young adults 18-30 interested in urban fashion",
  "confidence": 85
}
```

### Génération de Suggestions

L'AI génère des URLs/handles potentiels basés sur :
- Patterns courants de nommage
- Variations de marque
- Contexte industriel

**Exemple** :
```typescript
Input: "Nike"

AI Suggestions:
[
  { name: "Nike", handle: "nike", url: "https://nike.myshopify.com" },
  { name: "Nike Official", handle: "nikeofficial", url: "https://nikeofficial.myshopify.com" },
  { name: "Nike Store", handle: "nikestore", url: "https://shopnike.com" }
]
```

---

## 🎮 Modes de Fonctionnement

### Mode Single (Immédiat)

- Exécution **synchrone**
- Retourne les résultats **immédiatement**
- Idéal pour : Recherche rapide, validation d'URL

### Mode Bulk (Asynchrone)

- Exécution **en arrière-plan** via BullMQ
- Scraping automatique de tous les candidats
- Mise à jour de progression en temps réel
- Idéal pour : Découverte de masse, enrichissement de base de données

---

## 📊 Système de Quota

Chaque **tentative de scraping** incrémente le quota :
- ✅ Scraping réussi avec email → +1 quota
- ✅ Scraping réussi sans email → +1 quota
- ✅ Scraping échoué → +1 quota

**Pourquoi ?** L'utilisateur consomme des ressources (proxy, temps serveur) même en cas d'échec.

---

## 🔄 Workflow Complet

### Exemple : Découverte Bulk Instagram

```typescript
// 1. Créer le job
POST /api/v1/discovery/jobs
{
  "query": "Coffee shops in NYC",
  "platform": "instagram",
  "mode": "bulk-discovery",
  "targetCount": 100,
  "filters": { "hasEmail": true }
}

// 2. Job queued → BullMQ
Response: { jobId: "job_123", status: "queued" }

// 3. Processor démarre
- Analyse "Coffee shops in NYC"
- Génère 100 candidats potentiels
- Pour chaque candidat :
  * Scrape le profil
  * Extrait emails
  * Sauvegarde si email trouvé
  * Incrémente quota
  * Update progress

// 4. Polling du statut
GET /api/v1/discovery/jobs/job_123
Response: { progress: 45, foundLeads: 23 }

// 5. Récupération des résultats
GET /api/v1/discovery/jobs/job_123/results
Response: { totalFound: 67, leads: [...] }
```

---

## 🚀 Prochaines Améliorations

### Phase 2
- [ ] Google Custom Search API integration
- [ ] Email verification en temps réel
- [ ] Pattern recognition pour emails
- [ ] Enrichissement automatique (LinkedIn, Twitter)

### Phase 3
- [ ] Machine Learning pour scoring de qualité
- [ ] Détection automatique de niches trending
- [ ] Suggestions proactives basées sur l'historique
- [ ] API publique pour intégrations tierces

---

## 💡 Exemples d'Utilisation

### Cas 1 : Trouver des boutiques Shopify dans une niche

```typescript
{
  "query": "Sustainable fashion",
  "platform": "shopify",
  "mode": "bulk-discovery",
  "targetCount": 50
}

// Résultat : 50 boutiques Shopify de mode durable
```

### Cas 2 : Influenceurs fitness locaux

```typescript
{
  "query": "Fitness coaches in Los Angeles",
  "platform": "instagram",
  "mode": "bulk-discovery",
  "targetCount": 100,
  "filters": {
    "minFollowers": 5000,
    "maxFollowers": 100000,
    "hasEmail": true
  }
}

// Résultat : 100 coachs fitness à LA avec emails
```

### Cas 3 : Concurrents d'une marque

```typescript
{
  "query": "Similar to @glossier",
  "platform": "instagram",
  "mode": "bulk-discovery",
  "targetCount": 30
}

// Résultat : 30 marques similaires à Glossier
```

---

## 🎯 Différences Clés vs Ancien Système

| Aspect | Ancien | Nouveau |
|--------|--------|---------|
| **Input** | URL/username exact | Flexible (nom, domaine, niche, etc.) |
| **Découverte** | Manuelle | Automatique + AI |
| **Volume** | 1 à la fois | Bulk discovery (jusqu'à 1000) |
| **Suggestions** | Aucune | AI-powered |
| **Filtres** | Aucun | Followers, verified, category, etc. |
| **Stratégie** | Une seule | Multiple (5+ stratégies) |

---

**LeadPulse Discovery System** - Transformez votre prospection e-commerce ! 🚀
