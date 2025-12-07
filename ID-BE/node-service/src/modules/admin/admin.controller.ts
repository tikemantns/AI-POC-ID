import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { AdminService } from './admin.service';
import { CreateAdminDtoSchema, UpdateAdminDtoSchema } from './admin.dto';

const adminService = new AdminService();

export class AdminController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const admins = await adminService.getAllAdmins();
      res.json(admins);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch admins' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const admin = await adminService.getAdminById(req.params.id);
      res.json(admin);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Admin not found' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const parsed = CreateAdminDtoSchema.parse(req.body);
      const admin = await adminService.createAdmin(parsed);
      res.status(201).json(admin);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create admin' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const parsed = UpdateAdminDtoSchema.parse(req.body);
      const admin = await adminService.updateAdmin(req.params.id, parsed);
      res.json(admin);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update admin' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const result = await adminService.deleteAdmin(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete admin' });
    }
  }
}
