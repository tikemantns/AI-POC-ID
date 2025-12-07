import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDtoSchema, VerifyOtpDtoSchema } from './auth.dto';
import { Admin } from './auth.model';

const authService = new AuthService();

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const parsed = LoginDtoSchema.parse(req.body);
      
      // Check if admin exists
      const admin = await Admin.findOne({ mobile: parsed.mobile });
      if (!admin) {
        return res.status(404).json({ error: 'Admin not found with this mobile number' });
      }

      const result = await authService.sendOtp(parsed.mobile);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Login failed' });
    }
  }

  async verifyOtp(req: Request, res: Response) {
    try {
      const parsed = VerifyOtpDtoSchema.parse(req.body);
      const result = await authService.verifyOtp(parsed.mobile, parsed.otp);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'OTP verification failed' });
    }
  }
}
