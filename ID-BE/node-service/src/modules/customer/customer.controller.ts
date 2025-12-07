import { Request, Response } from 'express';
import { CustomerService } from './customer.service';
import { SendOtpDto, VerifyOtpDto, UpdateProfileDto } from './customer.dto';
import { ZodError } from 'zod';

const customerService = new CustomerService();

export class CustomerController {
  // Send OTP
  async sendOtp(req: Request, res: Response) {
    try {
      const input = SendOtpDto.parse(req.body);
      const result = await customerService.sendOtp(input);
      res.json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          details: error.errors,
        });
      }
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send OTP',
      });
    }
  }

  // Verify OTP
  async verifyOtp(req: Request, res: Response) {
    try {
      const input = VerifyOtpDto.parse(req.body);
      const result = await customerService.verifyOtp(input);
      res.json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          details: error.errors,
        });
      }
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify OTP',
      });
    }
  }

  // Get profile
  async getProfile(req: Request, res: Response) {
    try {
      const customerId = (req as any).user?.id;
      if (!customerId) {
        return res.status(401).json({ success: false, error: 'Unauthorized' });
      }

      const customer = await customerService.getProfile(customerId);
      res.json({ success: true, customer });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get profile',
      });
    }
  }

  // Update profile
  async updateProfile(req: Request, res: Response) {
    try {
      const customerId = (req as any).user?.id;
      if (!customerId) {
        return res.status(401).json({ success: false, error: 'Unauthorized' });
      }

      const input = UpdateProfileDto.parse(req.body);
      const customer = await customerService.updateProfile(customerId, input);
      res.json({ success: true, customer });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation error',
          details: error.errors,
        });
      }
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update profile',
      });
    }
  }
}
