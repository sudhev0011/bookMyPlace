export interface Location {
  addressLine?: string;
  city: string;
  district?: string;
  state?: string;
  pincode: string;
}

export interface Availability {
  isAlwaysAvailable: boolean;
  operatingDays: string[]; // e.g. ["Mon", "Tue", ...] used only if isAlwaysAvailable is false
  blackoutDates: Date[];
}

export class Service {
  private constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly categoryId: string,
    public readonly description: string,
    public readonly pricePerDay: number,
    public readonly location: Location,
    public readonly availability: Availability,
    public readonly contactInfo: string,
    public readonly adminId: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  /** Reconstruct from DB data (repository layer). */
  static fromPersistence(data: {
    id: string;
    title: string;
    categoryId: string;
    description: string;
    pricePerDay: number;
    location: Location;
    availability: Availability;
    contactInfo: string;
    adminId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Service {
    return new Service(
      data.id,
      data.title,
      data.categoryId,
      data.description,
      data.pricePerDay,
      data.location,
      data.availability,
      data.contactInfo,
      data.adminId,
      data.createdAt,
      data.updatedAt,
    );
  }

  /** Create a brand-new service (admin "add service" use case). */
  static create(data: {
    id: string;
    title: string;
    categoryId: string;
    description: string;
    pricePerDay: number;
    location: Location;
    availability?: Availability;
    contactInfo: string;
    adminId: string;
  }): Service {
    const title = data.title.trim();

    if (title.length < 3) {
      throw new Error("Title must be at least 3 characters long");
    }
    if (data.pricePerDay <= 0) {
      throw new Error("Price per day must be greater than 0");
    }
    if (!data.location.city || !data.location.pincode) {
      throw new Error("Location must include city and pincode");
    }

    const now = new Date();

    return new Service(
      data.id,
      title,
      data.categoryId,
      data.description,
      data.pricePerDay,
      data.location,
      data.availability ?? {
        isAlwaysAvailable: true,
        operatingDays: [],
        blackoutDates: [],
      },
      data.contactInfo,
      data.adminId,
      now,
      now,
    );
  }

  // ---- Behavior ----

  isAvailableOn(date: Date): boolean {
    const isBlackedOut = this.availability.blackoutDates.some(
      (d) => d.toDateString() === date.toDateString(),
    );
    if (isBlackedOut) return false;

    if (this.availability.isAlwaysAvailable) return true;

    const dayName = date.toLocaleDateString("en-US", { weekday: "short" }); // "Mon", "Tue", ...
    return this.availability.operatingDays.includes(dayName);
  }

  calculatePrice(fromDate: Date, toDate: Date): number {
    const days = Math.ceil(
      (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (days <= 0) throw new Error("toDate must be after fromDate");
    return days * this.pricePerDay;
  }

  updateDetails(data: {
    title?: string;
    description?: string;
    pricePerDay?: number;
    contactInfo?: string;
    categoryId?: string;
    location?: Location;
    availability?: Availability;
  }): Service {
    const title = data.title?.trim() ?? this.title;
    const pricePerDay = data.pricePerDay ?? this.pricePerDay;
    const location = data.location ?? this.location;

    if (title.length < 3) {
      throw new Error("Title must be at least 3 characters long");
    }
    if (pricePerDay <= 0) {
      throw new Error("Price per day must be greater than 0");
    }
    if (!location.city || !location.pincode) {
      throw new Error("Location must include city and pincode");
    }

    return new Service(
      this.id,
      title,
      data.categoryId ?? this.categoryId,
      data.description ?? this.description,
      pricePerDay,
      location,
      data.availability ?? this.availability,
      data.contactInfo ?? this.contactInfo,
      this.adminId,
      this.createdAt,
      new Date(),
    );
  }
}
