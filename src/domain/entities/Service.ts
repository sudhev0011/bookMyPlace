export interface ILocation {
  address: string;
  district: string;
  municipality: string;
  pincode: string;
}

export interface IAvailability {
  from: Date;
  to: Date;
}

export interface IContactDetails {
  phone: string;
  email: string;
}

export interface IService {
  id?: string;
  title: string;
  categoryId: string; // Decoupled reference string
  pricePerDay: number;
  description: string;
  location: ILocation;
  availability: IAvailability[];
  contactDetails: IContactDetails;
  createdBy: string;
  version?: number;
}