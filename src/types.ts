export type BookingStatus = "confirmed" | "cancelled" | "pending";

export type NotificationChannel = "email" | "sms" | "none";

export type NotificationType =
  | "booking_created"
  | "booking_cancelled"
  | "booking_updated"
  | "reminder";

export interface Room {
  id: string;
  name: string;
  capacity: number;
  floor: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  notificationPreference: NotificationChannel;
}

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  title: string;
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  createdAt: Date;
}

export interface Notification {
  id: string;
  bookingId: string;
  userId: string;
  type: NotificationType;
  channel: NotificationChannel;
  message: string;
  sentAt: Date | null;
  error: string | null;
}

export interface OccupancyReport {
  roomId: string;
  roomName: string;
  date: Date;
  totalBookedMinutes: number;
  occupancyRate: number;
}

export interface ConflictResult {
  hasConflict: boolean;
  conflictingBookings: Booking[];
}
