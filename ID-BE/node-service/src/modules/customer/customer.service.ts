import jwt from 'jsonwebtoken';
import { Customer, CustomerOtp } from './customer.model';
import type { SendOtpInput, VerifyOtpInput, UpdateProfileInput } from './customer.dto';

const JWT_SECRET = process.env.JWT_SECRET_USER || 'customer-secret-key-change-in-production';
const JWT_EXPIRY = '30d';

export class CustomerService {
  // Generate 6-digit OTP (static for test accounts)
  private generateOtp(mobile: string): string {
    // Static OTP for test account
    if (mobile === '7777777777') {
      return '123456';
    }
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send OTP
  async sendOtp(input: SendOtpInput) {
    const { mobile } = input;

    // Generate OTP
    const otp = this.generateOtp(mobile);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any existing OTPs for this mobile
    await CustomerOtp.deleteMany({ mobile });

    // Save new OTP
    await CustomerOtp.create({
      mobile,
      otp,
      expiresAt,
    });

    // Log OTP (in production, send SMS)
    console.log(`📱 Customer OTP for ${mobile}: ${otp} (expires in 10 minutes)`);

    return {
      success: true,
      message: 'OTP sent successfully',
      expiresIn: 600, // seconds
    };
  }

  // Verify OTP and login
  async verifyOtp(input: VerifyOtpInput) {
    const { mobile, otp } = input;

    // Find OTP
    const otpRecord = await CustomerOtp.findOne({ mobile, otp });

    if (!otpRecord) {
      throw new Error('Invalid OTP');
    }

    // Check expiry
    if (otpRecord.expiresAt < new Date()) {
      await CustomerOtp.deleteOne({ _id: otpRecord._id });
      throw new Error('OTP has expired');
    }

    // Delete used OTP
    await CustomerOtp.deleteOne({ _id: otpRecord._id });

    // Find or create customer
    let customer = await Customer.findOne({ mobile });
    if (!customer) {
      customer = await Customer.create({ mobile });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: customer._id.toString(),
        mobile: customer.mobile,
        type: 'customer',
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    return {
      success: true,
      token,
      customer: {
        id: customer._id.toString(),
        mobile: customer.mobile,
        name: customer.name,
        email: customer.email,
        residence: customer.residence,
        alternatePhone: customer.alternatePhone,
      },
    };
  }

  // Get customer profile
  async getProfile(customerId: string) {
    const customer = await Customer.findById(customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    return {
      id: customer._id.toString(),
      mobile: customer.mobile,
      name: customer.name,
      email: customer.email,
      residence: customer.residence,
      alternatePhone: customer.alternatePhone,
      createdAt: customer.createdAt,
    };
  }

  // Update customer profile
  async updateProfile(customerId: string, input: UpdateProfileInput) {
    // Handle fullName alias (frontend sends fullName, we store as name)
    const updateData: Partial<{ name: string; email: string; residence: string; alternatePhone: string }> = {};
    
    if (input.fullName) {
      updateData.name = input.fullName;
    } else if (input.name) {
      updateData.name = input.name;
    }
    
    if (input.email) updateData.email = input.email;
    if (input.residence) updateData.residence = input.residence;
    if (input.alternatePhone) updateData.alternatePhone = input.alternatePhone;

    const customer = await Customer.findByIdAndUpdate(
      customerId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!customer) {
      throw new Error('Customer not found');
    }

    return {
      id: customer._id.toString(),
      mobile: customer.mobile,
      name: customer.name,
      email: customer.email,
      residence: customer.residence,
      alternatePhone: customer.alternatePhone,
    };
  }
}
