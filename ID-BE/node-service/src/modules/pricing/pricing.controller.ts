import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { PricingService } from './pricing.service';
import { CreatePricingDtoSchema, UpdatePricingDtoSchema } from './pricing.dto';

const pricingService = new PricingService();

export class PricingController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const { category, search } = req.query;
      const pricing = await pricingService.getAllPricing(
        category as string,
        search as string
      );
      res.json(pricing);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch pricing' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const pricing = await pricingService.getPricingById(req.params.id);
      res.json(pricing);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Pricing element not found' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const parsed = CreatePricingDtoSchema.parse(req.body);
      const pricing = await pricingService.createPricing(parsed);
      res.status(201).json(pricing);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create pricing element' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const parsed = UpdatePricingDtoSchema.parse(req.body);
      const pricing = await pricingService.updatePricing(req.params.id, parsed);
      res.json(pricing);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update pricing element' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const result = await pricingService.deletePricing(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete pricing element' });
    }
  }
}
