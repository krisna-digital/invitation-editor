const v = import.meta.env.VITE_VIEWER_URL || (import.meta.env.DEV ? 'http://localhost:5173/invitation-viewer/' : 'https://krisna-digital.github.io/invitation-viewer/');
export const VIEWER_URL = v.endsWith('/') ? v : v + '/';
export const VIEWER_ORIGIN = new URL(VIEWER_URL).origin;
