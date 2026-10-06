// src/components/property/RentalPropertiesMap.jsx
import UnifiedPropertyMap from './UnifiedPropertyMap';

/**
 * Composant de compatibilité réacheminant vers UnifiedPropertyMap
 */
export default function RentalPropertiesMap(props) {
  return <UnifiedPropertyMap {...props} />;
}