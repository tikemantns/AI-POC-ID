// Shared TypeScript Types for RKID
// These types are shared between frontend and backend

export interface User {
  _id: string;
  mobile: string;
  name?: string;
  email?: string;
  isVerified: boolean;
  plannerState?: PlannerState;
  quotes: Quote[];
  bookings: Booking[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PlannerState {
  floorPlan: {
    type: '2bhk' | '3bhk' | 'custom';
    svgData?: string;
    uploadedFile?: string;
  };
  selectedPackage?: string;
  rooms: {
    [roomId: string]: {
      furniture: string[];
      addOns: string[];
    };
  };
  totalArea?: number;
}

export interface Quote {
  _id: string;
  selectedPackage: string;
  totalArea: number;
  costs: {
    base: number;
    package: number;
    addOns: number;
    total: number;
  };
  breakdown: any;
  status: 'draft' | 'sent' | 'accepted';
  createdAt: Date;
}

export interface Booking {
  _id: string;
  quoteId: string;
  preferredDate: Date;
  preferredTime: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: Date;
}

export interface Admin {
  _id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'manager' | 'sales';
  permissions: string[];
  mfaEnabled: boolean;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Package {
  _id: string;
  name: string;
  multiplier: number;
  features: string[];
  icon: string;
  color: string;
  isPopular: boolean;
  isActive: boolean;
  displayOrder: number;
  metadata?: any;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Room {
  _id: string;
  name: string;
  type: string;
  icon: string;
  blueprintSvg?: string;
  options: {
    furniture: {
      id: string;
      name: string;
      icon: string;
      priceModifier?: number;
    }[];
    addOns: {
      id: string;
      name: string;
      icon: string;
      priceModifier?: number;
    }[];
    estimatedArea?: number;
  };
  isActive: boolean;
  displayOrder: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Lead {
  _id: string;
  userId: string;
  userMobile: string;
  userName: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  assignedTo?: string;
  assignedToName?: string;
  source: 'website' | 'referral' | 'social' | 'direct';
  communications: Communication[];
  latestQuote?: {
    quoteId: string;
    totalCost: number;
    package: string;
  };
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Communication {
  _id: string;
  type: 'call' | 'email' | 'sms' | 'note';
  message: string;
  byAdmin: string;
  timestamp: Date;
}

export interface Content {
  _id: string;
  key: string;
  type: 'text' | 'html' | 'image_url' | 'json';
  value: string | any;
  metadata?: {
    section: string;
    displayName: string;
    validation?: any;
  };
  updatedBy: string;
  updatedAt: Date;
  createdAt: Date;
}

export interface Settings {
  _id: 'global';
  otp: {
    provider: 'twilio';
    accountSid: string;
    authToken: string;
    length: number;
    expiryMinutes: number;
  };
  pricing: {
    baseRatePerSqft: number;
    currency: string;
    gstRate: number;
    discounts?: any;
  };
  ai: {
    geminiApiKey: string;
    model: string;
    temperature: number;
  };
  s3: {
    bucket: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
  business: {
    siteVisitSlots: string[];
    workingHours: {
      start: string;
      end: string;
    };
  };
  branding: {
    logoUrl?: string;
    primaryColor?: string;
    companyName: string;
  };
  updatedBy: string;
  updatedAt: Date;
}

export interface AuditLog {
  _id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  changes: {
    before: any;
    after: any;
  };
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
