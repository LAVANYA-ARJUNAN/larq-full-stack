import { createContext, useCallback, useEffect, useState } from 'react';
import {
  fetchPublicSettings,
  resetAdminSettings,
  updateAdminSettings,
} from '../services/settingsService';

export const DEFAULT_SETTINGS = {
  brandName: 'AERA',
  tagline: 'Pure hydration, intelligently engineered.',
  announcementEnabled: true,
  announcementText:
    'Complimentary Express Shipping Over $100 · 280nm PureVis™ UV-C Sanitization · 2-Year Hardware Warranty',
  supportEmail: 'support@aerapure.com',
  supportPhone: '+1 (800) 555-0194 (Mon–Fri, 9am–6pm PST)',
  studioAddress: '450 Townsend Street, San Francisco, CA',
  freeShippingThreshold: 100,
  shippingFee: 10,
  taxRatePercent: 8,
  showNewsletter: true,
  showSustainability: true,
  maintenanceBanner: '',
  footerNote: 'Crafted with medical-grade 18/8 stainless steel & 280nm UV-C engineering.',
};

export const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const data = await fetchPublicSettings();
      if (data?.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch {
      // Keep default settings if server is unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (settings.brandName) {
      document.title = `${settings.brandName} | ${settings.tagline || 'Pure Hydration'}`;
    }
  }, [settings.brandName, settings.tagline]);

  const saveSettings = async (payload) => {
    const data = await updateAdminSettings(payload);
    if (data?.settings) {
      setSettings((prev) => ({ ...prev, ...data.settings }));
    }
    return data;
  };

  const resetSettings = async () => {
    const data = await resetAdminSettings();
    if (data?.settings) {
      setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    }
    return data;
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings: loadSettings,
        saveSettings,
        resetSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};
