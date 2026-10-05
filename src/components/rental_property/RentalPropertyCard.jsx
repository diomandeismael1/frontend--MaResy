
import React from 'react';
import PropertyCard from '../property/PropertyCard';

export default function RentalPropertyCard({ property, onBook }) {
  return <PropertyCard property={property} onBook={onBook} isRental={true} />;
}