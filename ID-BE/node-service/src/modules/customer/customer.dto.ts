import { z } from 'zod';

export const SendOtpDto = z.object({
  mobile: z.string()
    .regex(/^[6-9]\d{9}$/, 'Invalid mobile number. Must be 10 digits starting with 6-9')
    .length(10, 'Mobile number must be exactly 10 digits'),
});

export const VerifyOtpDto = z.object({
  mobile: z.string()
    .regex(/^[6-9]\d{9}$/, 'Invalid mobile number')
    .length(10, 'Mobile number must be exactly 10 digits'),
  otp: z.string()
    .regex(/^\d{6}$/, 'OTP must be 6 digits')
    .length(6, 'OTP must be exactly 6 digits'),
});

export const UpdateProfileDto = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  fullName: z.string().min(2, 'Name must be at least 2 characters').optional(), // Alias for name
  email: z.string().email('Invalid email address').optional(),
  residence: z.string().min(2, 'Residence must be at least 2 characters').optional(),
  alternatePhone: z.string().optional(),
});

export type SendOtpInput = z.infer<typeof SendOtpDto>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpDto>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileDto>;
