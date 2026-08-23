// Thin fetch wrapper for the Express backend. Stores the JWT in localStorage
// and injects it on every request. Throws an ApiError with the server message
// so React components can render it.

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:10000';

export const TOKEN_KEY = 'bd_token';
export const USER_KEY = 'bd_user';

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setSession({ token, user }) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function apiFetch(path, { method = 'GET', body, headers = {}, isForm = false } = {}) {
  const url = `${API_BASE}${path}`;
  const finalHeaders = { ...headers };
  const token = getToken();
  if (token) finalHeaders.Authorization = `Bearer ${token}`;

  let payload;
  if (body !== undefined && !isForm) {
    finalHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  } else if (isForm) {
    payload = body; // FormData — let the browser set Content-Type
  }

  const res = await fetch(url, { method, headers: finalHeaders, body: payload });
  const text = await res.text();
  const data = text ? safeJson(text) : null;

  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, data);
  }
  return data;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

// --- Endpoints --------------------------------------------------------------

// Auth
export const register = (body) =>
  apiFetch('/api/auth/register', { method: 'POST', body });
export const login = (body) =>
  apiFetch('/api/auth/login', { method: 'POST', body });
export const me = () => apiFetch('/api/auth/me');
export const updateMe = (body) =>
  apiFetch('/api/auth/me', { method: 'PATCH', body });

// Places
export const listPlaces = (params = {}) => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const q = qs.toString();
  return apiFetch(`/api/places${q ? `?${q}` : ''}`);
};
export const nearbyPlaces = ({ lng, lat, radiusKm = 25, limit = 20 }) => {
  const qs = new URLSearchParams({ lng, lat, radiusKm, limit });
  return apiFetch(`/api/places/nearby?${qs.toString()}`);
};
export const getPlace = (idOrSlug) => apiFetch(`/api/places/${idOrSlug}`);

// Bookings
export const createBooking = (body) =>
  apiFetch('/api/bookings', { method: 'POST', body });
export const myBookings = () => apiFetch('/api/bookings/mine');
export const getBooking = (id) => apiFetch(`/api/bookings/${id}`);
export const cancelBooking = (id) =>
  apiFetch(`/api/bookings/${id}/cancel`, { method: 'PATCH' });

// Reviews
export const listReviews = (placeId) =>
  apiFetch(`/api/reviews/places/${placeId}`);
export const upsertReview = (placeId, body) =>
  apiFetch(`/api/reviews/places/${placeId}`, { method: 'POST', body });

// Guides / DigiLocker
export const verifyGuide = (body) =>
  apiFetch('/api/digilocker/verify', { method: 'POST', body });
export const listGuides = (params = {}) => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const q = qs.toString();
  return apiFetch(`/api/digilocker/guides${q ? `?${q}` : ''}`);
};
export const getGuide = (id) => apiFetch(`/api/digilocker/guides/${id}`);

// Uploads
export const uploadImage = (file) => {
  const fd = new FormData();
  fd.append('image', file);
  return apiFetch('/api/uploads/image', { method: 'POST', body: fd, isForm: true });
};
