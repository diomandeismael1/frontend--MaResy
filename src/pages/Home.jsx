import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Map, Building, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

// Cartes dédiées selon la catégorie
import PropertiesMap from '../components/property/PropertiesMap';
import RentalPropertiesMap from '../components/property/RentalPropertiesMap';

import PropertyCard from '../components/property/PropertyCard';
import PropertyTypeTabs from '../components/property/PropertyTypeTabs';
import PropertyFilterBar from '../components/property/PropertyFilterBar';

import { fetchProperties } from '../features/properties/propertiesSlice';

const ITEMS_PER_PAGE = 8; // Nombre d'éléments par page

export default function Home() {
  const dispatch = useDispatch();

  // Switch de type ('rentals' | 'residences' | 'sale_house' | 'sale_land' | 'rent_land') et vue ('list' | 'map')
  const [propertyType, setPropertyType] = useState('rentals');
  const [view, setView] = useState('list');

  // État de la pagination
  const [currentPage, setCurrentPage] = useState(1);

  // État des filtres complet
  const initialFilters = {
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
  };
  const [filters, setFilters] = useState(initialFilters);

  // Slice Redux unique centralisé pour toutes les annonces
  const propertiesState = useSelector((state) => state.properties);
  const { properties: currentData = [], loading, error } = propertiesState || {};

  const isRentals = propertyType === 'rentals';
  const isResidences = propertyType === 'residences';
  const isSaleHouse = propertyType === 'sale_house';
  const isSaleLand = propertyType === 'sale_land';
  const isRentLand = propertyType === 'rent_land';
  const isLand = isSaleLand || isRentLand;

  // Mapping des catégories UI vers la valeur enum attendue par le backend
  const getListingTypeParam = (type) => {
    switch (type) {
      case 'rentals':
        return 'rental';
      case 'residences':
        return 'residence';
      case 'rent_land':
        return 'rent_land';
      case 'sale_house':
        return 'sale_house';
      case 'sale_land':
        return 'sale_land';
      default:
        return type;
    }
  };

  // Chargement des données à chaque changement de type
  useEffect(() => {
    const listingType = getListingTypeParam(propertyType);
    dispatch(fetchProperties({ listing_type: listingType }));
  }, [dispatch, propertyType]);

  // Réinitialiser la page à 1 à chaque modification de filtres ou de catégorie
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, propertyType]);

  // Extraire le prix effectif selon le type
  const getPropertyPrice = (p, currentType) => {
    if (currentType === 'rentals' || currentType === 'rent_land') {
      return Number(
        p?.financials?.monthly_rent ??
          p?.monthly_rent ??
          p?.price_per_month ??
          p?.price ??
          0
      );
    }
    if (currentType === 'sale_house' || currentType === 'sale_land') {
      return Number(p?.price ?? 0);
    }
    // residences (courte durée)
    return Number(p?.price_per_night ?? p?.price ?? 0);
  };

  // Extraire le nombre de pièces
  const getPropertyRooms = (p, currentType) => {
    if (currentType === 'rentals') {
      if (p?.num_rooms) return Number(p.num_rooms);
      const bedrooms = Number(p?.bedrooms || 0);
      const livingRooms = Number(p?.living_rooms || 1);
      return bedrooms > 0 ? bedrooms + (livingRooms > 0 ? livingRooms : 0) : 1;
    }
    return Number(p?.rooms || p?.num_rooms || p?.bedrooms || 1);
  };

  // Filtrage mémoïsé
  const filteredProperties = useMemo(() => {
    if (!currentData || !Array.isArray(currentData)) return [];

    return currentData
      .filter((p) => {
        if (!p) return false;

        // 1. Recherche par mot-clé
        if (filters.search && filters.search.trim()) {
          const term = filters.search.toLowerCase().trim();
          const matchesSearch =
            p.title?.toLowerCase().includes(term) ||
            p.description?.toLowerCase().includes(term) ||
            p.city?.toLowerCase().includes(term) ||
            p.locality?.toLowerCase().includes(term) ||
            p.quarter?.toLowerCase().includes(term) ||
            p.address?.toLowerCase().includes(term) ||
            p.title_deed_type?.toLowerCase().includes(term);
          if (!matchesSearch) return false;
        }

        // 2. Filtre par Localité
        if (filters.locality && filters.locality !== 'all') {
          const loc = filters.locality.toLowerCase().trim();
          const matchesLocality =
            p.locality?.toLowerCase().includes(loc) ||
            p.quarter?.toLowerCase().includes(loc) ||
            p.city?.toLowerCase().includes(loc) ||
            p.address?.toLowerCase().includes(loc);
          if (!matchesLocality) return false;
        }

        // 3. Filtre par Prix (Min et Max)
        const price = getPropertyPrice(p, propertyType);
        if (filters.minPrice !== '' && filters.minPrice !== null && filters.minPrice !== undefined) {
          const min = Number(filters.minPrice);
          if (!isNaN(min) && price < min) return false;
        }
        if (filters.maxPrice !== '' && filters.maxPrice !== null && filters.maxPrice !== undefined) {
          const max = Number(filters.maxPrice);
          if (!isNaN(max) && price > max) return false;
        }

        // 4. Filtre par Superficie (Terrains & Maisons)
        if (isLand || isSaleHouse) {
          const surface = Number(p.surface_area || 0);
          if (filters.minSurface && !isNaN(Number(filters.minSurface))) {
            if (surface < Number(filters.minSurface)) return false;
          }
          if (filters.maxSurface && !isNaN(Number(filters.maxSurface))) {
            if (surface > Number(filters.maxSurface)) return false;
          }
        }

        // 5. Filtre par Nombre de pièces (ignoré pour les terrains)
        if (!isLand && filters.rooms && filters.rooms !== 'all') {
          const targetRooms = filters.rooms;
          const totalPieces = getPropertyRooms(p, propertyType);
          const bedrooms = Number(p?.bedrooms || p?.num_rooms || 0);

          if (targetRooms === '5+') {
            if (totalPieces < 5 && bedrooms < 5) return false;
          } else {
            const req = Number(targetRooms);
            const matchesPieces = totalPieces === req || bedrooms === req;
            if (!matchesPieces) return false;
          }
        }

        // 6. Filtres spécifiques Terrains (Titre Foncier & Viabilisation)
        if (isLand) {
          if (filters.titleDeedType && filters.titleDeedType !== 'all') {
            const deedMatch = (p.title_deed_type || '')
              .toLowerCase()
              .includes(filters.titleDeedType.toLowerCase());
            if (!deedMatch) return false;
          }

          if (filters.isServiced && filters.isServiced !== 'all') {
            const isTargetServiced = filters.isServiced === 'true';
            if (Boolean(p.is_serviced) !== isTargetServiced) return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        switch (filters.sortBy) {
          case 'price_asc':
            return getPropertyPrice(a, propertyType) - getPropertyPrice(b, propertyType);
          case 'price_desc':
            return getPropertyPrice(b, propertyType) - getPropertyPrice(a, propertyType);
          case 'surface_desc':
            return Number(b.surface_area || 0) - Number(a.surface_area || 0);
          case 'rooms_desc':
            return getPropertyRooms(b, propertyType) - getPropertyRooms(a, propertyType);
          case 'recent':
          default:
            return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        }
      });
  }, [currentData, filters, propertyType, isLand, isSaleHouse]);

  // Calcul du nombre de pages
  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / ITEMS_PER_PAGE));

  // Ajustement de la page si les filtres réduisent le nombre de résultats
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedProperties = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProperties.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProperties, currentPage]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
    setCurrentPage(1);
  };

  const handleTypeChange = (type) => {
    setPropertyType(type);
    setFilters(initialFilters);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // En-têtes adaptatifs selon le type sélectionné
  const headerInfo = useMemo(() => {
    switch (propertyType) {
      case 'sale_land':
        return {
          title: 'Terrains & Parcelles à Vendre',
          singular: 'terrain à vendre',
          plural: 'terrains à vendre',
        };
      case 'rent_land':
        return {
          title: 'Terrains en Location',
          singular: 'terrain en location',
          plural: 'terrains en location',
        };
      case 'sale_house':
        return {
          title: 'Maisons & Villas à Vendre',
          singular: 'maison à vendre',
          plural: 'maisons à vendre',
        };
      case 'residences':
        return {
          title: 'Résidences meublées',
          singular: 'résidence',
          plural: 'résidences',
        };
      case 'rentals':
      default:
        return {
          title: 'Maisons & Appartements en location',
          singular: 'logement',
          plural: 'logements',
        };
    }
  }, [propertyType]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ── BARRE D'ONGLETS COMPLÈTE ── */}
      <PropertyTypeTabs
        activeType={propertyType}
        onChange={handleTypeChange}
      />

      {/* Titre dynamique et Sélecteur de Vue */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            {headerInfo.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            <span className="font-semibold text-slate-700">
              {filteredProperties.length}
            </span>{' '}
            {filteredProperties.length > 1 ? headerInfo.plural : headerInfo.singular}{' '}
            disponible{filteredProperties.length > 1 ? 's' : ''} selon vos critères
          </p>
        </div>

        {/* Sélecteur Liste / Carte */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl shadow-inner self-stretch sm:self-auto justify-center">
          <button
            onClick={() => setView('list')}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              view === 'list'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <span>▦</span>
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

      {/* ── BARRE DE FILTRE COMPLÈTE ET ADAPTATIVE ── */}
      <PropertyFilterBar
        activeType={propertyType}
        isRental={isRentals}
        filters={filters}
        onFilterChange={setFilters}
        onResetFilters={handleResetFilters}
        properties={currentData || []}
        totalResults={filteredProperties.length}
      />

      {/* États de chargement et erreurs */}
      {loading && (
        <div className="text-center py-20 text-slate-400">
          <div className="animate-spin text-4xl mb-3">⏳</div>
          <p className="font-medium">Chargement des annonces en cours...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-6 text-center">
          {error}
        </div>
      )}

      {/* Affichage des résultats */}
      {!loading && !error && (
        <>
          {view === 'map' ? (
            <div className="rounded-3xl overflow-hidden shadow-lg border border-slate-200">
              {isRentals ? (
                <RentalPropertiesMap
                  properties={filteredProperties}
                  height="650px"
                />
              ) : (
                <PropertiesMap
                  properties={filteredProperties}
                  height="650px"
                />
              )}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="text-center py-20 px-4 bg-slate-50/70 border border-dashed border-slate-200 rounded-3xl">
              <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-2xl shadow-sm flex items-center justify-center text-3xl text-slate-400">
                <Building className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-1">
                Aucune annonce trouvée
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                Aucun bien ne correspond à vos filtres actuels. Essayez d'élargir votre recherche ou de réinitialiser les filtres.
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
              {/* Grille d'annonces paginée */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {paginatedProperties.map((p) => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    isRental={isRentals}
                  />
                ))}
              </div>

              {/* ── BARRE DE PAGINATION ── */}
              {totalPages > 1 && (
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6">
                  {/* Info compteur */}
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

                  {/* Boutons numérotés */}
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
                            ? 'bg-slate-900 text-white shadow-md shadow-slate-200'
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
  );
}