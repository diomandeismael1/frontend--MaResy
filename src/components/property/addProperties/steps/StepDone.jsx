// src/components/register/steps/StepDone.jsx
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { CheckCircle2, Check, AlertTriangle } from 'lucide-react';
import { resetRegistration as resetPropertiesRegistration } from '../../../../features/properties/myPropertiesSlice';
import { resetRegistration as resetRentalRegistration } from '../../../../features/properties/myRentalPropertiesSlice';

export default function StepDone() {
  const registerHostState = useSelector((s) => s.registerHost);
  const myRentalState = useSelector((s) => s.myRentalProperties);
  const myPropertiesState = useSelector((s) => s.myProperties);
  const authUser = useSelector((s) => s.auth?.user);

  const createdUser = registerHostState?.createdUser || authUser;
  const createdProperty =
    myRentalState?.createdProperty ||
    myPropertiesState?.createdProperty ||
    registerHostState?.createdProperty;
  const uploadedCount =
    myRentalState?.uploadedCount ||
    myPropertiesState?.uploadedCount ||
    registerHostState?.uploadedCount ||
    0;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleResetAll = () => {
    dispatch(resetPropertiesRegistration());
    dispatch(resetRentalRegistration());
  };

  // Nettoyage du slice après 4s, puis redirection vers le dashboard
  useEffect(() => {
    const t = setTimeout(() => {
      handleResetAll();
      navigate('/dashboard');
    }, 4000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, navigate]);

  return (
    <div className="text-center py-4">
      {/* Animation de succès */}
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5 animate-fade-up">
        <CheckCircle2 className="w-10 h-10 text-green-600" />
      </div>

      <h2 className="font-display text-2xl font-semibold text-ink-900 mb-2">
        Félicitations{createdUser?.first_name ? `, ${createdUser.first_name}` : ''} !
      </h2>
      <p className="text-ink-500 text-sm mb-6">
        Votre logement a été publié avec succès.
      </p>

      {/* Récapitulatif */}
      <div className="bg-sand-50 rounded-2xl p-4 text-left space-y-2 mb-6">
        {createdUser?.email && (
          <div className="flex items-center gap-2 text-sm">
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-ink-700">Compte hôte — <strong>{createdUser.email}</strong></span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm">
          <Check className="w-4 h-4 text-green-500" />
          <span className="text-ink-700">
            Logement publié — <strong>{createdProperty?.title || 'Annonce en ligne'}</strong>
          </span>
        </div>
        {uploadedCount > 0 ? (
          <div className="flex items-center gap-2 text-sm">
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-ink-700">
              <strong>{uploadedCount} photo{uploadedCount > 1 ? 's' : ''}</strong> ajoutée{uploadedCount > 1 ? 's' : ''}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-ink-500">Aucune photo — ajoutez-en depuis votre tableau de bord</span>
          </div>
        )}
      </div>

      <p className="text-ink-300 text-xs mb-4">Redirection automatique dans 4 secondes…</p>

      <Link
        to="/dashboard"
        onClick={handleResetAll}
        className="btn-primary inline-block px-8 py-3"
      >
        Accéder à mon tableau de bord →
      </Link>
    </div>
  );
}
