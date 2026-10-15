import React, { useState } from 'react';
import {
  FileText,
  Plus,
  X,
  Check,
  AlertCircle,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

export const POPULAR_DEED_TYPES = [
  { value: 'ACD', label: 'ACD', fullName: 'Arrêté de Concession Définitive' },
  { value: 'Titre Foncier', label: 'Titre Foncier (TF)', fullName: 'Immatriculation au livre foncier' },
  { value: 'Extrait Topographique', label: 'Extrait Topo', fullName: 'Plan officiel de délimitation' },
  { value: 'Attestation Villageoise', label: 'Attestation Villageoise', fullName: 'Délivrée par la chefferie' },
  { value: 'Attestation de Vente', label: 'Attestation de Vente', fullName: 'Acte de cession sous seing privé' },
  { value: 'ACP', label: 'ACP', fullName: 'Arrêté de Concession Provisoire' },
  { value: 'Approbation Ministérielle', label: 'Approbation Ministérielle', fullName: 'Lotissement approuvé' },
  { value: 'Certificat de Mutation', label: 'Certificat de Mutation', fullName: 'Transfert de propriété enregistré' },
  { value: 'Permis de Construire', label: 'Permis de Construire', fullName: 'Autorisation administrative' },
];

/**
 * Sélecteur multi-documents pour les propriétés foncières et immobilières.
 * Aucun document par défaut. Permet de choisir plusieurs documents et d'en ajouter des sur-mesure.
 */
export default function PropertyDocumentsPicker({
  selectedDocuments = [],
  onChange,
  error = null,
  required = false,
  label = 'Documents & Titres légaux de propriété',
  helperText = 'Sélectionnez ou ajoutez tous les documents juridiques attestant de la validité de ce bien.'
}) {
  const [customInput, setCustomInput] = useState('');

  // Normalisation en tableau
  const currentDocs = Array.isArray(selectedDocuments)
    ? selectedDocuments
    : (typeof selectedDocuments === 'string' && selectedDocuments.trim()
        ? selectedDocuments.split(',').map((d) => d.trim()).filter(Boolean)
        : []);

  const handleToggle = (val) => {
    const exists = currentDocs.includes(val);
    const updated = exists
      ? currentDocs.filter((d) => d !== val)
      : [...currentDocs, val];
    onChange(updated);
  };

  const handleAddCustom = (e) => {
    e?.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (!currentDocs.includes(trimmed)) {
      onChange([...currentDocs, trimmed]);
    }
    setCustomInput('');
  };

  const handleRemove = (val) => {
    onChange(currentDocs.filter((d) => d !== val));
  };

  return (
    <div className="space-y-3.5 bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-200">
      {/* En-tête avec label et compteur */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>{label}</span>
            {required && <span className="text-rose-500 font-bold">*</span>}
          </label>
          {helperText && (
            <p className="text-xs text-slate-500 mt-0.5">{helperText}</p>
          )}
        </div>

        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border self-start sm:self-auto ${
          currentDocs.length > 0
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : 'bg-slate-100 text-slate-500 border-slate-200'
        }`}>
          {currentDocs.length === 0
            ? 'Aucun document sélectionné'
            : `${currentDocs.length} document${currentDocs.length > 1 ? 's' : ''} sélectionné${currentDocs.length > 1 ? 's' : ''}`}
        </span>
      </div>

      {/* Liste des documents actuellement sélectionnés */}
      {currentDocs.length > 0 ? (
        <div className="flex flex-wrap gap-2 p-3 bg-white rounded-xl border border-blue-100 shadow-2xs">
          {currentDocs.map((doc) => (
            <span
              key={doc}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-900 border border-blue-200 text-xs font-bold transition shadow-2xs group"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{doc}</span>
              <button
                type="button"
                onClick={() => handleRemove(doc)}
                className="text-blue-400 hover:text-rose-600 p-0.5 rounded-md hover:bg-rose-50 transition cursor-pointer"
                title={`Retirer ${doc}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <div className="p-3 bg-white/80 rounded-xl border border-dashed border-slate-200 text-center">
          <p className="text-xs text-slate-400 font-medium">
            Aucun document par défaut. Cliquez sur les suggestions ci-dessous ou saisissez un document spécifique.
          </p>
        </div>
      )}

      {/* Grille de sélection rapide des documents courants */}
      <div>
        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Suggestions de documents officiels :
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {POPULAR_DEED_TYPES.map((item) => {
            const isSelected = currentDocs.includes(item.value);
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => handleToggle(item.value)}
                className={`p-2.5 rounded-xl border text-left transition flex items-start gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelected ? 'bg-white/20 text-white' : 'border border-slate-300 text-transparent'
                }`}>
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                    {item.label}
                  </p>
                  <p className={`text-[10px] truncate ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                    {item.fullName}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ajout d'un document personnalisé */}
      <div className="pt-2">
        <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Ajouter un autre type de document :
        </span>
        <div className="flex gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustom();
              }
            }}
            placeholder="Ex: Plan de bornage, Lettre d'attribution, etc."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          />
          <button
            type="button"
            onClick={handleAddCustom}
            disabled={!customInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </div>
      </div>

      {/* Message d'erreur */}
      {error && (
        <p className="text-rose-500 text-xs font-semibold flex items-center gap-1.5 mt-2 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
