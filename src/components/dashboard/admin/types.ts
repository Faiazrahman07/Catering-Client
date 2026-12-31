export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface AdminUser {
  _id: string;
  name?: string;
  email?: string;
  role: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  isActive?: boolean;
}

export interface AdminCategory {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminPackage {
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

export interface AdminBooking {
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

export interface AdminPayment {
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
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  paymentMethod?: string;
}

export interface AdminStatistics {
  totalUsers: number;
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  totalRevenue: number;
  totalCompletedEvents: number;
}

export interface AdminMonthlyRevenue {
  _id: string;
  totalRevenue: number;
  totalPayments: number;
}

export interface AdminBookingStatusAnalytics {
  _id: string;
  totalBookings: number;
}

export interface AdminPopularPackageAnalytics {
  packageId: string;
  package: AdminPackage | null;
  totalBookings: number;
}

export interface AdminManagerBookingAnalytics {
  managerId: string;
  managerName?: string;
  managerEmail?: string;
  totalBookings: number;
}

export interface CategoryPayload {
  name: string;
  description: string;
  image: string;
}

export type NoticeType = "success" | "error";

export interface NoticeMessage {
  type: NoticeType;
  message: string;
}
