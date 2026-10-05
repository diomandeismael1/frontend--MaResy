import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Sparkles,
  Building,
  Home,
  Trees,
  Tractor,
  ShieldAlert,
  CheckCircle2,
  Lock,
  ArrowRight,
  BadgeInfo,
} from 'lucide-react';
import {
  updateFormData,
  nextStep,
} from '../../../features/properties/myPropertiesSlice';

export default function WizardStepType() {
  const dispatch = useDispatch();
  const { formData } = useSelector((state) => state.myProperties);
  const currentUser = useSelector((state) => state.auth.user);

  const userRole = currentUser?.role || 'individual_host';

  // Seuls les rôles 'agency' et 'real_estate_company' (et 'seller') peuvent publier vente et location de terrain
  const isAgencyOrCompany = ['agency', 'real_estate_company', 'seller'].includes(userRole);

  // Si l'utilisateur n'a pas les droits nécessaires, on réinitialise automatiquement sur 'residence'
  React.useEffect(() => {
    if (!isAgencyOrCompany && ['sale_house', 'sale_land', 'rent_land'].includes(formData.listing_type)) {
      dispatch(updateFormData({ listing_type: 'residence' }));
    }
  }, [isAgencyOrCompany, formData.listing_type, dispatch]);

  const LISTING_TYPES = [
    {
      id: 'residence',
      title: 'Résidence Meublée',
      badge: 'Location courte durée',
      badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
      icon: Sparkles,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200',
      description:
        'Appartement ou villa tout équipé, loué à la nuitée pour vacances, missions ou courts séjours.',
      pricingLabel: 'Tarification par nuitée (FCFA)',
      allowed: true,
    },
    {
      id: 'rental',
      title: 'Location Longue Durée',
      badge: 'Bail résidentiel',
      badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      icon: Building,
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      description:
        'Maison ou appartement avec bail mensuel, conditions d’entrée (caution, avance) et état des lieux.',
      pricingLabel: 'Loyer mensuel (FCFA)',
      allowed: true,
    },
    {
      id: 'sale_house',
      title: 'Vente Maison / Villa',
      badge: 'Transaction vente',
      badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      icon: Home,
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      description:
        'Maison, villa basse, duplex ou immeuble mis en vente définitive avec titre de propriété certifié (ACD, TF).',
      pricingLabel: 'Prix de vente total (FCFA)',
      allowed: isAgencyOrCompany,
    },
    {
      id: 'sale_land',
      title: 'Terrain en Vente',
      badge: 'Foncier & Investissement',
      badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
      icon: Trees,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
      description:
        'Parcelle de terrain pour construction résidentielle ou commerciale, viabilisée ou à aménager.',
      pricingLabel: 'Prix de vente total ou au m²',
      allowed: isAgencyOrCompany,
    },
    {
      id: 'rent_land',
      title: 'Terrain en Location',
      badge: 'Bail commercial / agricole',
      badgeColor: 'bg-teal-100 text-teal-700 border-teal-200',
      icon: Tractor,
      iconBg: 'bg-teal-50 text-teal-600 border-teal-200',
      description:
        'Terrain nu pour exploitation commerciale, parking, logistique, événementiel ou projet agricole.',
      pricingLabel: 'Loyer mensuel ou annuel (FCFA)',
      allowed: isAgencyOrCompany,
    },
  ];

  const handleSelectType = (typeId, allowed) => {
    if (!allowed) return;
    dispatch(updateFormData({ listing_type: typeId }));
  };

  const handleContinue = () => {
    if (!formData.listing_type) return;
    const selected = LISTING_TYPES.find((item) => item.id === formData.listing_type);
    if (!selected || !selected.allowed) return;
    dispatch(nextStep());
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* En-tête de l'étape */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100 mb-3">
          Étape 1 sur 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
          Quel type de bien souhaitez-vous publier ?
        </h2>
        <p className="text-slate-500 text-sm sm:text-base mt-1.5">
          Choisissez la catégorie correspondant à votre annonce. Le formulaire s’adaptera sur mesure à votre bien.
        </p>
      </div>

      {/* Avertissement RBAC selon le rôle utilisateur */}
      {!isAgencyOrCompany ? (
        <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3.5 text-amber-900 shadow-sm">
          <BadgeInfo className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold text-amber-900">
              Profil Hôte Particulier actif
            </p>
            <p className="text-amber-700 mt-0.5 leading-relaxed">
              En tant qu’hôte particulier, vous pouvez publier des{' '}
              <strong className="text-amber-900">Résidences meublées (courte durée)</strong> et des{' '}
              <strong className="text-amber-900">Locations longue durée</strong>. La vente de biens (maisons ou terrains) et les baux fonciers nécessitent un compte certifié{' '}
              <strong>Agence Immobilière</strong> ou <strong>Société Immobilière</strong>.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-4 flex items-start gap-3.5 text-emerald-900 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold text-emerald-900">
              Profil Professionnel Actif ({userRole === 'agency' ? 'Agence Immobilière' : userRole === 'real_estate_company' ? 'Société Immobilière' : 'Vendeur / Agence'})
            </p>
            <p className="text-emerald-700 mt-0.5 leading-relaxed">
              Vous avez accès à l'ensemble des types de publications : <strong>Ventes de maisons</strong>, <strong>Ventes de terrains</strong>, <strong>Locations de terrains</strong>, ainsi que les <strong>Locations résidentielles</strong> et <strong>Résidences meublées</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Grille des types de biens */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LISTING_TYPES.map((item) => {
          const Icon = item.icon;
          const isSelected = formData.listing_type === item.id;
          const isAllowed = item.allowed;

          return (
            <div
              key={item.id}
              onClick={() => handleSelectType(item.id, isAllowed)}
              className={`relative rounded-3xl p-5 sm:p-6 transition-all border-2 text-left cursor-pointer select-none flex flex-col justify-between ${
                !isAllowed
                  ? 'bg-slate-50/80 border-slate-200/70 opacity-70 cursor-not-allowed'
                  : isSelected
                  ? 'bg-rose-50/50 border-rose-500 shadow-lg shadow-rose-100 ring-2 ring-rose-200/60 scale-[1.01]'
                  : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              {/* Badge & Lock / Checkmark */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${item.badgeColor}`}
                >
                  {item.badge}
                </span>

                {!isAllowed ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 border border-slate-300">
                    <Lock className="w-3 h-3 text-slate-500" />
                    Réservé aux agences/sociétés
                  </span>
                ) : isSelected ? (
                  <span className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                )}
              </div>

              {/* Icon & Title */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-3 rounded-2xl border ${item.iconBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">{item.pricingLabel}</p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Footer Indicator */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                {isAllowed ? (
                  <span
                    className={
                      isSelected ? 'text-rose-600 font-bold' : 'text-slate-400'
                    }
                  >
                    {isSelected ? 'Sélectionné pour la publication' : 'Cliquer pour sélectionner'}
                  </span>
                ) : (
                  <span className="text-slate-400 italic">
                    Nécessite le statut Agence / Société
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bouton de progression */}
      <div className="pt-4 flex items-center justify-end border-t border-slate-100">
        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
        >
          <span>Continuer vers la localisation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
