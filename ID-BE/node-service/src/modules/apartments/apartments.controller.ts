import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { ApartmentService } from './apartments.service';
import { CreateApartmentDtoSchema, UpdateApartmentDtoSchema } from './apartments.dto';
import axios from 'axios';

const apartmentService = new ApartmentService();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

export class ApartmentController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const { search } = req.query;
      const apartments = await apartmentService.getAllApartments(search as string);
      res.json(apartments);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch apartments' });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const apartment = await apartmentService.getApartmentById(req.params.id);
      res.json(apartment);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Apartment not found' });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const parsed = CreateApartmentDtoSchema.parse(req.body);
      const apartment = await apartmentService.createApartment(parsed);
      res.status(201).json(apartment);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create apartment' });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const parsed = UpdateApartmentDtoSchema.parse(req.body);
      const apartment = await apartmentService.updateApartment(req.params.id, parsed);
      res.json(apartment);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update apartment' });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const result = await apartmentService.deleteApartment(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete apartment' });
    }
  }

  // Floor Plan Methods
  async uploadFloorPlan(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { tower, floor, series, imageUrl, fileName } = req.body;

      if (!tower || !floor || !series || !imageUrl || !fileName) {
        return res.status(400).json({ error: 'Missing required fields: tower, floor, series, imageUrl, fileName' });
      }

      const apartment = await apartmentService.addFloorPlan(id, {
        tower: parseInt(tower),
        floor: parseInt(floor),
        series: parseInt(series),
        imageUrl,
        fileName
      });

      res.json({ success: true, apartment });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to upload floor plan' });
    }
  }

  async getFloorPlans(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const floorPlans = await apartmentService.getFloorPlans(id);
      res.json(floorPlans);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Failed to fetch floor plans' });
    }
  }

  async getFloorPlan(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { tower, floor, series } = req.query;

      if (!tower || !floor || !series) {
        return res.status(400).json({ error: 'Missing required query params: tower, floor, series' });
      }

      const floorPlan = await apartmentService.getFloorPlan(
        id,
        parseInt(tower as string),
        parseInt(floor as string),
        parseInt(series as string)
      );

      if (!floorPlan) {
        return res.status(404).json({ error: 'Floor plan not found' });
      }

      res.json(floorPlan);
    } catch (error: any) {
      res.status(404).json({ error: error.message || 'Failed to fetch floor plan' });
    }
  }

  async deleteFloorPlan(req: AuthRequest, res: Response) {
    try {
      const { id, floorPlanId } = req.params;
      const result = await apartmentService.deleteFloorPlan(id, floorPlanId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete floor plan' });
    }
  }

  // Auto Add Apartment Methods
  async autoAddApartment(req: AuthRequest, res: Response) {
    try {
      const { query } = req.body;

      if (!query) {
        return res.status(400).json({ error: 'Query is required' });
      }

      // Call Python AI service
      try {
        const response = await axios.post(`${AI_SERVICE_URL}/api/apartments/auto-add`, {
          query
        }, {
          timeout: 30000
        });

        res.json(response.data);
      } catch (aiError: any) {
        console.error('AI Service error:', aiError.code, aiError.message);
        
        // Check if AI service is not running
        if (aiError.code === 'ECONNREFUSED' || aiError.code === 'ENOTFOUND') {
          return res.status(503).json({ 
            error: 'AI Service is not available. Please ensure the Python AI service is running on port 8000.',
            code: 'AI_SERVICE_UNAVAILABLE'
          });
        }
        
        throw aiError;
      }
    } catch (error: any) {
      console.error('Auto add apartment error:', error.response?.data || error.message);
      res.status(500).json({ 
        error: error.response?.data?.detail || error.message || 'Failed to start auto-add workflow' 
      });
    }
  }

  async getAutoAddStatus(req: AuthRequest, res: Response) {
    try {
      const { jobId } = req.params;

      // Call Python AI service
      const response = await axios.get(`${AI_SERVICE_URL}/api/apartments/auto-add/status/${jobId}`, {
        timeout: 10000
      });

      res.json(response.data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        return res.status(404).json({ error: 'Job not found' });
      }
      res.status(500).json({ 
        error: error.response?.data?.detail || error.message || 'Failed to get job status' 
      });
    }
  }

  async saveAutoAddResult(req: AuthRequest, res: Response) {
    try {
      const { jobId } = req.params;

      // Get result from Python AI service
      const response = await axios.get(`${AI_SERVICE_URL}/api/apartments/auto-add/result/${jobId}`, {
        timeout: 10000
      });

      if (!response.data?.apartment_data) {
        return res.status(400).json({ error: 'No apartment data available' });
      }

      const apartmentData = response.data.apartment_data;

      // Create apartment in MongoDB
      const apartment = await apartmentService.createApartmentFromAutoAdd(apartmentData);

      res.status(201).json({
        success: true,
        message: 'Apartment saved successfully',
        apartment
      });
    } catch (error: any) {
      if (error.response?.status === 404) {
        return res.status(404).json({ error: 'Job not found' });
      }
      if (error.response?.status === 202) {
        return res.status(202).json({ error: 'Job still processing' });
      }
      console.error('Save auto add result error:', error.response?.data || error.message);
      res.status(500).json({ 
        error: error.response?.data?.detail || error.message || 'Failed to save apartment' 
      });
    }
  }
}
