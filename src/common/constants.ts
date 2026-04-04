export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
} as const;

export const API_BASE_URL = '/api';
export const PAGE_SIZE = 25;
export const ALLOWED_TAGS = ['a', 'code', 'i', 'strong'] as const;
export const ALLOWED_ATTRS: Record<string, string[]> = {
  a: ['href', 'title'],
};
export const MAX_TXT_SIZE = 100 * 1024;
export const MAX_IMAGE_WIDTH = 320;
export const MAX_IMAGE_HEIGHT = 240;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/gif', 'image/png'];
export const WS_NOTIFICATION_EVENT = 'notification';
export const DEFAULT_SORT_FIELD = 'createdAt' as const;
export const DEFAULT_SORT_ORDER = 'desc' as const;
