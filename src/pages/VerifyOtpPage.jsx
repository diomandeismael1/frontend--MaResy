import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Edit3,
  Phone,
  ArrowRight,
  ArrowLeft,
  Clock,
  Check,
  X,
} from 'lucide-react';
import api from '../services/api';
import { setCredentials } from '../features/auth/authSlice';
import BrandLogo from '../components/common/BrandLogo';

// Icône officielle WhatsApp en SVG
const WhatsAppIcon = ({ className = "w-5 h-5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm.01 18.14c-1.49 0-2.94-.4-4.22-1.15l-.3-.18-3.13.82.84-3.05-.2-.32a8.158 8.158 0 01-1.25-4.37c0-4.5 3.66-8.16 8.17-8.16 2.18 0 4.24.85 5.78 2.39a8.13 8.13 0 012.39 5.78c0 4.51-3.67 8.17-8.08 8.17zm4.49-6.13c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.17 1.74 2.65 4.21 3.72.59.25 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.22-.19-.47-.32z" />
  </svg>
);

// Formate un numéro en masquant le milieu pour la confidentialité
const maskPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/[\s\.\-\(\)]/g, '');
  if (cleaned.startsWith('+225') && cleaned.length >= 13) {
    return `+225 ${cleaned.slice(4, 6)} •• •• •• ${cleaned.slice(-2)}`;
  }
  if (cleaned.length >= 8) {
    return `${cleaned.slice(0, 4)} •••• ${cleaned.slice(-2)}`;
  }
  return phone;
};

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Extraction du téléphone et email depuis l'état ou l'URL
  const searchParams = new URLSearchParams(location.search);
  const initialPhone = location.state?.phone || location.state?.phone_number || searchParams.get('phone') || '';
  const initialEmail = location.state?.email || searchParams.get('email') || '';

  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [email] = useState(initialEmail);

  // État des 6 cases OTP
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);

  // États de l'interface
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Timers
  const [resendTimer, setResendTimer] = useState(60);
  const [expiryTimer, setExpiryTimer] = useState(600); // 10 minutes
  const [isResending, setIsResending] = useState(false);

  // Modal de modification de numéro
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [newPhoneInput, setNewPhoneInput] = useState('');
  const [isSavingPhone, setIsSavingPhone] = useState(false);
  const [phoneEditError, setPhoneEditError] = useState(null);

  // Compte à rebours de renvoi (60s)
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Compte à rebours d'expiration du code (10 min)
  useEffect(() => {
    if (expiryTimer <= 0) return;
    const interval = setInterval(() => {
      setExpiryTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [expiryTimer]);

  // Focus automatique sur le premier champ au chargement
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // Formatage secondes en MM:SS
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Gestion des changements sur chaque champ OTP
  const handleDigitChange = (index, value) => {
    // Accepter uniquement les chiffres
    const cleanValue = value.replace(/\D/g, '');
    if (!cleanValue && value !== '') return;

    setError(null);
    const newOtp = [...otp];
    newOtp[index] = cleanValue.slice(-1); // garder le dernier caractère entré
    setOtp(newOtp);

    // Auto-focus vers le champ suivant
    if (cleanValue && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }

    // Auto-submit si tous les 6 chiffres sont renseignés
    const fullCode = newOtp.join('');
    if (fullCode.length === 6 && !newOtp.includes('')) {
      handleVerify(fullCode);
    }
  };

  // Gestion des touches retour arrière et flèches
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0 && inputRefs.current[index - 1]) {
        // Si la case actuelle est vide, efface la case précédente et lui donne le focus
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1].focus();
      } else {
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Gestion du collage (Paste) de code complet à 6 chiffres
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || '';
    }
    setOtp(newOtp);
    setError(null);

    // Focus sur le champ adéquat ou déclenchement
    const nextIndex = Math.min(pastedData.length, 5);
    if (inputRefs.current[nextIndex]) {
      inputRefs.current[nextIndex].focus();
    }

    if (pastedData.length === 6) {
      handleVerify(pastedData);
    }
  };

  // Validation finale du code OTP
  const handleVerify = async (codeToVerify) => {
    const fullCode = codeToVerify || otp.join('');
    if (fullCode.length !== 6) {
      setError('Veuillez saisir les 6 chiffres du code reçu sur WhatsApp.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/auth/verify-otp', {
        phone_number: phoneNumber,
        otp_code: fullCode,
        email: email || undefined,
      });

      setSuccess(true);
      if (res.data?.user) {
        dispatch(
          setCredentials({
            user: res.data.user,
            token: res.data.token,
            access_token: res.data.access_token,
            refresh_token: res.data.refresh_token,
          })
        );
      }

      // Redirection après succès avec message amical
      setTimeout(() => {
        const user = res.data?.user;
        if (user?.role === 'client') {
          navigate('/', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }, 1600);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Code de vérification invalide ou expiré.'
      );
      // Réinitialiser les champs pour nouvelle tentative
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    } finally {
      setLoading(false);
    }
  };

  // Renvoyer le code OTP par WhatsApp
  const handleResendOtp = async () => {
    if (resendTimer > 0 || isResending) return;

    setIsResending(true);
    setError(null);

    try {
      const res = await api.post('/auth/send-otp', {
        phone_number: phoneNumber,
        email: email || undefined,
      });

      setResendTimer(60);
      setExpiryTimer(600);
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();

      setToastMessage(res.data?.message || 'Nouveau code envoyé sur WhatsApp !');
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Impossible de renvoyer le code pour le moment. Réessayez dans un instant.'
      );
    } finally {
      setIsResending(false);
    }
  };

  // Modifier le numéro de téléphone en cas d'erreur de saisie
  const handleSaveNewPhone = async (e) => {
    e.preventDefault();
    const cleanNew = newPhoneInput.trim();
    if (!cleanNew) {
      setPhoneEditError('Veuillez renseigner un numéro de téléphone valide.');
      return;
    }

    setIsSavingPhone(true);
    setPhoneEditError(null);

    try {
      const res = await api.post('/auth/change-phone', {
        current_phone: phoneNumber,
        new_phone: cleanNew,
        email: email || undefined,
      });

      const updatedPhone = res.data?.phone_number || cleanNew;
      setPhoneNumber(updatedPhone);
      setIsEditingPhone(false);
      setNewPhoneInput('');
      setResendTimer(60);
      setExpiryTimer(600);
      setOtp(['', '', '', '', '', '']);
      if (inputRefs.current[0]) inputRefs.current[0].focus();

      setToastMessage('Numéro mis à jour ! Nouveau code envoyé sur WhatsApp.');
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setPhoneEditError(
        err.response?.data?.error ||
        'Erreur lors du changement de numéro. Veuillez vérifier le format.'
      );
    } finally {
      setIsSavingPhone(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F6F0] px-4 py-12 relative overflow-hidden">
      {/* Halo décoratif subtil aux tons or et vert */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#E5C78B]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#123C32]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-[#E7E8E3] animate-in fade-in duration-300">
        
        {/* LOGO IMOYA */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-block hover:opacity-95 transition">
            <BrandLogo variant="dark" size="lg" showSlogan={false} />
          </Link>
        </div>

        {/* NOTIFICATION TOAST TEMPORAIRE */}
        {toastMessage && (
          <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2.5 animate-in slide-in-from-top duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* SUCCÈS VALIDATION */}
        {success ? (
          <div className="text-center py-8 space-y-4 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              Vérification réussie !
            </h2>
            <p className="text-sm text-slate-600 max-w-sm mx-auto">
              Votre numéro WhatsApp a été validé avec succès. Vous allez être redirigé automatiquement vers votre espace...
            </p>
            <div className="pt-2">
              <div className="inline-block w-8 h-8 border-3 border-[#123C32] border-t-transparent rounded-full animate-spin" />
            </div>
          </div>
        ) : (
          <>
            {/* EN-TÊTE ÉCRAN OTP */}
            <div className="text-center space-y-2 mb-7">
              {/* Badge WhatsApp officiel */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#25D366]/10 text-[#128C7E] border border-[#25D366]/30 text-xs font-bold mb-1">
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>Code envoyé par WhatsApp</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Vérifiez votre numéro
              </h1>

              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                Saisissez le code de vérification à 6 chiffres envoyé au :
              </p>

              {/* Numéro masqué avec bouton de modification */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="font-mono font-bold text-slate-900 text-sm sm:text-base bg-slate-50 px-3 py-1 rounded-xl border border-slate-200/80">
                  {phoneNumber ? maskPhone(phoneNumber) : 'Numéro masqué'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingPhone(true);
                    setNewPhoneInput(phoneNumber || '+225 ');
                    setPhoneEditError(null);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                  title="Modifier le numéro"
                >
                  <Edit3 className="w-4 h-4 text-[#123C32]" />
                </button>
              </div>
            </div>

            {/* MODALE INLINE MODIFICATION DU NUMÉRO */}
            {isEditingPhone && (
              <form
                onSubmit={handleSaveNewPhone}
                className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 animate-in fade-in duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#123C32]" />
                    Corriger mon numéro WhatsApp
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingPhone(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <input
                    type="tel"
                    value={newPhoneInput}
                    onChange={(e) => setNewPhoneInput(e.target.value)}
                    placeholder="+225 0700000000"
                    className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-[#123C32] focus:ring-2 focus:ring-[#123C32]/10 bg-white"
                  />
                  {phoneEditError && (
                    <p className="text-[11px] font-semibold text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{phoneEditError}</span>
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingPhone(false)}
                    disabled={isSavingPhone}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPhone || !newPhoneInput.trim()}
                    className="px-3.5 py-1.5 text-xs bg-[#123C32] hover:bg-[#28665A] text-white rounded-lg font-bold transition disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isSavingPhone ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Mise à jour...</span>
                      </>
                    ) : (
                      <span>Enregistrer & Renvoyer</span>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* MESSAGE D'ERREUR */}
            {error && (
              <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-medium flex items-start gap-2.5 animate-in shake duration-200">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {/* GRILLE DES 6 CASES OTP */}
            <div className="mb-6">
              <label className="block text-center text-xs font-semibold text-slate-600 mb-3">
                Entrez votre code à 6 chiffres :
              </label>
              
              <div
                className="flex items-center justify-center gap-2 sm:gap-3"
                onPaste={handlePaste}
              >
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={loading}
                    className={`w-11 h-14 sm:w-13 sm:h-16 text-center text-xl sm:text-2xl font-bold font-mono rounded-2xl border-2 transition-all duration-150 focus:outline-none ${
                      digit
                        ? 'border-[#123C32] bg-[#123C32]/5 text-[#123C32]'
                        : 'border-[#E7E8E3] bg-white text-slate-800 focus:border-[#E5C78B] focus:ring-4 focus:ring-[#E5C78B]/20'
                    }`}
                  />
                ))}
              </div>

              {/* Compte à rebours de validité du code (10 min) */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium mt-3">
                <Clock className="w-3.5 h-3.5" />
                <span>Code valide pendant encore : </span>
                <span className={`font-mono font-bold ${expiryTimer < 60 ? 'text-rose-600 animate-pulse' : 'text-slate-700'}`}>
                  {formatTimer(expiryTimer)}
                </span>
              </div>
            </div>

            {/* BOUTON PRINCIPAL DE VALIDATION */}
            <button
              type="button"
              onClick={() => handleVerify()}
              disabled={loading || otp.join('').length !== 6}
              className="w-full py-3.5 rounded-2xl bg-[#123C32] hover:bg-[#28665A] text-white text-sm font-black transition-all shadow-md shadow-[#123C32]/20 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Vérification en cours...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Confirmer mon numéro</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* SECTION RENVOI DU CODE AVEC COMPTE À REBOURS 60S */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-500 mb-2">
                Vous n'avez pas reçu le message WhatsApp ?
              </p>

              {resendTimer > 0 ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Renvoyer dans </span>
                  <strong className="text-slate-700 font-mono">{resendTimer}s</strong>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#123C32] hover:text-[#28665A] underline hover:no-underline transition cursor-pointer"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>{isResending ? 'Envoi en cours...' : 'Renvoyer le code par WhatsApp'}</span>
                </button>
              )}
            </div>

            {/* LIEN RETOUR VERS LA CONNEXION */}
            <div className="mt-4 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Retour à la connexion</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
