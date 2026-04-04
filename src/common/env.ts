const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

const getBrowserOrigin = () =>
  typeof window !== 'undefined' ? window.location.origin : '';

export const API_BASE_URL = trimTrailingSlash(
  import.meta.env.VITE_API_URL || getBrowserOrigin(),
);

export const WS_URL = trimTrailingSlash(
  import.meta.env.VITE_WS_URL || getBrowserOrigin(),
);
