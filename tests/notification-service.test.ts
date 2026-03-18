import { describe, it, expect, beforeEach } from "vitest";
import { NotificationService } from "../src/notification-service";
import { BookingStore } from "../src/store";
import { User, Booking } from "../src/types";

describe("NotificationService", () => {
  let store: BookingStore;
  let service: NotificationService;

  const testUsers: User[] = [
    {
      id: "user-1",
      name: "Alice",
      email: "alice@example.com",
      notificationPreference: "email",
    },
    {
      id: "user-2",
      name: "Bob",
      email: "bob@example.com",
      notificationPreference: "sms",
    },
    {
      id: "user-3",
      name: "Charlie",
      email: "charlie@example.com",
      notificationPreference: "none",
    },
  ];

  beforeEach(() => {
    store = new BookingStore();
    service = new NotificationService(store);

    testUsers.forEach((user) => store.addUser(user));

    store.addBooking({
      id: "booking-1",
      roomId: "room-1",
      userId: "user-1",
      title: "Team Standup",
      startTime: new Date("2025-06-15T09:00:00Z"),
      endTime: new Date("2025-06-15T09:30:00Z"),
      status: "confirmed",
      createdAt: new Date(),
    });

    store.addBooking({
      id: "booking-2",
      roomId: "room-1",
      userId: "user-2",
      title: "Sprint Planning",
      startTime: new Date("2025-06-15T10:00:00Z"),
      endTime: new Date("2025-06-15T11:00:00Z"),
      status: "confirmed",
      createdAt: new Date(),
    });

    store.addBooking({
      id: "booking-3",
      roomId: "room-1",
      userId: "user-3",
      title: "Retrospective",
      startTime: new Date("2025-06-15T14:00:00Z"),
      endTime: new Date("2025-06-15T15:00:00Z"),
      status: "confirmed",
      createdAt: new Date(),
    });
  });

  describe("notifyRoomUsers", () => {
    it("should notify all users in a room except those with preference 'none'", async () => {
      const count = await service.notifyRoomUsers(
        "room-1",
        "Room maintenance scheduled",
        "booking_updated",
      );

      // user-1 (email) + user-2 (sms) = 2, user-3 has preference "none"
      expect(count).toBe(2);
    });

    it("should log sent notifications", async () => {
      await service.notifyRoomUsers(
        "room-1",
        "Fire drill",
        "booking_cancelled",
      );

      const history = service.getHistory();
      expect(history.length).toBe(2);
      expect(history[0].message).toBe("Fire drill");
    });

    it("should emit a booking event", async () => {
      let emittedEvent: unknown = null;
      service.onBookingEvent((event: unknown) => {
        emittedEvent = event;
      });

      await service.notifyRoomUsers("room-1", "Test", "booking_updated");

      expect(emittedEvent).not.toBeNull();
    });
  });

  describe("sendBatchReminders", () => {
    it("should send reminders for valid bookings", async () => {
      const results = await service.sendBatchReminders([
        "booking-1",
        "booking-2",
      ]);

      expect(results).toHaveLength(2);
    });

    it("should skip bookings that do not exist", async () => {
      const results = await service.sendBatchReminders([
        "booking-1",
        "nonexistent",
        "booking-2",
      ]);

      expect(results).toHaveLength(2);
    });

    it("should skip users with notification preference 'none'", async () => {
      const results = await service.sendBatchReminders([
        "booking-1",
        "booking-3", // user-3 has preference "none"
      ]);

      expect(results).toHaveLength(1);
    });
  });

  describe("history management", () => {
    it("should track all sent notifications", async () => {
      await service.notifyRoomUsers("room-1", "Test 1", "booking_created");
      await service.sendBatchReminders(["booking-1"]);

      const history = service.getHistory();
      // 2 from notifyRoomUsers + 1 from sendBatchReminders
      expect(history.length).toBe(3);
    });

    it("should clear history", async () => {
      await service.notifyRoomUsers("room-1", "Test", "booking_created");
      service.clearHistory();

      expect(service.getHistory()).toHaveLength(0);
    });
  });
});
