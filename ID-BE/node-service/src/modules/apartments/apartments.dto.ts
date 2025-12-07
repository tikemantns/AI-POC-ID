import { z } from 'zod';

export const CreateApartmentDtoSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  towers: z.number().min(1).max(20),
  floors: z.number().min(1).max(50),
  series: z.number().min(1).max(12),
  configurations: z.array(z.string()).min(1, 'At least one configuration required')
});

export const UpdateApartmentDtoSchema = z.object({
  name: z.string().min(2).optional(),
  towers: z.number().min(1).max(20).optional(),
  floors: z.number().min(1).max(50).optional(),
  series: z.number().min(1).max(12).optional(),
  configurations: z.array(z.string()).min(1).optional()
});

export type CreateApartmentDto = z.infer<typeof CreateApartmentDtoSchema>;
export type UpdateApartmentDto = z.infer<typeof UpdateApartmentDtoSchema>;
