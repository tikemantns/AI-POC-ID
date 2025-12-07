import mongoose, { Schema, Document } from 'mongoose';

export interface IFurnitureItem {
  name: string;
  price: number;
  quantity?: number;
}

export interface IAddOnItem {
  name: string;
  price: number;
  quantity?: number;
}

export interface IBooking extends Document {
  customerId: mongoose.Types.ObjectId;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  quoteId?: string;
  packageName: string;
  totalAmount: number;
  rooms: Array<{
    roomName: string;
    furnitureItems: IFurnitureItem[];
    addOnItems: IAddOnItem[];
    estimatedCost: number;
  }>;
  siteVisit: {
    status: 'pending' | 'scheduled' | 'completed' | 'cancelled';
    scheduledDate?: string;
    scheduledSlot?: string;
    notes?: string;
    completedAt?: Date;
  };
  status: 'draft' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const FurnitureItemSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 }
}, { _id: false });

const AddOnItemSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 }
}, { _id: false });

const BookingSchema = new Schema<IBooking>({
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  customerEmail: { type: String },
  quoteId: { type: String },
  packageName: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  rooms: [{
    roomName: { type: String, required: true },
    furnitureItems: [FurnitureItemSchema],
    addOnItems: [AddOnItemSchema],
    estimatedCost: { type: Number, default: 0 }
  }],
  siteVisit: {
    status: { type: String, enum: ['pending', 'scheduled', 'completed', 'cancelled'], default: 'pending' },
    scheduledDate: { type: String },
    scheduledSlot: { type: String },
    notes: { type: String },
    completedAt: { type: Date }
  },
  status: { type: String, enum: ['draft', 'confirmed', 'in_progress', 'completed', 'cancelled'], default: 'confirmed' }
}, {
  timestamps: true
});

// Indexes for efficient queries
BookingSchema.index({ customerId: 1 });
BookingSchema.index({ status: 1 });
BookingSchema.index({ 'siteVisit.status': 1 });
BookingSchema.index({ createdAt: -1 });

export const Booking = mongoose.model<IBooking>('Booking', BookingSchema);
