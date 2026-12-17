import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Route protégée générique avec vérification d'authentification et de rôle optionnel.
 */
export default function ProtectedRoute({ children, role, allowedRoles, redirectTo }) {
  const { user, loading, isCheckingAuth } = useSelector((s) => s.auth);
  const location = useLocation();

  // N'afficher l'écran de blocage que lors de la vérification initiale (aucun utilisateur encore hydraté).
  // Un rafraîchissement en arrière-plan (dispatch(fetchMe())) ne doit jamais démonter la page active.
  if (!user && (loading || isCheckingAuth)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Vérification de session...</p>
        </div>
      </div>
    );
  }

  // Utilisateur non connecté -> Redirection vers la page de connexion
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Normalisation des rôles autorisés
  const rolesList = [];
  if (allowedRoles && Array.isArray(allowedRoles)) {
    rolesList.push(...allowedRoles);
  } else if (allowedRoles) {
    rolesList.push(allowedRoles);
  }
  if (role) {
    rolesList.push(role);
  }

  // Si des rôles spécifiques sont requis
  if (rolesList.length > 0) {
    const userRole = user.role;
    // Rétrocompatibilité : si 'residence_owner' est autorisé, 'host' l'est également
    const isAuthorized =
      userRole === 'admin' ||
      rolesList.includes(userRole) ||
      (rolesList.includes('residence_owner') && userRole === 'host') ||
      (rolesList.includes('host') && userRole === 'residence_owner');

    if (!isAuthorized) {
      // Détermination de la cible de redirection de secours
      const target =
        redirectTo ||
        (userRole === 'client' ? '/' : '/dashboard');

      return <Navigate to={target} state={{ from: location }} replace />;
    }
  }

  return children;
}

/**
 * Wrapper RoleBasedRoute explicite pour sécuriser les pages selon le rôle
 */
export function RoleBasedRoute({ children, allowedRoles, redirectTo }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles} redirectTo={redirectTo}>
      {children}
    </ProtectedRoute>
  );
}