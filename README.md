# Room Booking System - Live Coding Challenge

A TypeScript room booking management system with some issues to fix, features to implement, and code to improve.

## Setup

```bash
npm install
npm test        # Run tests (some will fail - that's intentional!)
npm run typecheck  # Check TypeScript types
```

## Project Structure

```
src/
  types.ts              # Type definitions (Room, Booking, User, etc.)
  store.ts              # In-memory data store with CRUD operations
  booking-service.ts    # Core booking logic (Task 1)
  notification-service.ts  # Notification handling (Task 3)
  analytics-service.ts  # Analytics & conflict detection (Task 2)

tests/
  booking-service.test.ts
  notification-service.test.ts
  analytics-service.test.ts
```

## Domain

This is a simple room booking system for a co-working space. Users can book rooms for meetings, get notifications about their bookings, and view analytics like occupancy rates.

---

## Tasks

### Task 1: Fix the Bugs (~15 minutes)

The `BookingService` has several bugs causing test failures. Run `npm test` and investigate why the following tests fail:

1. `confirmAllPending > should confirm all pending bookings`
2. `getBookingsForDate > should return all bookings for a specific date`
3. `cancelAndNotify > should cancel booking and return notification count`

**Goal:** Find and fix each bug. Be prepared to explain what caused it and why your fix is correct.

---

### Task 2: Implement Features (~20 minutes)

The `AnalyticsService` has three methods that need implementation. Tests are already written.

Pick **at least two** of the following (in order of priority):

1. **`checkConflicts()`** - Detect if a proposed booking overlaps with existing ones
2. **`getOccupancyRate()`** - Calculate how much of a room's business day is booked
3. **`getMostBookedRooms()`** - Rank rooms by booking count

**Goal:** Make the tests pass. Focus on correctness and clean code.

---

### Task 3: Refactor the Notification Service (~15 minutes)

The `NotificationService` works (all tests pass) but has significant code quality issues. Review the code and improve it.

**Goal:** Identify and fix as many issues as you can. All existing tests must continue to pass.

---

### Task 4: Discussion (~10 minutes)

Be prepared to discuss:
- What other improvements would you make to this codebase?
- How would you handle error scenarios in a production version?
- How would you approach testing if this were a real API with a database?
