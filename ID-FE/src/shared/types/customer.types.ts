// Customer types for the frontend application

export interface User {
    _id?: string;
    id?: string;
    mobile: string;
    name?: string;
    email?: string;
    residence?: string;
    alternatePhone?: string;
    plannerState?: PlannerState;
    quotes?: Quote[];
    bookings?: Booking[];
    createdAt?: string;
}

export interface PlannerState {
    floorPlanImage?: string;
    carpetArea?: number;
    selectedRooms: SelectedRoom[];
    selectedPackage?: string;
    totalCost?: number;
    step: number;
}

export interface SelectedRoom {
    roomId: string;
    roomName: string;
    furnitureSelections: string[];
    addOnSelections: string[];
}

export interface Package {
    _id: string;
    name: string;
    multiplier: number;
    features: string[];
    description: string;
    isPopular: boolean;
    displayOrder: number;
    isActive: boolean;
}

export interface Room {
    _id: string;
    name: string;
    type: string;
    icon: string;
    furnitureOptions: FurnitureOption[];
    addOnsOptions: AddOnOption[];
    displayOrder: number;
    isActive: boolean;
}

export interface FurnitureOption {
    id: string;
    name: string;
    icon: string;
    priceModifier: number;
}

export interface AddOnOption {
    id: string;
    name: string;
    icon: string;
    priceModifier: number;
}

export interface Quote {
    _id?: string;
    quoteId: string;
    plannerState?: PlannerState;
    breakdown: QuoteBreakdown;
    totalCost: number;
    packageId?: string;
    packageName?: string;
    status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'generated';
    createdAt: string;
}

export interface QuoteBreakdown {
    baseRate: number;
    packageMultiplier: number;
    roomsBreakdown: RoomBreakdown[];
    subtotal: number;
    gst: number;
    total: number;
}

export interface RoomBreakdown {
    roomName: string;
    furnitureCost: number;
    addOnsCost: number;
    totalCost: number;
}

export interface Booking {
    bookingId: string;
    quoteId: string;
    siteVisit: {
        status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
        scheduledDate?: string;
        scheduledSlot?: string;
        notes?: string;
    };
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
    createdAt: string;
}
