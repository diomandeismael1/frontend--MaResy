import { useState, useMemo } from 'react';
import {
  Search,
  MapPin,
  Coins,
  DoorOpen,
  SlidersHorizontal,
  RotateCcw,
  X,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';

export default function PropertyFilterBar({
  isRental,
  filters,
  onFilterChange,
  onResetFilters,
  properties = [],
  totalResults = 0,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Thème selon le type (Rose pour résidences meublées, Bleu pour locations)
  const theme = isRental
    ? {
      accent: 'blue',
      primaryBg: 'bg-blue-600',
      primaryHover: 'hover:bg-blue-700',
      lightBg: 'bg-blue-50',
      lightBorder: 'border-blue-200',
      textAccent: 'text-blue-600',
      ring: 'focus:ring-blue-400',
      activePill: 'bg-blue-600 text-white shadow-sm shadow-blue-200',
      unitLabel: 'FCFA / mois',
    }
    : {
      accent: 'rose',
      primaryBg: 'bg-rose-500',
      primaryHover: 'hover:bg-rose-600',
      lightBg: 'bg-rose-50',
      lightBorder: 'border-rose-200',
      textAccent: 'text-rose-500',
      ring: 'focus:ring-rose-400',
      activePill: 'bg-rose-500 text-white shadow-sm shadow-rose-200',
      unitLabel: 'FCFA / nuit',
    };

  // Liste des localités disponibles issues des propriétés existantes + communes courantes
  const localities = useMemo(() => {
    const set = new Set();
    // Communes majeures de Côte d'Ivoire
    const defaultCommunes = [
      'Cocody',
      'Marcory',
      'Plateau',
      'Riviera',
      'Zone 4',
      'Yopougon',
      'Koumassi',
      'Treichville',
      'Bingerville',
      'Assinie',
      'Grand-Bassam',
    ];

    properties.forEach((p) => {
      if (p.locality && p.locality.trim()) set.add(p.locality.trim());
      if (p.quarter && p.quarter.trim()) set.add(p.quarter.trim());
      if (p.city && p.city.trim() && p.city.toLowerCase() !== 'abidjan') {
        set.add(p.city.trim());
      }
    });

    // Ajouter les communes populaires
    defaultCommunes.forEach((c) => set.add(c));

    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [properties]);

  // Options de nombre de pièces
  const roomOptions = [
    { id: 'all', label: 'Toutes' },
    { id: '1', label: '1 pièce (Studio)' },
    { id: '2', label: '2 pièces' },
    { id: '3', label: '3 pièces' },
    { id: '4', label: '4 pièces' },
    { id: '5+', label: '5 pièces et +' },
  ];

  // Presets de prix adaptés au type de logement
  const pricePresets = isRental
    ? [
      { label: 'Tous les prix', min: '', max: '' },
      { label: '< 150 000 F', min: '', max: '150000' },
      { label: '150k - 300k F', min: '150000', max: '300000' },
      { label: '300k - 600k F', min: '300000', max: '600000' },
      { label: '> 600 000 F', min: '600000', max: '' },
    ]
    : [
      { label: 'Tous les prix', min: '', max: '' },
      { label: '< 30 000 F', min: '', max: '30000' },
      { label: '30k - 60k F', min: '30000', max: '60000' },
      { label: '60k - 120k F', min: '60000', max: '120000' },
      { label: '> 120 000 F', min: '120000', max: '' },
    ];

  // Calcul du nombre de filtres actifs (hors recherche textuelle simple et tri par défaut)
  const activeFiltersCount = [
    Boolean(filters.locality && filters.locality !== 'all'),
    Boolean(filters.minPrice),
    Boolean(filters.maxPrice),
    Boolean(filters.rooms && filters.rooms !== 'all'),
  ].filter(Boolean).length;

  const hasAnyFilter =
    Boolean(filters.search) ||
    Boolean(filters.locality && filters.locality !== 'all') ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    Boolean(filters.rooms && filters.rooms !== 'all');

  const handlePricePreset = (min, max) => {
    onFilterChange({
      ...filters,
      minPrice: min,
      maxPrice: max,
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 mb-8 transition-all duration-300">
      {/* ── BARRE PRINCIPALE : Recherche, Localité, Pièces & Bouton Filtres ── */}
      <div className="flex flex-col lg:flex-row gap-3">
        {/* Champ de recherche texte libre */}
        <div className="relative flex-1">
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) =>
              onFilterChange({ ...filters, search: e.target.value })
            }
            placeholder={
              isRental
                ? 'Rechercher par mot-clé, titre, quartier...'
                : 'Rechercher une résidence, quartier, titre...'
            }
            className={`w-full border border-slate-200 rounded-2xl pl-11 pr-10 py-3 text-sm focus:outline-none focus:ring-2 ${theme.ring} transition-all`}
          />
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ ...filters, search: '' })}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
              title="Effacer la recherche"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sélecteur de Localité (Desktop/Tablette) */}
        <div className="relative min-w-[200px]">
          <div className="relative">
            <select
              value={filters.locality || 'all'}
              onChange={(e) =>
                onFilterChange({ ...filters, locality: e.target.value })
              }
              className={`w-full appearance-none border border-slate-200 rounded-2xl pl-10 pr-9 py-3 text-sm bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 ${theme.ring} cursor-pointer transition`}
            >
              <option value="all">Toutes les localités</option>
              {localities.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Sélecteur de Nombre de pièces rapide (Desktop/Tablette) */}
        <div className="relative min-w-[170px]">
          <div className="relative">
            <select
              value={filters.rooms || 'all'}
              onChange={(e) =>
                onFilterChange({ ...filters, rooms: e.target.value })
              }
              className={`w-full appearance-none border border-slate-200 rounded-2xl pl-10 pr-9 py-3 text-sm bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 ${theme.ring} cursor-pointer transition`}
            >
              <option value="all">Toutes pièces</option>
              <option value="1">1 pièce (Studio)</option>
              <option value="2">2 pièces</option>
              <option value="3">3 pièces</option>
              <option value="4">4 pièces</option>
              <option value="5+">5 pièces et +</option>
            </select>
            <DoorOpen className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Bouton pour basculer les filtres avancés (Prix, Tri, etc.) */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border text-sm font-semibold transition-all select-none ${showAdvanced || activeFiltersCount > 0
              ? `${theme.lightBg} ${theme.lightBorder} ${theme.textAccent}`
              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filtres</span>
          {activeFiltersCount > 0 && (
            <span
              className={`w-5 h-5 rounded-full ${theme.primaryBg} text-white text-[11px] font-bold flex items-center justify-center`}
            >
              {activeFiltersCount}
            </span>
          )}
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4 ml-0.5" />
          ) : (
            <ChevronDown className="w-4 h-4 ml-0.5" />
          )}
        </button>
      </div>

      {/* ── PANNEAU DÉPLIABLE : FILTRES AVANCÉS (PRIX, PIÈCES DÉTAILLÉES, TRI) ── */}
      {showAdvanced && (
        <div className="mt-5 pt-5 border-t border-slate-100 space-y-6 animate-fadeIn">
          {/* Section 1 : FILTRE DE PRIX */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Coins className={`w-4 h-4 ${theme.textAccent}`} />
                <span>Budget & Fourchette de prix ({theme.unitLabel})</span>
              </label>
              {(filters.minPrice || filters.maxPrice) && (
                <button
                  onClick={() =>
                    onFilterChange({ ...filters, minPrice: '', maxPrice: '' })
                  }
                  className="text-xs text-slate-400 hover:text-slate-600 transition underline"
                >
                  Effacer le prix
                </button>
              )}
            </div>

            {/* Raccourcis de prix (Chips) */}
            <div className="flex flex-wrap gap-2 mb-4">
              {pricePresets.map((preset) => {
                const isSelected =
                  String(filters.minPrice || '') === String(preset.min) &&
                  String(filters.maxPrice || '') === String(preset.max);
                return (
                  <button
                    key={preset.label}
                    onClick={() => handlePricePreset(preset.min, preset.max)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${isSelected
                        ? theme.activePill
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Inputs numériques personnalisés Min - Max */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Prix minimum
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    placeholder="Ex: 25 000"
                    value={filters.minPrice || ''}
                    onChange={(e) =>
                      onFilterChange({ ...filters, minPrice: e.target.value })
                    }
                    className={`w-full border border-slate-200 rounded-xl px-3 py-2 pr-14 text-sm font-medium focus:outline-none focus:ring-2 ${theme.ring} transition`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    FCFA
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Prix maximum
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    placeholder="Ex: 150 000"
                    value={filters.maxPrice || ''}
                    onChange={(e) =>
                      onFilterChange({ ...filters, maxPrice: e.target.value })
                    }
                    className={`w-full border border-slate-200 rounded-xl px-3 py-2 pr-14 text-sm font-medium focus:outline-none focus:ring-2 ${theme.ring} transition`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    FCFA
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2 : NOMBRE DE PIÈCES (Sélection par boutons) */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <DoorOpen className={`w-4 h-4 ${theme.textAccent}`} />
              <span>Nombre de pièces</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {roomOptions.map((opt) => {
                const isSelected =
                  (filters.rooms || 'all') === opt.id ||
                  (!filters.rooms && opt.id === 'all');
                return (
                  <button
                    key={opt.id}
                    onClick={() =>
                      onFilterChange({ ...filters, rooms: opt.id })
                    }
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${isSelected
                        ? theme.activePill
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3 : TRI DES RÉSULTATS */}
          <div className="pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-semibold text-slate-700">
                  Trier par :
                </span>
                <select
                  value={filters.sortBy || 'recent'}
                  onChange={(e) =>
                    onFilterChange({ ...filters, sortBy: e.target.value })
                  }
                  className={`border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 ${theme.ring} cursor-pointer`}
                >
                  <option value="recent">Plus récents d'abord</option>
                  <option value="price_asc">Prix croissant (du - cher)</option>
                  <option value="price_desc">Prix décroissant (du + cher)</option>
                  <option value="rooms_desc">Nombre de pièces (décroissant)</option>
                </select>
              </div>

              {/* Bouton Réinitialiser tous les filtres */}
              {hasAnyFilter && (
                <button
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 transition self-start sm:self-auto py-1 px-2 rounded-lg hover:bg-slate-100"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser tous les filtres</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── CHIPS DES FILTRES ACTIFS (Affichés dès qu'un filtre est appliqué) ── */}
      {hasAnyFilter && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">
            Filtres actifs :
          </span>

          {/* Filtre Recherche */}
          {filters.search && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium">
              <Search /> "{filters.search}"
              <button
                onClick={() => onFilterChange({ ...filters, search: '' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Localité */}
          {filters.locality && filters.locality !== 'all' && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl ${theme.lightBg} ${theme.textAccent} text-xs font-medium`}
            >
              {filters.locality}
              <button
                onClick={() => onFilterChange({ ...filters, locality: 'all' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Prix Min */}
          {filters.minPrice && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl ${theme.lightBg} ${theme.textAccent} text-xs font-medium`}
            >
              💰 Min : {Number(filters.minPrice).toLocaleString('fr-FR')} FCFA
              <button
                onClick={() => onFilterChange({ ...filters, minPrice: '' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Prix Max */}
          {filters.maxPrice && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl ${theme.lightBg} ${theme.textAccent} text-xs font-medium`}
            >
              💰 Max : {Number(filters.maxPrice).toLocaleString('fr-FR')} FCFA
              <button
                onClick={() => onFilterChange({ ...filters, maxPrice: '' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Pièces */}
          {filters.rooms && filters.rooms !== 'all' && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl ${theme.lightBg} ${theme.textAccent} text-xs font-medium`}
            >
              🛏️{' '}
              {filters.rooms === '5+'
                ? '5 pièces et +'
                : `${filters.rooms} pièce${Number(filters.rooms) > 1 ? 's' : ''}`}
              <button
                onClick={() => onFilterChange({ ...filters, rooms: 'all' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Bouton Tout effacer */}
          <button
            onClick={onResetFilters}
            className="text-xs text-rose-500 hover:text-rose-600 font-semibold ml-2 transition"
          >
            Tout effacer
          </button>
        </div>
      )}
    </div>
  );
}
