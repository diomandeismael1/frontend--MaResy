// components/property/PropertyTypeTabs.jsx
import { House, Sparkles, Home, LandPlot } from 'lucide-react';

export default function PropertyTypeTabs({ activeType, onChange }) {
  const options = [
    {
      id: 'rentals',
      label: 'Maisons en location',
      subtitle: 'Longue durée • Par mois',
      icon: <House className="w-5 h-5" />,
      activeText: 'text-blue-600',
      activeIcon: 'text-blue-500',
    },
    {
      id: 'residences',
      label: 'Résidences meublées',
      subtitle: 'Courte durée • Par nuit',
      icon: <Sparkles className="w-5 h-5" />,
      activeText: 'text-rose-600',
      activeIcon: 'text-rose-500',
    },
    {
      id: 'sale_house',
      label: 'Vente Maison',
      subtitle: 'Achat • Villa, Duplex',
      icon: <Home className="w-5 h-5" />,
      activeText: 'text-emerald-600',
      activeIcon: 'text-emerald-500',
    },
    {
      id: 'sale_land',
      label: 'Vente Terrain',
      subtitle: 'Parcelles • ACD, Lots',
      icon: <LandPlot className="w-5 h-5" />,
      activeText: 'text-amber-600',
      activeIcon: 'text-amber-500',
    },
  ];

  return (
    <div className="bg-slate-100 p-1.5 rounded-2xl grid grid-cols-2 md:grid-cols-4 gap-1.5 max-w-4xl mx-auto mb-8 shadow-inner">
      {options.map((option) => {
        const isActive = activeType === option.id;
        return (
          <button
            key={option.id}
            onClick={() => onChange(option.id)}
            className={`flex items-center justify-center sm:justify-start gap-2.5 py-3 px-3.5 rounded-xl font-medium text-sm transition-all duration-200 select-none ${
              isActive
                ? `bg-white ${option.activeText} shadow-md transform scale-[1.01]`
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
            }`}
          >
            <div className={isActive ? option.activeIcon : 'text-slate-400'}>
              {option.icon}
            </div>
            <div className="text-left">
              <div className="font-semibold leading-tight text-xs sm:text-sm">{option.label}</div>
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