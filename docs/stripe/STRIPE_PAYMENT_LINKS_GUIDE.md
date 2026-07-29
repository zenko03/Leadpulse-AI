# 🚀 Guide : Intégration Stripe Payment Links

## 📋 Étape 1 : Créer les Payment Links dans Stripe Dashboard

### Pour le Plan Pro ($49/mois)

1. **Ouvre le Dashboard Stripe** :
   - Va sur [https://dashboard.stripe.com/test/payment-links](https://dashboard.stripe.com/test/payment-links)
   - Assure-toi d'être en **mode Test** (toggle en haut à droite)

2. **Clique sur "New payment link"**

3. **Configure le Payment Link** :
   - **Product** : Sélectionne "LeadPulse AI - Pro Plan"
   - **Price** : $49.00 USD / month (déjà configuré)
   
4. **Options avancées** (clique sur "Show more options") :
   - **After payment** :
     - Success page: `Custom URL`
     - URL: `http://localhost:5173/#/dashboard?payment=success&plan=pro`
   - **After cancellation** :
     - URL: `http://localhost:5173/#/dashboard?payment=cancelled`
   
5. **Clique sur "Create link"**

6. **Copie le lien généré** (format : `https://buy.stripe.com/test_xxxxx`)
   - Sauvegarde-le, on l'utilisera dans le code

---

### Pour le Plan Enterprise ($199/mois)

Répète les mêmes étapes avec :
- **Product** : "LeadPulse AI - Enterprise Plan"
- **Price** : $199.00 USD / month
- **Success URL** : `http://localhost:5173/#/dashboard?payment=success&plan=enterprise`
- **Cancel URL** : `http://localhost:5173/#/dashboard?payment=cancelled`

**Copie également ce lien.**

---

## 📝 Étape 2 : Ajouter les Payment Links dans le Frontend

### 2.1 Créer un fichier de configuration

Crée `Leadpulse_Front/config/stripe.ts` :

```typescript
// Stripe Payment Links configuration
export const STRIPE_PAYMENT_LINKS = {
  PRO: 'https://buy.stripe.com/test_xxxxx', // Remplace par ton lien Pro
  ENTERPRISE: 'https://buy.stripe.com/test_yyyyy', // Remplace par ton lien Enterprise
} as const;

export type StripePlan = keyof typeof STRIPE_PAYMENT_LINKS;
```

### 2.2 Créer un service de paiement simplifié

Crée `Leadpulse_Front/services/stripePaymentService.ts` :

```typescript
import { STRIPE_PAYMENT_LINKS, StripePlan } from '../config/stripe';

class StripePaymentService {
  // Redirect to Stripe Checkout via Payment Link
  redirectToCheckout(plan: StripePlan): void {
    const paymentLink = STRIPE_PAYMENT_LINKS[plan];
    
    if (!paymentLink) {
      console.error(`No payment link configured for plan: ${plan}`);
      return;
    }

    // Redirect to Stripe hosted checkout page
    window.location.href = paymentLink;
  }

  // Handle payment success callback
  handlePaymentSuccess(sessionId: string, plan: string): void {
    console.log(`Payment successful for ${plan} plan. Session ID: ${sessionId}`);
    
    // Optional: Call backend to verify payment and update user plan
    // This will be handled by Stripe webhooks automatically
    
    // Show success message to user
    this.showSuccessNotification(plan);
  }

  // Handle payment cancellation
  handlePaymentCancelled(): void {
    console.log('Payment cancelled by user');
    this.showCancelNotification();
  }

  private showSuccessNotification(plan: string): void {
    // Use your notification system
    alert(`Successfully subscribed to ${plan} plan! Your account will be upgraded shortly.`);
  }

  private showCancelNotification(): void {
    // Use your notification system
    alert('Payment cancelled. You can try again anytime.');
  }
}

export const stripePaymentService = new StripePaymentService();
```

---

## 🎨 Étape 3 : Intégrer dans le composant Marketing

Modifie `Leadpulse_Front/components/Marketing.tsx` :

```typescript
import { stripePaymentService } from '../services/stripePaymentService';

// Dans le composant Pricing section
const handleUpgrade = (plan: 'PRO' | 'ENTERPRISE') => {
  // Redirect to Stripe Payment Link
  stripePaymentService.redirectToCheckout(plan);
};

// Exemple de bouton
<button
  onClick={() => handleUpgrade('PRO')}
  className="upgrade-button"
>
  Upgrade to Pro
</button>
```

---

## 🎯 Étape 4 : Gérer les Callbacks de Paiement

Ajoute dans `Leadpulse_Front/components/Dashboard/Dashboard.tsx` :

```typescript
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { stripePaymentService } from '../../services/stripePaymentService';

const Dashboard = () => {
  const location = useLocation();

  useEffect(() => {
    // Parse URL parameters
    const params = new URLSearchParams(location.search);
    const paymentStatus = params.get('payment');
    const sessionId = params.get('session_id');
    const plan = params.get('plan');

    if (paymentStatus === 'success' && sessionId && plan) {
      stripePaymentService.handlePaymentSuccess(sessionId, plan);
      
      // Clean URL
      window.history.replaceState({}, '', location.pathname);
    } else if (paymentStatus === 'cancelled') {
      stripePaymentService.handlePaymentCancelled();
      
      // Clean URL
      window.history.replaceState({}, '', location.pathname);
    }
  }, [location]);

  return (
    // Your dashboard JSX
  );
};
```

---

## ✅ Étape 5 : Tester le Flow Complet

### Test avec carte fictive Stripe :

1. **Clique sur "Upgrade to Pro"** dans ton app
2. Tu seras redirigé vers Stripe Checkout
3. **Utilise ces informations de test** :
   - **Carte** : `4242 4242 4242 4242`
   - **Date d'expiration** : `12/34` (n'importe quelle date future)
   - **CVC** : `123`
   - **Email** : N'importe quel email valide
   - **Nom** : N'importe quel nom

4. **Clique sur "Subscribe"**
5. Tu seras redirigé vers : `http://localhost:5173/#/dashboard?payment=success&plan=pro&session_id=cs_test_xxx`
6. Un message de succès devrait s'afficher

---

## 🔐 Étape 6 : Configuration des Webhooks (Optionnel)

Pour que le backend mette à jour automatiquement le plan de l'utilisateur :

### En développement :

```bash
# Installer Stripe CLI
scoop install stripe

# Se connecter
stripe login

# Forwarder les webhooks
stripe listen --forward-to localhost:3001/api/v1/webhooks/stripe
```

Copie le `whsec_xxx` et ajoute dans `.env` :
```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

### En production :

1. Dashboard Stripe → **Webhooks** → **Add endpoint**
2. **Endpoint URL** : `https://ton-domaine.com/api/v1/webhooks/stripe`
3. **Events to send** :
   - ✅ `checkout.session.completed`
   - ✅ `customer.subscription.updated`
   - ✅ `customer.subscription.deleted`
   - ✅ `invoice.payment_succeeded`
   - ✅ `invoice.payment_failed`

---

## 📊 Avantages de cette approche

✅ **Pas de backend requis** pour le checkout  
✅ **PCI compliant** automatiquement  
✅ **Hosted par Stripe** (sécurisé et fiable)  
✅ **Support multi-devises** natif  
✅ **Gestion des taxes** automatique  
✅ **Customer Portal** inclus gratuitement  

---

## 🎨 Personnalisation Avancée (Optionnel)

Dans le Dashboard Stripe, tu peux personnaliser :
- **Logo** de ton entreprise
- **Couleurs** du checkout
- **Texte** personnalisé
- **Champs** supplémentaires

Va dans : **Settings** → **Branding** → **Checkout**

---

## 🚨 Notes Importantes

1. **Mode Test** : Les Payment Links créés en mode test ne fonctionnent qu'avec des cartes de test
2. **Production** : Avant de passer en production, crée de nouveaux Payment Links en mode Live
3. **URLs** : Change les URLs de succès/annulation pour pointer vers ton domaine de production
4. **Webhooks** : Configure les webhooks en production pour la synchronisation automatique

---

## 📞 Support

Si tu rencontres des problèmes :
- [Documentation Stripe Payment Links](https://stripe.com/docs/payment-links)
- [Cartes de test Stripe](https://stripe.com/docs/testing)
- [Dashboard Stripe](https://dashboard.stripe.com)
