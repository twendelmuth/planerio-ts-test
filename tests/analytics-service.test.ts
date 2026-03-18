import { describe, it, expect, beforeEach } from "vitest";
import { AnalyticsService } from "../src/analytics-service";
import { BookingStore } from "../src/store";
import { Room } from "../src/types";

describe("AnalyticsService", () => {
  let store: BookingStore;
  let service: AnalyticsService;

  const rooms: Room[] = [
    { id: "room-1", name: "Alpha", capacity: 10, floor: 1 },
    { id: "room-2", name: "Beta", capacity: 6, floor: 1 },
    { id: "room-3", name: "Gamma", capacity: 4, floor: 2 },
  ];

  beforeEach(() => {
    store = new BookingStore();
    service = new AnalyticsService(store);
    rooms.forEach((room) => store.addRoom(room));
  });

  describe("checkConflicts", () => {
    beforeEach(() => {
      // Existing confirmed booking: 09:00 - 10:00 in room-1
      store.addBooking({
        id: "existing-1",
        roomId: "room-1",
        userId: "user-1",
        title: "Morning Standup",
        startTime: new Date("2025-06-15T09:00:00Z"),
        endTime: new Date("2025-06-15T10:00:00Z"),
        status: "confirmed",
        createdAt: new Date(),
      });

      // Existing pending booking: 14:00 - 15:00 in room-1
      store.addBooking({
        id: "existing-2",
        roomId: "room-1",
        userId: "user-2",
        title: "Afternoon Session",
        startTime: new Date("2025-06-15T14:00:00Z"),
        endTime: new Date("2025-06-15T15:00:00Z"),
        status: "pending",
        createdAt: new Date(),
      });

      // Cancelled booking: 11:00 - 12:00 in room-1 (should be ignored)
      store.addBooking({
        id: "existing-3",
        roomId: "room-1",
        userId: "user-3",
        title: "Cancelled Meeting",
        startTime: new Date("2025-06-15T11:00:00Z"),
        endTime: new Date("2025-06-15T12:00:00Z"),
        status: "cancelled",
        createdAt: new Date(),
      });
    });

    it("should detect a conflict with an overlapping booking", () => {
      // Proposed: 09:30 - 10:30 overlaps with existing-1 (09:00 - 10:00)
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T09:30:00Z"),
        new Date("2025-06-15T10:30:00Z"),
      );

      expect(result.hasConflict).toBe(true);
      expect(result.conflictingBookings).toHaveLength(1);
      expect(result.conflictingBookings[0].id).toBe("existing-1");
    });

    it("should detect conflicts with multiple bookings", () => {
      // Proposed: 09:00 - 15:00 overlaps with existing-1 AND existing-2
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T15:00:00Z"),
      );

      expect(result.hasConflict).toBe(true);
      expect(result.conflictingBookings).toHaveLength(2);
    });

    it("should NOT detect conflict when bookings merely touch", () => {
      // Proposed: 10:00 - 11:00 starts exactly when existing-1 ends
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T10:00:00Z"),
        new Date("2025-06-15T11:00:00Z"),
      );

      expect(result.hasConflict).toBe(false);
      expect(result.conflictingBookings).toHaveLength(0);
    });

    it("should NOT detect conflict with a cancelled booking", () => {
      // Proposed: 11:00 - 12:00 overlaps with existing-3 which is cancelled
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T11:00:00Z"),
        new Date("2025-06-15T12:00:00Z"),
      );

      expect(result.hasConflict).toBe(false);
    });

    it("should NOT detect conflict in a different room", () => {
      // Proposed: 09:00 - 10:00 in room-2 (existing-1 is in room-1)
      const result = service.checkConflicts(
        "room-2",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
      );

      expect(result.hasConflict).toBe(false);
    });

    it("should exclude a specific booking ID (for updates)", () => {
      // Proposed: 09:00 - 10:00 in room-1 but exclude existing-1
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T09:00:00Z"),
        new Date("2025-06-15T10:00:00Z"),
        "existing-1",
      );

      expect(result.hasConflict).toBe(false);
    });

    it("should detect conflict when new booking fully contains existing", () => {
      // Proposed: 08:00 - 11:00 fully contains existing-1 (09:00 - 10:00)
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T08:00:00Z"),
        new Date("2025-06-15T11:00:00Z"),
      );

      expect(result.hasConflict).toBe(true);
      expect(result.conflictingBookings[0].id).toBe("existing-1");
    });

    it("should detect conflict when new booking is fully contained", () => {
      // Proposed: 09:15 - 09:45 is fully within existing-1 (09:00 - 10:00)
      const result = service.checkConflicts(
        "room-1",
        new Date("2025-06-15T09:15:00Z"),
        new Date("2025-06-15T09:45:00Z"),
      );

      expect(result.hasConflict).toBe(true);
    });
  });

  describe("getOccupancyRate", () => {
    it("should return 0 for a room with no bookings", () => {
      const report = service.getOccupancyRate(
        "room-3",
        new Date("2025-06-15"),
      );

      expect(report.occupancyRate).toBe(0);
      expect(report.totalBookedMinutes).toBe(0);
    });

    it("should calculate occupancy for a single booking", () => {
      // 2-hour confirmed booking (09:00 - 11:00) = 120 min out of 480 = 0.25
      store.addBooking({
        id: "occ-1",
        roomId: "room-1",
        userId: "user-1",
        title: "Long Meeting",
        startTime: new Date("2025-06-15T09:00:00Z"),
        endTime: new Date("2025-06-15T11:00:00Z"),
        status: "confirmed",
        createdAt: new Date(),
      });

      const report = service.getOccupancyRate(
        "room-1",
        new Date("2025-06-15"),
      );

      expect(report.occupancyRate).toBe(0.25);
      expect(report.totalBookedMinutes).toBe(120);
    });

    it("should not double-count overlapping bookings", () => {
      // Booking 1: 09:00 - 11:00
      store.addBooking({
        id: "occ-2a",
        roomId: "room-1",
        userId: "user-1",
        title: "Meeting A",
        startTime: new Date("2025-06-15T09:00:00Z"),
        endTime: new Date("2025-06-15T11:00:00Z"),
        status: "confirmed",
        createdAt: new Date(),
      });

      // Booking 2: 10:00 - 12:00 (overlaps 1 hour with booking 1)
      store.addBooking({
        id: "occ-2b",
        roomId: "room-1",
        userId: "user-2",
        title: "Meeting B",
        startTime: new Date("2025-06-15T10:00:00Z"),
        endTime: new Date("2025-06-15T12:00:00Z"),
        status: "confirmed",
        createdAt: new Date(),
      });

      const report = service.getOccupancyRate(
        "room-1",
        new Date("2025-06-15"),
      );

      // Total unique time: 09:00 - 12:00 = 180 min, rate = 180/480 = 0.375
      expect(report.totalBookedMinutes).toBe(180);
      expect(report.occupancyRate).toBeCloseTo(0.375);
    });

    it("should clamp bookings to business hours (09:00-17:00)", () => {
      // Booking spans 07:00 - 19:00, but only 09:00-17:00 counts = 480 min
      store.addBooking({
        id: "occ-3",
        roomId: "room-1",
        userId: "user-1",
        title: "All Day",
        startTime: new Date("2025-06-15T07:00:00Z"),
        endTime: new Date("2025-06-15T19:00:00Z"),
        status: "confirmed",
        createdAt: new Date(),
      });

      const report = service.getOccupancyRate(
        "room-1",
        new Date("2025-06-15"),
      );

      expect(report.occupancyRate).toBe(1);
      expect(report.totalBookedMinutes).toBe(480);
    });

    it("should ignore cancelled bookings", () => {
      store.addBooking({
        id: "occ-4",
        roomId: "room-1",
        userId: "user-1",
        title: "Cancelled",
        startTime: new Date("2025-06-15T09:00:00Z"),
        endTime: new Date("2025-06-15T12:00:00Z"),
        status: "cancelled",
        createdAt: new Date(),
      });

      const report = service.getOccupancyRate(
        "room-1",
        new Date("2025-06-15"),
      );

      expect(report.occupancyRate).toBe(0);
    });
  });

  describe("getMostBookedRooms", () => {
    beforeEach(() => {
      // room-1: 3 bookings
      for (let i = 0; i < 3; i++) {
        store.addBooking({
          id: `rank-1-${i}`,
          roomId: "room-1",
          userId: "user-1",
          title: `Room 1 Booking ${i}`,
          startTime: new Date(`2025-06-${15 + i}T09:00:00Z`),
          endTime: new Date(`2025-06-${15 + i}T10:00:00Z`),
          status: "confirmed",
          createdAt: new Date(),
        });
      }

      // room-2: 5 bookings
      for (let i = 0; i < 5; i++) {
        store.addBooking({
          id: `rank-2-${i}`,
          roomId: "room-2",
          userId: "user-2",
          title: `Room 2 Booking ${i}`,
          startTime: new Date(`2025-06-${15 + i}T09:00:00Z`),
          endTime: new Date(`2025-06-${15 + i}T10:00:00Z`),
          status: "confirmed",
          createdAt: new Date(),
        });
      }

      // room-3: 1 booking (confirmed) + 2 cancelled (should be ignored)
      store.addBooking({
        id: "rank-3-0",
        roomId: "room-3",
        userId: "user-3",
        title: "Room 3 Booking",
        startTime: new Date("2025-06-15T09:00:00Z"),
        endTime: new Date("2025-06-15T10:00:00Z"),
        status: "confirmed",
        createdAt: new Date(),
      });
      store.addBooking({
        id: "rank-3-1",
        roomId: "room-3",
        userId: "user-3",
        title: "Cancelled 1",
        startTime: new Date("2025-06-16T09:00:00Z"),
        endTime: new Date("2025-06-16T10:00:00Z"),
        status: "cancelled",
        createdAt: new Date(),
      });
      store.addBooking({
        id: "rank-3-2",
        roomId: "room-3",
        userId: "user-3",
        title: "Cancelled 2",
        startTime: new Date("2025-06-17T09:00:00Z"),
        endTime: new Date("2025-06-17T10:00:00Z"),
        status: "cancelled",
        createdAt: new Date(),
      });
    });

    it("should return rooms sorted by booking count descending", () => {
      const result = service.getMostBookedRooms(3);

      expect(result[0].roomId).toBe("room-2");
      expect(result[0].bookingCount).toBe(5);
      expect(result[1].roomId).toBe("room-1");
      expect(result[1].bookingCount).toBe(3);
      expect(result[2].roomId).toBe("room-3");
      expect(result[2].bookingCount).toBe(1);
    });

    it("should include room names in results", () => {
      const result = service.getMostBookedRooms(3);

      expect(result[0].roomName).toBe("Beta");
      expect(result[1].roomName).toBe("Alpha");
    });

    it("should respect the limit parameter", () => {
      const result = service.getMostBookedRooms(2);
      expect(result).toHaveLength(2);
    });

    it("should not count cancelled bookings", () => {
      const result = service.getMostBookedRooms(3);
      const room3 = result.find((r) => r.roomId === "room-3");

      expect(room3?.bookingCount).toBe(1);
    });
  });
});
