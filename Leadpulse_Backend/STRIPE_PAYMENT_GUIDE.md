# 💳 Système de Paiement Stripe - LeadPulse AI

## 📋 Vue d'ensemble

Le système de paiement Stripe est maintenant intégré dans LeadPulse AI. Il permet :
- ✅ Gestion des abonnements Pro ($49/mois) et Enterprise ($199/mois)
- ✅ Période d'essai de 14 jours pour le plan Pro
- ✅ Portail client pour gérer les abonnements (annulation, changement de carte)
- ✅ Webhooks pour synchroniser automatiquement les changements
- ✅ Upgrade/Downgrade de plans automatique

## 🚀 Configuration Initiale

### Étape 1 : Configurer les Variables d'Environnement

Ajoutez ces variables dans votre fichier `.env` :

\`\`\`bash
# Stripe (Récupérer depuis https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_votre_cle_stripe
STRIPE_WEBHOOK_SECRET=whsec_votre_webhook_secret
STRIPE_PRO_PRICE_ID=price_xxx  # À créer
STRIPE_ENTERPRISE_PRICE_ID=price_yyy  # À créer
\`\`\`

### Étape 2 : Créer les Produits et Prix dans Stripe

**Option A : Via l'API (Recommandé)**

1. Démarrez votre serveur backend :
   \`\`\`bash
   npm run dev
   \`\`\`

2. Appelez l'endpoint de setup (une seule fois) :
   \`\`\`bash
   curl http://localhost:3001/api/v1/payment/setup-products
   \`\`\`

3. **Copier les Price IDs** affichés dans les logs et les ajouter dans `.env`

**Option B : Via le Dashboard Stripe**

1. Allez sur https://dashboard.stripe.com/test/products
2. Créez deux produits :
   - **LeadPulse AI - Pro Plan** ($49/mois, recurring)
   - **LeadPulse AI - Enterprise Plan** ($199/mois, recurring)
3. Copiez les `price_xxx` IDs dans votre `.env`

### Étape 3 : Appliquer la Migration SQL

⚠️ **Important** : Les colonnes Stripe ont été renommées dans le schéma Prisma.

Appliquez cette migration manuellement :

\`\`\`sql
ALTER TABLE workspaces 
RENAME COLUMN "subscriptionId" TO "stripeSubscriptionId";

ALTER TABLE workspaces 
RENAME COLUMN "customerId" TO "stripeCustomerId";
\`\`\`

**Via psql** :
\`\`\`bash
psql -U leadpulse -d leadpulse_db -f migrations/rename_stripe_columns.sql
\`\`\`

### Étape 4 : Régénérer Prisma Client

⚠️ **Arrêtez le serveur backend** avant d'exécuter cette commande :

\`\`\`bash
npx prisma generate
\`\`\`

Puis redémarrez :
\`\`\`bash
npm run dev
\`\`\`

### Étape 5 : Configurer les Webhooks Stripe

Les webhooks permettent à Stripe de notifier votre backend des changements (paiement réussi, annulation, etc.).

#### En Mode Test (Local)

Utilisez **Stripe CLI** pour forwarder les webhooks localement :

\`\`\`bash
# Installer Stripe CLI (si pas déjà fait)
# Windows: scoop install stripe  OU  télécharger depuis https://github.com/stripe/stripe-cli/releases

# Se connecter
stripe login

# Forwarder les webhooks vers votre backend local
stripe listen --forward-to localhost:3001/api/v1/webhooks/stripe
\`\`\`

**Copiez le `whsec_xxx`** affiché et ajoutez-le dans `.env` :
\`\`\`bash
STRIPE_WEBHOOK_SECRET=whsec_xxx votre_secret
\`\`\`

#### En Production

1. Allez sur https://dashboard.stripe.com/test/webhooks
2. Cliquez "Add endpoint"
3. URL : `https://votre-domaine.com/api/v1/webhooks/stripe`
4. Sélectionnez ces événements :
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copiez le **Signing secret** dans `.env`

---

## 🎯 Utilisation

### Frontend : Bouton "Upgrade to Pro"

Dans le Dashboard, ajoutez un bouton qui appelle l'API :

\`\`\`typescript
const handleUpgrade = async (plan: 'PRO' | 'ENTERPRISE') => {
  try {
    const response = await fetch('http://localhost:3001/api/v1/payment/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': \`Bearer \${token}\`
      },
      body: JSON.stringify({
        workspaceId: workspace.id,
        plan: plan
      })
    });

    const { url } = await response.json();
    
    // Rediriger vers Stripe Checkout
    window.location.href = url;
  } catch (error) {
    console.error('Erreur lors de la création de la session:', error);
  }
};
\`\`\`

### Portail Client (Gérer l'abonnement)

Pour permettre aux utilisateurs de gérer leur abonnement (annuler, changer de carte, voir les factures) :

\`\`\`typescript
const openBillingPortal = async () => {
  const response = await fetch('http://localhost:3001/api/v1/payment/create-portal-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${token}\`
    },
    body: JSON.stringify({
      workspaceId: workspace.id
    })
  });

  const { url } = await response.json();
  window.location.href = url;
};
\`\`\`

---

## 🧪 Test avec Carte Fictive

Stripe fournit des cartes de test :

| Carte               | Numéro              | Résultat           |
|---------------------|---------------------|--------------------|
| **Visa (Succès)**   | `4242 4242 4242 4242` | Paiement réussi    |
| **Decline**         | `4000 0000 0000 0002` | Carte déclinée     |
| **Require Auth**    | `4000 0027 6000 3184` | Authentification requise |

- **Date d'expiration** : N'importe quelle date future (ex: `12/34`)
- **CVC** : N'importe quel 3 chiffres (ex: `123`)
- **Zip** : N'importe lequel (ex: `12345`)

---

## 📊 Cycle de Vie d'un Abonnement

### 1. **Création d'abonnement**

```
User clique "Upgrade to Pro" 
   ↓
Frontend appelle `/create-checkout-session`
   ↓
Backend crée un Stripe Checkout Session
   ↓
User redirigé vers Stripe
   ↓
User entre ses infos de paiement
   ↓
Stripe webhook `checkout.session.completed`
   ↓
Backend upgrade le workspace vers PRO
```

### 2. **Annulation d'abonnement**

```
User ouvre le Billing Portal
   ↓
User clique "Cancel subscription"
   ↓
Stripe webhook `customer.subscription.deleted`
   ↓
Backend downgrade le workspace vers FREE
```

### 3. **Paiement mensuel récurrent**

```
Stripe charge la carte automatiquement
   ↓
Webhook `invoice.payment_succeeded`
   ↓
Backend log le paiement (optionnel: email de confirmation)
```

---

## 🐛 Troubleshooting

### Erreur : "Price ID not configured"

➜ Vérifiez que `STRIPE_PRO_PRICE_ID` et `STRIPE_ENTERPRISE_PRICE_ID` sont dans `.env`

### Erreur : "Webhook signature verification failed"

➜ Vérifiez que `STRIPE_WEBHOOK_SECRET` correspond au secret généré par `stripe listen`

### Erreur TypeScript : "Property 'stripeCustomerId' does not exist"

➜ Vous devez **arrêter le serveur** puis exécuter :
\`\`\`bash
npx prisma generate
npm run dev
\`\`\`

### Les webhooks ne fonctionnent pas en local

➜ Assurez-vous que `stripe listen` est en cours d'exécution dans un terminal séparé

---

## 📚 Ressources

- [Documentation Stripe Billing](https://stripe.com/docs/billing)
- [Testing Stripe](https://stripe.com/docs/testing)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)
- [Customer Portal](https://stripe.com/docs/billing/subscriptions/customer-portal)

---

## 🔐 Sécurité

- ✅ Toutes les clés API sont stockées dans `.env` (jamais committées)
- ✅ Les webhooks sont signés et vérifiés
- ✅ Le mode test est utilisé pour le développement
- ⚠️ **NE JAMAIS** exposer `STRIPE_SECRET_KEY` côté frontend
- ⚠️ Activez le mode live uniquement quand vous êtes prêt à accepter de vrais paiements

---

## ✅ Checklist de Déploiement

Avant de passer en production :

- [ ] Remplacez toutes les clés test (`sk_test_xxx`) par des clés live (`sk_live_xxx`)
- [ ] Créez les produits en mode Live dans Stripe Dashboard
- [ ] Configurez les webhooks en production (https)
- [ ] Vérifiez que le mode test est désactivé
- [ ] Testez un paiement end-to-end en mode live avec une vraie carte
- [ ] Configurez les emails de confirmation Stripe
- [ ] Ajoutez une politique de remboursement

---

**Status** : ✅ Backend prêt | ⏳ Frontend en cours | 📝 Documentation complète
