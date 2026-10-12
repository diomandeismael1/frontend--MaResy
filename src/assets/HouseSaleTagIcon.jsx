export default function HouseSaleTagIcon({ className = "w-6 h-6 text-emerald-600" }) {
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
      {/* Toiture et murs */}
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9" />
      
      {/* Porte */}
      <path d="M9 21v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6" />
      
      {/* Badge / Tag de prix */}
      <circle cx="17.5" cy="7.5" r="3.5" fill="currentColor" fillOpacity="0.15" />
      <path d="M17.5 5.5v4" />
      <path d="M16 6.5h3" />
    </svg>
  );
}