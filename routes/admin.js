const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { sendBookingApproval, sendBookingRejection } = require('../utils/sendEmail');

// @route   GET /api/admin/bookings
// @desc    Get all bookings with filtering and sorting
// @access  Public (should be protected in production)
router.get('/bookings', async (req, res, next) => {
  try {
    const { status, branch, startDate, endDate, sortBy = '-createdAt' } = req.query;

    // Build query
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (branch) {
      query.branch = branch;
    }
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    const bookings = await Booking.find(query)
      .sort(sortBy)
      .lean();

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/bookings/:id
// @desc    Get single booking by ID
// @access  Public (should be protected in production)
router.get('/bookings/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/admin/bookings/:id/approve
// @desc    Approve a booking and send email
// @access  Public (should be protected in production)
router.post('/bookings/:id/approve', async (req, res, next) => {
  try {
    const { approvalNote } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found',
      });
    }

    if (booking.status === 'approved') {
      return res.status(400).json({
        success: false,
        error: 'Booking is already approved',
      });
    }

    // Update booking
    booking.status = 'approved';
    booking.approvalNote = approvalNote || '';
    booking.updatedAt = Date.now();
    await booking.save();

    // Send approval email
    try {
      await sendBookingApproval(booking);
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
      // Continue even if email fails
    }

    res.status(200).json({
      success: true,
      message: 'Booking approved successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/admin/bookings/:id/reject
// @desc    Reject a booking and send email
// @access  Public (should be protected in production)
router.post('/bookings/:id/reject', async (req, res, next) => {
  try {
    const { approvalNote } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found',
      });
    }

    if (booking.status === 'rejected') {
      return res.status(400).json({
        success: false,
        error: 'Booking is already rejected',
      });
    }

    // Update booking
    booking.status = 'rejected';
    booking.approvalNote = approvalNote || '';
    booking.updatedAt = Date.now();
    await booking.save();

    // Send rejection email
    try {
      await sendBookingRejection(booking);
    } catch (emailError) {
      console.error('Failed to send rejection email:', emailError);
      // Continue even if email fails
    }

    res.status(200).json({
      success: true,
      message: 'Booking rejected successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/admin/bookings/:id/close
// @desc    Close/cancel a booking
// @access  Public (should be protected in production)
router.post('/bookings/:id/close', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found',
      });
    }

    booking.isClosed = true;
    booking.status = 'cancelled';
    booking.updatedAt = Date.now();
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking closed successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/bookings/:id
// @desc    Delete a booking
// @access  Public (should be protected in production)
router.delete('/bookings/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found',
      });
    }

    await booking.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/slots
// @desc    Get available slots for next 30 days
// @access  Public (should be protected in production)
router.get('/slots', async (req, res, next) => {
  try {
    const { branch, days = 30 } = req.query;

    // Configuration for each branch
    const branchConfig = {
      naran: { maxCapacity: 50, name: 'Naran' },
      besar: { maxCapacity: 40, name: 'Besar' },
    };

    // Time slots available
    const timeSlots = [
      '11:00 AM', '11:30 AM',
      '12:00 PM', '12:30 PM',
      '01:00 PM', '01:30 PM',
      '02:00 PM', '02:30 PM',
      '06:00 PM', '06:30 PM',
      '07:00 PM', '07:30 PM',
      '08:00 PM', '08:30 PM',
      '09:00 PM', '09:30 PM',
    ];

    const slots = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const branches = branch ? [branch] : ['naran', 'besar'];

    for (const branchName of branches) {
      const config = branchConfig[branchName];

      for (let i = 0; i < parseInt(days); i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);

        // Get all bookings for this date and branch
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const bookings = await Booking.find({
          branch: branchName,
          date: { $gte: startOfDay, $lte: endOfDay },
          status: { $in: ['pending', 'approved'] },
        });

        // Calculate slots for each time
        for (const time of timeSlots) {
          const bookedGuests = bookings
            .filter(b => b.time === time)
            .reduce((sum, b) => sum + b.guests, 0);

          const available = config.maxCapacity - bookedGuests;

          slots.push({
            branch: branchName,
            branchName: config.name,
            date: date.toISOString().split('T')[0],
            time,
            totalCapacity: config.maxCapacity,
            booked: bookedGuests,
            available: Math.max(0, available),
            status: available <= 0 ? 'full' : available <= 5 ? 'limited' : 'available',
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      count: slots.length,
      data: slots,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/reports
// @desc    Get comprehensive reports and statistics
// @access  Public (should be protected in production)
router.get('/reports', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date query
    const dateQuery = {};
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) {
        dateQuery.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        dateQuery.createdAt.$lte = new Date(endDate);
      }
    }

    // Get all bookings
    const allBookings = await Booking.find(dateQuery);

    // Calculate statistics
    const stats = {
      total: allBookings.length,
      pending: allBookings.filter(b => b.status === 'pending').length,
      approved: allBookings.filter(b => b.status === 'approved').length,
      rejected: allBookings.filter(b => b.status === 'rejected').length,
      cancelled: allBookings.filter(b => b.status === 'cancelled').length,
    };

    // Branch breakdown
    const branchStats = {
      naran: {
        total: allBookings.filter(b => b.branch === 'naran').length,
        approved: allBookings.filter(b => b.branch === 'naran' && b.status === 'approved').length,
        pending: allBookings.filter(b => b.branch === 'naran' && b.status === 'pending').length,
        rejected: allBookings.filter(b => b.branch === 'naran' && b.status === 'rejected').length,
      },
      besar: {
        total: allBookings.filter(b => b.branch === 'besar').length,
        approved: allBookings.filter(b => b.branch === 'besar' && b.status === 'approved').length,
        pending: allBookings.filter(b => b.branch === 'besar' && b.status === 'pending').length,
        rejected: allBookings.filter(b => b.branch === 'besar' && b.status === 'rejected').length,
      },
    };

    // Guest statistics
    const totalGuests = allBookings.reduce((sum, b) => sum + b.guests, 0);
    const avgGuests = allBookings.length > 0 ? (totalGuests / allBookings.length).toFixed(2) : 0;

    // Occasion breakdown
    const occasions = {};
    allBookings.forEach(b => {
      if (b.occasion) {
        occasions[b.occasion] = (occasions[b.occasion] || 0) + 1;
      }
    });

    // Recent bookings
    const recentBookings = await Booking.find(dateQuery)
      .sort('-createdAt')
      .limit(10)
      .select('name email branch date time guests status createdAt')
      .lean();

    // Upcoming bookings
    const upcomingBookings = await Booking.find({
      ...dateQuery,
      date: { $gte: new Date() },
      status: { $in: ['pending', 'approved'] },
    })
      .sort('date time')
      .limit(10)
      .select('name email branch date time guests status')
      .lean();

    // Revenue estimation (if you have pricing)
    const avgPricePerGuest = 50; // Adjust based on your pricing
    const estimatedRevenue = allBookings
      .filter(b => b.status === 'approved')
      .reduce((sum, b) => sum + (b.guests * avgPricePerGuest), 0);

    res.status(200).json({
      success: true,
      data: {
        summary: stats,
        branchStats,
        guestStats: {
          total: totalGuests,
          average: parseFloat(avgGuests),
        },
        occasions,
        estimatedRevenue,
        recentBookings,
        upcomingBookings,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/dashboard
// @desc    Get dashboard summary data
// @access  Public (should be protected in production)
router.get('/dashboard', async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's bookings
    const todayBookings = await Booking.countDocuments({
      date: { $gte: today, $lt: tomorrow },
      status: { $in: ['pending', 'approved'] },
    });

    // Pending bookings
    const pendingCount = await Booking.countDocuments({ status: 'pending' });

    // This week's bookings
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const weekBookings = await Booking.countDocuments({
      date: { $gte: weekStart, $lt: weekEnd },
      status: { $in: ['pending', 'approved'] },
    });

    // This month's bookings
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const monthBookings = await Booking.countDocuments({
      date: { $gte: monthStart, $lte: monthEnd },
      status: { $in: ['pending', 'approved'] },
    });

    res.status(200).json({
      success: true,
      data: {
        today: todayBookings,
        pending: pendingCount,
        thisWeek: weekBookings,
        thisMonth: monthBookings,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
