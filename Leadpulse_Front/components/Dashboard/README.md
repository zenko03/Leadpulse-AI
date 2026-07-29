# Dashboard Refactoring - Architecture Clean

## 📊 Vue d'ensemble

Le Dashboard a été refactorisé de **2006 lignes** dans un seul fichier vers une **architecture modulaire et maintenable**.

## 🏗️ Nouvelle Structure

```
components/Dashboard/
├── DashboardMain.tsx              # Composant principal (130 lignes)
│
├── shared/                        # Composants partagés
│   ├── Sidebar.tsx               # Navigation sidebar
│   ├── DashboardHeader.tsx       # Header avec quota
│   └── index.ts                  # Exports
│
├── leads/                        # Module Leads
│   ├── LeadsView.tsx            # Vue principale
│   └── hooks/
│       ├── useLeads.ts          # State management leads
│       └── useLeadExport.ts     # Export CSV logic
│
├── campaigns/                    # Module Campaigns
│   ├── CampaignsView.tsx        # Vue principale
│   └── hooks/
│       └── useCampaigns.ts      # State management campaigns
│
├── analytics/                    # Module Analytics
│   ├── AnalyticsView.tsx        # Vue principale
│   └── hooks/
│       └── useAnalytics.ts      # State management analytics
│
├── overview/                     # Module Overview
│   └── OverviewView.tsx         # Vue dashboard overview
│
├── scraping/                     # Module Scraping
│   └── hooks/
│       ├── useSocialScraper.ts  # Logique social scraping
│       └── useShopifyScraper.ts # Logique Shopify scraping
│
└── email/                        # Module Email
    └── hooks/
        └── useEmailGenerator.ts  # Logique génération/envoi emails
```

## ✅ Avantages

### Maintenabilité ⭐⭐⭐⭐⭐
- Chaque fichier : **50-200 lignes** max
- Responsabilité unique claire
- Facile à comprendre et modifier

### Réutilisabilité ♻️
- Hooks custom réutilisables
- Composants indépendants
- Logique métier séparée de l'UI

### Performance 🚀
- Code-splitting automatique possible
- Lazy loading des vues
- Re-renders optimisés

### Collaboration 👥
- Plusieurs devs peuvent travailler simultanément
- Moins de conflits Git
- Onboarding plus rapide

## 🔧 Custom Hooks

### `useLeads()`
Gère l'état et les opérations sur les leads :
- Chargement depuis l'API
- Ajout de nouveaux leads
- Mise à jour du statut

### `useCampaigns()`
Gère les campagnes email :
- Chargement des campagnes
- Création de nouvelles campagnes

### `useAnalytics()`
Charge toutes les données analytics :
- Stats overview
- Distribution plateformes
- Vélocité des leads
- Métriques avancées

### `useSocialScraper()`
Logique complète du scraping social media :
- Gestion du modal
- Appels API discovery
- Logs en temps réel
- Gestion des erreurs

### `useShopifyScraper()`
Logique complète du scraping Shopify :
- Scraping single/bulk
- Intégration discovery API
- Ajout automatique des leads

### `useEmailGenerator()`
Génération et envoi d'emails :
- Génération via Gemini AI
- Envoi via backend
- Mise à jour statut leads

## 📝 Utilisation

Le fichier `Dashboard.tsx` original a été conservé pour la rétrocompatibilité et ré-exporte simplement le nouveau Dashboard :

```tsx
import Dashboard from './components/Dashboard';
// Utilise automatiquement la nouvelle architecture
```

## 🎯 Prochaines Étapes

Pour continuer l'amélioration :

1. **Extraire les modals** en composants séparés
2. **Créer des composants atomiques** pour les éléments répétés (badges, cards, etc.)
3. **Ajouter des tests unitaires** pour chaque hook
4. **Implémenter le lazy loading** des vues
5. **Optimiser les re-renders** avec React.memo

## 🐛 Debugging

Si vous rencontrez des erreurs :

1. Vérifiez que tous les imports sont corrects
2. Assurez-vous que les types sont bien définis
3. Vérifiez la console pour les erreurs de hooks
4. Les hooks doivent être appelés au top-level du composant

## 📚 Documentation des Hooks

Chaque hook est documenté dans son fichier avec :
- Description de son rôle
- Paramètres attendus
- Valeurs retournées
- Exemples d'utilisation
