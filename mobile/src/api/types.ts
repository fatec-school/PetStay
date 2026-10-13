// Contratos JSON dos microsserviços, como chegam pelo Gateway.
// Datas (LocalDate) vêm como "AAAA-MM-DD"; instantes (Instant) como ISO-8601; valores (BigDecimal) como número.

export type ApiRole = 'CLIENT' | 'EMPLOYEE' | 'ADMIN';

export type UserResponse = { id: string; name: string; email: string; role: ApiRole; createdAt: string };

export type SessionResponse = { token: string; user: UserResponse };

export type Species = 'DOG' | 'CAT';
export type PetSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export type PetRequest = {
  name: string;
  species: Species;
  breed?: string;
  size: PetSize;
  vaccines?: string;
  notes?: string;
};

export type PetResponse = PetRequest & { id: string; ownerId: string; createdAt: string };

export type ServiceCategory = 'BOARDING' | 'DAYCARE' | 'ADDON';

export type CatalogItemRequest = {
  name: string;
  description?: string;
  category: ServiceCategory;
  price: number;
  active: boolean;
};

export type CatalogItem = CatalogItemRequest & { id: string };

export type DayAvailability = { date: string; capacity: number; booked: number; remaining: number };

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';
export type StayStage = 'WAITING' | 'CHECKED_IN' | 'CHECKED_OUT';
export type CancellationReason = 'PAYMENT_REJECTED' | 'CANCELLED_BY_CLIENT' | 'CANCELLED_BY_ADMIN';

export type BookingRequest = {
  petId: string;
  stayId: string;
  startDate: string;
  endDate: string;
  addonIds: string[];
  simulateRejection: boolean;
};

export type Addon = { serviceId: string; name: string; price: number; done: boolean };
export type Note = { authorName: string; text: string; createdAt: string };

export type Booking = {
  id: string;
  clientId: string;
  clientName: string | null;
  petId: string;
  petName: string;
  stayId: string;
  stayName: string;
  startDate: string;
  endDate: string;
  addons: Addon[];
  totalPrice: number;
  status: BookingStatus;
  stage: StayStage;
  cancellationReason: CancellationReason | null;
  notes: Note[];
  createdAt: string;
  updatedAt: string;
};

export type Summary = {
  date: string;
  capacity: number;
  bookedOnDay: number;
  occupancyPercent: number;
  pendingBookings: number;
  confirmedBookingsInMonth: number;
  expectedRevenueInMonth: number;
};

export type NotificationType = 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED' | 'PET_READY';

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  bookingId: string | null;
  read: boolean;
  createdAt: string;
};
