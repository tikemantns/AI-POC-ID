import { z } from 'zod';

export const LoginDtoSchema = z.object({
  mobile: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits')
});

export const VerifyOtpDtoSchema = z.object({
  mobile: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits'),
  otp: z.string().length(6, 'OTP must be 6 digits')
});

export type LoginDto = z.infer<typeof LoginDtoSchema>;
export type VerifyOtpDto = z.infer<typeof VerifyOtpDtoSchema>;
