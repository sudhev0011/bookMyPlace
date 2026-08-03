export type BookingStatus = "confirmed" | "cancelled" | "completed";

export class Booking {
  private constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly serviceId: string,
    public readonly adminId: string, // service provider, denormalized for admin's "view bookings"
    public readonly fromDate: Date,
    public readonly toDate: Date,
    public readonly totalPrice: number,
    public readonly status: BookingStatus,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  /** Reconstruct from DB data (repository layer). */
  static fromPersistence(data: {
    id: string;
    userId: string;
    serviceId: string;
    adminId: string;
    fromDate: Date;
    toDate: Date;
    totalPrice: number;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
  }): Booking {
    return new Booking(
      data.id,
      data.userId,
      data.serviceId,
      data.adminId,
      data.fromDate,
      data.toDate,
      data.totalPrice,
      data.status,
      data.createdAt,
      data.updatedAt
    );
  }

  /** Create a brand-new booking (user "book service" use case). */
  static create(data: {
    id: string;
    userId: string;
    serviceId: string;
    adminId: string;
    fromDate: Date;
    toDate: Date;
    totalPrice: number;
  }): Booking {
    if (data.fromDate >= data.toDate) {
      throw new Error("fromDate must be before toDate");
    }
    if (data.fromDate < new Date(new Date().toDateString())) {
      throw new Error("fromDate cannot be in the past");
    }
    if (data.totalPrice <= 0) {
      throw new Error("totalPrice must be greater than 0");
    }

    const now = new Date();

    return new Booking(
      data.id,
      data.userId,
      data.serviceId,
      data.adminId,
      data.fromDate,
      data.toDate,
      data.totalPrice,
      "confirmed",
      now,
      now
    );
  }

  // ---- Behavior ----

  cancel(): Booking {
    if (this.status === "cancelled") {
      throw new Error("Booking is already cancelled");
    }
    if (this.status === "completed") {
      throw new Error("Cannot cancel a completed booking");
    }
    return new Booking(
      this.id, this.userId, this.serviceId, this.adminId,
      this.fromDate, this.toDate, this.totalPrice,
      "cancelled", this.createdAt, new Date()
    );
  }

  complete(): Booking {
    if (this.status !== "confirmed") {
      throw new Error("Only a confirmed booking can be marked completed");
    }
    return new Booking(
      this.id, this.userId, this.serviceId, this.adminId,
      this.fromDate, this.toDate, this.totalPrice,
      "completed", this.createdAt, new Date()
    );
  }

  isUpcoming(referenceDate: Date = new Date()): boolean {
    return this.status === "confirmed" && this.fromDate > referenceDate;
  }

  isPast(referenceDate: Date = new Date()): boolean {
    return this.toDate < referenceDate;
  }

  /** Checks if this booking's date range overlaps another range (for availability checks). */
  overlapsWith(fromDate: Date, toDate: Date): boolean {
    if (this.status === "cancelled") return false;
    return this.fromDate < toDate && fromDate < this.toDate;
  }
}