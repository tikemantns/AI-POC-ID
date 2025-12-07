import { PricingElement } from './pricing.model';
import { CreatePricingDto, UpdatePricingDto } from './pricing.dto';

export class PricingService {
  async getAllPricing(category?: string, search?: string) {
    const query: any = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.elementName = { $regex: search, $options: 'i' };
    }

    return PricingElement.find(query).sort({ createdAt: -1 });
  }

  async getPricingById(id: string) {
    const pricing = await PricingElement.findById(id);
    if (!pricing) {
      throw new Error('Pricing element not found');
    }
    return pricing;
  }

  async createPricing(data: CreatePricingDto) {
    const pricing = new PricingElement(data);
    await pricing.save();
    return pricing;
  }

  async updatePricing(id: string, data: UpdatePricingDto) {
    const pricing = await PricingElement.findByIdAndUpdate(id, data, { new: true });
    if (!pricing) {
      throw new Error('Pricing element not found');
    }
    return pricing;
  }

  async deletePricing(id: string) {
    const pricing = await PricingElement.findByIdAndDelete(id);
    if (!pricing) {
      throw new Error('Pricing element not found');
    }
    return { success: true, message: 'Pricing element deleted successfully' };
  }

  async seedInitialData() {
    const count = await PricingElement.countDocuments();
    if (count > 0) return;

    const initialData = [
      { elementName: 'TV Unit', category: 'Hall', base: 25000, mid: 35000, elite: 50000, exquisite: 75000 },
      { elementName: 'Sofa Set', category: 'Hall', base: 40000, mid: 60000, elite: 90000, exquisite: 130000 },
      { elementName: 'Coffee Table', category: 'Hall', base: 8000, mid: 12000, elite: 18000, exquisite: 28000 },
      { elementName: 'Dining Table', category: 'Dining', base: 30000, mid: 45000, elite: 65000, exquisite: 95000 },
      { elementName: 'Modular Kitchen', category: 'Kitchen', base: 150000, mid: 220000, elite: 320000, exquisite: 480000 },
      { elementName: 'Wardrobe', category: 'Bedroom', base: 35000, mid: 50000, elite: 75000, exquisite: 110000 },
      { elementName: 'King Bed', category: 'Bedroom', base: 28000, mid: 42000, elite: 62000, exquisite: 92000 },
      { elementName: 'Study Table', category: 'Bedroom', base: 12000, mid: 18000, elite: 27000, exquisite: 40000 },
      { elementName: 'Crockery Unit', category: 'Dining', base: 22000, mid: 32000, elite: 48000, exquisite: 72000 },
      { elementName: 'Pooja Mandir', category: 'Pooja Room', base: 18000, mid: 27000, elite: 40000, exquisite: 60000 },
      { elementName: 'Shoe Rack', category: 'Portico', base: 8000, mid: 12000, elite: 18000, exquisite: 27000 },
      { elementName: 'False Ceiling', category: 'Hall', base: 55000, mid: 80000, elite: 120000, exquisite: 180000 }
    ];

    await PricingElement.insertMany(initialData);
    console.log('✅ Pricing seed data created');
  }
}
