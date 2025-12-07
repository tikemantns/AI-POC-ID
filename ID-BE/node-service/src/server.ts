import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { connectDatabase } from './database';
import authRoutes from './modules/auth/auth.routes';
import adminRoutes from './modules/admin/admin.routes';
import pricingRoutes from './modules/pricing/pricing.routes';
import apartmentRoutes from './modules/apartments/apartments.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import customerRoutes from './modules/customer/customer.routes';
import configRoutes from './modules/config/config.routes';
import plannerRoutes from './modules/planner/planner.routes';
import bookingsRoutes from './modules/bookings/bookings.routes';
import { Admin } from './modules/auth/auth.model';
import { PricingService } from './modules/pricing/pricing.service';
import { ApartmentService } from './modules/apartments/apartments.service';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving for uploaded images
const uploadsPath = path.join(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsPath));
console.log(`📁 Serving static files from: ${uploadsPath}`);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'node-service', port: PORT });
});

// Routes
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/pricing', pricingRoutes);
app.use('/apartments', apartmentRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/customer/auth', customerRoutes);
app.use('/config', configRoutes);
app.use('/planner', plannerRoutes);
app.use('/bookings', bookingsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Database and server startup
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Seed initial data
    await seedInitialData();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Node Service running on http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Seed initial data function
async function seedInitialData() {
  try {
    // Create superadmin if doesn't exist
    const superadmin = await Admin.findOne({ role: 'superadmin' });
    if (!superadmin) {
      await Admin.create({
        name: 'Super Admin',
        mobile: '9999999999',
        role: 'superadmin'
      });
      console.log('✅ Superadmin created (mobile: 9999999999)');
    }

    // Create test admin if doesn't exist
    const testAdmin = await Admin.findOne({ mobile: '6666666666' });
    if (!testAdmin) {
      await Admin.create({
        name: 'Test Admin',
        mobile: '6666666666',
        role: 'admin'
      });
      console.log('✅ Test admin created (mobile: 6666666666, OTP: 123456)');
    }

    // Create regular admin if doesn't exist
    const regularAdmin = await Admin.findOne({ mobile: '8888888888' });
    if (!regularAdmin) {
      await Admin.create({
        name: 'John Doe',
        mobile: '8888888888',
        role: 'admin'
      });
      console.log('✅ Regular admin created (mobile: 8888888888)');
    }

    // Seed pricing data
    const pricingService = new PricingService();
    await pricingService.seedInitialData();

    // Seed apartment data
    const apartmentService = new ApartmentService();
    await apartmentService.seedInitialData();
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

startServer();
