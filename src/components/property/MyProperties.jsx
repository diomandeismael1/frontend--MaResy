import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyProperties } from "../../features/properties/myPropertiesSlice";
import PropertyCard from "./PropertyCard";
import { Link } from "react-router-dom";
import EditPropertyModal from "./EditPropertyModal";
import VersionHistoryModal from "../common/VersionHistoryModal";
import ImageManagerModal from "../common/ImageManagerModal";
import BoostModal from "./BoostModal";

export default function MyProperties() {
  const dispatch = useDispatch();
  const {
    properties,
    loading,
    error
  } = useSelector((state) => state.myProperties);

  const [editingProperty, setEditingProperty] = useState(null);
  const [historyProperty, setHistoryProperty] = useState(null);
  const [managingPhotosProperty, setManagingPhotosProperty] = useState(null);
  const [boostingProperty, setBoostingProperty] = useState(null);

  useEffect(() => {
    dispatch(fetchMyProperties());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800">
            Mes Résidences Meublées
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Gérez vos annonces et visualisez l'historique des versions.
          </p>
        </div>
        <Link
          to="/addproperty"
          className="inline-flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold px-5 py-3 rounded-2xl shadow-md shadow-rose-200 transition active:scale-95 text-sm"
        >
          <span>＋</span> Ajouter une résidence
        </Link>
      </div>

      {loading && (
        <p className="text-center text-slate-500 py-12">Chargement de vos logements...</p>
      )}
      {error && (
        <p className="text-center text-red-500 py-12">{error}</p>
      )}
      {!loading && !error && properties.length === 0 && (
        <div className="text-center py-16 bg-white max-w-md mx-auto rounded-3xl shadow-sm border border-slate-100 p-8">
          <p className="text-5xl mb-3">🏢</p>
          <h3 className="font-bold text-slate-700 text-lg">Aucune résidence</h3>
          <p className="text-slate-400 text-sm mt-1 mb-6">Vous n'avez pas encore publié de résidence meublée.</p>
          <Link
            to="/addproperty"
            className="inline-block bg-rose-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-rose-600 transition"
          >
            Publier une résidence
          </Link>
        </div>
      )}

      {!loading && properties.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {properties.map((property) => (
            <div key={property.id} className="relative group/card flex flex-col">
              <PropertyCard property={property} isRental={false} />
              <div className="mt-2.5 flex items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm">
                <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-900 text-white">
                  v{property.version || 1}
                </span>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {property.is_boosted ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBoostingProperty(property);
                      }}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition flex items-center gap-1"
                      title="Annonce déjà en vedette - Cliquez pour prolonger la durée"
                    >
                      ⚡ Sponsorisé (Prolonger)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBoostingProperty(property);
                      }}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition flex items-center gap-1"
                      title="Mettre en avant cette annonce"
                    >
                      🚀 Boost
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setManagingPhotosProperty(property);
                    }}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-200 transition flex items-center gap-1"
                    title="Gérer et modifier les photos"
                  >
                    📸 Photos {property.images?.length > 0 && `(${property.images.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHistoryProperty(property);
                    }}
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                  >
                    📜 Versions
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingProperty(property);
                    }}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
                  >
                    ✏️ Modifier
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {managingPhotosProperty && (
        <ImageManagerModal
          isOpen={Boolean(managingPhotosProperty)}
          onClose={() => setManagingPhotosProperty(null)}
          property={managingPhotosProperty}
          isRental={false}
          onImagesUpdated={() => dispatch(fetchMyProperties())}
        />
      )}

      {editingProperty && (
        <EditPropertyModal
          isOpen={Boolean(editingProperty)}
          onClose={() => setEditingProperty(null)}
          property={editingProperty}
          onUpdated={() => dispatch(fetchMyProperties())}
        />
      )}

      {historyProperty && (
        <VersionHistoryModal
          isOpen={Boolean(historyProperty)}
          onClose={() => setHistoryProperty(null)}
          title={`Historique de : ${historyProperty.title}`}
          historyEndpoint={`/properties/${historyProperty.entity_id || historyProperty.id}/history`}
        />
      )}
      
      {boostingProperty && (
        <BoostModal
          isOpen={Boolean(boostingProperty)}
          onClose={() => {
            setBoostingProperty(null);
            dispatch(fetchMyProperties());
          }}
          property={boostingProperty}
        />
      )}
    </div>
  );
}
