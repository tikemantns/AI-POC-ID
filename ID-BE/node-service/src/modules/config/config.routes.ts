import { Router } from 'express';
import { ApartmentService } from '../apartments/apartments.service';

const router = Router();
const apartmentService = new ApartmentService();

// Static packages data
const PACKAGES = [
  {
    _id: 'base',
    name: 'Base Package',
    description: 'Essential interiors for a functional home.',
    icon: 'Package',
    multiplier: 1.0,
    isPopular: false,
    displayOrder: 1,
    isActive: true,
    features: ['Standard Laminates', 'Basic Lighting', 'Standard Hardware', '45 Day Delivery'],
  },
  {
    _id: 'mid',
    name: 'Mid-Range',
    description: 'Perfect balance of style and durability.',
    icon: 'Award',
    multiplier: 1.3,
    isPopular: true,
    displayOrder: 2,
    isActive: true,
    features: ['Premium Laminates', 'False Ceiling (Hall)', 'Soft Close Hinges', '30 Day Delivery'],
  },
  {
    _id: 'elite',
    name: 'Elite',
    description: 'Luxury finishes for a sophisticated look.',
    icon: 'Crown',
    multiplier: 1.7,
    isPopular: false,
    displayOrder: 3,
    isActive: true,
    features: ['Acrylic Finishes', 'Full False Ceiling', 'Hafele/Hettich Hardware', 'Designer Lighting'],
  },
  {
    _id: 'exquisite',
    name: 'Exquisite',
    description: 'The ultimate ultra-luxury experience.',
    icon: 'Gem',
    multiplier: 2.2,
    isPopular: false,
    displayOrder: 4,
    isActive: true,
    features: ['Veneer / PU Polish', 'Smart Home Automation', 'Imported Fittings', 'Priority Delivery'],
  },
];

// Static rooms data with proper structure for frontend
const ROOMS = [
  {
    _id: 'hall',
    name: 'Hall/Living',
    type: 'hall',
    icon: 'Sofa',
    displayOrder: 1,
    isActive: true,
    furnitureOptions: [
      { id: 'tv-unit', name: 'TV Unit', icon: 'Tv', priceModifier: 1.0 },
      { id: 'false-ceiling', name: 'False Ceiling', icon: 'Square', priceModifier: 1.2 },
      { id: 'wall-paint', name: 'Wall Paint', icon: 'Paintbrush', priceModifier: 0.8 },
      { id: 'flooring', name: 'Flooring', icon: 'Grid3x3', priceModifier: 1.0 },
      { id: 'sofa-layout', name: 'Sofa Layout', icon: 'Sofa', priceModifier: 1.5 },
    ],
    addOnsOptions: [
      { id: 'curtains', name: 'Curtains', icon: 'Blinds', priceModifier: 0.3 },
      { id: 'area-rug', name: 'Area Rug', icon: 'Square', priceModifier: 0.4 },
      { id: 'wall-art', name: 'Wall Art', icon: 'Frame', priceModifier: 0.5 },
      { id: 'accent-lighting', name: 'Accent Lighting', icon: 'Lightbulb', priceModifier: 0.6 },
    ],
  },
  {
    _id: 'dining',
    name: 'Dining Area',
    type: 'dining',
    icon: 'UtensilsCrossed',
    displayOrder: 2,
    isActive: true,
    furnitureOptions: [
      { id: 'dining-table', name: 'Dining Table', icon: 'TableProperties', priceModifier: 1.0 },
      { id: 'crockery-unit', name: 'Crockery Unit', icon: 'Cabinet', priceModifier: 1.1 },
      { id: 'wall-decor', name: 'Wall Decor', icon: 'Frame', priceModifier: 0.6 },
      { id: 'lighting', name: 'Lighting', icon: 'Lightbulb', priceModifier: 0.8 },
    ],
    addOnsOptions: [
      { id: 'chandelier', name: 'Statement Chandelier', icon: 'Sparkles', priceModifier: 1.0 },
      { id: 'mirror', name: 'Decorative Mirror', icon: 'Square', priceModifier: 0.5 },
    ],
  },
  {
    _id: 'kitchen',
    name: 'Kitchen',
    type: 'kitchen',
    icon: 'ChefHat',
    displayOrder: 3,
    isActive: true,
    furnitureOptions: [
      { id: 'modular-cabinets', name: 'Modular Cabinets', icon: 'Box', priceModifier: 2.0 },
      { id: 'countertop', name: 'Countertop', icon: 'RectangleHorizontal', priceModifier: 1.5 },
      { id: 'chimney', name: 'Chimney', icon: 'Wind', priceModifier: 0.8 },
      { id: 'backsplash', name: 'Backsplash', icon: 'Grid3x3', priceModifier: 0.7 },
      { id: 'kitchen-lighting', name: 'Lighting', icon: 'Lightbulb', priceModifier: 0.5 },
    ],
    addOnsOptions: [
      { id: 'built-in-appliances', name: 'Built-in Appliances', icon: 'Refrigerator', priceModifier: 1.5 },
      { id: 'pull-out-baskets', name: 'Pull-out Baskets', icon: 'Basket', priceModifier: 0.4 },
    ],
  },
  {
    _id: 'bed1',
    name: 'Bedroom 1',
    type: 'bedroom',
    icon: 'Bed',
    displayOrder: 4,
    isActive: true,
    furnitureOptions: [
      { id: 'wardrobe', name: 'Wardrobe', icon: 'DoorClosed', priceModifier: 1.8 },
      { id: 'bed-headboard', name: 'Bed Headboard', icon: 'BedDouble', priceModifier: 1.0 },
      { id: 'study-table', name: 'Study Table', icon: 'TableProperties', priceModifier: 0.8 },
      { id: 'false-ceiling', name: 'False Ceiling', icon: 'Square', priceModifier: 1.2 },
      { id: 'curtains', name: 'Curtains', icon: 'Blinds', priceModifier: 0.4 },
    ],
    addOnsOptions: [
      { id: 'dresser', name: 'Dresser', icon: 'Armchair', priceModifier: 0.7 },
      { id: 'wall-mirror', name: 'Wall Mirror', icon: 'Square', priceModifier: 0.3 },
      { id: 'accent-lighting', name: 'Accent Lighting', icon: 'Lightbulb', priceModifier: 0.5 },
    ],
  },
  {
    _id: 'bed2',
    name: 'Bedroom 2',
    type: 'bedroom 2',
    icon: 'Bed',
    displayOrder: 5,
    isActive: true,
    furnitureOptions: [
      { id: 'compact-wardrobe', name: 'Compact Wardrobe', icon: 'DoorClosed', priceModifier: 1.2 },
      { id: 'wall-decor', name: 'Wall Decor', icon: 'Frame', priceModifier: 0.5 },
      { id: 'lighting', name: 'Lighting', icon: 'Lightbulb', priceModifier: 0.4 },
      { id: 'flooring', name: 'Flooring', icon: 'Grid3x3', priceModifier: 0.8 },
    ],
    addOnsOptions: [
      { id: 'bed-frame', name: 'Bed Frame', icon: 'BedDouble', priceModifier: 0.9 },
      { id: 'nightstand', name: 'Nightstand', icon: 'Box', priceModifier: 0.3 },
    ],
  },
  {
    _id: 'balcony',
    name: 'Balcony',
    type: 'balcony',
    icon: 'Sun',
    displayOrder: 6,
    isActive: true,
    furnitureOptions: [
      { id: 'vertical-garden', name: 'Vertical Garden', icon: 'Flower2', priceModifier: 1.0 },
      { id: 'seating', name: 'Seating', icon: 'Armchair', priceModifier: 0.8 },
      { id: 'grill-design', name: 'Grill Design', icon: 'Grid3x3', priceModifier: 0.6 },
      { id: 'flooring', name: 'Flooring', icon: 'Square', priceModifier: 0.7 },
    ],
    addOnsOptions: [
      { id: 'planters', name: 'Planters', icon: 'Flower', priceModifier: 0.3 },
      { id: 'swing', name: 'Swing', icon: 'Anchor', priceModifier: 0.5 },
    ],
  },
  {
    _id: 'pooja',
    name: 'Pooja Room',
    type: 'pooja room',
    icon: 'Sparkles',
    displayOrder: 7,
    isActive: true,
    furnitureOptions: [
      { id: 'mandir-unit', name: 'Mandir Unit', icon: 'Landmark', priceModifier: 1.5 },
      { id: 'storage-cabinet', name: 'Storage Cabinet', icon: 'Box', priceModifier: 0.8 },
      { id: 'lighting', name: 'Lighting', icon: 'Lightbulb', priceModifier: 0.5 },
    ],
    addOnsOptions: [
      { id: 'bells', name: 'Decorative Bells', icon: 'Bell', priceModifier: 0.2 },
      { id: 'incense-holder', name: 'Incense Holder', icon: 'Flame', priceModifier: 0.1 },
    ],
  },
  {
    _id: 'portico',
    name: 'Portico',
    type: 'portico',
    icon: 'DoorOpen',
    displayOrder: 8,
    isActive: true,
    furnitureOptions: [
      { id: 'shoe-rack', name: 'Shoe Rack', icon: 'Box', priceModifier: 0.5 },
      { id: 'name-plate', name: 'Name Plate', icon: 'Badge', priceModifier: 0.3 },
      { id: 'entrance-lighting', name: 'Lighting', icon: 'Lightbulb', priceModifier: 0.4 },
      { id: 'entrance-decor', name: 'Entrance Decor', icon: 'Frame', priceModifier: 0.5 },
    ],
    addOnsOptions: [
      { id: 'console-table', name: 'Console Table', icon: 'TableProperties', priceModifier: 0.6 },
      { id: 'umbrella-stand', name: 'Umbrella Stand', icon: 'Umbrella', priceModifier: 0.2 },
    ],
  },
];

// GET /config/packages
router.get('/packages', (req, res) => {
  res.json({ packages: PACKAGES });
});

// GET /config/rooms
router.get('/rooms', (req, res) => {
  res.json({ rooms: ROOMS });
});

// GET /config/apartments - Public endpoint for customers to get apartment list
router.get('/apartments', async (req, res) => {
  try {
    const apartments = await apartmentService.getAllApartments();
    res.json({ apartments });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch apartments' });
  }
});

export default router;
