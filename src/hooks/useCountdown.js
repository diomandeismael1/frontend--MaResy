// frontend/src/hooks/useCountdown.js
import { useState, useEffect, useMemo } from "react";

/**
 * Hook personnalisé useCountdown
 * Calcule en temps réel le décompte jusqu'à une date d'expiration.
 * S'actualise chaque minute (60 000 ms) et gère automatiquement l'expiration.
 *
 * @param {string|Date} expiresAt - Date ISO ou objet Date d'expiration du boost
 * @returns {Object} { days, hours, minutes, total, isExpired, formatted }
 */
export function useCountdown(expiresAt) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // Minuteur synchronisé chaque minute (60 secondes)
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const countdown = useMemo(() => {
    if (!expiresAt) {
      return {
        total: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        isExpired: true,
        formatted: "Inactif",
      };
    }

    const expiryTime = new Date(expiresAt).getTime();
    if (isNaN(expiryTime)) {
      return {
        total: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        isExpired: true,
        formatted: "Inactif",
      };
    }

    const difference = expiryTime - now;

    if (difference <= 0) {
      return {
        total: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        isExpired: true,
        formatted: "Expiré",
      };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);

    return {
      total: difference,
      days,
      hours,
      minutes,
      isExpired: false,
      formatted: `${days}j ${hours}h ${minutes}m`,
    };
  }, [expiresAt, now]);

  return countdown;
}

export default useCountdown;
