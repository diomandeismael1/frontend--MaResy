export default function HouseKeyIcon({ className = "w-6 h-6 " }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Silhouette de la maison */}
      <path d="M4 10L12 3l8 7v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V10z" />
      
      {/* Clé d'acquisition / propriété */}
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 14.5V19" />
      <path d="M12 17h2" />
      <path d="M12 19h1.5" />
    </svg>
  );
}