import { Schema, model, Document, Types } from "mongoose";

export interface LocationSubdocument {
  addressLine?: string;
  city: string;
  district?: string;
  state?: string;
  pincode: string;
}

export interface AvailabilitySubdocument {
  isAlwaysAvailable: boolean;
  operatingDays: string[];
  blackoutDates: Date[];
}

export interface ServiceDocument extends Document {
  _id: Types.ObjectId;
  title: string;
  categoryId: Types.ObjectId;
  description: string;
  pricePerDay: number;
  location: LocationSubdocument;
  availability: AvailabilitySubdocument;
  contactInfo: string;
  adminId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema<LocationSubdocument>(
  {
    addressLine: { type: String },
    city: { type: String, required: true },
    district: { type: String },
    state: { type: String },
    pincode: { type: String, required: true },
  },
  { _id: false }
);

const availabilitySchema = new Schema<AvailabilitySubdocument>(
  {
    isAlwaysAvailable: { type: Boolean, default: true },
    operatingDays: { type: [String], default: [] },
    blackoutDates: { type: [Date], default: [] },
  },
  { _id: false }
);

const serviceSchema = new Schema<ServiceDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    pricePerDay: {
      type: Number,
      required: true,
      min: 1,
    },
    location: {
      type: locationSchema,
      required: true,
    },
    availability: {
      type: availabilitySchema,
      required: true,
      default: () => ({
        isAlwaysAvailable: true,
        operatingDays: [],
        blackoutDates: [],
      }),
    },
    contactInfo: {
      type: String,
      required: true,
    },
    adminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ categoryId: 1 });
serviceSchema.index({ "location.city": 1 });
serviceSchema.index({ pricePerDay: 1 });
serviceSchema.index({ adminId: 1 });

export const ServiceModel = model<ServiceDocument>("Service", serviceSchema);