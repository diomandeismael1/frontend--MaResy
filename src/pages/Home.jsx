import {
  useEffect,
  useState,
} from 'react';

import { useDispatch, useSelector,} from 'react-redux';
import {fetchProperties,} from '../features/properties/propertiesSlice';
import PropertyCard from '../components/property/PropertyCard';
import BookingModal from '../components/property/BookingModal';

export default function Home() {

  const dispatch = useDispatch();

  const {
    properties,
    loading,
  } = useSelector(
    (state) => state.properties
  );

  const [selectedProperty, setSelectedProperty] =
    useState(null);

  useEffect(() => {

    dispatch(fetchProperties());

  }, [dispatch]);

  return (

    <div className="
      min-h-screen
      bg-slate-50
    ">

      {/* HERO */}

      <div className="
        bg-gradient-to-r
        from-rose-500
        to-orange-400
        py-24
        text-center
        text-white
      ">

        <h1 className="
          text-5xl
          font-bold
        ">
          Trouvez votre séjour idéal
        </h1>

      </div>

      {/* CONTENT */}

      <div className="
        max-w-7xl
        mx-auto
        px-6
        py-12
      ">

        <h2 className="
          text-3xl
          font-bold
          text-slate-800
          mb-8
        ">
          Logements disponibles
        </h2>

        {loading && (
          <p>Chargement...</p>
        )}

        <div className="
          grid
          grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-3
          xl:grid-cols-4
          gap-8
        ">

          {properties.map((property) => (

            <PropertyCard
              key={property.id}
              property={property}
              onBook={setSelectedProperty}
            />

          ))}

        </div>

      </div>

      {/* MODAL */}

      {selectedProperty && (

        <BookingModal
          property={selectedProperty}
          onClose={() =>
            setSelectedProperty(null)
          }
        />

      )}

    </div>
  );
}