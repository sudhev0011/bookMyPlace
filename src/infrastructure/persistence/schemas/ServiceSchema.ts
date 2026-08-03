import { Schema, model, Document, Types } from 'mongoose';

export interface IServiceDocument extends Document {
  title: string;
  category: Types.ObjectId;
  pricePerDay: number;
  description: string;
  location: {
    address: string;
    district: string;
    municipality: string;
    pincode: string;
  };
  availability: Array<{ from: Date; to: Date }>;
  contactDetails: {
    phone: string;
    email: string;
  };
  createdBy: Types.ObjectId;
}

const LocationSchema = new Schema(
  {
    address: { type: String, required: true },
    district: { type: String, required: true },
    municipality: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  { _id: false }
);

const AvailabilitySchema = new Schema(
  {
    from: { type: Date, required: true },
    to: { type: Date, required: true },
  },
  { _id: false }
);

const serviceSchema = new Schema<IServiceDocument>(
  {
    title: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    pricePerDay: { type: Number, required: true },
    description: { type: String, required: true },
    location: { type: LocationSchema, required: true },
    availability: [AvailabilitySchema],
    contactDetails: {
      phone: { type: String, required: true },
      email: { type: String, required: true },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const ServiceModel = model<IServiceDocument>('Service', serviceSchema);