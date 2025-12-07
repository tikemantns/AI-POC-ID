import { z } from 'zod';

export const CreateAdminDtoSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  mobile: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits'),
  role: z.enum(['superadmin', 'admin']).default('admin')
});

export const UpdateAdminDtoSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  mobile: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits').optional(),
  role: z.enum(['superadmin', 'admin']).optional()
});

export type CreateAdminDto = z.infer<typeof CreateAdminDtoSchema>;
export type UpdateAdminDto = z.infer<typeof UpdateAdminDtoSchema>;
