export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface ManagerPackage {
  _id: string;
  name: string;
  description: string;
  image?: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  menuItems: string[];
  isAvailable: boolean;
  managerId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
}

export interface ManagerBooking {
  _id: string;
  packageId: string;
  customerId: string;
  managerId?: string;
  eventDate?: string;
  eventLocation?: string;
  guestCount: number;
  specialRequirements?: string;
  pricePerPerson: number;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ManagerPayment {
  _id: string;
  bookingId: string;
  customerId?: string;
  managerId?: string;
  transactionId: string;
  amount: number;
  currency?: string;
  status: string;
  createdAt: string;
  paidAt?: string;
  updatedAt?: string;
  failureReason?: string;
}

export interface ManagerMonthlyRevenueAnalytics {
  _id: string;
  totalRevenue: number;
  totalPayments: number;
}

export interface ManagerBookingStatusAnalytics {
  _id: string;
  totalBookings: number;
}

export interface ManagerPopularPackageAnalytics {
  packageId: string;
  package: ManagerPackage | null;
  totalBookings: number;
}

export interface ManagerAnalyticsOverview {
  managerId: string;
  totalBookings: number;
  totalRevenue: number;
  completedBookings: number;
  pendingBookings: number;
  awaitingPaymentsCount: number;
  bookingStatusDistribution: ManagerBookingStatusAnalytics[];
  monthlyRevenue: ManagerMonthlyRevenueAnalytics[];
  popularPackages: ManagerPopularPackageAnalytics[];
}

export interface PackagePayload {
  name: string;
  description: string;
  image: string;
  categoryId: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  menuItems: string[];
  isAvailable: boolean;
}

export type NoticeType = "success" | "error";

export interface NoticeMessage {
  type: NoticeType;
  message: string;
}
