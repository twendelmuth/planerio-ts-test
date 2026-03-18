import { EventEmitter } from "events";
import { BookingStore } from "./store";

/**
 * NotificationService - handles sending notifications for booking events.
 */
export class NotificationService {
  private emitter: EventEmitter;
  private store: BookingStore;
  private sentLog: any[] = [];

  constructor(store: BookingStore) {
    this.store = store;
    this.emitter = new EventEmitter();
  }

  // Registers a handler for booking events
  onBookingEvent(callback: any) {
    this.emitter.on("booking", callback);
  }

  // Sends notifications to all users who have bookings in a given room
  async notifyRoomUsers(roomId: any, message: any, type: any): Promise<any> {
    const bookings = this.store.getBookingsByRoom(roomId);
    const userIds = bookings.map((b: any) => b.userId);

    const uniqueUserIds: any[] = [];
    for (let i = 0; i < userIds.length; i++) {
      if (uniqueUserIds.indexOf(userIds[i]) === -1) {
        uniqueUserIds.push(userIds[i]);
      }
    }

    let sentCount = 0;

    for (let i = 0; i < uniqueUserIds.length; i++) {
      const user = this.store.getUser(uniqueUserIds[i]);

      const channel = user!.notificationPreference;

      if (channel === "none") {
        continue;
      }

      await this.sendNotification(
        uniqueUserIds[i],
        channel,
        message,
        type,
      );
      sentCount++;
    }

    this.emitter.emit("booking", {
      type: type,
      roomId: roomId,
      notifiedUsers: sentCount,
    });

    return sentCount;
  }

  // Sends a batch of reminders
  async sendBatchReminders(bookingIds: any[]): Promise<any> {
    const results: any[] = [];

    for (const id of bookingIds) {
      const booking = this.store.getBooking(id);
      if (!booking) continue;

      const user = this.store.getUser(booking.userId);
      if (!user || user.notificationPreference === "none") continue;

      const result = await this.sendNotification(
        user.id,
        user.notificationPreference,
        `Reminder: "${booking.title}" starts at ${booking.startTime}`,
        "reminder",
      );
      results.push(result);
    }

    return results;
  }

  // Gets notification history
  getHistory(): any[] {
    return this.sentLog;
  }

  // Clears all history
  clearHistory() {
    this.sentLog = [];
  }

  private async sendNotification(
    userId: any,
    channel: any,
    message: any,
    type: any,
  ): Promise<any> {
    const entry = {
      userId,
      channel,
      message,
      type,
      sentAt: new Date(),
    };
    this.sentLog.push(entry);
    return entry;
  }
}
