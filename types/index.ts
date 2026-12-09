export type Role = "buyer" | "seller" | "owner" | "builder" | "admin";

/** Roles a visitor can pick when signing up (admin is never self-assigned). */
export type SignupRole = Exclude<Role, "admin">;

export type ListingPurpose = "sale" | "rent";

export type ReviewStatus = "pending" | "approved" | "rejected";

export type PropertyCategory =
  | "House"
  | "Apartment"
  | "Villa"
  | "Room"
  | "PG"
  | "Co-living"
  | "Plot"
  | "Farm Land"
  | "Agriculture Land"
  | "Industrial Land"
  | "Commercial";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
}

/** User fields that are safe to send to the browser. */
export type PublicUser = Omit<User, "passwordHash">;

export interface Session {
  tokenHash: string;
  userId: string;
  expiresAt: string;
}

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  purpose: ListingPurpose;
  category: PropertyCategory;
  price: number;
  areaSqft: number;
  bedrooms: number | null;
  bathrooms: number | null;
  parking: boolean;
  facing: string;
  ownership: string;
  locality: string;
  city: string;
  district: string;
  state: string;
  description: string;
  amenities: string[];
  images: string[];
  contactName: string;
  contactPhone: string;
  status: ReviewStatus;
  /** Set to true by the lister once the property is sold or rented out. */
  closed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BuilderProfile {
  userId: string;
  companyName: string;
  about: string;
  experienceYears: number;
  city: string;
  phone: string;
  email: string;
  website: string;
  logo: string | null;
  /** What the company offers (see SERVICE_TYPES). Older profiles may not have it. */
  services?: string[];
  /** Set by an admin after checking the company. */
  verified: boolean;
  updatedAt: string;
}

export type ProjectStage = "upcoming" | "ongoing" | "completed";

export interface BuilderProject {
  id: string;
  builderId: string;
  title: string;
  stage: ProjectStage;
  location: string;
  priceRange: string;
  description: string;
  completionYear: string;
  images: string[];
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  /** Property or builder project the enquiry is about; null for the general contact form. */
  propertyId: string | null;
  projectId: string | null;
  /** Account that receives the enquiry; null means it goes to the 50 Bigha team. */
  recipientId: string | null;
  senderId: string | null;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
}

export interface Favorite {
  userId: string;
  propertyId: string;
  createdAt: string;
}

export interface Subscriber {
  email: string;
  createdAt: string;
}

export interface PendingUpload {
  name: string;
  userId: string;
  createdAt: string;
}

export interface Database {
  users: User[];
  sessions: Session[];
  properties: Property[];
  builderProfiles: BuilderProfile[];
  projects: BuilderProject[];
  enquiries: Enquiry[];
  favorites: Favorite[];
  subscribers: Subscriber[];
  /** Photos uploaded but not yet attached to a listing, project or logo (cleared after 24 hours). */
  pendingUploads: PendingUpload[];
  /** Salted hash of the ADMIN_EMAIL + ADMIN_PASSWORD last applied, so a change in .env.local is noticed. */
  adminKey?: string;
}
