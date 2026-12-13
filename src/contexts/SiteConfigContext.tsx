import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { supabaseService } from '../lib/supabaseService';

export type SiteConfig = {
  estimateEnabled: boolean;
  estimateMonths: number;
  maintenanceMode: boolean;
};

const DEFAULT_CONFIG: SiteConfig = {
  estimateEnabled: true,
  estimateMonths: 60,
  maintenanceMode: false,
};

type SiteConfigValue = {
  config: SiteConfig;
  refresh: () => Promise<void>;
};

const SiteConfigContext = createContext<SiteConfigValue>({
  config: DEFAULT_CONFIG,
  refresh: async () => {},
});

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);

  const refresh = useCallback(async () => {
    try {
      const p = await supabaseService.getProtocols(true);
      setConfig({
        estimateEnabled: Boolean(p.estimateEnabled),
        estimateMonths: Number(p.estimateMonths) > 0 ? Number(p.estimateMonths) : 60,
        maintenanceMode: Boolean(p.maintenanceMode),
      });
    } catch (_) {
      // Keep the defaults when the settings cannot be read.
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SiteConfigContext.Provider value={{ config, refresh }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export const useSiteConfig = () => useContext(SiteConfigContext);
