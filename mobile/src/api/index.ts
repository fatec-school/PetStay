import { request } from './client';
import type {
  ApiRole,
  AppNotification,
  Booking,
  BookingRequest,
  CatalogItem,
  CatalogItemRequest,
  DayAvailability,
  PetRequest,
  PetResponse,
  SessionResponse,
  Summary,
  UserResponse,
} from './types';

export { ApiError, API_URL, errorMessage, setSession, setUnauthorizedHandler } from './client';
export type * from './types';

// Uma função por rota do Gateway (micro-gateway/RoutesConfig e RoutePolicy).
export const api = {
  auth: {
    login: (email: string, password: string) => request<SessionResponse>('POST', '/auth/login', { email, password }),
    register: (name: string, email: string, password: string) =>
      request<SessionResponse>('POST', '/auth/register', { name, email, password }),
    me: () => request<UserResponse>('GET', '/auth/me'),
    logout: () => request<void>('POST', '/auth/logout'),
  },
  users: {
    list: () => request<UserResponse[]>('GET', '/users'),
    create: (body: { name: string; email: string; password: string; role: ApiRole }) =>
      request<UserResponse>('POST', '/users', body),
    update: (id: string, body: { name: string; role: ApiRole }) => request<UserResponse>('PUT', `/users/${id}`, body),
  },
  pets: {
    list: () => request<PetResponse[]>('GET', '/pets'),
    create: (body: PetRequest) => request<PetResponse>('POST', '/pets', body),
    update: (id: string, body: PetRequest) => request<PetResponse>('PUT', `/pets/${id}`, body),
    remove: (id: string) => request<void>('DELETE', `/pets/${id}`),
  },
  services: {
    list: () => request<CatalogItem[]>('GET', '/services'),
    create: (body: CatalogItemRequest) => request<CatalogItem>('POST', '/services', body),
    update: (id: string, body: CatalogItemRequest) => request<CatalogItem>('PUT', `/services/${id}`, body),
  },
  availability: (start: string, end: string) =>
    request<DayAvailability[]>('GET', `/availability?start=${start}&end=${end}`),
  bookings: {
    create: (body: BookingRequest) => request<Booking>('POST', '/bookings', body),
    mine: () => request<Booking[]>('GET', '/bookings/mine'),
    find: (id: string) => request<Booking>('GET', `/bookings/${id}`),
    cancel: (id: string) => request<Booking>('POST', `/bookings/${id}/cancel`),
    checkIn: (id: string) => request<Booking>('POST', `/bookings/${id}/check-in`),
    checkOut: (id: string) => request<Booking>('POST', `/bookings/${id}/check-out`),
    markAddon: (id: string, serviceId: string, done: boolean) =>
      request<Booking>('PUT', `/bookings/${id}/addons/${serviceId}`, { done }),
    addNote: (id: string, text: string) => request<Booking>('POST', `/bookings/${id}/notes`, { text }),
  },
  schedule: (date: string) => request<Booking[]>('GET', `/schedule?date=${date}`),
  capacity: {
    get: () => request<{ dailyCapacity: number }>('GET', '/capacity'),
    update: (dailyCapacity: number) => request<{ dailyCapacity: number }>('PUT', '/capacity', { dailyCapacity }),
  },
  reports: {
    summary: (date: string) => request<Summary>('GET', `/reports/summary?date=${date}`),
    occupancy: (start: string, end: string) =>
      request<DayAvailability[]>('GET', `/reports/occupancy?start=${start}&end=${end}`),
  },
  notifications: {
    list: () => request<AppNotification[]>('GET', '/notifications'),
    markRead: (id: string) => request<void>('POST', `/notifications/${id}/read`),
  },
};
