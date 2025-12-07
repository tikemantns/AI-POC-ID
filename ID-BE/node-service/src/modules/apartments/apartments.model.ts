import mongoose, { Schema, Document } from 'mongoose';

export interface IFloorPlan {
  tower: number;
  floor: number;
  series: number;
  imageUrl: string;
  fileName: string;
  uploadedAt: Date;
}

export interface IApartmentMetadata {
  amenities?: any[];
  gallery?: any[];
  location?: any;
  description?: string;
  developer?: string;
  reraNumber?: string;
  possessionDate?: string;
  highlights?: string[];
  connectivity?: string[];
  sourceUrl?: string;
  autoAdded?: boolean;
  autoAddedAt?: Date;
}

export interface IApartment extends Document {
  name: string;
  towers: number;
  floors: number;
  series: number | string;
  configurations: string[];
  floorPlans: IFloorPlan[];
  metadata?: IApartmentMetadata;
  createdAt: Date;
  updatedAt: Date;
}

const FloorPlanSchema = new Schema<IFloorPlan>({
  tower: { type: Number, required: true },
  floor: { type: Number, required: true },
  series: { type: Number, required: true },
  imageUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, { _id: true });

const MetadataSchema = new Schema<IApartmentMetadata>({
  amenities: [{ type: Schema.Types.Mixed }],
  gallery: [{ type: Schema.Types.Mixed }],
  location: { type: Schema.Types.Mixed },
  description: { type: String },
  developer: { type: String },
  reraNumber: { type: String },
  possessionDate: { type: String },
  highlights: [{ type: String }],
  connectivity: [{ type: String }],
  sourceUrl: { type: String },
  autoAdded: { type: Boolean, default: false },
  autoAddedAt: { type: Date }
}, { _id: false });

const ApartmentSchema = new Schema<IApartment>(
  {
    name: { type: String, required: true, unique: true },
    towers: { type: Number, required: true },
    floors: { type: Number, required: true },
    series: { type: Schema.Types.Mixed, required: true },
    configurations: [{ type: String }],
    floorPlans: [FloorPlanSchema],
    metadata: MetadataSchema
  },
  { timestamps: true }
);

// Compound index for quick floor plan lookups
ApartmentSchema.index({ 'floorPlans.tower': 1, 'floorPlans.floor': 1, 'floorPlans.series': 1 });

export const Apartment = mongoose.model<IApartment>('Apartment', ApartmentSchema);
