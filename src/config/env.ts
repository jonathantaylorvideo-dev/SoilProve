interface ImportMetaEnv {
  readonly VITE_TEST_MODE?: string;
  readonly VITE_API_BASE_URL?: string;
}

interface CustomImportMeta {
  readonly env: ImportMetaEnv;
}

export const getEnvironmentConfig = () => {
  const customMeta = import.meta as unknown as CustomImportMeta;
  return {
    isTestMode: customMeta.env.VITE_TEST_MODE === 'true',
    apiBaseUrl: customMeta.env.VITE_API_BASE_URL ?? 'https://api.soilprove.internal',
  };
};