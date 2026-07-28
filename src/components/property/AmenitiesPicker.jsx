// src/components/AmenitiesPicker.jsx
import { useState } from 'react';

// Suggestions prédéfinies groupées par catégorie
const SUGGESTIONS = [
  {
    category: 'Connectivité',
    items: [
      { label: 'Wi-Fi',         icon: '📶' },
      { label: 'Wi-Fi fibre',   icon: '🚀' },
      { label: 'Espace bureau', icon: '🖥' },
    ],
  },
  {
    category: 'Confort',
    items: [
      { label: 'Climatisation', icon: '❄️' },
      { label: 'Chauffage',     icon: '🔥' },
      { label: 'Ventilateur',   icon: '🌀' },
    ],
  },
  {
    category: 'Cuisine',
    items: [
      { label: 'Cuisine équipée', icon: '🍳' },
      { label: 'Réfrigérateur',   icon: '🧊' },
      { label: 'Micro-ondes',     icon: '📡' },
      { label: 'Cafetière',       icon: '☕' },
    ],
  },
  {
    category: 'Sécurité',
    items: [
      { label: 'Gardien',          icon: '💂' },
      { label: 'Digicode',         icon: '🔐' },
      { label: 'Caméra extérieure',icon: '📷' },
    ],
  },
  {
    category: 'Extérieur',
    items: [
      { label: 'Parking',          icon: '🚗' },
      { label: 'Piscine',          icon: '🏊' },
      { label: 'Jardin',           icon: '🌿' },
      { label: 'Terrasse',         icon: '🪴' },
      { label: 'Barbecue',         icon: '🔥' },
    ],
  },
  {
    category: 'Services',
    items: [
      { label: 'Ménage inclus',    icon: '🧹' },
      { label: 'Linge de maison',  icon: '🛏' },
      { label: 'Machine à laver',  icon: '🫧' },
      { label: 'Sèche-linge',      icon: '🌬' },
    ],
  },
];

// Liste des icônes sélectionnables pour les entrées personnalisées
const ICON_OPTIONS = [
  '✅','⭐','🏠','🔑','📦','🎮','🎵','🐾','👶','♿','🚿','🛁','📺','🎬',
];

export default function AmenitiesPicker({ amenities = [], onChange }) {
  // amenities = [{ label, icon }]  — pas encore d'id (pas encore enregistré)
  const [customLabel, setCustomLabel] = useState('');
  const [customIcon,  setCustomIcon]  = useState('✅');
  const [showIcons,   setShowIcons]   = useState(false);
  const [activeTab,   setActiveTab]   = useState(0);

  // Vérifie si une suggestion est déjà sélectionnée
  const isSelected = (label) => amenities.some(a => a.label === label);

  // Toggle suggestion : ajoute ou retire
  const toggleSuggestion = ({ label, icon }) => {
    if (isSelected(label)) {
      onChange(amenities.filter(a => a.label !== label));
    } else {
      onChange([...amenities, { label, icon }]);
    }
  };

  // Ajoute une entrée personnalisée
  const addCustom = () => {
    const trimmed = customLabel.trim();
    if (!trimmed) return;
    if (isSelected(trimmed)) return; // doublon
    onChange([...amenities, { label: trimmed, icon: customIcon }]);
    setCustomLabel('');
    setCustomIcon('✅');
    setShowIcons(false);
  };

  // Retire un équipement par son index
  const remove = (index) => {
    onChange(amenities.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-5">

      {/* ── Tags sélectionnés ── */}
      {amenities.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Équipements sélectionnés ({amenities.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {amenities.map((a, i) => (
              <span
                key={i}
                className="
                  inline-flex items-center gap-1.5
                  bg-rose-50 text-rose-700
                  border border-rose-200
                  px-3 py-1.5 rounded-full text-sm font-medium
                  group
                "
              >
                <span>{a.icon}</span>
                <span>{a.label}</span>
                {/* Bouton supprimer */}
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="
                    ml-1 w-4 h-4 rounded-full
                    flex items-center justify-center
                    text-rose-400 hover:text-white hover:bg-rose-500
                    transition-all duration-150 text-xs
                  "
                  aria-label={`Retirer ${a.label}`}
                >
                  ✕
                </button>
              </span>
            ))}

            {/* Bouton tout effacer */}
            {amenities.length > 1 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="
                  text-xs text-slate-400 hover:text-slate-600
                  underline underline-offset-2 transition-colors
                  self-center ml-1
                "
              >
                Tout effacer
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Suggestions par catégorie ── */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Suggestions rapides
        </p>

        {/* Onglets de catégorie */}
        <div className="flex gap-1.5 flex-wrap mb-3">
          {SUGGESTIONS.map((cat, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveTab(i)}
              className={`
                px-3 py-1.5 rounded-xl text-xs font-medium transition-all
                ${activeTab === i
                  ? 'bg-rose-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}
              `}
            >
              {cat.category}
            </button>
          ))}
        </div>

        {/* Items de la catégorie active */}
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS[activeTab].items.map((item) => {
            const selected = isSelected(item.label);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => toggleSuggestion(item)}
                className={`
                  inline-flex items-center gap-2
                  px-3 py-2 rounded-xl text-sm
                  border transition-all duration-150
                  ${selected
                    ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:bg-rose-50'}
                `}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {selected && <span className="text-white/80 text-xs">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Ajout personnalisé ── */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Ajouter un équipement personnalisé
        </p>

        <div className="flex gap-2">
          {/* Sélecteur d'icône */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowIcons(!showIcons)}
              className="
                w-12 h-12 rounded-xl border border-slate-200
                bg-white text-xl flex items-center justify-center
                hover:border-rose-300 transition-colors
              "
              title="Choisir une icône"
            >
              {customIcon}
            </button>

            {/* Picker d'icônes */}
            {showIcons && (
              <div className="
                absolute bottom-14 left-0 z-10
                bg-white border border-slate-200 rounded-2xl
                shadow-xl p-3 grid grid-cols-7 gap-1.5
                w-56
              ">
                {ICON_OPTIONS.map(icon => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => { setCustomIcon(icon); setShowIcons(false); }}
                    className={`
                      w-8 h-8 rounded-lg text-lg flex items-center justify-center
                      hover:bg-rose-50 transition-colors
                      ${customIcon === icon ? 'bg-rose-100' : ''}
                    `}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Champ texte */}
          <input
            type="text"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
            placeholder="Ex : Jacuzzi, Vélos disponibles…"
            maxLength={60}
            className="
              flex-1 border border-slate-200 rounded-xl px-4 py-3
              text-sm focus:outline-none focus:ring-2 focus:ring-rose-300
              focus:border-rose-400 transition-all
            "
          />

          {/* Bouton ajouter */}
          <button
            type="button"
            onClick={addCustom}
            disabled={!customLabel.trim()}
            className="
              px-4 py-3 bg-rose-500 hover:bg-rose-600
              disabled:opacity-40 disabled:cursor-not-allowed
              text-white rounded-xl font-medium text-sm
              transition-colors whitespace-nowrap
            "
          >
            + Ajouter
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-1.5">
          Appuyez sur Entrée ou cliquez sur + pour ajouter
        </p>
      </div>

    </div>
  );
}