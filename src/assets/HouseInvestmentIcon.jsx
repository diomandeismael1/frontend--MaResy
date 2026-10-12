export default function HouseInvestmentIcon({ className = "w-6 h-6" }) {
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
      {/* Toiture et cheminée */}
      <path d="M3 9l9-6.5L21 9" />
      <path d="M5 8.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5" />
      <path d="M18 4.5V3h2v3" />
      
      {/* Symbole monétaire / investissement */}
      <circle cx="12" cy="14" r="3.5" />
      <path d="M13.5 12.5a2 2 0 1 0 0 3" />
    </svg>
  );
}