// src/components/property/PropertiesMap.jsx
import UnifiedPropertyMap from './UnifiedPropertyMap';

/**
 * Composant de compatibilité réacheminant vers UnifiedPropertyMap
 */
export default function PropertiesMap(props) {
  return <UnifiedPropertyMap {...props} />;
}