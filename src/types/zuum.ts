export type UserRole = 'customer' | 'admin';

export type ScooterStatus = 'available' | 'in_use' | 'maintenance' | 'low_battery';

export type PaymentMethodType = 'wallet' | 'credit' | 'debit' | 'pix';

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string;
  detail: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf: string;
  role: UserRole;
  status: 'active' | 'blocked';
  walletBalance: number;
  activePassName: string | null;
  activePassMinutesLeft: number;
  paymentMethods: PaymentMethod[];
  avatarUrl: string;
  totalTrips: number;
  totalKm: number;
  co2SavedKg: number;
  acceptedTermsAt: string;
  safetyBriefingCompleted: boolean;
  createdAt: string;
}

export interface Scooter {
  id: string;
  code: string;
  qrCode: string;
  model: string;
  battery: number;
  status: ScooterStatus;
  mapX: number; // 0 to 100 percentage on interactive urban grid
  mapY: number; // 0 to 100 percentage on interactive urban grid
  lat: number;
  lng: number;
  address: string;
  totalKm: number;
  lastMaintenanceAt: string;
  maxSpeedKmh: number;
}

export interface ParkingZone {
  id: string;
  name: string;
  address: string;
  mapX: number;
  mapY: number;
  capacity: number;
  occupied: number;
  active: boolean;
}

export interface PricingConfig {
  unlockFee: number;
  pricePerMinute: number;
  pauseFeePerMinute: number;
  dailyPassPrice: number;
  monthlyPassPrice: number;
}

export interface RidePass {
  id: string;
  name: string;
  description: string;
  price: number;
  minutesIncluded: number;
  validityLabel: string;
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  active: boolean;
  expiresAt: string;
  usageCount: number;
}

export interface Trip {
  id: string;
  userId: string;
  userName: string;
  scooterId: string;
  scooterCode: string;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  distanceKm: number;
  unlockFee: number;
  minuteCost: number;
  discountApplied: number;
  totalCost: number;
  paymentMethodLabel: string;
  startAddress: string;
  endAddress: string;
  rating: number | null;
  reviewTags: string[];
  reviewComment: string;
  status: 'active' | 'completed';
}

export interface PaymentTransaction {
  id: string;
  userId: string;
  type: 'ride' | 'topup' | 'pass';
  amount: number;
  methodLabel: string;
  description: string;
  createdAt: string;
  status: 'demonstrative_ok';
}

export interface MaintenanceTicket {
  id: string;
  scooterId: string;
  scooterCode: string;
  issue: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'in_progress' | 'resolved';
  reportedBy: string;
  reportedAt: string;
  technician: string;
}

export interface ActiveRideState {
  tripId: string;
  scooterId: string;
  scooterCode: string;
  startedAtMs: number;
  elapsedSeconds: number;
  pausedSeconds: number;
  isPaused: boolean;
  distanceKm: number;
  currentSpeedKmh: number;
  startAddress: string;
  paymentMethod: PaymentMethod;
  promoCodeApplied: string | null;
  promoDiscountAmount: number;
  pathPoints: Array<{ x: number; y: number }>;
}

export type CustomerScreen =
  | 'splash'
  | 'onboarding'
  | 'auth'
  | 'map'
  | 'history'
  | 'wallet'
  | 'profile'
  | 'help'
  | 'tariffs';

export type AuthMode = 'login' | 'register' | 'forgot';

export interface ZuumDatabaseState {
  users: User[];
  scooters: Scooter[];
  parkingZones: ParkingZone[];
  pricing: PricingConfig;
  passes: RidePass[];
  promotions: Promotion[];
  trips: Trip[];
  transactions: PaymentTransaction[];
  maintenanceTickets: MaintenanceTicket[];
}
