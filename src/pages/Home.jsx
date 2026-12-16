import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { Map, Building, RotateCcw, ChevronLeft, ChevronRight, LayoutGrid, Zap, PlusCircle, ShieldCheck } from 'lucide-react';

// Composants unifiés
import UnifiedPropertyMap from '../components/property/UnifiedPropertyMap';
import PropertyCard from '../components/property/PropertyCard';
import PropertyTypeTabs from '../components/property/PropertyTypeTabs';
import PropertyFilterBar from '../components/property/PropertyFilterBar';

// Redux & Helpers métier
import { fetchProperties } from '../features/properties/propertiesSlice';
import {
  getPropertyPrice,
  getPropertySpecs,
  normalizeListingType,
} from '../utils/propertyHelpers';
import useSeo from '../hooks/useSeo';

const ITEMS_PER_PAGE = 8;

const INITIAL_FILTERS = {
  search: '',
  locality: 'all',
  minPrice: '',
  maxPrice: '',
  rooms: 'all',
  minSurface: '',
  maxSurface: '',
  titleDeedType: 'all',
  isServiced: 'all',
  sortBy: 'recent',
  landMode: 'all', // Onglet Terrains : 'all' | 'sale_land' | 'rent_land'
};

// Onglets regroupant plusieurs listing_type côté API
const TAB_LISTING_TYPES = {
  lands: 'sale_land,rent_land',
};

// Sous-filtres de l'onglet Terrains
const LAND_MODES = [
  { id: 'all', label: 'Tous les terrains' },
  { id: 'sale_land', label: 'À vendre' },
  { id: 'rent_land', label: 'En location' },
];

// Titres dynamiques selon l'onglet
const HEADER_CONFIG = {
  rentals: {
    title: 'Maisons & Appartements en location',
    singular: 'logement',
    plural: 'logements',
  },
  residences: {
    title: 'Résidences meublées',
    singular: 'résidence',
    plural: 'résidences',
  },
  sale_house: {
    title: 'Maisons & Villas en Vente',
    singular: 'maison à vendre',
    plural: 'maisons à vendre',
  },
  lands: {
    title: 'Vente et location de terrains',
    singular: 'terrain',
    plural: 'terrains',
  },
  sale_land: {
    title: 'Terrains & Parcelles à Vendre',
    singular: 'terrain à vendre',
    plural: 'terrains à vendre',
  },
  rent_land: {
    title: 'Location de Terrains',
    singular: 'terrain en location',
    plural: 'terrains en location',
  },
};

export default function Home() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  // Résolution du paramètre ?type= (utilisé par les liens du Footer)
  const resolveTabFromParam = (rawType) => {
    const t = String(rawType || '').toLowerCase();
    if (t === 'residence' || t === 'residences') return 'residences';
    if (t === 'rental' || t === 'rentals') return 'rentals';
    if (t === 'sale_house') return 'sale_house';
    if (t === 'sale_land' || t === 'rent_land' || t === 'lands') return 'lands';
    return null;
  };

  // Navigation par catégorie & mode de vue
  const [propertyType, setPropertyType] = useState(
    () => resolveTabFromParam(searchParams.get('type')) || 'rentals'
  );
  const [view, setView] = useState('list');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    const rawType = searchParams.get('type');
    const resolved = resolveTabFromParam(rawType);
    if (resolved) {
      setPropertyType(resolved);
      if (rawType === 'sale_land' || rawType === 'rent_land') {
        setFilters((prev) => ({ ...prev, landMode: rawType }));
      } else if (resolved === 'lands') {
        setFilters((prev) => ({ ...prev, landMode: 'all' }));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [searchParams]);

  useSeo({
    title: null,
    description:
      "IMOYA — Première plateforme immobilière en Côte d'Ivoire. Résidences meublées, locations d'appartements et villas, achat et vente de terrains sécurisés avec ACD à Abidjan et partout en CI.",
    canonicalPath: '/',
  });

  // État Redux unifié
  const { items = [], loading, error } = useSelector((state) => state.properties);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const isHostUser =
    isAuthenticated &&
    user &&
    ['residence_owner', 'rental_owner', 'agency', 'real_estate_company', 'seller', 'host', 'individual_host'].includes(
      user.role
    );
  const primaryCtaTo = isHostUser ? '/addproperty' : '/register/owner';
  const primaryCtaLabel = isHostUser ? 'Publier une nouvelle annonce' : 'Publier un bien gratuitement';

  // Synchronisation backend lors du changement d'onglet ou lors du rafraîchissement (pull-to-refresh)
  useEffect(() => {
    const loadProperties = () => {
      const apiType = TAB_LISTING_TYPES[propertyType] || normalizeListingType(propertyType);
      dispatch(fetchProperties({ listing_type: apiType }));
    };

    loadProperties();

    window.addEventListener('app:refresh', loadProperties);
    return () => window.removeEventListener('app:refresh', loadProperties);
  }, [dispatch, propertyType]);

  // Réinitialisation de la pagination lors des filtres
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, propertyType]);

  // Filtrage et tri mémoïsés exploitant les helpers unifiés
  const filteredProperties = useMemo(() => {
    if (!Array.isArray(items)) return [];

    return items
      .filter((p) => {
        if (!p) return false;
        const specs = getPropertySpecs(p);
        const price = getPropertyPrice(p);

        // 0. Sous-filtre Terrains (vente / location)
        if (
          propertyType === 'lands' &&
          filters.landMode !== 'all' &&
          normalizeListingType(p) !== filters.landMode
        ) {
          return false;
        }

        // 1. Recherche plein texte
        if (filters.search && filters.search.trim()) {
          const q = filters.search.toLowerCase().trim();
          const matches =
            p.title?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.city?.toLowerCase().includes(q) ||
            p.locality?.toLowerCase().includes(q) ||
            p.quarter?.toLowerCase().includes(q) ||
            p.address?.toLowerCase().includes(q) ||
            specs.titleDeed?.toLowerCase().includes(q);
          if (!matches) return false;
        }

        // 2. Filtre localité
        if (filters.locality && filters.locality !== 'all') {
          const loc = filtreters.locality.toLowerCase().trim();
          const matchesLoc =
            p.locality?.toLowerCase().includes(loc) ||
            p.quarter?.toLowerCase().includes(loc) ||
            p.city?.toLowerCase().includes(loc);
          if (!matchesLoc) return false;
        }

        // 3. Fourchette de prix unifiée
        if (filters.minPrice !== '' && Number(filters.minPrice) > price) return false;
        if (filters.maxPrice !== '' && Number(filters.maxPrice) < price) return false;

        // 4. Superficie
        if (specs.isLand || propertyType === 'sale_house') {
          const s = specs.surface || 0;
          if (filters.minSurface && s < Number(filters.minSurface)) return false;
          if (filters.maxSurface && s > Number(filters.maxSurface)) return false;
        }

        // 5. Nombre de pièces (habitations)
        if (!specs.isLand && filters.rooms && filters.rooms !== 'all') {
          const target = filters.rooms;
          const count = specs.rooms || specs.bedrooms || 1;
          if (target === '5+' ? count < 5 : count !== Number(target)) return false;
        }

        // 6. Spécificités terrains
        if (specs.isLand) {
          if (
            filters.titleDeedType &&
            filters.titleDeedType !== 'all' &&
            !specs.titleDeed?.toLowerCase().includes(filters.titleDeedType.toLowerCase())
          ) {
            return false;
          }
          if (
            filters.isServiced &&
            filters.isServiced !== 'all' &&
            specs.isServiced !== (filters.isServiced === 'true')
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        // 1. Les annonces boostées/sponsorisées passent toujours en tête
        const aBoost = a.is_boosted ? 1 : 0;
        const bBoost = b.is_boosted ? 1 : 0;
        if (aBoost !== bBoost) {
          return bBoost - aBoost;
        }

        // 2. Tri secondaire
        switch (filters.sortBy) {
          case 'price_asc':
            return getPropertyPrice(a) - getPropertyPrice(b);
          case 'price_desc':
            return getPropertyPrice(b) - getPropertyPrice(a);
          case 'surface_desc':
            return (getPropertySpecs(b).surface || 0) - (getPropertySpecs(a).surface || 0);
          case 'rooms_desc':
            return (getPropertySpecs(b).rooms || 0) - (getPropertySpecs(a).rooms || 0);
          case 'recent':
          default:
            return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        }
      });
  }, [items, filters, propertyType]);

  // Pagination calculée
  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / ITEMS_PER_PAGE));
  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProperties.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProperties, currentPage]);

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleTypeChange = (type) => {
    setPropertyType(type);
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerInfo = HEADER_CONFIG[propertyType] || HEADER_CONFIG.rentals;

  return (
    <>
      {/* ── SÉLECTEUR D'ONGLETS DE CATÉGORIES (TOUJOURS VISIBLE EN HAUT) ── */}
      <div
        className="sticky z-40 bg-surface/95 backdrop-blur-md border-b border-border-soft/80 shadow-xs"
        style={{ top: 'calc(5rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <PropertyTypeTabs activeType={propertyType} onChange={handleTypeChange} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-4 sm:py-6">

      {/* ── BANDEAU HERO & CTA PRINCIPAL CLAIR AU-DESSUS DE LA LIGNE DE FLOTTAISON ── */}
      <section
        aria-label="Appel à l'action principal"
        className="mb-6 rounded-2xl bg-gradient-to-r from-[#0E2E26] via-[#123C32] to-[#1A4E41] text-[#F8F6F0] border border-[#E5C78B]/30 px-4 py-4 sm:px-6 sm:py-5 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5C78B]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Annonces vérifiées en Côte d'Ivoire</span>
          </div>
          <p className="text-sm sm:text-base font-extrabold text-white leading-snug">
            Trouvez votre logement idéal ou louez/vendez votre bien sans intermédiaire caché.
          </p>
        </div>
        <Link
          to={primaryCtaTo}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5C78B] hover:bg-[#d9b873] text-[#0E2E26] font-extrabold text-xs sm:text-sm shadow-sm transition shrink-0 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          <span>{primaryCtaLabel}</span>
        </Link>
      </section>

      {/* ── EN-TÊTE & COMMUTATEUR LISTE / CARTE ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {headerInfo.title}
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            <span className="font-semibold text-slate-800">{filteredProperties.length}</span>{' '}
            {filteredProperties.length > 1 ? headerInfo.plural : headerInfo.singular} disponible
            {filteredProperties.length > 1 ? 's' : ''} selon vos critères
          </p>
        </div>

        {/* Sélecteur Vue Liste / Carte */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl shadow-inner self-stretch sm:self-auto justify-center">
          <button
            onClick={() => setView('list')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              view === 'list'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Liste</span>
          </button>
          <button
            onClick={() => setView('map')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              view === 'map'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Carte</span>
          </button>
        </div>
      </div>

      {/* ── SOUS-FILTRE TERRAINS : VENTE / LOCATION ── */}
      {propertyType === 'lands' && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {LAND_MODES.map((mode) => {
            const isActive = filters.landMode === mode.id;
            const count =
              mode.id === 'all'
                ? items.length
                : items.filter((p) => normalizeListingType(p) === mode.id).length;
            return (
              <button
                key={mode.id}
                id={`land-mode-${mode.id}`}
                onClick={() => setFilters((prev) => ({ ...prev, landMode: mode.id, minPrice: '', maxPrice: '' }))}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                  isActive
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300 hover:text-amber-700'
                }`}
              >
                <span>{mode.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── BARRE DE FILTRES DYNAMIQUE ── */}
      <PropertyFilterBar
        activeType={propertyType}
        filters={filters}
        onFilterChange={setFilters}
        onResetFilters={handleResetFilters}
        properties={items}
        totalResults={filteredProperties.length}
      />

      {/* ── ÉTATS DE CHARGEMENT ET ERREURS ── */}
      {loading && (
        <div className="text-center py-20 text-slate-400">
          <div className="w-10 h-10 border-3 border-slate-700 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="font-medium text-sm">Chargement des biens...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-6 text-center text-sm">
          {error}
        </div>
      )}

      {/* ── CONTENU PRINCIPAL : CARTE OU GRILLE ── */}
      {!loading && !error && (
        <>
          {view === 'map' ? (
            <div className="relative z-0">
              <UnifiedPropertyMap properties={filteredProperties} height="650px" />
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="text-center py-20 px-4 bg-slate-50/70 border border-dashed border-slate-200 rounded-3xl">
              <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400">
                <Building className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-1">Aucune annonce trouvée</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                Aucun bien ne correspond à vos filtres actuels. Essayez d'élargir votre recherche.
              </p>
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold shadow-sm transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réinitialiser les filtres</span>
              </button>
            </div>
          ) : (
            <>
              {/* ── SECTION EN VOGUE & À LA UNE ── */}
              {filteredProperties.filter((p) => p.is_boosted).length > 0 && currentPage === 1 && (
                <section className="mb-8 sm:mb-12 p-3 sm:p-8 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent rounded-2xl sm:rounded-3xl border border-amber-200/80 shadow-sm relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-sm sm:text-lg shadow-md shadow-amber-500/25 shrink-0">
                        <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                          <span>En vogue & À la Une</span>
                          <span className="text-[10px] sm:text-xs font-extrabold uppercase px-2 sm:px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs">
                            Sponsorisé
                          </span>
                        </h2>
                        <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                          Les annonces les plus en vue, recommandées et mises en avant par leurs propriétaires
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-amber-800 bg-amber-100/90 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-xl self-start sm:self-auto border border-amber-200">
                      {filteredProperties.filter((p) => p.is_boosted).length} bien{filteredProperties.filter((p) => p.is_boosted).length > 1 ? 's' : ''} en vedette
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    {filteredProperties
                      .filter((p) => p.is_boosted)
                      .map((p) => (
                        <PropertyCard key={`boosted-${p.id}`} property={p} />
                      ))}
                  </div>
                </section>
              )}

              {/* Grille d'annonces */}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-3 sm:mb-4">
                  {filteredProperties.filter((p) => p.is_boosted).length > 0
                    ? "Toutes les annonces"
                    : "Annonces disponibles"}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                  {paginatedProperties.map((p) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              </div>

              {/* ── PAGINATION NUMÉROTÉE ── */}
              {totalPages > 1 && (
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6">
                  <p className="text-sm text-slate-500">
                    Affichage de{' '}
                    <span className="font-semibold text-slate-700">
                      {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                    </span>{' '}
                    à{' '}
                    <span className="font-semibold text-slate-700">
                      {Math.min(currentPage * ITEMS_PER_PAGE, filteredProperties.length)}
                    </span>{' '}
                    sur{' '}
                    <span className="font-semibold text-slate-700">
                      {filteredProperties.length}
                    </span>{' '}
                    {headerInfo.plural}
                  </p>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      aria-label="Page précédente"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${
                          currentPage === page
                            ? 'bg-slate-900 text-white shadow-md'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      aria-label="Page suivante"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
      </div>
    </>
  );
}