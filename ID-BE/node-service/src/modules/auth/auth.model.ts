import mongoose, { Schema, Document } from 'mongoose';

export interface IAdmin extends Document {
  name: string;
  mobile: string;
  role: 'superadmin' | 'admin';
  passwordHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true, unique: true },
    role: { type: String, enum: ['superadmin', 'admin'], default: 'admin' },
    passwordHash: { type: String }
  },
  { timestamps: true }
);

export const Admin = mongoose.model<IAdmin>('Admin', AdminSchema);
