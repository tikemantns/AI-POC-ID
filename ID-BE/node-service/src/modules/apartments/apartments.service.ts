import { Apartment, IFloorPlan } from './apartments.model';
import { CreateApartmentDto, UpdateApartmentDto } from './apartments.dto';

interface AutoAddApartmentData {
  name: string;
  series?: string | number;
  towers?: number;
  floors?: number;
  configurations?: any[];
  floorPlans?: any[];
  metadata?: {
    amenities?: any[];
    gallery?: any[];
    location?: any;
    description?: string;
    developer?: string;
    reraNumber?: string;
    possessionDate?: string;
    highlights?: string[];
    connectivity?: string[];
    sourceUrl?: string;
    autoAdded?: boolean;
    autoAddedAt?: string;
  };
  // Fallback flat structure (for backward compatibility)
  amenities?: any[];
  gallery?: any[];
  location?: any;
  description?: string;
  developer?: string;
  reraNumber?: string;
  possessionDate?: string;
  highlights?: string[];
  connectivity?: string[];
  sourceUrl?: string;
  autoAdded?: boolean;
  autoAddedAt?: string;
}

export class ApartmentService {
  async getAllApartments(search?: string) {
    const query: any = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    return Apartment.find(query).sort({ createdAt: -1 });
  }

  async getApartmentById(id: string) {
    const apartment = await Apartment.findById(id);
    if (!apartment) {
      throw new Error('Apartment not found');
    }
    return apartment;
  }

  async createApartment(data: CreateApartmentDto) {
    // Check if name already exists
    const existing = await Apartment.findOne({ name: data.name });
    if (existing) {
      throw new Error('Apartment with this name already exists');
    }

    const apartment = new Apartment({ ...data, floorPlans: [] });
    await apartment.save();
    return apartment;
  }

  async createApartmentFromAutoAdd(data: AutoAddApartmentData) {
    // Check if name already exists
    const existing = await Apartment.findOne({ name: data.name });
    if (existing) {
      throw new Error('Apartment with this name already exists');
    }

    // Handle metadata from either nested or flat structure
    const metadata = data.metadata || {};
    
    // Transform configurations to match schema (should be simple strings)
    const configurations = (data.configurations || []).map(c => 
      typeof c === 'string' ? c : c.name || c.type || ''
    ).filter(Boolean);

    // Transform floor plans to match schema
    const floorPlans = (data.floorPlans || []).map((fp, index) => ({
      tower: 1,
      floor: index + 1,
      series: 1,
      imageUrl: fp.imageUrl || fp.url || '',
      fileName: fp.name || `floor-plan-${index + 1}`,
      uploadedAt: new Date()
    }));

    const apartment = new Apartment({
      name: data.name,
      series: typeof data.series === 'number' ? data.series : parseInt(data.series as string) || 4,
      towers: data.towers || 1,
      floors: data.floors || 10,
      configurations: configurations,
      floorPlans: floorPlans,
      // Extended data stored in metadata
      metadata: {
        amenities: metadata.amenities || data.amenities || [],
        gallery: metadata.gallery || data.gallery || [],
        location: metadata.location || data.location || {},
        description: metadata.description || data.description || '',
        developer: metadata.developer || data.developer || '',
        reraNumber: metadata.reraNumber || data.reraNumber || '',
        possessionDate: metadata.possessionDate || data.possessionDate || '',
        highlights: metadata.highlights || data.highlights || [],
        connectivity: metadata.connectivity || data.connectivity || [],
        sourceUrl: metadata.sourceUrl || data.sourceUrl || '',
        autoAdded: true,
        autoAddedAt: new Date()
      }
    });

    await apartment.save();
    return apartment;
  }

  async updateApartment(id: string, data: UpdateApartmentDto) {
    // Check if updating name and it already exists
    if (data.name) {
      const existing = await Apartment.findOne({ name: data.name, _id: { $ne: id } });
      if (existing) {
        throw new Error('Apartment with this name already exists');
      }
    }

    const apartment = await Apartment.findByIdAndUpdate(id, data, { new: true });
    if (!apartment) {
      throw new Error('Apartment not found');
    }
    return apartment;
  }

  async deleteApartment(id: string) {
    const apartment = await Apartment.findByIdAndDelete(id);
    if (!apartment) {
      throw new Error('Apartment not found');
    }
    return { success: true, message: 'Apartment deleted successfully' };
  }

  // Floor Plan Methods
  async addFloorPlan(apartmentId: string, floorPlanData: Omit<IFloorPlan, 'uploadedAt'>) {
    const apartment = await Apartment.findById(apartmentId);
    if (!apartment) {
      throw new Error('Apartment not found');
    }

    // Check if floor plan already exists for this tower/floor/series
    const existingIndex = apartment.floorPlans.findIndex(
      fp => fp.tower === floorPlanData.tower && 
           fp.floor === floorPlanData.floor && 
           fp.series === floorPlanData.series
    );

    if (existingIndex >= 0) {
      // Replace existing floor plan
      apartment.floorPlans[existingIndex] = {
        ...floorPlanData,
        uploadedAt: new Date()
      } as IFloorPlan;
    } else {
      // Add new floor plan
      apartment.floorPlans.push({
        ...floorPlanData,
        uploadedAt: new Date()
      } as IFloorPlan);
    }

    await apartment.save();
    return apartment;
  }

  async getFloorPlans(apartmentId: string) {
    const apartment = await Apartment.findById(apartmentId);
    if (!apartment) {
      throw new Error('Apartment not found');
    }
    return apartment.floorPlans;
  }

  async getFloorPlan(apartmentId: string, tower: number, floor: number, series: number) {
    const apartment = await Apartment.findById(apartmentId);
    if (!apartment) {
      throw new Error('Apartment not found');
    }

    const floorPlan = apartment.floorPlans.find(
      fp => fp.tower === tower && fp.floor === floor && fp.series === series
    );

    return floorPlan || null;
  }

  async deleteFloorPlan(apartmentId: string, floorPlanId: string) {
    const apartment = await Apartment.findById(apartmentId);
    if (!apartment) {
      throw new Error('Apartment not found');
    }

    apartment.floorPlans = apartment.floorPlans.filter(
      fp => (fp as any)._id.toString() !== floorPlanId
    );
    
    await apartment.save();
    return { success: true, message: 'Floor plan deleted successfully' };
  }

  async seedInitialData() {
    const count = await Apartment.countDocuments();
    if (count > 0) return;

    const initialData = [
      {
        name: 'Prestige Waterford',
        towers: 8,
        floors: 15,
        series: 6,
        configurations: ['2BHK', '3BHK', '4BHK']
      },
      {
        name: 'Prestige Lakeside Habitat',
        towers: 12,
        floors: 18,
        series: 8,
        configurations: ['2BHK', '3BHK', '3.5BHK', '4BHK']
      },
      {
        name: 'Aparna Zenon',
        towers: 6,
        floors: 12,
        series: 4,
        configurations: ['2BHK', '3BHK']
      },
      {
        name: 'Godrej Woods',
        towers: 10,
        floors: 20,
        series: 10,
        configurations: ['Studio', '1BHK', '2BHK', '3BHK', '4BHK', 'Villa']
      }
    ];

    await Apartment.insertMany(initialData);
    console.log('✅ Apartment seed data created');
  }
}
