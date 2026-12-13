export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  MY_BOOKINGS: '/bookings',
  ADMIN: '/admin',
};

export const EVENT_CATEGORIES = [
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
  { value: 'other', label: 'Other' },
];

export const BOOKING_STATUS = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
};

export const STORAGE_KEYS = {
  TOKEN: 'etbs_auth_token',
  USER: 'etbs_auth_user',
};
