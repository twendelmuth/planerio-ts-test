import { Booking, ConflictResult, OccupancyReport } from "./types";
import { BookingStore } from "./store";

const BUSINESS_DAY_MINUTES = 8 * 60; // 8-hour business day = 480 minutes

export class AnalyticsService {
  constructor(private store: BookingStore) {}

  /**
   * TASK: Implement this method.
   *
   * Detects whether a proposed booking conflicts with any existing bookings
   * for the same room. Two bookings conflict if their time ranges overlap.
   *
   * Rules:
   * - Only check against bookings with status "confirmed" or "pending"
   * - Bookings that merely touch (one ends exactly when another starts) do NOT conflict
   * - Cancelled bookings should be ignored
   *
   * @param roomId - The room to check for conflicts
   * @param startTime - Proposed booking start time
   * @param endTime - Proposed booking end time
   * @param excludeBookingId - Optional booking ID to exclude (for updates)
   * @returns ConflictResult with hasConflict flag and array of conflicting bookings
   */
  checkConflicts(
    roomId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string,
  ): ConflictResult {
    // TODO: Implement conflict detection
    throw new Error("Not implemented");
  }

  /**
   * TASK: Implement this method.
   *
   * Calculates the occupancy rate for a given room on a given date.
   * The occupancy rate is the percentage of the business day (8 hours)
   * that is booked.
   *
   * Rules:
   * - Only count "confirmed" bookings
   * - If bookings overlap, don't double-count the overlapping time
   * - Clamp bookings to the business day (09:00 - 17:00)
   * - Return a value between 0 and 1 (e.g., 0.75 = 75% occupied)
   *
   * @param roomId - The room to calculate occupancy for
   * @param date - The date to check
   * @returns OccupancyReport with occupancy details
   */
  getOccupancyRate(roomId: string, date: Date): OccupancyReport {
    // TODO: Implement occupancy calculation
    throw new Error("Not implemented");
  }

  /**
   * TASK: Implement this method.
   *
   * Returns the top N most booked rooms, sorted by booking count descending.
   * Only counts non-cancelled bookings.
   *
   * @param limit - Maximum number of rooms to return
   * @returns Array of { roomId, roomName, bookingCount } sorted by count desc
   */
  getMostBookedRooms(
    limit: number,
  ): Array<{ roomId: string; roomName: string; bookingCount: number }> {
    // TODO: Implement most-booked-rooms ranking
    throw new Error("Not implemented");
  }
}
