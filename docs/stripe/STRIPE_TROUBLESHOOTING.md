# 🔧 Stripe Payment Links - Guide de Dépannage

## 🚨 Problèmes Courants et Solutions

---

### ❌ Problème 1 : "Payment link not configured"

**Symptôme** :
```
Alert: "Payment system not configured. Please contact support."
Console: "Payment link not configured for plan: PRO"
```

**Cause** :
Les Payment Links ne sont pas configurés dans `config/stripe.ts`

**Solution** :
1. Ouvre `Leadpulse_Front/config/stripe.ts`
2. Vérifie que les liens ne contiennent pas "REPLACE"
3. Remplace par tes vrais Payment Links :
```typescript
export const STRIPE_PAYMENT_LINKS = {
  PRO: 'https://buy.stripe.com/test_xxxxx', // ← Ton vrai lien
  ENTERPRISE: 'https://buy.stripe.com/test_yyyyy', // ← Ton vrai lien
} as const;
```

---

### ❌ Problème 2 : Redirection ne fonctionne pas

**Symptôme** :
Rien ne se passe quand tu cliques sur "Upgrade to Pro"

**Cause** :
Erreur JavaScript ou import manquant

**Solution** :
1. Ouvre la console du navigateur (F12)
2. Vérifie les erreurs
3. Vérifie que le fichier `services/stripePaymentService.ts` existe
4. Vérifie que l'import dynamique fonctionne :
```typescript
import('../services/stripePaymentService')
  .then(({ stripePaymentService }) => {
    stripePaymentService.redirectToCheckout('PRO');
  })
  .catch((error) => {
    console.error('Error loading Stripe service:', error);
  });
```

---

### ❌ Problème 3 : "This payment link is no longer active"

**Symptôme** :
Message d'erreur sur la page Stripe Checkout

**Cause** :
Le Payment Link a été désactivé ou supprimé

**Solution** :
1. Va sur https://dashboard.stripe.com/test/payment-links
2. Vérifie que tes Payment Links sont "Active"
3. Si désactivés, réactive-les ou crée-en de nouveaux
4. Mets à jour `config/stripe.ts` avec les nouveaux liens

---

### ❌ Problème 4 : Carte de test refusée

**Symptôme** :
"Your card was declined" sur Stripe Checkout

**Cause** :
Mauvais numéro de carte ou mode Live activé

**Solution** :
1. **Vérifie le mode** : Tu dois être en mode TEST
   - Dashboard Stripe → Toggle "Test mode" en haut à droite
2. **Utilise la bonne carte** :
   ```
   Numéro : 4242 4242 4242 4242
   Date   : 12/34 (n'importe quelle date future)
   CVC    : 123 (n'importe quel code 3 chiffres)
   ```

---

### ❌ Problème 5 : Pas de redirection après paiement

**Symptôme** :
Reste sur la page Stripe après paiement réussi

**Cause** :
Success URL mal configurée dans le Payment Link

**Solution** :
1. Va sur https://dashboard.stripe.com/test/payment-links
2. Clique sur ton Payment Link
3. Vérifie la Success URL :
   ```
   http://localhost:5173/#/dashboard?payment=success&plan=pro
   ```
4. Si incorrecte, crée un nouveau Payment Link avec la bonne URL

---

### ❌ Problème 6 : Callback ne fonctionne pas

**Symptôme** :
Pas de message de succès après redirection

**Cause** :
Hook `useStripePaymentCallback` non ajouté au Dashboard

**Solution** :
1. Ouvre `Leadpulse_Front/components/Dashboard/Dashboard.tsx`
2. Ajoute le hook :
```typescript
import { useStripePaymentCallback } from '../../hooks/useStripePaymentCallback';

const Dashboard = () => {
  useStripePaymentCallback(); // ← Ajoute cette ligne
  
  // Rest of your component...
};
```

---

### ❌ Problème 7 : Webhook non reçu

**Symptôme** :
Plan utilisateur non mis à jour après paiement

**Cause** :
Webhooks non configurés ou Stripe CLI non actif

**Solution** :
1. **Vérifie que Stripe CLI est actif** :
```bash
stripe listen --forward-to localhost:3001/api/v1/webhooks/stripe
```

2. **Vérifie les logs** :
```bash
stripe logs tail
```

3. **Vérifie le webhook secret** dans `.env` :
```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

4. **Teste manuellement** :
```bash
stripe trigger checkout.session.completed
```

---

### ❌ Problème 8 : Erreur 500 sur webhook

**Symptôme** :
Erreur serveur quand Stripe envoie le webhook

**Cause** :
Erreur dans `payment.service.ts` ou base de données

**Solution** :
1. **Vérifie les logs backend** :
```bash
# Dans le terminal du backend
npm run start:dev
```

2. **Vérifie la signature** :
```typescript
const signature = request.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  body,
  signature,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

3. **Vérifie les métadonnées** :
```typescript
const workspaceId = session.metadata?.workspaceId;
const plan = session.metadata?.plan;
```

---

### ❌ Problème 9 : Plan non mis à jour en BDD

**Symptôme** :
Webhook reçu mais plan toujours FREE

**Cause** :
Erreur dans `handleCheckoutCompleted`

**Solution** :
1. **Vérifie les logs backend** pour voir l'erreur exacte
2. **Vérifie que QuotaService est disponible** :
```typescript
if (this.quotaService) {
  await this.quotaService.upgradePlan(workspaceId, plan);
}
```

3. **Vérifie la base de données** :
```sql
SELECT * FROM workspaces WHERE id = 'workspace_id';
```

---

### ❌ Problème 10 : Mode Test vs Live confusion

**Symptôme** :
Paiements test apparaissent en production ou vice-versa

**Cause** :
Mélange des clés Test et Live

**Solution** :
1. **En développement** :
   - Utilise `sk_test_xxxxx` dans `.env`
   - Crée Payment Links en mode TEST
   - Utilise cartes de test

2. **En production** :
   - Utilise `sk_live_xxxxx` dans `.env`
   - Crée Payment Links en mode LIVE
   - Utilise vraies cartes

---

## 🔍 Checklist de Diagnostic

Utilise cette checklist pour diagnostiquer un problème :

### Frontend
- [ ] `config/stripe.ts` contient les vrais Payment Links
- [ ] Les liens ne contiennent pas "REPLACE"
- [ ] `stripePaymentService.ts` existe et est correct
- [ ] `useStripePaymentCallback.ts` existe et est correct
- [ ] Le hook est ajouté dans Dashboard.tsx
- [ ] Pas d'erreurs dans la console (F12)

### Stripe Dashboard
- [ ] Mode TEST activé (pour développement)
- [ ] Payment Links créés et actifs
- [ ] Success URL correcte : `http://localhost:5173/#/dashboard?payment=success&plan=pro`
- [ ] Cancel URL correcte : `http://localhost:5173/#/dashboard?payment=cancelled`

### Backend
- [ ] `.env` contient `STRIPE_SECRET_KEY`
- [ ] `.env` contient `STRIPE_WEBHOOK_SECRET` (si webhooks activés)
- [ ] Backend tourne sans erreurs
- [ ] Endpoint `/api/v1/webhooks/stripe` accessible
- [ ] Stripe CLI actif (si webhooks en dev)

### Test
- [ ] Carte de test utilisée : `4242 4242 4242 4242`
- [ ] Date future : `12/34`
- [ ] CVC valide : `123`

---

## 📊 Logs à Vérifier

### Frontend (Console navigateur)
```javascript
// Succès
"Redirecting to Stripe Checkout for PRO plan"
"Payment successful! { plan: 'pro', sessionId: 'cs_test_...' }"

// Erreur
"Payment link not configured for plan: PRO"
"Error loading Stripe service: ..."
```

### Backend (Terminal)
```typescript
// Succès
"✅ Webhook received: checkout.session.completed"
"✅ Workspace upgraded to PRO"

// Erreur
"❌ Missing metadata in checkout session"
"❌ Failed to update workspace plan"
```

### Stripe Dashboard
- **Payments** → Voir si le paiement apparaît
- **Webhooks** → Voir si l'événement a été envoyé
- **Logs** → Voir les erreurs éventuelles

---

## 🆘 Besoin d'Aide Supplémentaire ?

### 1. Vérifie la Documentation
- `STRIPE_PAYMENT_LINKS_GUIDE.md` - Guide complet
- `STRIPE_TECHNICAL_DOCUMENTATION.md` - Doc technique
- `STRIPE_FLOW_DIAGRAM.md` - Diagramme du flow

### 2. Consulte Stripe
- [Documentation Payment Links](https://stripe.com/docs/payment-links)
- [Cartes de test](https://stripe.com/docs/testing)
- [Webhooks](https://stripe.com/docs/webhooks)

### 3. Utilise Stripe CLI
```bash
# Voir les événements en temps réel
stripe listen

# Voir les logs
stripe logs tail

# Tester un webhook
stripe trigger checkout.session.completed
```

---

## 💡 Conseils de Débogage

1. **Toujours vérifier la console** (F12) en premier
2. **Vérifier le mode TEST/LIVE** dans Stripe Dashboard
3. **Utiliser Stripe CLI** pour voir les webhooks en temps réel
4. **Vérifier les logs backend** pour les erreurs serveur
5. **Tester avec la carte 4242** pour éviter les refus
6. **Vérifier les URLs** de succès/annulation
7. **Vérifier que les services existent** avant de les importer

---

## ✅ Test de Validation Complet

Utilise ce test pour valider que tout fonctionne :

1. **Frontend** :
   - [ ] Page pricing charge sans erreur
   - [ ] Clic sur "Upgrade to Pro" redirige vers Stripe
   - [ ] URL Stripe contient `buy.stripe.com/test_`

2. **Stripe Checkout** :
   - [ ] Formulaire de paiement s'affiche
   - [ ] Produit correct affiché (Pro $49/mois)
   - [ ] Carte test acceptée
   - [ ] Redirection vers dashboard après paiement

3. **Callback** :
   - [ ] Message de succès affiché
   - [ ] URL nettoyée (pas de query params)
   - [ ] Page rechargée

4. **Webhook** (si configuré) :
   - [ ] Événement reçu dans backend
   - [ ] Plan mis à jour en BDD
   - [ ] Logs backend montrent succès

Si tous ces points sont ✅, ton intégration fonctionne parfaitement !
