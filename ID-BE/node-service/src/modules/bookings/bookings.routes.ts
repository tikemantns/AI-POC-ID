import { Router, Request, Response } from 'express';
import { authenticateUser, authenticateAdmin } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/role.middleware';
import { Booking } from './bookings.model';
import { Customer } from '../customer/customer.model';

const router = Router();

// POST /bookings/site-visit - Customer books a site visit
router.post('/site-visit', authenticateUser, async (req: Request, res: Response) => {
  try {
    const { quoteId, preferredDate, preferredSlot, notes, plannerData } = req.body;
    const userId = (req as any).user?.id;

    if (!preferredDate || !preferredSlot) {
      return res.status(400).json({
        success: false,
        message: 'Preferred date and time slot are required'
      });
    }

    // Get customer details
    const customer = await Customer.findById(userId);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Extract rooms data from plannerData
    const roomsData = plannerData?.selectedRooms?.map((room: any) => ({
      roomName: room.roomName || room.roomId,
      furnitureItems: room.furnitureSelections || [],
      addOnItems: room.addOnSelections || [],
      estimatedCost: room.estimatedCost || 0
    })) || [];

    const booking = new Booking({
      customerId: userId,
      customerName: customer.name || 'Customer',
      customerPhone: customer.mobile,
      customerEmail: customer.email,
      quoteId: quoteId || `Q-${Date.now()}`,
      packageName: plannerData?.selectedPackage || 'Base Package',
      totalAmount: plannerData?.totalCost || 0,
      rooms: roomsData,
      siteVisit: {
        status: 'scheduled',
        scheduledDate: preferredDate,
        scheduledSlot: preferredSlot,
        notes: notes || '',
      },
      status: 'confirmed',
    });

    await booking.save();

    res.json({
      success: true,
      booking: {
        _id: booking._id,
        quoteId: booking.quoteId,
        siteVisit: booking.siteVisit,
        status: booking.status,
        createdAt: booking.createdAt,
      },
      message: 'Site visit booked successfully'
    });

  } catch (error) {
    console.error('Book site visit error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book site visit'
    });
  }
});

// GET /bookings/my-bookings - Customer gets their bookings
router.get('/my-bookings', authenticateUser, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const bookings = await Booking.find({ customerId: userId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings
    });

  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings'
    });
  }
});

// GET /bookings/:id - Get single booking details (for customer)
router.get('/:id', authenticateUser, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const booking = await Booking.findOne({ 
      _id: req.params.id, 
      customerId: userId 
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      booking
    });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking'
    });
  }
});

// ============ ADMIN ROUTES ============

// GET /bookings/admin/all - Admin gets all bookings
router.get('/admin/all', authenticateAdmin, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query: any = {};
    if (status) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(query)
    ]);

    res.json({
      success: true,
      bookings,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });

  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get bookings'
    });
  }
});

// GET /bookings/admin/:id - Admin gets single booking with full details
router.get('/admin/:id', authenticateAdmin, requireAdmin, async (req: Request, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      booking
    });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking'
    });
  }
});

// PUT /bookings/admin/:id/status - Admin updates booking status
router.put('/admin/:id/status', authenticateAdmin, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { status, siteVisitStatus, notes } = req.body;

    const updateData: any = {};
    if (status) {
      updateData.status = status;
    }
    if (siteVisitStatus) {
      updateData['siteVisit.status'] = siteVisitStatus;
      if (siteVisitStatus === 'completed') {
        updateData['siteVisit.completedAt'] = new Date();
      }
    }
    if (notes) {
      updateData['siteVisit.notes'] = notes;
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      booking,
      message: 'Booking updated successfully'
    });

  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking'
    });
  }
});

// GET /bookings/admin/stats - Get booking statistics for dashboard
router.get('/admin/stats', authenticateAdmin, requireAdmin, async (req: Request, res: Response) => {
  try {
    const [
      totalBookings,
      confirmedBookings,
      completedBookings,
      pendingVisits,
      scheduledVisits,
      completedVisits,
      recentBookings
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.countDocuments({ 'siteVisit.status': 'pending' }),
      Booking.countDocuments({ 'siteVisit.status': 'scheduled' }),
      Booking.countDocuments({ 'siteVisit.status': 'completed' }),
      Booking.find().sort({ createdAt: -1 }).limit(5)
    ]);

    // Calculate total revenue
    const revenueResult = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    // Get bookings by day for last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });

    const bookingsTrend = await Promise.all(
      last7Days.map(async (date) => {
        const startOfDay = new Date(date);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        
        const count = await Booking.countDocuments({
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        });

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return {
          day: dayNames[startOfDay.getDay()],
          value: count
        };
      })
    );

    res.json({
      success: true,
      stats: {
        totalBookings,
        confirmedBookings,
        completedBookings,
        totalRevenue,
        siteVisits: {
          pending: pendingVisits,
          scheduled: scheduledVisits,
          completed: completedVisits
        },
        recentBookings,
        bookingsTrend
      }
    });

  } catch (error) {
    console.error('Get booking stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking stats'
    });
  }
});

export default router;

