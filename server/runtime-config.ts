type RuntimeConfig = {
  fallbackSeconds: number;
  maintenanceMode: boolean;
};

const g = globalThis as typeof globalThis & { __aetherConfig?: RuntimeConfig };

function config(): RuntimeConfig {
  if (!g.__aetherConfig) {
    g.__aetherConfig = {
      fallbackSeconds: Number(process.env.MATCH_FALLBACK_SECONDS || 15),
      maintenanceMode: false,
    };
  }
  return g.__aetherConfig;
}

export function getMatchFallbackSeconds() {
  return config().fallbackSeconds;
}

export function setMatchFallbackSeconds(seconds: number) {
  config().fallbackSeconds = Math.min(120, Math.max(3, seconds));
}

export function getMaintenanceMode() {
  return config().maintenanceMode;
}

export function setMaintenanceMode(value: boolean) {
  config().maintenanceMode = value;
}
