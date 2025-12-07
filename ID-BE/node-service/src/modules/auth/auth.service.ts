import jwt from 'jsonwebtoken';
import { Admin } from './auth.model';

// OTP storage (in production, use Redis)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export class AuthService {
  async sendOtp(mobile: string): Promise<{ success: boolean; message: string }> {
    // Generate 6-digit OTP (static for test account)
    const otp = mobile === '6666666666' 
      ? '123456' 
      : Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    otpStore.set(mobile, { otp, expiresAt });

    // In production, send via SMS gateway
    console.log(`📱 OTP for ${mobile}: ${otp}`);

    return { success: true, message: 'OTP sent successfully' };
  }

  async verifyOtp(mobile: string, otp: string): Promise<{ token: string; admin: any }> {
    const stored = otpStore.get(mobile);

    if (!stored) {
      throw new Error('OTP not found or expired');
    }

    if (stored.expiresAt < Date.now()) {
      otpStore.delete(mobile);
      throw new Error('OTP expired');
    }

    if (stored.otp !== otp) {
      throw new Error('Invalid OTP');
    }

    // Find admin by mobile
    const admin = await Admin.findOne({ mobile });

    if (!admin) {
      throw new Error('Admin not found');
    }

    otpStore.delete(mobile);

    // Generate JWT
    const JWT_SECRET = process.env.JWT_SECRET_ADMIN || 'admin-secret';
    const token = jwt.sign(
      {
        id: admin._id,
        mobile: admin.mobile,
        role: admin.role,
        type: 'admin'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return {
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        mobile: admin.mobile,
        role: admin.role
      }
    };
  }
}
