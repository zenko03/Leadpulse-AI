# 🔄 Redirection après Paiement Stripe - Solution Rapide

## 🎯 Problème
Après paiement, l'utilisateur reste sur la page de confirmation Stripe au lieu d'être redirigé vers le dashboard.

## ⚡ Solution Immédiate (5 minutes)

### Étape 1 : Ouvrir le Dashboard Stripe
Aller sur : https://dashboard.stripe.com/test/payment-links

### Étape 2 : Éditer le Payment Link PRO
1. Trouver le Payment Link "Pro Plan" (ou celui avec l'URL `7sY14g4tw0xsgx`)
2. Cliquer dessus pour l'ouvrir
3. Cliquer sur **"⚙️" (Settings)** ou **"Edit"**
4. Chercher la section **"After payment"**
5. **Cocher** : "Don't show confirmation page"
6. **Success URL** : `http://localhost:5173/#/dashboard?payment=success`
7. (Optionnel) **Cancel URL** : `http://localhost:5173/#/dashboard?payment=cancelled`
8. **Sauvegarder** les modifications

### Étape 3 : Éditer le Payment Link ENTERPRISE
Répéter les mêmes étapes pour le lien Enterprise (URL `3cIcMYbVY3JE0y4`)

## 🧪 Test Immédiat

1. Rafraîchir votre application frontend
2. Se connecter
3. Aller dans le Dashboard
4. Cliquer sur "Upgrade to Pro"
5. Sur Stripe checkout, utiliser la carte test : `4242 4242 4242 4242`
6. Valider le paiement
7. ✅ **Vous devriez être redirigé automatiquement vers le dashboard**

## 📋 Ce qui se Passe

### Avant (Problème)
```
Utilisateur → Clique Upgrade → Stripe Checkout → Paie → ❌ Reste sur Stripe
```

### Après (Solution)
```
Utilisateur → Clique Upgrade → Stripe Checkout → Paie → ✅ Redirige vers Dashboard
                                                              ↓
                                                        Affiche notification
                                                              ↓
                                                        Recharge la page
                                                              ↓
                                                        Plan mis à jour
```

## 🔧 Détails Techniques

### URLs de Redirection

**Development (Local)** :
- Success : `http://localhost:5173/#/dashboard?payment=success`
- Cancel : `http://localhost:5173/#/dashboard?payment=cancelled`

**Production** :
- Success : `https://votredomaine.com/#/dashboard?payment=success`
- Cancel : `https://votredomaine.com/#/dashboard?payment=cancelled`

### Flux Complet

1. **Utilisateur clique sur "Upgrade"**
   - `stripePaymentService.redirectToCheckout('PRO', workspaceId)`
   - Ajoute `?client_reference_id=workspace_123` à l'URL

2. **Stripe Checkout**
   - Utilisateur remplit le formulaire
   - Valide le paiement

3. **Webhook Backend** (en parallèle)
   - Stripe envoie `checkout.session.completed`
   - Backend met à jour le workspace avec le plan PRO

4. **Redirection Frontend**
   - Stripe redirige vers : `http://localhost:5173/#/dashboard?payment=success`
   - `useStripePaymentCallback` détecte `?payment=success`
   - Affiche : "Successfully subscribed to Pro plan!"
   - Recharge la page après 2 secondes

5. **Utilisateur voit son nouveau plan**
   - Badge "PRO" dans la sidebar
   - Quotas mis à jour
   - Bouton "Upgrade" disparu

## 🚀 Pour la Production

Quand vous déployez en production :

1. **Créer les Payment Links en mode Live**
   - Dashboard Stripe → Switch to **Live mode**
   - Créer de nouveaux Payment Links (mêmes étapes)
   - URLs de success/cancel avec votre domaine de prod

2. **Mettre à jour `config/stripe.ts`**
   ```typescript
   export const STRIPE_PAYMENT_LINKS = {
       PRO: 'https://buy.stripe.com/LIVE_PRO_LINK',
       ENTERPRISE: 'https://buy.stripe.com/LIVE_ENTERPRISE_LINK',
   } as const;
   ```

3. **Vérifier les webhooks**
   - Le webhook endpoint doit être configuré en Live mode
   - URL : `https://votreapi.com/api/v1/payment/webhook`

## ❌ Si ça ne Fonctionne Pas

### Vérification 1 : Payment Link
```bash
# Ouvrir le Payment Link dans un navigateur
# URL format : https://buy.stripe.com/test_XXXXX
# Vérifier qu'il y a bien un bouton "Back to site" après paiement
```

### Vérification 2 : Console Browser
```javascript
// Dans la console du navigateur, après redirection :
window.location.href  // Devrait contenir "?payment=success"
```

### Vérification 3 : Hook
Le hook `useStripePaymentCallback` devrait logger :
```
Payment successful! {plan: "PRO", sessionId: "cs_test_xxx", timestamp: ...}
```

## 💡 Alternative : Checkout Session API

Si vous voulez plus de contrôle, utilisez l'API Checkout Session :

### Frontend
```typescript
const response = await fetch('/api/v1/payment/create-checkout-session', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    workspaceId: workspace.id,
    plan: 'PRO'
  })
});
const { url } = await response.json();
window.location.href = url;
```

### Backend (déjà implémenté !)
Le code existe déjà dans `payment.controller.ts` et `payment.service.ts`
- Configure automatiquement les URLs de retour
- Ajoute le workspaceId en metadata
- Plus flexible

## 📝 Résumé

**Action à faire maintenant** :
1. Ouvrir https://dashboard.stripe.com/test/payment-links
2. Éditer les 2 Payment Links
3. Ajouter les URLs de redirection
4. Tester le paiement

**Temps estimé** : 5 minutes
**Difficulté** : ⭐ (Très facile)
