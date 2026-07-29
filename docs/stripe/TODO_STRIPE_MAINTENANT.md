# 🎯 ACTIONS À FAIRE MAINTENANT

## ✅ Ce qui est déjà fait

1. ✅ Produits Stripe créés (Pro $49/mois, Enterprise $199/mois)
2. ✅ Price IDs configurés dans `.env`
3. ✅ Code frontend créé et intégré dans Marketing.tsx
4. ✅ Service Stripe Payment créé
5. ✅ Hook de callback créé

---

## 📋 CE QU'IL TE RESTE À FAIRE (10 minutes max)

### Étape 1 : Créer les Payment Links (5 min)

1. **Ouvre ton Dashboard Stripe** :
   ```
   https://dashboard.stripe.com/test/payment-links
   ```
   ⚠️ Assure-toi d'être en **MODE TEST** (toggle en haut à droite)

2. **Crée le Payment Link PRO** :
   - Clique sur **"New payment link"** (bouton bleu en haut à droite)
   - **Product** : Sélectionne "LeadPulse AI - Pro Plan" dans la liste
   - **Price** : $49.00 USD / month (déjà sélectionné automatiquement)
   - Scroll vers le bas et clique sur **"Show more options"**
   - Dans **"After payment"** :
     - Sélectionne **"Custom URL"**
     - Colle : `http://localhost:5173/#/dashboard?payment=success&plan=pro`
   - Dans **"After cancellation"** :
     - Colle : `http://localhost:5173/#/dashboard?payment=cancelled`
   - Clique sur **"Create link"** (bouton bleu en bas)
   - **📋 COPIE LE LIEN** qui apparaît (format : `https://buy.stripe.com/test_xxxxx`)

3. **Crée le Payment Link ENTERPRISE** :
   - Répète les mêmes étapes
   - **Product** : "LeadPulse AI - Enterprise Plan"
   - **Success URL** : `http://localhost:5173/#/dashboard?payment=success&plan=enterprise`
   - **Cancel URL** : `http://localhost:5173/#/dashboard?payment=cancelled`
   - **📋 COPIE CE LIEN AUSSI**

---

### Étape 2 : Configurer les liens dans le code (2 min)

1. **Ouvre le fichier** :
   ```
   Leadpulse_Front/config/stripe.ts
   ```

2. **Remplace les liens** :
   ```typescript
   export const STRIPE_PAYMENT_LINKS = {
     PRO: 'https://buy.stripe.com/test_XXXXX', // ← Colle ton lien Pro ici
     ENTERPRISE: 'https://buy.stripe.com/test_YYYYY', // ← Colle ton lien Enterprise ici
   } as const;
   ```

3. **Sauvegarde le fichier** (Ctrl+S)

---

### Étape 3 : Tester ! (3 min)

1. **Le frontend tourne déjà** (npm run dev est actif)

2. **Va sur la page pricing** :
   ```
   http://localhost:5173/#/pricing
   ```

3. **Clique sur "Start 14-Day Trial"** (bouton Pro)

4. **Tu seras redirigé vers Stripe Checkout**

5. **Utilise la carte de test** :
   - **Numéro** : `4242 4242 4242 4242`
   - **Date** : `12/34`
   - **CVC** : `123`
   - **Email** : `test@example.com`
   - **Nom** : Ton nom

6. **Clique "Subscribe"**

7. **Tu seras redirigé vers le dashboard** avec un message de succès !

---

## 🎉 C'EST TOUT !

Une fois que tu as fait ces 3 étapes, le système de paiement Stripe fonctionne complètement !

---

## 📊 Résumé de ce qui fonctionne

✅ Clic sur "Upgrade to Pro" → Redirection vers Stripe  
✅ Paiement sécurisé avec carte de test  
✅ Redirection vers dashboard après paiement  
✅ Message de confirmation  
✅ Même chose pour Enterprise  

---

## 🔐 Webhooks (Optionnel - Pour plus tard)

Pour que le backend mette à jour automatiquement le plan de l'utilisateur :

```bash
# Installer Stripe CLI
scoop install stripe

# Se connecter
stripe login

# Forwarder les webhooks
stripe listen --forward-to localhost:3001/api/v1/webhooks/stripe
```

Copie le `whsec_xxx` dans `.env` :
```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

---

## 📞 Si tu as un problème

1. **Le lien ne fonctionne pas** :
   - Vérifie que tu es en mode TEST dans Stripe
   - Vérifie que tu as bien copié le lien complet

2. **Erreur "Payment link not configured"** :
   - Vérifie que tu as bien modifié `config/stripe.ts`
   - Vérifie qu'il n'y a pas de fautes de frappe dans les liens

3. **Le paiement ne passe pas** :
   - Utilise exactement la carte `4242 4242 4242 4242`
   - Assure-toi d'être en mode TEST

---

## 🚀 Prochaines étapes (Après les tests)

- [ ] Créer des Payment Links en mode LIVE pour la production
- [ ] Configurer les webhooks en production
- [ ] Personnaliser le checkout (logo, couleurs) dans Stripe Dashboard
- [ ] Ajouter un Customer Portal pour gérer les abonnements

---

**Vas-y, fais les 3 étapes et dis-moi si ça marche ! 🎯**
