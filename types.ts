export type PropertyType = 'Apartment' | 'House' | 'Studio' | 'Condo';

export interface Property {
  id: string;
  title: string;
  price: number;
  address: string;
  city: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  description: string;
  images: string[];
  amenities: string[];
  ownerId: string;
  ownerName: string;
  ownerImage: string;
  ownerPhone?: string;
  isVerified: boolean;
  availabilityDate: string;
  accessibilityFeatures: string[];
  badge?: string;
  imageCaptions?: Record<string, string>;
  // Rich Media
  videoUrl?: string;
  virtualTourUrl?: string;
  floorPlanUrl?: string;
  // Senegal Specific Data
  depositMonths: number; // Caution
  advanceMonths: number; // Avance
  agencyFeePercentage?: number; // Frais d'agence
  neighborhood?: string; // Quartier
  isFurnished: boolean;
  hasGenerator: boolean;
  waterMeterType?: 'Woyofal' | 'SDE Postpaid' | 'Included';
}

export interface FilterState {
  search: string;
  minPrice: number;
  maxPrice: number;
  type: string;
  minBeds: number;
  minBaths: number;
  amenities: string[];
}

export enum ViewState {
  HOME = 'HOME',
  DETAIL = 'DETAIL',
  CREATE = 'CREATE',
  DASHBOARD = 'DASHBOARD',
  AUTH = 'AUTH',
  HAPPY_CLIENTS = 'HAPPY_CLIENTS',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  SAVED = 'SAVED',
  STUDENT_DASHBOARD = 'STUDENT_DASHBOARD',
}

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';

export type UserRole = 'TENANT' | 'LANDLORD' | 'ADMIN' | 'STUDENT';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  image: string;
  email?: string;
  phone?: string;
  location?: string;
  gender?: 'male' | 'female';
}

export interface VisitRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  tenantId: string;
  tenantName: string;
  landlordId: string;
  status: RequestStatus;
  date: string;
}
