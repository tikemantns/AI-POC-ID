import { Admin } from '../auth/auth.model';
import { CreateAdminDto, UpdateAdminDto } from './admin.dto';

export class AdminService {
  async getAllAdmins() {
    return Admin.find().select('-passwordHash').sort({ createdAt: -1 });
  }

  async getAdminById(id: string) {
    const admin = await Admin.findById(id).select('-passwordHash');
    if (!admin) {
      throw new Error('Admin not found');
    }
    return admin;
  }

  async createAdmin(data: CreateAdminDto) {
    // Check if mobile already exists
    const existing = await Admin.findOne({ mobile: data.mobile });
    if (existing) {
      throw new Error('Mobile number already registered');
    }

    const admin = new Admin(data);
    await admin.save();
    
    const { passwordHash, ...adminData } = admin.toObject();
    return adminData;
  }

  async updateAdmin(id: string, data: UpdateAdminDto) {
    // Check if updating mobile and it already exists
    if (data.mobile) {
      const existing = await Admin.findOne({ mobile: data.mobile, _id: { $ne: id } });
      if (existing) {
        throw new Error('Mobile number already registered');
      }
    }

    const admin = await Admin.findByIdAndUpdate(id, data, { new: true }).select('-passwordHash');
    if (!admin) {
      throw new Error('Admin not found');
    }
    return admin;
  }

  async deleteAdmin(id: string) {
    const admin = await Admin.findById(id);
    if (!admin) {
      throw new Error('Admin not found');
    }

    if (admin.role === 'superadmin') {
      throw new Error('Cannot delete superadmin');
    }

    await Admin.findByIdAndDelete(id);
    return { success: true, message: 'Admin deleted successfully' };
  }
}
