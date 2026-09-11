// components/property/PropertyTypeTabs.jsx
export default function PropertyTypeTabs({ activeType, onChange }) {
  const options = [
    {
      id: 'rentals',
      label: 'Maisons en location',
      subtitle: 'Longue durée • Par mois',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      id: 'residences',
      label: 'Résidences meublées',
      subtitle: 'Courte durée • Par nuit',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V11m0 0h4" />
        </svg>
      ),
    },
    
  ];

  return (
    <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 sm:max-w-md mx-auto mb-8 shadow-inner">
      {options.map((option) => {
        const isActive = activeType === option.id;
        return (
          <button
            key={option.id}
            onClick={() => onChange(option.id)}
            className={`flex-1 flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-medium text-sm transition-all duration-200 select-none ${
              isActive
                ? 'bg-white text-rose-600 shadow-md transform scale-[1.01]'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
            }`}
          >
            <div className={isActive ? 'text-rose-500' : 'text-slate-400'}>
              {option.icon}
            </div>
            <div className="text-left">
              <div className="font-semibold leading-tight">{option.label}</div>
              <div className="text-[11px] font-normal text-slate-400 leading-tight hidden sm:block">
                {option.subtitle}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}