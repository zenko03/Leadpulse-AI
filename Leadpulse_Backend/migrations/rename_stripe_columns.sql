-- Migration pour renommer les colonnes Stripe dans la table workspaces
-- Cette migration renomme subscriptionId -> stripeSubscriptionId et customerId -> stripeCustomerId

ALTER TABLE workspaces 
RENAME COLUMN "subscriptionId" TO "stripeSubscriptionId";

ALTER TABLE workspaces 
RENAME COLUMN "customerId" TO "stripeCustomerId";
