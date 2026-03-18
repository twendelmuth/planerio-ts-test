import { Booking, BookingStatus } from "./types";
import { BookingStore } from "./store";

export class BookingService {
  constructor(private store: BookingStore) {}

  createBooking(
    roomId: string,
    userId: string,
    title: string,
    startTime: Date,
    endTime: Date,
  ): Booking {
    if (endTime <= startTime) {
      throw new Error("End time must be after start time");
    }

    const booking: Booking = {
      id: crypto.randomUUID(),
      roomId,
      userId,
      title,
      startTime,
      endTime,
      status: "pending",
      createdAt: new Date(),
    };

    return this.store.addBooking(booking);
  }

  confirmBooking(bookingId: string): Booking {
    const booking = this.store.getBooking(bookingId);
    if (!booking) {
      throw new Error(`Booking ${bookingId} not found`);
    }
    if (booking.status === "cancelled") {
      throw new Error("Cannot confirm a cancelled booking");
    }
    return this.store.updateBooking(bookingId, { status: "confirmed" });
  }

  cancelBooking(bookingId: string): Booking {
    const booking = this.store.getBooking(bookingId);
    if (!booking) {
      throw new Error(`Booking ${bookingId} not found`);
    }
    return this.store.updateBooking(bookingId, { status: "cancelled" });
  }

  /**
   * Confirms all pending bookings and returns the confirmed bookings.
   */
  async confirmAllPending(): Promise<Booking[]> {
    const allBookings = this.store.getAllBookings();
    const pending = allBookings.filter((b) => b.status === "pending");
    const confirmed: Booking[] = [];

    pending.forEach(async (booking) => {
      await this.asyncConfirmStep(booking.id);
      const updated = this.confirmBooking(booking.id);
      confirmed.push(updated);
    });

    return confirmed;
  }

  /**
   * Returns all bookings for a specific date (matching by calendar day).
   */
  getBookingsForDate(date: Date): Booking[] {
    const allBookings = this.store.getAllBookings();

    return allBookings.filter((booking) => {
      const bookingDate = new Date(
        booking.startTime.getFullYear(),
        booking.startTime.getMonth(),
        booking.startTime.getDate(),
      );
      const targetDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      );

      return bookingDate == targetDate;
    });
  }

  /**
   * Cancels a booking and notifies all affected parties.
   * Returns the cancelled booking and a count of notifications sent.
   */
  async cancelAndNotify(
    bookingId: string,
    notifyFn: (booking: Booking) => Promise<number>,
  ): Promise<{ booking: Booking; notificationCount: number }> {
    const booking = this.cancelBooking(bookingId);

    const notificationCount = notifyFn(booking) as unknown as number;

    return { booking, notificationCount };
  }

  getBookingsByStatus(status: BookingStatus): Booking[] {
    return this.store.getAllBookings().filter((b) => b.status === status);
  }

  getBookingsByRoom(roomId: string): Booking[] {
    return this.store.getBookingsByRoom(roomId);
  }

  private async asyncConfirmStep(_bookingId: string): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 10));
  }
}
