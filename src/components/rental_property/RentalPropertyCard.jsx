import React from 'react';
import { FaBed, FaBath, FaMapMarkerAlt } from 'react-icons/fa';

const RentalPropertyCard = ({ property }) => {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-blue-100 hover:border-blue-400">
      {/* Photo avec badge Bleu */}
      <div className="relative h-48 w-full overflow-hidden">
        <img
          src={property.images?.[0]?.url || 'https://via.placeholder.com/400x300'}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md tracking-wide uppercase">
          À louer
        </span>
      </div>

      {/* Contenu de l'annonce */}
      <div className="p-5">
        {/* Prix */}
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-2xl font-bold text-blue-600">
            {property.price_per_night} FCFA{' '}
            <span className="text-sm font-normal text-gray-500">/ nuit</span>
          </span>
        </div>

        {/* Titre */}
        <h3 className="text-lg font-bold text-gray-800 hover:text-blue-600 transition-colors line-clamp-1">
          {property.title}
        </h3>

        {/* Localisation */}
        <p className="flex items-center text-gray-500 text-sm mt-1 mb-4">
          <FaMapMarkerAlt className="text-blue-500 mr-1.5 flex-shrink-0" />
          {property.city}, {property.quarter}
        </p>

        {/* Caractéristiques (Pièces / Invités) */}
        <div className="flex items-center justify-between pt-3 border-t border-blue-50 text-gray-600 text-sm mb-5">
          <span className="flex items-center bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg">
            <FaBed className="mr-1.5" /> {property.num_rooms} chambre(s)
          </span>
          <span className="flex items-center bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg">
            Max {property.max_guests} pers.
          </span>
        </div>

        {/* Bouton d'action */}
        <button className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium py-2.5 px-4 rounded-xl shadow-md hover:shadow-blue-200 transition-all duration-200 flex items-center justify-center">
          Voir les détails
        </button>
      </div>
    </div>
  );
};

export default RentalPropertyCard;