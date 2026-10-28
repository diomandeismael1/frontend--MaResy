// src/components/common/ToastProvider.jsx
import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, X, ArrowRight } from 'lucide-react';
import { sanitizeTargetUrl, isSafeInternalPath } from '../../utils/deepLink';

const ToastContext = createContext({
  showToast: () => {},
  dismissToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Fournisseur global de notifications Toast aux couleurs IMOYA (#123C32 & #E5C78B).
 * Permet d'afficher les notifications push reçues au premier plan avec navigation au clic.
 */
export function ToastProvider({ children }) {
  const navigate = useNavigate();
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const dismissToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, body, targetUrl, duration = 6000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const validUrl = isSafeInternalPath(targetUrl) ? sanitizeTargetUrl(targetUrl) : null;

      setToasts((prev) => [
        { id, title: title || 'Notification IMOYA', body: body || '', targetUrl: validUrl },
        ...prev.slice(0, 2),
      ]);

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  const handleToastClick = (toast) => {
    dismissToast(toast.id);
    if (toast.targetUrl) {
      navigate(toast.targetUrl);
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Conteneur flottant en haut de l'écran (respectant la Safe Area Android) */}
      {toasts.length > 0 && (
        <div
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-3 space-y-2 pointer-events-none"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              onClick={() => handleToastClick(toast)}
              className={`pointer-events-auto w-full rounded-2xl bg-[#123C32] text-[#F8F6F0] border-2 border-[#E5C78B] shadow-2xl p-3.5 flex items-start gap-3 transition transform animate-in fade-in slide-in-from-top-3 duration-200 ${
                toast.targetUrl ? 'cursor-pointer hover:brightness-110 active:scale-[0.99]' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#E5C78B]/20 border border-[#E5C78B]/50 text-[#E5C78B] flex items-center justify-center shrink-0 mt-0.5">
                <Bell className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs sm:text-sm font-extrabold text-[#E5C78B] truncate">
                  {toast.title}
                </p>
                {toast.body && (
                  <p className="text-xs text-slate-100 line-clamp-2 mt-0.5 leading-snug">
                    {toast.body}
                  </p>
                )}
                {toast.targetUrl && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E5C78B] mt-1">
                    <span>Voir maintenant</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dismissToast(toast.id);
                }}
                className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition shrink-0 cursor-pointer"
                aria-label="Fermer la notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

