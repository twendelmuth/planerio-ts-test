import { Booking, Room, User, Notification } from "./types";

export class BookingStore {
  private bookings: Map<string, Booking> = new Map();
  private rooms: Map<string, Room> = new Map();
  private users: Map<string, User> = new Map();
  private notifications: Map<string, Notification> = new Map();

  // --- Booking operations ---

  addBooking(booking: Booking): Booking {
    this.bookings.set(booking.id, booking);
    return booking;
  }

  getBooking(id: string): Booking | undefined {
    return this.bookings.get(id);
  }

  getAllBookings(): Booking[] {
    return Array.from(this.bookings.values());
  }

  getBookingsByRoom(roomId: string): Booking[] {
    return this.getAllBookings().filter((b) => b.roomId === roomId);
  }

  getBookingsByUser(userId: string): Booking[] {
    return this.getAllBookings().filter((b) => b.userId === userId);
  }

  updateBooking(id: string, updates: Partial<Omit<Booking, "id">>): Booking {
    const existing = this.bookings.get(id);
    if (!existing) {
      throw new Error(`Booking ${id} not found`);
    }
    const updated = { ...existing, ...updates };
    this.bookings.set(id, updated);
    return updated;
  }

  deleteBooking(id: string): boolean {
    return this.bookings.delete(id);
  }

  // --- Room operations ---

  addRoom(room: Room): Room {
    this.rooms.set(room.id, room);
    return room;
  }

  getRoom(id: string): Room | undefined {
    return this.rooms.get(id);
  }

  getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }

  // --- User operations ---

  addUser(user: User): User {
    this.users.set(user.id, user);
    return user;
  }

  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  // --- Notification operations ---

  addNotification(notification: Notification): Notification {
    this.notifications.set(notification.id, notification);
    return notification;
  }

  getNotificationsByBooking(bookingId: string): Notification[] {
    return Array.from(this.notifications.values()).filter(
      (n) => n.bookingId === bookingId,
    );
  }

  getNotificationsByUser(userId: string): Notification[] {
    return Array.from(this.notifications.values()).filter(
      (n) => n.userId === userId,
    );
  }

  // --- Reset (for testing) ---

  reset(): void {
    this.bookings.clear();
    this.rooms.clear();
    this.users.clear();
    this.notifications.clear();
  }
}
