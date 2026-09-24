import { useEffect, useState } from 'react'; // 💡 Ajout de useState pour gérer l'erreur de chargement d'image
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';

import { logoutUser } from '../features/auth/authSlice';
import { fetchMyProperties } from '../features/properties/myPropertiesSlice';
import { fetchMyRentalProperties } from '../features/properties/myRentalPropertiesSlice';
import PropertyCard from '../components/property/PropertyCard';
import api from '../services/api';
import RentalPropertyCard from '../components/rental_property/RentalPropertyCard';
import EditProfileModal from '../components/profile/EditProfileModal';
import VersionHistoryModal from '../components/common/VersionHistoryModal'; 



// 💡 Fonction pour générer les initiales
const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.trim().charAt(0) : '';
  const last = lastName ? lastName.trim().charAt(0) : '';
  return `${first}${last}`.toUpperCase() || '?';
};

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { properties = [] } = useSelector((state) => state.myProperties);
  const { rentalProperties = [] } = useSelector((state) => state.myRentalProperties);
  const { favorites = [] } = useSelector((state) => state.favorites);


  // 💡 État pour basculer sur les initiales si l'image de l'avatar plante au chargement
  const [imageError, setImageError] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingError, setBookingError] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  useEffect(() => {
    if (!user) return;
    api.get(user.role === "client" ? "/bookings/my" : "/bookings/host")
      .then(({ data }) => setBookings(data))
      .catch(() => setBookingError("Impossible de charger les reservations."));
  }, [user]);

  // Charger la liste des logements de l'utilisateur au montage
  useEffect(() => {
    if (user) {
      dispatch(fetchMyProperties());
      dispatch(fetchMyRentalProperties());
    }
  }, [dispatch, user]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };
  
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md w-full mx-4">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">
            Session expirée
          </h1>
          <p className="text-slate-500 mb-6">
            Veuillez vous connecter pour accéder à votre profil.
          </p>
          <Link
            to="/login"
            className="inline-block bg-rose-500 hover:bg-rose-600 text-white font-semibold px-6 py-3 rounded-2xl transition shadow-lg hover:shadow-xl"
          >
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER / BANNIÈRE */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8">
          <div className="h-48 bg-gradient-to-r from-rose-500 to-orange-400" />

          {/* USER INFO */}
          <div className="px-8 pb-8 relative">
            
            {/* AVATAR MODIFIÉ 🚀 */}
            <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden absolute -top-16 bg-white shadow-xl flex items-center justify-center select-none">
              {user.avatar && !imageError ? (
                <img
                  src={user.avatar}
                  alt={`${user.first_name || ''} ${user.last_name || ''}`}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                // Design de l'avatar par défaut avec les initiales en Tailwind
                <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-3xl font-bold tracking-wider">
                  {getInitials(user.first_name, user.last_name)}
                </div>
              )}
            </div>

            {/* CONTENT */}
            <div className="pt-20">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                      {user.first_name} {user.last_name}
                    </h1>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-900 text-white shadow-sm">
                      v{user.version || 1}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">{user.email}</p>
                  <p className="text-slate-400 text-sm mt-1">
                    {user.phone || 'Téléphone non renseigné'}
                  </p>
                </div>

                {/* BOUTONS D'ACTION */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-5 py-3 rounded-2xl font-semibold transition flex items-center gap-2 shadow-sm"
                  >
                    <span><Pencil /></span> Modifier profil
                  </button>
                  <button
                    onClick={handleLogout}
                    className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-3 rounded-2xl font-medium transition shadow-md hover:shadow-lg"
                  >
                    Déconnexion
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CARTES DE STATISTIQUES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* FAVORIS */}
          {user.role === 'client' && (
          <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
            <p className="text-slate-400 text-sm font-medium">Favoris</p>
            <h2 className="text-4xl font-bold mt-2 text-slate-800">
              {favorites.length}
            </h2>
          </div>
          )

          }
          

          {/* RÉSERVATIONS */}
          <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
            <p className="text-slate-400 text-sm font-medium">Réservations</p>
            <h2 className="text-4xl font-bold mt-2 text-slate-800">{bookings.length}</h2>
          </div>

          {/* DEMANDE DE VISITE */}
        
          <Link
          to="/my-visits">
            <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
              <p className="text-slate-400 text-sm font-medium">DEMANDE DE VISITE</p>
              <h2 className="text-4xl font-bold mt-2 text-slate-800">0</h2>
            </div>
          </Link>

          {user.role ==="host" ?
          (
          <Link
          to="/visits">
            <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
              <p className="text-slate-400 text-sm font-medium">DEMANDE DE VISITE</p>
              <h2 className="text-4xl font-bold mt-2 text-slate-800">0</h2>
            </div>
          </Link>):
          (
          <Link
          to="/visits">
            <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
              <p className="text-slate-400 text-sm font-medium">DEMANDE DE VISITE</p>
              <h2 className="text-4xl font-bold mt-2 text-slate-800">0</h2>
            </div>
          </Link>)
        }
          {/* MES LOGEMENTS (Lien) */}
          {user.role==="host" &&(
            <>
            <Link
            to="/myprops"
            className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100 hover:border-rose-200 hover:shadow-xl transition-all duration-200 group"
          >
            <div className="flex justify-between items-center">
              <p className="text-slate-400 text-sm font-medium group-hover:text-rose-500 transition-colors">
                Mes résidences
              </p>
              <span className="text-xs text-rose-500 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                Voir tout →
              </span>
            </div>
            <h2 className="text-4xl font-bold mt-2 text-slate-800">
              {properties.length}
            </h2>
          </Link>
          <Link
            to="/meslogements"
            className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100 hover:border-rose-200 hover:shadow-xl transition-all duration-200 group"
          >
            <div className="flex justify-between items-center">
              <p className="text-slate-400 text-sm font-medium group-hover:text-rose-500 transition-colors">
                Mes Logements
              </p>
              <span className="text-xs text-rose-500 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                Voir tout →
              </span>
            </div>
            <h2 className="text-4xl font-bold mt-2 text-slate-800">
              {rentalProperties.length}
            </h2>
          </Link>
          </>
          )}
          
        </div>

          
        <section className="mb-8 rounded-3xl bg-white p-8 shadow-xl">
          <h2 className="mb-5 text-2xl font-bold">Reservations et paiements simules</h2>
          {bookingError && <p className="text-red-600">{bookingError}</p>}
          {bookings.length === 0 && !bookingError && <p className="text-slate-500">Aucune reservation.</p>}
          <div className="space-y-3">
            {bookings.map((booking) => <div key={booking.id} className="rounded-xl border p-4">
              <p className="font-bold">{booking.property?.title || "Residence"}</p>
              {booking.client && <p>Client : {booking.client.first_name} {booking.client.last_name} ({booking.client.email})</p>}
              <p>{booking.check_in} au {booking.check_out} - {booking.nights} nuit(s)</p>
              <p>{Number(booking.total_price).toLocaleString("fr-FR")} FCFA - {booking.status}</p>
              <p>Paiement : {booking.payment_status} - Reference : {booking.payment_reference || "Aucune"}</p>
            </div>)}
          </div>
        </section>
        {/* SECTION FAVORIS */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-800">
              Logements favoris
            </h2>
          </div>
          {favorites.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">❤️</div>
              <h3 className="text-xl font-semibold text-slate-700">
                Aucun favori enregistré
              </h3>
              <p className="text-slate-400 mt-2 max-w-sm mx-auto">
                Explorez les offres et ajoutez des logements à vos favoris pour les retrouver ici.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((property) => {
                const isRental = Boolean(
                  property.is_rental ||
                  property.rental_property_id ||
                  property.property_type !== undefined ||
                  property.bedrooms !== undefined ||
                  property.monthly_rent !== undefined ||
                  property.financials !== undefined
                );
                return isRental ? (
                  <RentalPropertyCard key={property.id} property={property} />
                ) : (
                  <PropertyCard key={property.id} property={property} isRental={false} />
                );
              })}
            </div>
          )}
        </div>

      </div>

      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      <VersionHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title="Historique des versions de mon compte"
        historyEndpoint="/auth/me/history"
      />
    </div>

    
  );
}
