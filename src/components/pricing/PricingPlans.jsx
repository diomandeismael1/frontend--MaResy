import React from 'react';
import SubscriptionPlans from '../subscription/SubscriptionPlans';

/**
 * Composant de Tarification IMOYA (PricingPlans)
 * Affiche la grille tarifaire (Gratuit, Starter/Hôte Pro, Business/Agence)
 * avec quotas d'annonces actives, boosts de 7 jours et tooltips explicatifs.
 */
export default function PricingPlans(props) {
  return <SubscriptionPlans {...props} />;
}

