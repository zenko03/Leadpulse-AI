# 📚 Documentation Technique - Intégration Stripe Payment Links

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Marketing.tsx (Pricing Component)                          │
│       │                                                     │
│       ├─→ handlePlanSelect()                                │
│       │                                                     │
│       └─→ stripePaymentService.redirectToCheckout()        │
│                     │                                       │
│                     ▼                                       │
│           window.location.href = PAYMENT_LINK              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              STRIPE HOSTED CHECKOUT                         │
│                                                             │
│  • PCI Compliant                                            │
│  • Secure Payment Form                                      │
│  • Multi-currency Support                                   │
│  • Tax Calculation                                          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                  PAYMENT SUCCESS                            │
│                                                             │
│  Redirect to: /#/dashboard?payment=success&plan=pro        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              FRONTEND CALLBACK HANDLER                      │
│                                                             │
│  useStripePaymentCallback()                                 │
│       │                                                     │
│       ├─→ Parse URL params                                  │
│       ├─→ Show success message                              │
│       └─→ Clean URL                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                STRIPE WEBHOOKS (Backend)                    │
│                                                             │
│  • checkout.session.completed                               │
│  • customer.subscription.updated                            │
│  • customer.subscription.deleted                            │
│                                                             │
│  → Update user plan in database                             │
│  → Send confirmation email                                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Structure des Fichiers

### Frontend

```
Leadpulse_Front/
├── config/
│   └── stripe.ts                    # Configuration Payment Links
│
├── services/
│   └── stripePaymentService.ts      # Service de paiement
│
├── hooks/
│   └── useStripePaymentCallback.ts  # Hook pour callbacks
│
└── components/
    └── Marketing.tsx                # Composant Pricing intégré
```

### Backend

```
leadpulse_backend/
├── scripts/
│   └── setup-stripe.ts              # Script création produits
│
├── src/modules/payment/
│   ├── payment.controller.ts        # Endpoints API
│   ├── payment.service.ts           # Logique Stripe
│   └── payment.module.ts            # Module NestJS
│
└── .env                             # Variables d'environnement
```

---

## 🔑 Variables d'Environnement

### Backend (.env)

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_PRO_PRICE_ID=price_xxxxxxxxxxxxx
STRIPE_ENTERPRISE_PRICE_ID=price_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx  # Optionnel
```

### Frontend (config/stripe.ts)

```typescript
export const STRIPE_PAYMENT_LINKS = {
  PRO: 'https://buy.stripe.com/test_xxxxx',
  ENTERPRISE: 'https://buy.stripe.com/test_yyyyy',
} as const;
```

---

## 🔄 Flow de Paiement Détaillé

### 1. Sélection du Plan

```typescript
// Marketing.tsx
const handlePlanSelect = (planName: string) => {
  if (planName === "Pro") {
    stripePaymentService.redirectToCheckout('PRO');
  }
};
```

### 2. Redirection vers Stripe

```typescript
// stripePaymentService.ts
redirectToCheckout(plan: StripePlan): void {
  const paymentLink = STRIPE_PAYMENT_LINKS[plan];
  window.location.href = paymentLink;
}
```

### 3. Paiement sur Stripe

- Formulaire hébergé par Stripe
- Saisie des informations de carte
- Validation du paiement
- Création de l'abonnement

### 4. Redirection après Paiement

**Success URL** :
```
http://localhost:5173/#/dashboard?payment=success&plan=pro&session_id=cs_test_xxx
```

**Cancel URL** :
```
http://localhost:5173/#/dashboard?payment=cancelled
```

### 5. Traitement du Callback

```typescript
// useStripePaymentCallback.ts
useEffect(() => {
  const params = new URLSearchParams(location.search);
  const paymentStatus = params.get('payment');
  
  if (paymentStatus === 'success') {
    stripePaymentService.handlePaymentSuccess(sessionId, plan);
  }
}, [location]);
```

### 6. Webhook Backend (Automatique)

```typescript
// payment.service.ts
async handleWebhook(event: Stripe.Event) {
  switch (event.type) {
    case 'checkout.session.completed':
      await this.handleCheckoutCompleted(event.data.object);
      break;
    // ...
  }
}
```

---

## 🧪 Tests

### Cartes de Test Stripe

**Succès** :
```
Numéro : 4242 4242 4242 4242
Date   : 12/34
CVC    : 123
```

**Échec** :
```
Numéro : 4000 0000 0000 0002
```

**3D Secure** :
```
Numéro : 4000 0025 0000 3155
```

### Scénarios de Test

1. **Paiement réussi** :
   - Clic sur "Upgrade to Pro"
   - Saisie carte 4242...
   - Vérifier redirection vers dashboard
   - Vérifier message de succès

2. **Paiement annulé** :
   - Clic sur "Upgrade to Pro"
   - Clic sur "Back" dans Stripe
   - Vérifier redirection vers dashboard
   - Vérifier message d'annulation

3. **Webhook** :
   - Utiliser Stripe CLI : `stripe listen`
   - Effectuer un paiement
   - Vérifier logs backend
   - Vérifier mise à jour BDD

---

## 🔐 Sécurité

### PCI Compliance

✅ **Aucune donnée de carte stockée** sur nos serveurs  
✅ **Formulaire hébergé par Stripe** (PCI Level 1)  
✅ **Communication HTTPS** uniquement  
✅ **Tokens sécurisés** pour les abonnements  

### Validation des Webhooks

```typescript
const signature = request.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  body,
  signature,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

---

## 📊 Monitoring

### Logs à Surveiller

**Frontend** :
```javascript
console.log('Redirecting to Stripe Checkout for PRO plan');
console.log('Payment successful!', { plan, sessionId });
```

**Backend** :
```typescript
this.logger.log('Workspace upgraded to PRO');
this.logger.error('Missing metadata in checkout session');
```

### Dashboard Stripe

- **Payments** : Voir tous les paiements
- **Subscriptions** : Gérer les abonnements
- **Webhooks** : Vérifier les événements
- **Logs** : Débugger les erreurs

---

## 🚀 Déploiement Production

### Checklist

- [ ] Créer Payment Links en mode LIVE
- [ ] Mettre à jour `config/stripe.ts` avec liens LIVE
- [ ] Changer URLs de succès/annulation pour domaine prod
- [ ] Configurer webhooks en production
- [ ] Tester avec vraie carte (montant minimum)
- [ ] Configurer Customer Portal
- [ ] Activer emails de confirmation Stripe

### URLs de Production

```typescript
// config/stripe.ts (production)
export const STRIPE_PAYMENT_LINKS = {
  PRO: 'https://buy.stripe.com/xxxxx',  // Mode LIVE
  ENTERPRISE: 'https://buy.stripe.com/yyyyy',  // Mode LIVE
} as const;
```

**Success URL** :
```
https://app.leadpulse.ai/dashboard?payment=success&plan=pro
```

---

## 🔧 Dépannage

### Problème : "Payment link not configured"

**Solution** :
- Vérifier `config/stripe.ts`
- S'assurer que les liens ne contiennent pas "REPLACE"

### Problème : Webhook non reçu

**Solution** :
```bash
# Vérifier la configuration
stripe listen --forward-to localhost:3001/api/v1/webhooks/stripe

# Vérifier les logs
stripe logs tail
```

### Problème : Paiement réussi mais plan non mis à jour

**Solution** :
- Vérifier les logs du webhook
- Vérifier que `STRIPE_WEBHOOK_SECRET` est configuré
- Vérifier que le backend reçoit les événements

---

## 📚 Ressources

- [Stripe Payment Links Docs](https://stripe.com/docs/payment-links)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)

---

## 🎯 Prochaines Améliorations

1. **Customer Portal** :
   - Permettre aux utilisateurs de gérer leur abonnement
   - Mettre à jour les moyens de paiement
   - Voir l'historique de facturation

2. **Notifications** :
   - Remplacer `alert()` par des toasts
   - Ajouter des notifications email
   - Ajouter des notifications in-app

3. **Analytics** :
   - Tracker les conversions
   - Analyser les abandons de panier
   - Mesurer le taux de rétention

4. **Optimisations** :
   - Ajouter un loading state
   - Créer une page de succès personnalisée
   - Implémenter des coupons de réduction
