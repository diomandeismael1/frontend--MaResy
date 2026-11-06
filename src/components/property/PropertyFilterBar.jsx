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
  FileText,
  Zap,
  Check,
  Maximize2,
  Building,
} from 'lucide-react';

export default function PropertyFilterBar({
  activeType = 'residences',
  isRental = false,
  filters,
  onFilterChange,
  onResetFilters,
  properties = [],
  totalResults = 0,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Normalisation du type actif (supporte activeType direct ou isRental)
  const resolvedType = activeType || (isRental ? 'rentals' : 'residences');
  const isLand = ['lands', 'sale_land', 'rent_land'].includes(resolvedType);
  const landMode = filters?.landMode || 'all'; // 'all' | 'sale_land' | 'rent_land'
  const isSaleHouse = resolvedType === 'sale_house';
  const isRentalMode = resolvedType === 'rentals';
  const isResidenceMode = resolvedType === 'residences';

  // Thème adaptatif selon le type de bien
  const theme = useMemo(() => {
    switch (resolvedType) {
      case 'lands':
      case 'sale_land':
        return {
          accent: 'amber',
          primaryBg: 'bg-amber-600',
          primaryHover: 'hover:bg-amber-700',
          lightBg: 'bg-amber-50',
          lightBorder: 'border-amber-200',
          textAccent: 'text-amber-600',
          ring: 'focus:ring-amber-400',
          activePill: 'bg-amber-600 text-white shadow-sm shadow-amber-200',
          unitLabel: 'Prix total du terrain (FCFA)',
          searchPlaceholder: 'Rechercher un terrain, commune, ACD, quartier...',
        };
      case 'sale_house':
        return {
          accent: 'emerald',
          primaryBg: 'bg-emerald-600',
          primaryHover: 'hover:bg-emerald-700',
          lightBg: 'bg-emerald-50',
          lightBorder: 'border-emerald-200',
          textAccent: 'text-emerald-600',
          ring: 'focus:ring-emerald-400',
          activePill: 'bg-emerald-600 text-white shadow-sm shadow-emerald-200',
          unitLabel: 'Prix total de vente (FCFA)',
          searchPlaceholder: 'Rechercher une maison, villa, duplex, quartier...',
        };
      case 'rentals':
        return {
          accent: 'blue',
          primaryBg: 'bg-blue-600',
          primaryHover: 'hover:bg-blue-700',
          lightBg: 'bg-blue-50',
          lightBorder: 'border-blue-200',
          textAccent: 'text-blue-600',
          ring: 'focus:ring-blue-400',
          activePill: 'bg-blue-600 text-white shadow-sm shadow-blue-200',
          unitLabel: 'Loyer mensuel (FCFA / mois)',
          searchPlaceholder: 'Rechercher par mot-clé, titre, quartier...',
        };
      case 'residences':
      default:
        return {
          accent: 'rose',
          primaryBg: 'bg-rose-500',
          primaryHover: 'hover:bg-rose-600',
          lightBg: 'bg-rose-50',
          lightBorder: 'border-rose-200',
          textAccent: 'text-rose-500',
          ring: 'focus:ring-rose-400',
          activePill: 'bg-rose-500 text-white shadow-sm shadow-rose-200',
          unitLabel: 'Tarif par nuitée (FCFA / nuit)',
          searchPlaceholder: 'Rechercher une résidence, quartier, titre...',
        };
    }
  }, [resolvedType]);

  // Liste des localités disponibles issues des propriétés existantes + communes courantes
  const localities = useMemo(() => {
    const set = new Set();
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
      'Songon',
      'Bassam',
      'Assinie',
      'Yamoussoukro',
    ];

    properties.forEach((p) => {
      if (p.locality && p.locality.trim()) set.add(p.locality.trim());
      if (p.quarter && p.quarter.trim()) set.add(p.quarter.trim());
      if (p.city && p.city.trim() && p.city.toLowerCase() !== 'abidjan') {
        set.add(p.city.trim());
      }
    });

    defaultCommunes.forEach((c) => set.add(c));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [properties]);

  // Options de nombre de pièces (résidences, locations, vente de maisons)
  const roomOptions = [
    { id: 'all', label: 'Toutes' },
    { id: '1', label: '1 pièce (Studio)' },
    { id: '2', label: '2 pièces' },
    { id: '3', label: '3 pièces' },
    { id: '4', label: '4 pièces' },
    { id: '5+', label: '5 pièces et +' },
  ];

  // Options de titre foncier / documents pour les terrains
  const deedOptions = [
    { id: 'all', label: 'Tous les documents' },
    { id: 'ACD', label: 'ACD (Arrêté de Concession Définitive)' },
    { id: 'Extrait Topo', label: 'Extrait Topographique' },
    { id: 'Attestation Villageoise', label: 'Attestation Villageoise' },
    { id: 'Certificat de Propriété', label: 'Certificat de Propriété Foncier (CPF)' },
    { id: 'Lettre d\'Attribution', label: 'Lettre d\'Attribution' },
  ];

  // Presets de prix adaptés au type de bien
  const pricePresets = useMemo(() => {
    if (isLand) {
      return [
        { label: 'Tous les prix', min: '', max: '' },
        { label: '< 15M F', min: '', max: '15000000' },
        { label: '15M - 35M F', min: '15000000', max: '35000000' },
        { label: '35M - 75M F', min: '35000000', max: '75000000' },
        { label: '> 75M F', min: '75000000', max: '' },
      ];
    }
    if (isSaleHouse) {
      return [
        { label: 'Tous les prix', min: '', max: '' },
        { label: '< 40M F', min: '', max: '40000000' },
        { label: '40M - 80M F', min: '40000000', max: '80000000' },
        { label: '80M - 150M F', min: '80000000', max: '150000000' },
        { label: '> 150M F', min: '150000000', max: '' },
      ];
    }
    if (isRentalMode) {
      return [
        { label: 'Tous les prix', min: '', max: '' },
        { label: '< 150 000 F', min: '', max: '150000' },
        { label: '150k - 300k F', min: '150000', max: '300000' },
        { label: '300k - 600k F', min: '300000', max: '600000' },
        { label: '> 600 000 F', min: '600000', max: '' },
      ];
    }
    // Résidences meublées (par nuit)
    return [
      { label: 'Tous les prix', min: '', max: '' },
      { label: '< 30 000 F', min: '', max: '30000' },
      { label: '30k - 60k F', min: '30000', max: '60000' },
      { label: '60k - 120k F', min: '60000', max: '120000' },
      { label: '> 120 000 F', min: '120000', max: '' },
    ];
  }, [isLand, isSaleHouse, isRentalMode]);

  // Presets de superficie (m²)
  const surfacePresets = [
    { label: 'Toutes superficies', min: '', max: '' },
    { label: '< 300 m²', min: '', max: '300' },
    { label: '300 - 600 m²', min: '300', max: '600' },
    { label: '600 - 1000 m²', min: '600', max: '1000' },
    { label: '> 1000 m²', min: '1000', max: '' },
  ];

  // Calcul du nombre de filtres actifs
  const activeFiltersCount = [
    Boolean(filters.locality && filters.locality !== 'all'),
    Boolean(filters.minPrice),
    Boolean(filters.maxPrice),
    !isLand && Boolean(filters.rooms && filters.rooms !== 'all'),
    (isLand || isSaleHouse) && Boolean(filters.minSurface),
    (isLand || isSaleHouse) && Boolean(filters.maxSurface),
    isLand && Boolean(filters.titleDeedType && filters.titleDeedType !== 'all'),
    isLand && Boolean(filters.isServiced && filters.isServiced !== 'all'),
  ].filter(Boolean).length;

  const hasAnyFilter =
    Boolean(filters.search) ||
    Boolean(filters.locality && filters.locality !== 'all') ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    (!isLand && Boolean(filters.rooms && filters.rooms !== 'all')) ||
    ((isLand || isSaleHouse) && (Boolean(filters.minSurface) || Boolean(filters.maxSurface))) ||
    (isLand && Boolean(filters.titleDeedType && filters.titleDeedType !== 'all')) ||
    (isLand && Boolean(filters.isServiced && filters.isServiced !== 'all'));

  const handlePricePreset = (min, max) => {
    onFilterChange({
      ...filters,
      minPrice: min,
      maxPrice: max,
    });
  };

  const handleSurfacePreset = (min, max) => {
    onFilterChange({
      ...filters,
      minSurface: min,
      maxSurface: max,
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-5 mb-8 transition-all duration-300">
      {/* ── BARRE PRINCIPALE : Recherche, Localité, Pièces / Titre & Bouton Filtres ── */}
      <div className="flex flex-col lg:flex-row gap-3">
        {/* Champ de recherche texte libre */}
        <div className="relative flex-1">
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) =>
              onFilterChange({ ...filters, search: e.target.value })
            }
            placeholder={theme.searchPlaceholder}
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

        {/* Sélecteur de Localité */}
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

        {/* ── CONDITIONNEL : Pour Terrain -> Type de Titre Foncier | Pour Logements -> Nombre de pièces ── */}
        {isLand ? (
          <div className="relative min-w-[220px]">
            <div className="relative">
              <select
                value={filters.titleDeedType || 'all'}
                onChange={(e) =>
                  onFilterChange({ ...filters, titleDeedType: e.target.value })
                }
                className={`w-full appearance-none border border-slate-200 rounded-2xl pl-10 pr-9 py-3 text-sm bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 ${theme.ring} cursor-pointer transition`}
              >
                {deedOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <FileText className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none" />
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        ) : (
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
        )}

        {/* Bouton pour basculer les filtres avancés */}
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

      {/* ── PANNEAU DÉPLIABLE : FILTRES AVANCÉS DYNAMIQUES ── */}
      {showAdvanced && (
        <div className="mt-5 pt-5 border-t border-slate-100 space-y-6 animate-fadeIn">
          {/* Section 1 : FILTRE DE PRIX / BUDGET */}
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
                    step={isLand || isSaleHouse ? "1000000" : "5000"}
                    placeholder={isLand || isSaleHouse ? "Ex: 20 000 000" : "Ex: 25 000"}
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
                    step={isLand || isSaleHouse ? "1000000" : "5000"}
                    placeholder={isLand || isSaleHouse ? "Ex: 100 000 000" : "Ex: 150 000"}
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

          {/* ── Section 2 : SPÉCIFIQUE TERRAINS (SUPERFICIE & VIABILISATION) ── */}
          {isLand && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-amber-600" />
                    <span>Superficie du terrain (m²)</span>
                  </label>
                  {(filters.minSurface || filters.maxSurface) && (
                    <button
                      onClick={() =>
                        onFilterChange({ ...filters, minSurface: '', maxSurface: '' })
                      }
                      className="text-xs text-slate-400 hover:text-slate-600 transition underline"
                    >
                      Effacer superficie
                    </button>
                  )}
                </div>

                {/* Presets superficie */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {surfacePresets.map((preset) => {
                    const isSelected =
                      String(filters.minSurface || '') === String(preset.min) &&
                      String(filters.maxSurface || '') === String(preset.max);
                    return (
                      <button
                        key={preset.label}
                        onClick={() => handleSurfacePreset(preset.min, preset.max)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${isSelected
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                          }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Surface minimum
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        placeholder="Ex: 400"
                        value={filters.minSurface || ''}
                        onChange={(e) =>
                          onFilterChange({ ...filters, minSurface: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 pr-12 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        m²
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Surface maximum
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        placeholder="Ex: 1000"
                        value={filters.maxSurface || ''}
                        onChange={(e) =>
                          onFilterChange({ ...filters, maxSurface: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 pr-12 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        m²
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Viabilisation */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span>Viabilisation (Eau & Électricité)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: 'Tous les terrains' },
                    { id: 'true', label: 'Viabilisé (Eau / Élec disponibles)' },
                    { id: 'false', label: 'Non viabilisé' },
                  ].map((opt) => {
                    const isSelected = (filters.isServiced || 'all') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() =>
                          onFilterChange({ ...filters, isServiced: opt.id })
                        }
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${isSelected
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                          }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Section 2b : NOMBRE DE PIÈCES & SUPERFICIE (POUR VENTE MAISON & LOGEMENTS) ── */}
          {!isLand && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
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

              {/* Si vente de maison : filtre superficie optionnel */}
              {isSaleHouse && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <Maximize2 className="w-4 h-4 text-emerald-600" />
                      <span>Superficie de la maison (m²)</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                    <div>
                      <input
                        type="number"
                        min="0"
                        placeholder="Surface min (ex: 150 m²)"
                        value={filters.minSurface || ''}
                        onChange={(e) =>
                          onFilterChange({ ...filters, minSurface: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        min="0"
                        placeholder="Surface max (ex: 500 m²)"
                        value={filters.maxSurface || ''}
                        onChange={(e) =>
                          onFilterChange({ ...filters, maxSurface: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Section 3 : TRI DES RÉSULTATS ── */}
          <div className="pt-2 border-t border-slate-100">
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
                  {(isLand || isSaleHouse) && (
                    <option value="surface_desc">Superficie (m² décroissant)</option>
                  )}
                  {!isLand && (
                    <option value="rooms_desc">Nombre de pièces (décroissant)</option>
                  )}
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

      {/* ── CHIPS DES FILTRES ACTIFS ── */}
      {hasAnyFilter && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">
            Filtres actifs :
          </span>

          {/* Filtre Recherche */}
          {filters.search && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium">
              <Search className="w-3 h-3 text-slate-400" /> "{filters.search}"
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
              <MapPin className="w-3 h-3" /> {filters.locality}
              <button
                onClick={() => onFilterChange({ ...filters, locality: 'all' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Titre Foncier (Terrains) */}
          {isLand && filters.titleDeedType && filters.titleDeedType !== 'all' && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200"
            >
              <FileText className="w-3 h-3" /> Titre: {filters.titleDeedType}
              <button
                onClick={() => onFilterChange({ ...filters, titleDeedType: 'all' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Viabilisé (Terrains) */}
          {isLand && filters.isServiced && filters.isServiced !== 'all' && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200"
            >
              <Zap className="w-3 h-3" /> {filters.isServiced === 'true' ? 'Viabilisé' : 'Non viabilisé'}
              <button
                onClick={() => onFilterChange({ ...filters, isServiced: 'all' })}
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
              <Coins className="w-3 h-3" /> Min : {Number(filters.minPrice).toLocaleString('fr-FR')} FCFA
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
              <Coins className="w-3 h-3" /> Max : {Number(filters.maxPrice).toLocaleString('fr-FR')} FCFA
              <button
                onClick={() => onFilterChange({ ...filters, maxPrice: '' })}
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Superficie Min / Max */}
          {(filters.minSurface || filters.maxSurface) && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl ${theme.lightBg} ${theme.textAccent} text-xs font-medium`}
            >
              <Maximize2 className="w-3 h-3" /> Superficie :{' '}
              {filters.minSurface ? `${filters.minSurface} m²` : '0 m²'} -{' '}
              {filters.maxSurface ? `${filters.maxSurface} m²` : 'illimité'}
              <button
                onClick={() =>
                  onFilterChange({ ...filters, minSurface: '', maxSurface: '' })
                }
                className="hover:text-red-500 ml-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {/* Filtre Pièces (non terrain) */}
          {!isLand && filters.rooms && filters.rooms !== 'all' && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl ${theme.lightBg} ${theme.textAccent} text-xs font-medium`}
            >
              <DoorOpen className="w-3 h-3" />{' '}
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
