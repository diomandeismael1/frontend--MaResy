// // src/pages/Home.jsx
// import { useState } from 'react';
// import PropertiesMap  from '../components/property/PropertiesMap';
// import PropertyCard   from '../components/property/PropertyCard';
// import { useSelector } from 'react-redux';

// import { fetchProperties } from '../features/properties/propertiesSlice';

// export default function Home() {
//   const { items } = useSelector((s) => s.properties);
//   console.log('items', items);
//   // Bascule entre vue liste et vue carte
//   const [view, setView] = useState('list'); // 'list' | 'map'

//   return (
//     <div className="max-w-6xl mx-auto px-4 py-8">

//       {/* Titre */}
//       <div className="mb-6">
//         <h1 className="text-3xl font-bold text-slate-800 mb-1">
//           Trouvez votre séjour idéal
//         </h1>
//         <p className="text-slate-400">
//           {items.length} logement{items.length > 1 ? 's' : ''} disponible{items.length > 1 ? 's' : ''} 
//         </p>
//       </div>

//       {/* Barre de recherche */}
//       <div className="mb-6">
//         <input
//           className="w-full border border-slate-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-300"
//           placeholder="Rechercher par ville, quartier, adresse..."
//         />
//       </div>

//       {/* Sélecteur de vue */}
//       <div className="flex items-center gap-2 mb-6">
//         <button
//           onClick={() => setView('list')}
//           className={`
//             flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
//             ${view === 'list'
//               ? 'bg-rose-500 text-white shadow-sm'
//               : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'}
//           `}
//         >
//           ▦ Liste
//         </button>
//         <button
//           onClick={() => setView('map')}
//           className={`
//             flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
//             ${view === 'map'
//               ? 'bg-rose-500 text-white shadow-sm'
//               : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'}
//           `}
//         >
//           🗺 Carte
//         </button>
//       </div>

//       {/* Vue Carte */}
//       {view === 'map' && (
//         <PropertiesMap height="600px" />
//       )}

//       {/* Vue Liste */}
//       {view === 'list' && (
//         items.length === 0 ? (
//           <div className="text-center py-20 text-slate-400">
//             <div className="text-5xl mb-3">🔍</div>
//             <p>Aucun logement trouvé</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
//             {items.map((p) => <PropertyCard key={p.id} property={p} />)}
//           </div>
//         )
//       )}
//     </div>
//   );
// }


import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropertiesMap from '../components/property/PropertiesMap';
import PropertyCard from '../components/property/PropertyCard';
import { fetchProperties } from '../features/properties/propertiesSlice';

export default function Home() {
  const dispatch = useDispatch();
  
  // ✅ On extrait "properties" (au lieu de items), loading et error
  const { properties, loading, error } = useSelector((s) => s.properties);
  
  // Gestion de la bascule liste/carte et de la recherche
  const [view, setView] = useState('list'); // 'list' | 'map'
  const [search, setSearch] = useState('');

  // ✅ Chargement automatique des logements au premier affichage
  useEffect(() => {
    dispatch(fetchProperties());
  }, [dispatch]);

  // Filtrage simple par ville, titre ou adresse
  const filteredProperties = (properties || []).filter((p) => {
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
      {/* Titre */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">
          Trouvez votre séjour idéal
        </h1>
        <p className="text-slate-400">
          {filteredProperties.length} logement
          {filteredProperties.length > 1 ? 's' : ''} disponible
          {filteredProperties.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Barre de recherche */}
      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-slate-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-300"
          placeholder="Rechercher par ville, quartier, adresse..."
        />
      </div>

      {/* Sélecteur de vue */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => setView('list')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            view === 'list'
              ? 'bg-rose-500 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
          }`}
        >
          ▦ Liste
        </button>
        <button
          onClick={() => setView('map')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            view === 'map'
              ? 'bg-rose-500 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
          }`}
        >
          🗺 Carte
        </button>
      </div>

      {/* Gestion de l'état de chargement et des erreurs */}
      {loading && (
        <div className="text-center py-16 text-slate-400">
          <div className="animate-spin text-4xl mb-3">⏳</div>
          <p>Chargement des logements...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* Vue Carte */}
      {!loading && !error && view === 'map' && (
        <PropertiesMap properties={filteredProperties} height="600px" />
      )}

      {/* Vue Liste */}
      {!loading && !error && view === 'list' && (
        filteredProperties.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-5xl mb-3">🔍</div>
            <p>Aucun logement trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )
      )}
    </div>
  );
}