import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
  mobile: string;
  name?: string;
  email?: string;
  residence?: string;
  alternatePhone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOtp extends Document {
  mobile: string;
  otp: string;
  expiresAt: Date;
  createdAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    residence: {
      type: String,
      trim: true,
    },
    alternatePhone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const OtpSchema = new Schema<IOtp>(
  {
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    },
  },
  {
    timestamps: true,
  }
);

// Index for auto-deletion of expired OTPs
OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Customer = mongoose.model<ICustomer>('Customer', CustomerSchema);
export const CustomerOtp = mongoose.model<IOtp>('CustomerOtp', OtpSchema);
