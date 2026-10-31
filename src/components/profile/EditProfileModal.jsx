import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  X,
  UserCheck,
  Building2,
  Phone,
  MapPin,
  History,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Pencil,
} from 'lucide-react';
import { updateUserProfile } from '../../features/auth/authSlice';
import VersionHistoryModal from '../common/VersionHistoryModal';

export default function EditProfileModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    company_name: '',
    company_phone: '',
    company_address: '',
  });

  const [localError, setLocalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || user.phone_number || '',
        company_name: user.company_name || '',
        company_phone: user.company_phone || '',
        company_address: user.company_address || '',
      });
      setLocalError('');
      setSuccessMsg('');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMsg('');

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      setLocalError('Le prénom et le nom sont requis.');
      return;
    }

    try {
      const resultAction = await dispatch(updateUserProfile(formData));
      if (updateUserProfile.fulfilled.match(resultAction)) {
        setSuccessMsg('Profil mis à jour avec succès !');
        setTimeout(() => {
          setSuccessMsg('');
          onClose();
        }, 1100);
      } else {
        setLocalError(resultAction.payload || 'Erreur lors de la mise à jour.');
      }
    } catch {
      setLocalError('Une erreur imprévue est survenue.');
    }
  };

  const isCompanyOrAgency =
    user?.account_type === 'company' ||
    ['agency', 'real_estate_company', 'seller'].includes(user?.role) ||
    Boolean(user?.company_name);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
        <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-[#E7E8E3] flex flex-col max-h-[90vh]">
          {/* EN-TÊTE CHARTE IMOYA */}
          <div className="px-6 py-5 bg-gradient-to-r from-[#123C32] to-[#28665A] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#E5C78B]/20 border border-[#E5C78B]/40 text-[#E5C78B] flex items-center justify-center shadow-xs">
                <Pencil className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-white">
                  Modifier mon profil
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] bg-[#E5C78B]/20 text-[#E5C78B] border border-[#E5C78B]/30 px-2 py-0.5 rounded-full font-bold">
                    Version actuelle : v{user.version || 1}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* BANNIÈRE DE VERSIONNAGE */}
          <div className="bg-[#F8F6F0] border-b border-[#E7E8E3] px-6 py-3 flex items-center justify-between gap-3 text-xs text-slate-600 shrink-0">
            <span className="leading-snug">
              Chaque mise à jour conserve l'historique sécurisé de votre profil (v{(user.version || 1) + 1}).
            </span>
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap font-extrabold text-[#123C32] hover:text-[#28665A] underline cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Historique</span>
            </button>
          </div>

          {/* FORMULAIRE */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            {localError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{localError}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  Prénom *
                </label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 outline-none text-sm font-medium text-slate-800 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nom *
                </label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 outline-none text-sm font-medium text-slate-800 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                Numéro WhatsApp / Téléphone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+225 07 00 00 00 00"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 outline-none text-sm font-medium text-slate-800 transition"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Ce numéro sera utilisé pour permettre aux clients de vous contacter sur WhatsApp.
              </p>
            </div>

            {isCompanyOrAgency && (
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#123C32] tracking-wider">
                  <Building2 className="w-4 h-4" />
                  <span>Informations de l'Agence / Société</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nom de l'entreprise / Agence
                  </label>
                  <input
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    placeholder="Ex: IMOYA Immobilier SARL"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 outline-none text-sm font-medium text-slate-800 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Téléphone professionnel / WhatsApp Agence
                  </label>
                  <input
                    type="tel"
                    name="company_phone"
                    value={formData.company_phone}
                    onChange={handleChange}
                    placeholder="+225 07 00 00 00 00"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 outline-none text-sm font-medium text-slate-800 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Adresse du siège / bureau
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="company_address"
                      value={formData.company_address}
                      onChange={handleChange}
                      placeholder="Ex: Abidjan, Cocody Riviera Golf"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/15 outline-none text-sm font-medium text-slate-800 transition"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-2xl bg-[#123C32] hover:bg-[#28665A] text-[#E5C78B] font-extrabold text-xs sm:text-sm shadow-md transition disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Enregistrement…</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Enregistrer</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <VersionHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title="Historique de mon profil"
        historyEndpoint="/auth/me/history"
      />
    </>
  );
}
