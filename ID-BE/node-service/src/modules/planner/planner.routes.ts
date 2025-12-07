import { Router, Request, Response } from 'express';
import { authenticateUser } from '../../middleware/auth.middleware';

const router = Router();

// Packages and rooms data for pricing calculation
const PACKAGES: Record<string, { multiplier: number; name: string }> = {
  'base': { multiplier: 1.0, name: 'Base Package' },
  'mid': { multiplier: 1.3, name: 'Mid-Range' },
  'elite': { multiplier: 1.7, name: 'Elite' },
  'exquisite': { multiplier: 2.2, name: 'Exquisite' },
};

const BASE_RATE = 1200; // Base rate per sq ft

// Estimated areas per room type
const ESTIMATED_AREAS: Record<string, number> = {
  'hall': 250,
  'dining': 150,
  'kitchen': 100,
  'bed1': 180,
  'bed2': 140,
  'balcony': 60,
  'pooja': 40,
  'portico': 80,
};

// Room furniture/addon price modifiers (simplified)
const FURNITURE_PRICES: Record<string, number> = {
  'tv-unit': 25000,
  'false-ceiling': 35000,
  'wall-paint': 15000,
  'flooring': 20000,
  'sofa-layout': 45000,
  'dining-table': 30000,
  'crockery-unit': 28000,
  'wall-decor': 8000,
  'lighting': 12000,
  'modular-cabinets': 85000,
  'countertop': 45000,
  'chimney': 18000,
  'backsplash': 15000,
  'kitchen-lighting': 10000,
  'wardrobe': 55000,
  'bed-headboard': 25000,
  'study-table': 18000,
  'curtains': 12000,
  'compact-wardrobe': 35000,
  'vertical-garden': 20000,
  'seating': 15000,
  'grill-design': 12000,
  'mandir-unit': 35000,
  'storage-cabinet': 18000,
  'shoe-rack': 8000,
  'name-plate': 3000,
  'entrance-lighting': 8000,
  'entrance-decor': 10000,
};

const ADDON_PRICES: Record<string, number> = {
  'curtains': 8000,
  'area-rug': 12000,
  'wall-art': 15000,
  'accent-lighting': 18000,
  'chandelier': 25000,
  'mirror': 10000,
  'built-in-appliances': 45000,
  'pull-out-baskets': 8000,
  'dresser': 18000,
  'wall-mirror': 6000,
  'bed-frame': 22000,
  'nightstand': 8000,
  'planters': 5000,
  'swing': 12000,
  'bells': 2000,
  'incense-holder': 1000,
  'console-table': 15000,
  'umbrella-stand': 3000,
};

// POST /planner/generate-quote
router.post('/generate-quote', authenticateUser, async (req: Request, res: Response) => {
  try {
    const { plannerState } = req.body;

    if (!plannerState) {
      return res.status(400).json({ 
        success: false, 
        message: 'Planner state is required' 
      });
    }

    const { selectedRooms, selectedPackage, carpetArea } = plannerState;

    if (!selectedRooms || selectedRooms.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No rooms selected' 
      });
    }

    if (!selectedPackage) {
      return res.status(400).json({ 
        success: false, 
        message: 'No package selected' 
      });
    }

    const packageData = PACKAGES[selectedPackage];
    if (!packageData) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid package selected' 
      });
    }

    // Calculate room-wise breakdown
    const roomsBreakdown = selectedRooms.map((room: any) => {
      const roomKey = room.roomId.toLowerCase().replace(/[^a-z0-9]/g, '');
      
      // Find area for this room
      let roomArea = 150; // default
      for (const [key, area] of Object.entries(ESTIMATED_AREAS)) {
        if (roomKey.includes(key) || room.roomName.toLowerCase().includes(key)) {
          roomArea = area;
          break;
        }
      }

      // Calculate furniture cost
      const furnitureCost = (room.furnitureSelections || []).reduce((acc: number, id: string) => {
        return acc + (FURNITURE_PRICES[id] || 10000);
      }, 0);

      // Calculate add-ons cost
      const addOnsCost = (room.addOnSelections || []).reduce((acc: number, id: string) => {
        return acc + (ADDON_PRICES[id] || 5000);
      }, 0);

      const baseCost = furnitureCost + addOnsCost;
      const totalCost = Math.round(baseCost * packageData.multiplier);

      return {
        roomId: room.roomId,
        roomName: room.roomName,
        area: roomArea,
        furnitureCost: Math.round(furnitureCost * packageData.multiplier),
        addOnsCost: Math.round(addOnsCost * packageData.multiplier),
        totalCost,
      };
    });

    // Calculate totals
    const totalArea = carpetArea || roomsBreakdown.reduce((acc: number, room: any) => acc + room.area, 0);
    const subtotal = roomsBreakdown.reduce((acc: number, room: any) => acc + room.totalCost, 0);
    const gst = Math.round(subtotal * 0.18);
    const total = subtotal + gst;

    const quote = {
      _id: `quote_${Date.now()}`,
      customerId: (req as any).userId,
      packageId: selectedPackage,
      packageName: packageData.name,
      totalCost: total,
      breakdown: {
        baseRate: BASE_RATE,
        packageMultiplier: packageData.multiplier,
        totalArea,
        roomsBreakdown,
        subtotal,
        gst,
        total,
      },
      createdAt: new Date().toISOString(),
      status: 'generated',
    };

    res.json({
      success: true,
      quote,
    });

  } catch (error) {
    console.error('Generate quote error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate quote' 
    });
  }
});

// POST /planner/save-state
router.post('/save-state', authenticateUser, async (req: Request, res: Response) => {
  try {
    const { plannerState } = req.body;
    
    // For now, just acknowledge the save (could be stored in DB later)
    res.json({
      success: true,
      message: 'Planner state saved',
    });
  } catch (error) {
    console.error('Save state error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to save state' 
    });
  }
});

// GET /planner/state
router.get('/state', authenticateUser, async (req: Request, res: Response) => {
  try {
    // For now, return empty state (could be retrieved from DB later)
    res.json({
      success: true,
      plannerState: null,
    });
  } catch (error) {
    console.error('Get state error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get state' 
    });
  }
});

export default router;
