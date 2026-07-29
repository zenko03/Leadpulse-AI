# 🎨 Stripe Payment Links - Flow Visuel

## 📊 Architecture Complète

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         LEADPULSE AI - STRIPE FLOW                      │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 1 : SÉLECTION DU PLAN                                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   👤 Utilisateur sur la page Pricing                                    │
│   📄 http://localhost:5173/#/pricing                                    │
│                                                                         │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                   │
│   │    FREE     │  │     PRO     │  │ ENTERPRISE  │                   │
│   │    $0/mo    │  │   $49/mo    │  │  $199/mo    │                   │
│   │             │  │  [UPGRADE]  │  │  [UPGRADE]  │                   │
│   └─────────────┘  └──────┬──────┘  └──────┬──────┘                   │
│                           │                 │                          │
│                           ▼                 ▼                          │
│                    handlePlanSelect()                                   │
│                           │                                            │
└───────────────────────────┼────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 2 : REDIRECTION VERS STRIPE                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   📦 stripePaymentService.redirectToCheckout('PRO')                     │
│                                                                         │
│   const paymentLink = STRIPE_PAYMENT_LINKS['PRO'];                      │
│   window.location.href = paymentLink;                                   │
│                                                                         │
│   🔗 https://buy.stripe.com/test_xxxxx                                  │
│                                                                         │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 3 : STRIPE HOSTED CHECKOUT                                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   🔐 Page sécurisée hébergée par Stripe                                 │
│   ✅ PCI Level 1 Compliant                                              │
│                                                                         │
│   ┌─────────────────────────────────────────────┐                      │
│   │  LeadPulse AI - Pro Plan                    │                      │
│   │  $49.00 / month                             │                      │
│   │                                             │                      │
│   │  💳 Card Number: [4242 4242 4242 4242]     │                      │
│   │  📅 Expiry: [12/34]  🔒 CVC: [123]         │                      │
│   │  📧 Email: [test@example.com]              │                      │
│   │                                             │                      │
│   │  [ Subscribe ]  [ Cancel ]                  │                      │
│   └─────────────────────────────────────────────┘                      │
│                                                                         │
│   Utilisateur clique "Subscribe"                                        │
│                                                                         │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 4 : TRAITEMENT DU PAIEMENT                                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   💰 Stripe traite le paiement                                          │
│   ✅ Validation de la carte                                             │
│   ✅ Création de l'abonnement                                           │
│   ✅ Génération du session_id                                           │
│                                                                         │
│   Session ID: cs_test_a1b2c3d4e5f6g7h8i9j0                              │
│                                                                         │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 5 : REDIRECTION VERS SUCCESS URL                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   🔗 http://localhost:5173/#/dashboard?payment=success&plan=pro         │
│      &session_id=cs_test_a1b2c3d4e5f6g7h8i9j0                           │
│                                                                         │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 6 : CALLBACK FRONTEND                                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   📱 useStripePaymentCallback() hook                                    │
│                                                                         │
│   1. Parse URL parameters                                               │
│      - payment = "success"                                              │
│      - plan = "pro"                                                     │
│      - session_id = "cs_test_..."                                       │
│                                                                         │
│   2. stripePaymentService.handlePaymentSuccess()                        │
│      - Log payment details                                              │
│      - Show success notification                                        │
│      - Reload page to refresh user data                                 │
│                                                                         │
│   3. Clean URL (remove query params)                                    │
│                                                                         │
│   ✅ Message: "Successfully subscribed to Pro plan!"                    │
│                                                                         │
└───────────────────────────┬─────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ÉTAPE 7 : WEBHOOK BACKEND (Automatique)                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   🔔 Stripe envoie webhook: checkout.session.completed                  │
│                                                                         │
│   POST http://localhost:3001/api/v1/webhooks/stripe                     │
│   Headers:                                                              │
│     - stripe-signature: xxx                                             │
│   Body:                                                                 │
│     - event.type: "checkout.session.completed"                          │
│     - event.data.object.metadata.workspaceId: "workspace_123"           │
│     - event.data.object.metadata.plan: "PRO"                            │
│     - event.data.object.subscription: "sub_xxxxx"                       │
│                                                                         │
│   📝 PaymentService.handleWebhook()                                     │
│      1. Valider la signature                                            │
│      2. Extraire les données                                            │
│      3. Mettre à jour le plan dans la BDD                               │
│      4. Sauvegarder subscription_id                                     │
│                                                                         │
│   💾 Database Update:                                                   │
│      UPDATE workspaces                                                  │
│      SET plan = 'PRO',                                                  │
│          stripe_subscription_id = 'sub_xxxxx'                           │
│      WHERE id = 'workspace_123'                                         │
│                                                                         │
│   ✅ Plan mis à jour automatiquement !                                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  RÉSULTAT FINAL                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ✅ Utilisateur sur le dashboard                                       │
│   ✅ Plan PRO activé                                                    │
│   ✅ Abonnement créé dans Stripe                                        │
│   ✅ Email de confirmation envoyé (par Stripe)                          │
│   ✅ Quotas mis à jour (500 scrapes, 1000 emails)                       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Flow Alternatif : Annulation

```
┌─────────────────────────────────────────────────────────────────────────┐
│  ANNULATION DU PAIEMENT                                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Utilisateur sur Stripe Checkout                                       │
│   👤 Clique "Cancel" ou "Back"                                          │
│                                                                         │
│   🔗 Redirect to Cancel URL:                                            │
│      http://localhost:5173/#/dashboard?payment=cancelled                │
│                                                                         │
│   📱 useStripePaymentCallback() détecte "cancelled"                     │
│                                                                         │
│   ⚠️  Message: "Payment cancelled. You can upgrade anytime."            │
│                                                                         │
│   ✅ Utilisateur reste sur le plan FREE                                 │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Sécurité

```
┌─────────────────────────────────────────────────────────────────────────┐
│  SÉCURITÉ PCI COMPLIANCE                                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ❌ NOS SERVEURS                                                       │
│      - Ne voient JAMAIS les données de carte                            │
│      - Ne stockent JAMAIS les numéros de carte                          │
│      - Ne traitent JAMAIS les paiements directement                     │
│                                                                         │
│   ✅ STRIPE                                                             │
│      - Héberge le formulaire de paiement                                │
│      - Traite les paiements de manière sécurisée                        │
│      - Stocke les tokens de paiement                                    │
│      - Gère la conformité PCI Level 1                                   │
│                                                                         │
│   🔒 COMMUNICATION                                                      │
│      - HTTPS uniquement                                                 │
│      - Webhooks signés (HMAC SHA-256)                                   │
│      - Validation de signature obligatoire                              │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Données Échangées

```
┌─────────────────────────────────────────────────────────────────────────┐
│  DONNÉES FRONTEND → STRIPE                                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ✅ Payment Link URL (public)                                          │
│   ✅ Success/Cancel URLs (public)                                       │
│                                                                         │
│   ❌ Aucune donnée sensible                                             │
│   ❌ Aucune clé API                                                     │
│   ❌ Aucun token                                                        │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  DONNÉES STRIPE → BACKEND (Webhook)                                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ✅ Event type (checkout.session.completed)                            │
│   ✅ Session ID                                                         │
│   ✅ Subscription ID                                                    │
│   ✅ Customer ID                                                        │
│   ✅ Metadata (workspaceId, plan)                                       │
│   ✅ Signature HMAC                                                     │
│                                                                         │
│   ❌ Aucune donnée de carte                                             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Points Clés

1. **Simplicité** : Pas de gestion de tokens côté frontend
2. **Sécurité** : PCI compliant automatiquement
3. **Fiabilité** : Hébergé par Stripe (99.99% uptime)
4. **Rapidité** : Intégration en 10 minutes
5. **Maintenance** : Minimale, Stripe gère tout

---

## 📞 Ressources

- **Dashboard Stripe** : https://dashboard.stripe.com
- **Documentation** : https://stripe.com/docs/payment-links
- **Cartes de test** : https://stripe.com/docs/testing
- **Webhooks** : https://stripe.com/docs/webhooks
