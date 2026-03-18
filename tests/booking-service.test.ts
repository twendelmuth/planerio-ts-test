import { describe, it, expect, beforeEach } from "vitest";
import { BookingService } from "../src/booking-service";
import { BookingStore } from "../src/store";

describe("BookingService", () => {
  let store: BookingStore;
  let service: BookingService;

  beforeEach(() => {
    store = new BookingStore();
    service = new BookingService(store);
  });

  describe("createBooking", () => {
    it("should create a booking with pending status", () => {
      const booking = service.createBooking(
        "room-1",
        "user-1",
        "Team Standup",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T09:30:00Z"),
      );

      expect(booking.status).toBe("pending");
      expect(booking.roomId).toBe("room-1");
      expect(booking.userId).toBe("user-1");
      expect(booking.title).toBe("Team Standup");
      expect(booking.id).toBeDefined();
    });

    it("should reject bookings where end time is before start time", () => {
      expect(() =>
        service.createBooking(
          "room-1",
          "user-1",
          "Invalid",
          new Date("2025-06-15T10:00:00Z"),
          new Date("2025-06-15T09:00:00Z"),
        ),
      ).toThrow("End time must be after start time");
    });

    it("should reject bookings where start and end time are the same", () => {
      const time = new Date("2025-06-15T10:00:00Z");
      expect(() =>
        service.createBooking("room-1", "user-1", "Zero duration", time, time),
      ).toThrow("End time must be after start time");
    });
  });

  describe("confirmBooking", () => {
    it("should confirm a pending booking", () => {
      const booking = service.createBooking(
        "room-1",
        "user-1",
        "Meeting",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );

      const confirmed = service.confirmBooking(booking.id);
      expect(confirmed.status).toBe("confirmed");
    });

    it("should throw when confirming a cancelled booking", () => {
      const booking = service.createBooking(
        "room-1",
        "user-1",
        "Meeting",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );
      service.cancelBooking(booking.id);

      expect(() => service.confirmBooking(booking.id)).toThrow(
        "Cannot confirm a cancelled booking",
      );
    });

    it("should throw when booking does not exist", () => {
      expect(() => service.confirmBooking("nonexistent")).toThrow(
        "Booking nonexistent not found",
      );
    });
  });

  describe("confirmAllPending", () => {
    it("should confirm all pending bookings", async () => {
      service.createBooking(
        "room-1",
        "user-1",
        "Meeting A",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );
      service.createBooking(
        "room-2",
        "user-2",
        "Meeting B",
        new Date("2025-06-15T10:00:00Z"),
        new Date("2025-06-15T11:00:00Z"),
      );
      service.createBooking(
        "room-3",
        "user-3",
        "Meeting C",
        new Date("2025-06-15T11:00:00Z"),
        new Date("2025-06-15T12:00:00Z"),
      );

      const confirmed = await service.confirmAllPending();

      expect(confirmed).toHaveLength(3);
      expect(confirmed.every((b) => b.status === "confirmed")).toBe(true);
    });

    it("should not confirm already cancelled bookings", async () => {
      const booking = service.createBooking(
        "room-1",
        "user-1",
        "Meeting",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );
      service.cancelBooking(booking.id);

      service.createBooking(
        "room-2",
        "user-2",
        "Other Meeting",
        new Date("2025-06-15T10:00:00Z"),
        new Date("2025-06-15T11:00:00Z"),
      );

      const confirmed = await service.confirmAllPending();

      // Only the non-cancelled booking should be confirmed
      expect(confirmed).toHaveLength(1);
      expect(confirmed[0].title).toBe("Other Meeting");
    });
  });

  describe("getBookingsForDate", () => {
    it("should return all bookings for a specific date", () => {
      service.createBooking(
        "room-1",
        "user-1",
        "Morning Meeting",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );
      service.createBooking(
        "room-2",
        "user-2",
        "Afternoon Meeting",
        new Date("2025-06-15T14:00:00Z"),
        new Date("2025-06-15T15:00:00Z"),
      );
      service.createBooking(
        "room-1",
        "user-1",
        "Next Day Meeting",
        new Date("2025-06-16T09:00:00Z"),
        new Date("2025-06-16T10:00:00Z"),
      );

      const bookings = service.getBookingsForDate(new Date("2025-06-15T00:00:00Z"));
      expect(bookings).toHaveLength(2);
    });

    it("should return empty array when no bookings exist for date", () => {
      service.createBooking(
        "room-1",
        "user-1",
        "Meeting",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );

      const bookings = service.getBookingsForDate(new Date("2025-07-01T00:00:00Z"));
      expect(bookings).toHaveLength(0);
    });
  });

  describe("cancelAndNotify", () => {
    it("should cancel booking and return notification count", async () => {
      const booking = service.createBooking(
        "room-1",
        "user-1",
        "Meeting",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );

      const mockNotify = async (_booking: typeof booking): Promise<number> => {
        return 3;
      };

      const result = await service.cancelAndNotify(booking.id, mockNotify);

      expect(result.booking.status).toBe("cancelled");
      expect(result.notificationCount).toBe(3);
      expect(typeof result.notificationCount).toBe("number");
    });
  });
});
