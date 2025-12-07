import mongoose, { Schema, Document } from 'mongoose';

export interface IPricingElement extends Document {
  elementName: string;
  category: string;
  base: number;
  mid: number;
  elite: number;
  exquisite: number;
  createdAt: Date;
  updatedAt: Date;
}

const PricingElementSchema = new Schema<IPricingElement>(
  {
    elementName: { type: String, required: true },
    category: { type: String, required: true },
    base: { type: Number, required: true },
    mid: { type: Number, required: true },
    elite: { type: Number, required: true },
    exquisite: { type: Number, required: true }
  },
  { timestamps: true }
);

export const PricingElement = mongoose.model<IPricingElement>('PricingElement', PricingElementSchema);
