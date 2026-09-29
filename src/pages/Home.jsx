import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Map, Building, RotateCcw } from 'lucide-react';

// Cartes dédiées selon la catégorie
import PropertiesMap from '../components/property/PropertiesMap';
import RentalPropertiesMap from '../components/property/RentalPropertiesMap';

import PropertyCard from '../components/property/PropertyCard';
import PropertyTypeTabs from '../components/property/PropertyTypeTabs';
import PropertyFilterBar from '../components/property/PropertyFilterBar';

import { fetchProperties } from '../features/properties/propertiesSlice';
import { fetchRentalProperties } from '../features/properties/myRentalPropertiesSlice';

export default function Home() {
  const dispatch = useDispatch();

  // Switch de type ('residences' | 'rentals') et de vue ('list' | 'map')
  const [propertyType, setPropertyType] = useState('rentals');
  const [view, setView] = useState('list');

  // État des filtres : Recherche, Localité, Prix Min/Max, Pièces, Tri
  const initialFilters = {
    search: '',
    locality: 'all',
    minPrice: '',
    maxPrice: '',
    rooms: 'all',
    sortBy: 'recent',
  };
  const [filters, setFilters] = useState(initialFilters);

  // Slices Redux
  const residencesState = useSelector((s) => s.properties);
  const rentalsState = useSelector((s) => s.myRentalProperties || s.rentals);

  const isResidences = propertyType === 'residences';
  const currentData = isResidences
    ? residencesState?.properties
    : rentalsState?.rentalProperties || rentalsState?.properties;
  const loading = isResidences ? residencesState?.loading : rentalsState?.loading;
  const error = isResidences ? residencesState?.error : rentalsState?.error;

  // Chargement des données lors du changement de type
  useEffect(() => {
    if (isResidences) {
      dispatch(fetchProperties());
    } else {
      dispatch(fetchRentalProperties());
    }
  }, [dispatch, isResidences]);

  // Helpers pour extraire le prix et les pièces selon le type de bien
  const getPropertyPrice = (p, isRentalMode) => {
    if (isRentalMode) {
      return Number(
        p?.financials?.monthly_rent ??
          p?.monthly_rent ??
          p?.price_per_month ??
          0
      );
    }
    return Number(p?.price_per_night ?? p?.price ?? 0);
  };

  const getPropertyRooms = (p, isRentalMode) => {
    if (isRentalMode) {
      if (p?.num_rooms) return Number(p.num_rooms);
      const bedrooms = Number(p?.bedrooms || 0);
      const livingRooms = Number(p?.living_rooms || 1);
      return bedrooms > 0 ? bedrooms + (livingRooms > 0 ? livingRooms : 0) : 1;
    }
    return Number(p?.num_rooms || (p?.max_guests ? Math.ceil(p.max_guests / 2) : 1));
  };

  // Filtrage combiné : Mot-clé, Localité, Prix Min/Max, Nombre de pièces & Tri
  const filteredProperties = useMemo(() => {
    if (!currentData || !Array.isArray(currentData)) return [];

    return currentData
      .filter((p) => {
        if (!p) return false;

        // 1. Recherche par mot-clé (Titre, description, adresse, etc.)
        if (filters.search && filters.search.trim()) {
          const term = filters.search.toLowerCase().trim();
          const matchesSearch =
            p.title?.toLowerCase().includes(term) ||
            p.description?.toLowerCase().includes(term) ||
            p.city?.toLowerCase().includes(term) ||
            p.locality?.toLowerCase().includes(term) ||
            p.quarter?.toLowerCase().includes(term) ||
            p.address?.toLowerCase().includes(term);
          if (!matchesSearch) return false;
        }

        // 2. Filtre par Localité (Commune / Quartier / Ville)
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
        const price = getPropertyPrice(p, !isResidences);
        if (
          filters.minPrice !== '' &&
          filters.minPrice !== null &&
          filters.minPrice !== undefined
        ) {
          const min = Number(filters.minPrice);
          if (!isNaN(min) && price < min) return false;
        }
        if (
          filters.maxPrice !== '' &&
          filters.maxPrice !== null &&
          filters.maxPrice !== undefined
        ) {
          const max = Number(filters.maxPrice);
          if (!isNaN(max) && price > max) return false;
        }

        // 4. Filtre par Nombre de pièces
        if (filters.rooms && filters.rooms !== 'all') {
          const targetRooms = filters.rooms;
          const totalPieces = getPropertyRooms(p, !isResidences);
          const bedrooms = Number(p?.bedrooms || p?.num_rooms || 0);

          if (targetRooms === '5+') {
            if (totalPieces < 5 && bedrooms < 5) return false;
          } else {
            const req = Number(targetRooms);
            // Correspondance intelligente : total pièces (salon+chambres) OU nombre de chambres
            const matchesPieces = totalPieces === req || bedrooms === req;
            if (!matchesPieces) return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        switch (filters.sortBy) {
          case 'price_asc':
            return (
              getPropertyPrice(a, !isResidences) -
              getPropertyPrice(b, !isResidences)
            );
          case 'price_desc':
            return (
              getPropertyPrice(b, !isResidences) -
              getPropertyPrice(a, !isResidences)
            );
          case 'rooms_desc':
            return (
              getPropertyRooms(b, !isResidences) -
              getPropertyRooms(a, !isResidences)
            );
          case 'recent':
          default:
            return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        }
      });
  }, [currentData, filters, isResidences]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const handleTypeChange = (type) => {
    setPropertyType(type);
    setFilters(initialFilters);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Switcher de Type de Logement (Locations vs Résidences) */}
      <PropertyTypeTabs
        activeType={propertyType}
        onChange={handleTypeChange}
      />

      {/* Titre dynamique et Sélecteur de Vue */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            {isResidences
              ? 'Résidences meublées'
              : 'Maisons & Appartements en location'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            <span className="font-semibold text-slate-700">
              {filteredProperties.length}
            </span>{' '}
            {isResidences ? 'résidence' : 'logement'}
            {filteredProperties.length > 1 ? 's' : ''} disponible
            {filteredProperties.length > 1 ? 's' : ''} selon vos critères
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

      {/* ── BARRE DE FILTRE COMPLÈTE (PRIX, LOCALITÉ, PIÈCES, RECHERCHE) ── */}
      <PropertyFilterBar
        isRental={!isResidences}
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
          <p className="font-medium">Chargement des logements en cours...</p>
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
              {isResidences ? (
                <PropertiesMap properties={filteredProperties} height="650px" />
              ) : (
                <RentalPropertiesMap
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
                Aucun logement trouvé
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                Aucune offre ne correspond à vos filtres actuels (prix,
                localité, ou nombre de pièces). Essayez d'élargir votre recherche.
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProperties.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  isRental={!isResidences}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}