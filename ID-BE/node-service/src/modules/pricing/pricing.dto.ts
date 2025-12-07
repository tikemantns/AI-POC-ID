import { z } from 'zod';

export const CreatePricingDtoSchema = z.object({
  elementName: z.string().min(2, 'Element name must be at least 2 characters'),
  category: z.string().min(2, 'Category is required'),
  base: z.number().min(0, 'Base price cannot be negative'),
  mid: z.number().min(0, 'Mid price cannot be negative'),
  elite: z.number().min(0, 'Elite price cannot be negative'),
  exquisite: z.number().min(0, 'Exquisite price cannot be negative')
});

export const UpdatePricingDtoSchema = z.object({
  elementName: z.string().min(2).optional(),
  category: z.string().min(2).optional(),
  base: z.number().min(0).optional(),
  mid: z.number().min(0).optional(),
  elite: z.number().min(0).optional(),
  exquisite: z.number().min(0).optional()
});

export type CreatePricingDto = z.infer<typeof CreatePricingDtoSchema>;
export type UpdatePricingDto = z.infer<typeof UpdatePricingDtoSchema>;
