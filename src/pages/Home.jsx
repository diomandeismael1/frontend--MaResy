import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropertiesMap from '../components/property/PropertiesMap';
import PropertyCard from '../components/property/PropertyCard';
import PropertyTypeTabs from '../components/property/PropertyTypeTabs';
import { fetchProperties } from '../features/properties/propertiesSlice';
import { fetchRentalProperties } from '../features/properties/myRentalPropertiesSlice';

export default function Home() {
  const dispatch = useDispatch();

  // Switch de type (residences vs rentals) et de vue (list vs map)
  const [propertyType, setPropertyType] = useState('residences'); // 'residences' | 'rentals'
  const [view, setView] = useState('list'); // 'list' | 'map'
  const [search, setSearch] = useState('');

  // Slices Redux
  const residencesState = useSelector((s) => s.properties);
  const rentalsState = useSelector((s) => s.myRentalProperties);

  // Détermination de la source de données active
  const isResidences = propertyType === 'residences';
  const currentData = isResidences ? residencesState.properties : rentalsState.properties;
  const loading = isResidences ? residencesState.loading : rentalsState.loading;
  const error = isResidences ? residencesState.error : rentalsState.error;

  // Chargement des données lors du changement d'onglet
  useEffect(() => {
    if (isResidences) {
      dispatch(fetchProperties());
    } else {
      dispatch(fetchRentalProperties());
    }
    console.log('Données chargées actuellement :', currentData)
  }, [dispatch, isResidences]);

  // Filtrage unifié
  const filteredProperties = (currentData || []).filter((p) => {
    const term = search.toLowerCase();
    return (
      p.city?.toLowerCase().includes(term) ||
      p.title?.toLowerCase().includes(term) ||
      p.address?.toLowerCase().includes(term) ||
      p.locality?.toLowerCase().includes(term) ||
      p.quarter?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Switcher de Type de Logement (UX Principale) */}
      <PropertyTypeTabs
        activeType={propertyType}
        onChange={(type) => {
          setPropertyType(type);
          setSearch(''); // Réinitialise la recherche au changement de catégorie
        }}
      />

      {/* Titre dynamique */}
      <div className="mb-6 text-center sm:text-left">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">
          {isResidences ? 'Résidences meublées' : 'Maisons & Appartements en location'}
        </h1>
        <p className="text-slate-400">
          {filteredProperties.length} {isResidences ? 'résidence' : 'logement'}
          {filteredProperties.length > 1 ? 's' : ''} disponible
          {filteredProperties.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Barre de recherche et Toggle Vue (Liste / Carte) */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-2xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-300 transition-all"
            placeholder={
              isResidences
                ? 'Rechercher une résidence par ville, quartier...'
                : 'Rechercher une maison/appartement à louer...'
            }
          />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
        </div>

        {/* Sélecteur Liste / Carte */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl self-start sm:self-auto">
          <button
            onClick={() => setView('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              view === 'list'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            ▦ Liste
          </button>
          <button
            onClick={() => setView('map')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              view === 'map'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            🗺 Carte
          </button>
        </div>
      </div>

      {/* Etats de chargement et erreurs */}
      {loading && (
        <div className="text-center py-16 text-slate-400">
          <div className="animate-spin text-4xl mb-3">⏳</div>
          <p>Chargement des offres en cours...</p>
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
            <PropertiesMap properties={filteredProperties} height="600px" />
          ) : filteredProperties.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
              <div className="text-5xl mb-3">🏚️</div>
              <p>Aucun résultat correspondant à votre recherche.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredProperties.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  isRental={!isResidences} // Permet à PropertyCard d'adapter l'affichage du prix (/nuit ou /mois)
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}