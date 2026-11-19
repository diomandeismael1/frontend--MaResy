// frontend/src/hooks/useFeatureFlags.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api';

const envDefault = String(import.meta.env.VITE_ENABLE_MONETIZATION || 'false').toLowerCase() === 'true';

let cachedMonetizationEnabled = envDefault;
let hasFetchedConfig = false;
let inflightPromise = null;
const subscribers = new Set();

function notifySubscribers(val) {
  cachedMonetizationEnabled = Boolean(val);
  subscribers.forEach((cb) => {
    try {
      cb(cachedMonetizationEnabled);
    } catch {
      // ignore
    }
  });
}

async function fetchPublicConfig(force = false) {
  if (hasFetchedConfig && !force) {
    return cachedMonetizationEnabled;
  }
  if (inflightPromise && !force) {
    return inflightPromise;
  }

  inflightPromise = api
    .get('/config')
    .then((res) => {
      hasFetchedConfig = true;
      if (typeof res.data?.monetization_enabled === 'boolean') {
        notifySubscribers(res.data.monetization_enabled);
      }
      return cachedMonetizationEnabled;
    })
    .catch(() => {
      return cachedMonetizationEnabled;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

const FeatureFlagsContext = createContext(null);

export function FeatureFlagsProvider({ children }) {
  const userMonetizationFlag = useSelector((state) => state.auth?.user?.monetization_enabled);
  const [monetizationEnabled, setMonetizationEnabled] = useState(() =>
    typeof userMonetizationFlag === 'boolean' ? userMonetizationFlag : cachedMonetizationEnabled
  );
  const [loading, setLoading] = useState(!hasFetchedConfig);

  useEffect(() => {
    const handler = (val) => setMonetizationEnabled(Boolean(val));
    subscribers.add(handler);
    fetchPublicConfig().finally(() => setLoading(false));
    return () => subscribers.delete(handler);
  }, []);

  useEffect(() => {
    if (typeof userMonetizationFlag === 'boolean') {
      notifySubscribers(userMonetizationFlag);
    }
  }, [userMonetizationFlag]);

  const refreshFlags = useCallback(() => fetchPublicConfig(true), []);

  const value = {
    monetizationEnabled,
    freeLaunchMode: !monetizationEnabled,
    loading,
    refreshFlags,
  };

  return React.createElement(FeatureFlagsContext.Provider, { value }, children);
}

/**
 * Hook React useFeatureFlags()
 * Synchronise dynamiquement l'état `monetizationEnabled` depuis GET /api/config
 * (avec fallback sur import.meta.env.VITE_ENABLE_MONETIZATION).
 */
export function useFeatureFlags() {
  const ctx = useContext(FeatureFlagsContext);
  const userMonetizationFlag = useSelector((state) => state.auth?.user?.monetization_enabled);
  const [localEnabled, setLocalEnabled] = useState(() =>
    typeof userMonetizationFlag === 'boolean' ? userMonetizationFlag : cachedMonetizationEnabled
  );
  const [loading, setLoading] = useState(!hasFetchedConfig);

  useEffect(() => {
    if (ctx) return;
    const handler = (val) => setLocalEnabled(Boolean(val));
    subscribers.add(handler);
    fetchPublicConfig().finally(() => setLoading(false));
    return () => subscribers.delete(handler);
  }, [ctx]);

  if (ctx) {
    return ctx;
  }

  return {
    monetizationEnabled: localEnabled,
    freeLaunchMode: !localEnabled,
    loading,
    refreshFlags: () => fetchPublicConfig(true),
  };
}

export default useFeatureFlags;
