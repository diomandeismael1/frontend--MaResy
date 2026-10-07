// components/property/PropertyTypeTabs.jsx
import { House, Sparkles, Home, LandPlot } from 'lucide-react';
import HouseKeyIcon from '../../assets/HouseKeyIcon'
import HouseSaleTagIcon from '../../assets/HouseSaleTagIcon'
import HouseInvestmentIcon from '../../assets/HouseInvestmentIcon'

export default function PropertyTypeTabs({ activeType, onChange }) {
  const options = [
    {
      id: 'rentals',
      label: 'Location',
      fullLabel: 'Maisons en location',
      subtitle: 'Longue durée • Par mois',
      icon: <House className="w-5 h-5 shrink-0" />,
      activeText: 'text-blue-600',
      activeIcon: 'text-blue-500',
    },
    {
      id: 'residences',
      label: 'Meublés',
      fullLabel: 'Résidences meublées',
      subtitle: 'Courte durée • Par nuit',
      icon: <Sparkles className="w-5 h-5 shrink-0" />,
      activeText: 'text-rose-600',
      activeIcon: 'text-rose-500',
    },
    {
      id: 'sale_house',
      label: 'Vente',
      fullLabel: 'Vente Maison',
      subtitle: 'Achat • Villa, Duplex',
      icon: <HouseInvestmentIcon/>,
      activeText: 'text-emerald-600',
      activeIcon: 'text-emerald-500',
    },
    {
      id: 'lands',
      label: 'Terrains',
      fullLabel: 'Terrains',
      subtitle: 'Vente & Location • ACD, Baux',
      icon: <LandPlot className="w-5 h-5 shrink-0" />,
      activeText: 'text-amber-600',
      activeIcon: 'text-amber-500',
    },
  ];

  return (
    <div className="bg-slate-100 p-1.5 rounded-2xl flex md:grid md:grid-cols-4 gap-1.5 max-w-4xl mx-auto mb-8 shadow-inner items-center">
      {options.map((option) => {
        const isActive = activeType === option.id;

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            title={option.fullLabel}
            className={`flex items-center justify-center md:justify-start gap-2 py-2.5 px-3 rounded-xl font-medium text-sm transition-all duration-200 select-none ${
              isActive
                ? `bg-white ${option.activeText} shadow-md flex-1 md:flex-initial`
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50 flex-none md:flex-1'
            }`}
          >
            {/* Icône toujours affichée */}
            <div className={isActive ? option.activeIcon : 'text-slate-400'}>
              {option.icon}
            </div>

            {/* Label textuel :
                - Mobile (< md) : affiché UNIQUEMENT si isActive
                - Desktop (>= md) : toujours affiché pour tous les onglets
            */}
            <div
              className={`text-left whitespace-nowrap overflow-hidden transition-all duration-200 ${
                isActive ? 'block' : 'hidden md:block'
              }`}
            >
              <div className="font-semibold leading-tight text-xs sm:text-sm">
                <span className="md:hidden">{option.label}</span>
                <span className="hidden md:inline">{option.fullLabel}</span>
              </div>
              <div className="text-[11px] font-normal text-slate-400 leading-tight hidden lg:block">
                {option.subtitle}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}