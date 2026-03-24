export const environment = {
  production: true,
  authFrontBaseUrl: 'http://localhost:60000',
  authBackendBaseUrl: 'http://localhost:5000/api',
  backendBaseUrl: 'http://localhost:5004/api',
  apiKey: 'web_78fA3LpZyXR9QwG2cKmBo5TdUvNs6eYJ',
  inactivityConfig: {
    thresholdMs: 15 * 60 * 1000,
    checkIntervalMs: 60000,
    debounceMs: 5000
  }
};
