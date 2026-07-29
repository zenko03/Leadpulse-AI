# Configuration des Payment Links Stripe avec Redirection

## ❗ Problème Actuel
Les Payment Links créés via l'API Stripe ne permettent PAS de configurer les URLs de retour (success/cancel). 
Après paiement, l'utilisateur reste sur la page Stripe au lieu d'être redirigé vers le dashboard.

## ✅ Solution : Recréer les Payment Links via le Dashboard

### Étape 1 : Supprimer les anciens Payment Links (optionnel)
1. Ouvrir le [Dashboard Stripe](https://dashboard.stripe.com/test/payment-links)
2. Trouver les Payment Links pour "Pro Plan" et "Enterprise Plan"
3. Les archiver ou noter leurs IDs

### Étape 2 : Créer un nouveau Payment Link pour le Plan PRO

1. **Aller sur** [Payment Links](https://dashboard.stripe.com/test/payment-links)
2. **Cliquer sur** "+ New" (ou le bouton "Créer un lien de paiement")
3. **Configurer le produit** :
   - Nom : `Pro Plan`
   - Prix : `49.00 USD` (ou votre prix)
   - Type : `Recurring` (Abonnement)
   - Facturation : `Monthly` (Mensuel)
   
4. **Section "After payment"** (IMPORTANT !) :
   - ✅ Cocher **"Don't show confirmation page"**
   - **Success URL** : `http://localhost:5173/#/dashboard?payment=success`
   - **Cancel URL** : `http://localhost:5173/#/dashboard?payment=cancelled`
   
   Pour la production, utiliser :
   - Success URL : `https://votre-domaine.com/#/dashboard?payment=success`
   - Cancel URL : `https://votre-domaine.com/#/dashboard?payment=cancelled`

5. **Section "Options"** :
   - ✅ Permettre les codes promotionnels (optionnel)
   - ✅ Collecter l'adresse de facturation (recommandé)
   - ✅ Collecter le numéro de téléphone (optionnel)

6. **Cliquer sur** "Create link"

7. **Copier l'URL** du Payment Link généré
   - Format : `https://buy.stripe.com/test_XXXXXXXXX`

### Étape 3 : Créer un nouveau Payment Link pour le Plan ENTERPRISE

Répéter les mêmes étapes avec :
- Nom : `Enterprise Plan`
- Prix : `299.00 USD` (ou votre prix)
- Type : `Recurring`
- Facturation : `Monthly`
- **Mêmes URLs de success/cancel**

### Étape 4 : Mettre à jour le fichier de configuration

Une fois les deux Payment Links créés, mettre à jour le fichier :
`Leadpulse_Front/config/stripe.ts`

```typescript
// Stripe Payment Links configuration
export const STRIPE_PAYMENT_LINKS = {
    PRO: 'https://buy.stripe.com/test_VOTRE_NOUVEAU_LIEN_PRO',
    ENTERPRISE: 'https://buy.stripe.com/test_VOTRE_NOUVEAU_LIEN_ENTERPRISE',
} as const;
```

## 🔄 URLs de Redirection Expliquées

### Success URL
`http://localhost:5173/#/dashboard?payment=success`

- Redirige vers le dashboard
- Ajoute le paramètre `?payment=success`
- Le hook `useStripePaymentCallback` détecte ce paramètre
- Affiche la notification de succès
- Recharge la page pour afficher le nouveau plan

### Cancel URL
`http://localhost:5173/#/dashboard?payment=cancelled`

- Redirige vers le dashboard
- Ajoute le paramètre `?payment=cancelled`
- Le hook détecte l'annulation
- Affiche un message approprié

## 🧪 Test du Flux Complet

1. Se connecter à l'application
2. Aller dans le Dashboard
3. Cliquer sur "Upgrade to Pro" (dans la Sidebar ou QuotaDisplay)
4. Remplir les informations de paiement de test :
   - Carte : `4242 4242 4242 4242`
   - Date : N'importe quelle date future
   - CVC : N'importe quel 3 chiffres
5. **Valider le paiement**
6. ✅ **Vérifier la redirection automatique vers le dashboard**
7. ✅ **Vérifier l'affichage de la notification de succès**
8. ✅ **Vérifier que le plan est mis à jour** (après traitement du webhook)

## 📝 Note sur les Webhooks

Le webhook `checkout.session.completed` sera toujours appelé par Stripe et mettra à jour le plan dans la base de données. La redirection vers le dashboard permet juste d'améliorer l'expérience utilisateur en le ramenant immédiatement vers l'application.

## 🚀 Pour la Production

Quand vous passerez en mode Live :
1. Créer les Payment Links en mode **Live** (pas Test)
2. Utiliser votre domaine de production dans les URLs :
   - `https://votredomaine.com/#/dashboard?payment=success`
   - `https://votredomaine.com/#/dashboard?payment=cancelled`
3. Mettre à jour les URLs dans le fichier `config/stripe.ts`
4. Vérifier que le webhook est configuré en mode Live

## ⚡ Alternative : Checkout Session API

Si vous préférez avoir plus de contrôle, vous pouvez utiliser l'API Checkout Session au lieu des Payment Links :
- Permet de configurer dynamiquement les URLs de retour
- Plus flexible mais nécessite un backend
- Le code est déjà prêt dans `payment.controller.ts` et `payment.service.ts`

Pour l'utiliser :
1. Le frontend appelle `POST /api/v1/payment/create-checkout-session`
2. Le backend crée une session avec les URLs configurées
3. Le frontend redirige vers `session.url`
