# 🛍️ Shopify Scraping API - Guide Complet

## 🎯 Vue d'ensemble

Le système de scraping Shopify permet de :
- ✅ Extraire les données publiques des stores Shopify
- ✅ Calculer un **Desperation Score** (0-100) pour identifier les leads chauds
- ✅ Détecter la tech stack (Klaviyo, Facebook Pixel, etc.)
- ✅ Trouver les emails de contact
- ✅ Analyser les réseaux sociaux
- ✅ Estimer le revenu mensuel
- ✅ Générer des pitchs personnalisés

---

## 📊 Desperation Score - Comment ça marche ?

Le **Desperation Score** identifie les stores qui ont le plus besoin de vos services.

### Signaux détectés (chaque signal = points)

| Signal | Points | Description |
|--------|--------|-------------|
| Pas d'email marketing | +25 | Pas de Klaviyo ni Mailchimp |
| Faible engagement social | +15 | Instagram mais pas TikTok |
| Tech stack obsolète | +15 | Thème gratuit ancien (Debut, Brooklyn) |
| Pas de live chat | +10 | Pas d'Intercom ni Gorgias |
| Pas de Facebook Pixel | +15 | Manque de retargeting |
| Blog inactif | +10 | Pas de post depuis 90+ jours |
| Peu de produits | +10 | Moins de 10 produits |

**Score total : 0-100** (plus élevé = plus désespéré = meilleur lead)

---

## 🚀 API Endpoints

### 1. Scraper un store unique (synchrone)

```bash
POST http://localhost:3001/api/v1/shopify/scrape
Content-Type: application/json

{
  "workspaceId": "clx123",
  "storeUrl": "https://example.myshopify.com",
  "deepScan": false
}
```

**Réponse :**
```json
{
  "success": true,
  "lead": {
    "id": "lead-abc",
    "storeName": "Example Store",
    "email": "contact@example.com",
    "desperationScore": 87,
    "opportunities": [
      "Email marketing automation (Klaviyo/Mailchimp)",
      "TikTok marketing & content creation",
      "Facebook/Instagram retargeting ads"
    ],
    "bestPitch": "I noticed you're missing email automation and retargeting - I can help you recover 30% of abandoned carts"
  },
  "storeData": {
    "storeName": "Example Store",
    "domain": "example.myshopify.com",
    "emails": ["contact@example.com"],
    "socialLinks": {
      "instagram": "@example_store",
      "facebook": "examplestore"
    },
    "techStack": {
      "hasKlaviyo": false,
      "hasGoogleAnalytics": true,
      "hasFacebookPixel": false,
      "hasMailchimp": false,
      "hasIntercom": false,
      "apps": ["Privy", "Yotpo"]
    },
    "products": {
      "count": 45,
      "avgPrice": 29.99,
      "categories": ["Apparel", "Accessories"]
    },
    "desperationScore": {
      "score": 87,
      "signals": {
        "noEmailMarketing": true,
        "lowSocialEngagement": true,
        "outdatedTech": false,
        "noLiveChat": true,
        "noFacebookPixel": true,
        "inactiveBlog": false,
        "fewProducts": false
      },
      "opportunities": [
        "Email marketing automation (Klaviyo/Mailchimp)",
        "TikTok marketing & content creation",
        "Live chat & customer support tools",
        "Facebook/Instagram retargeting ads"
      ],
      "bestPitch": "I noticed you're missing email automation and retargeting - I can help you recover 30% of abandoned carts"
    },
    "confidenceScore": 85
  }
}
```

---

### 2. Scraper plusieurs stores (asynchrone via queue)

```bash
POST http://localhost:3001/api/v1/shopify/bulk
Content-Type: application/json

{
  "workspaceId": "clx123",
  "storeUrls": [
    "https://store1.myshopify.com",
    "https://store2.myshopify.com",
    "https://store3.myshopify.com"
  ],
  "deepScan": true
}
```

**Réponse :**
```json
{
  "jobId": "job-xyz",
  "status": "PENDING",
  "totalStores": 3,
  "message": "Shopify scraping job created successfully"
}
```

---

### 3. Obtenir les leads à haut score

```bash
GET http://localhost:3001/api/v1/shopify/high-desperation/clx123?minScore=70
```

**Réponse :**
```json
[
  {
    "id": "lead-1",
    "storeName": "Store A",
    "email": "contact@storea.com",
    "desperationScore": 95,
    "opportunities": [
      "Email marketing automation (Klaviyo/Mailchimp)",
      "TikTok marketing & content creation"
    ],
    "bestPitch": "I noticed you're missing email automation and retargeting - I can help you recover 30% of abandoned carts",
    "techStack": {
      "hasKlaviyo": false,
      "hasFacebookPixel": false
    },
    "createdAt": "2024-12-04T10:00:00Z"
  },
  {
    "id": "lead-2",
    "storeName": "Store B",
    "email": "hello@storeb.com",
    "desperationScore": 87,
    "opportunities": [
      "Live chat & customer support tools",
      "Facebook/Instagram retargeting ads"
    ],
    "bestPitch": "Your Instagram looks great, but you're missing out on TikTok's 10x cheaper customer acquisition",
    "techStack": {
      "hasIntercom": false,
      "hasFacebookPixel": false
    },
    "createdAt": "2024-12-04T09:30:00Z"
  }
]
```

---

### 4. Obtenir les analytics

```bash
GET http://localhost:3001/api/v1/shopify/analytics/clx123
```

**Réponse :**
```json
{
  "totalStores": 150,
  "avgDesperationScore": 68,
  "topOpportunities": {
    "Email marketing automation (Klaviyo/Mailchimp)": 89,
    "TikTok marketing & content creation": 67,
    "Facebook/Instagram retargeting ads": 54,
    "Live chat & customer support tools": 42
  },
  "techStackDistribution": {
    "hasKlaviyo": 45,
    "hasMailchimp": 23,
    "hasFacebookPixel": 78,
    "hasIntercom": 12
  },
  "revenueDistribution": {
    "$0-5K": 34,
    "$5K-10K": 56,
    "$10K-25K": 38,
    "$25K-50K": 15,
    "$50K-100K": 5,
    "$100K+": 2
  }
}
```

---

## 🎯 Cas d'usage

### Cas 1 : Trouver des leads chauds pour une agence email marketing

```bash
# 1. Scraper 100 stores Shopify
POST /shopify/bulk
{
  "workspaceId": "workspace-123",
  "storeUrls": [...100 stores...],
  "deepScan": true
}

# 2. Filtrer ceux sans Klaviyo (score élevé)
GET /shopify/high-desperation/workspace-123?minScore=80

# 3. Exporter les leads avec le pitch personnalisé
# Résultat : 45 stores sans email marketing, prêts à être contactés
```

---

### Cas 2 : Identifier les stores qui ont besoin de TikTok

```bash
# 1. Scraper des stores avec Instagram actif
POST /shopify/scrape
{
  "storeUrl": "store-with-instagram.com"
}

# 2. Vérifier le signal "lowSocialEngagement"
# Si true → Instagram mais pas TikTok

# 3. Pitch : "Your Instagram looks great, but you're missing out on TikTok's 10x cheaper customer acquisition"
```

---

### Cas 3 : Analytics pour comprendre le marché

```bash
GET /shopify/analytics/workspace-123

# Résultat :
# - 68% n'ont pas Klaviyo
# - 52% n'ont pas Facebook Pixel
# - Opportunité #1 : Email marketing (89 stores)
```

---

## 🔧 Configuration

### Deep Scan (optionnel)

Le `deepScan` active :
- ✅ Scraping de pages supplémentaires (About, Contact, Blog)
- ✅ Analyse des politiques (Shipping, Returns)
- ✅ Détection de plus d'emails

**Temps de scraping :**
- Sans deepScan : ~5-10 secondes/store
- Avec deepScan : ~15-20 secondes/store

---

## 📈 Stratégie de vente recommandée

### 1. Filtrer par score (70+)
```bash
GET /shopify/high-desperation/workspace-123?minScore=70
```

### 2. Trier par opportunité
- Email marketing → Agences email
- TikTok → Agences social media
- Tech stack → Développeurs Shopify

### 3. Utiliser le pitch généré
Chaque lead a un `bestPitch` personnalisé basé sur ses manques.

### 4. Suivre les conversions
Utiliser le `desperationScore` comme indicateur de qualité de lead.

---

## 🚨 Limites et bonnes pratiques

### ✅ Ce qui est légal
- Scraping de données publiques (homepage, products.json)
- Extraction d'emails affichés publiquement
- Détection de tech stack via scripts publics

### ⚠️ Bonnes pratiques
- Rate limiting : Max 1 requête/seconde
- Respecter robots.txt
- Ne pas scraper les stores trop fréquemment (max 1x/mois)

### 🔒 Données privées NON scrapées
- Données clients
- Commandes
- Analytics privées
- Données de paiement

---

## 🎉 Résumé

Le système Shopify scraping vous permet de :
1. **Identifier** les meilleurs leads (Desperation Score)
2. **Qualifier** automatiquement (tech stack, revenu)
3. **Personnaliser** le pitch (opportunités détectées)
4. **Scaler** avec le bulk scraping
5. **Analyser** le marché avec les analytics

**Temps moyen pour trouver 10 leads qualifiés : 2 minutes** 🚀
